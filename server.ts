import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import { CATEGORIES, PRODUCTS, STORE_ADDRESS } from './src/data/storeData.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === 'production';

// Shared server-side Gemini client (API key stays strictly on the server)
function createGeminiClient(): GoogleGenAI {
  return new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

// Build compact catalog snapshot strictly from store products so AI can ONLY match real inventory
const categoryLabels = new Map<string, string>(CATEGORIES.map((c) => [c.id, c.label]));
const productById = new Map(PRODUCTS.map((p) => [p.id, p]));

const STORE_CATALOG_CONTEXT = PRODUCTS.map((p) => ({
  id: p.id,
  name: p.name,
  en: p.englishName || '',
  cat: categoryLabels.get(p.category) || p.category,
  priceIQD: typeof p.price === 'number' ? p.price : null,
  desc: p.description,
  specs: p.specs.map((s) => `${s.label}: ${s.value}`).join(' | '),
}));

const WALLI_AI_SYSTEM_INSTRUCTION = `أنت "Walli store Ai"، مساعد البحث الذكي الرسمي لمتجر Wall-i Store في العراق (عنوان المحل: ${STORE_ADDRESS}، مع توفر التوصيل لجميع محافظات العراق).

قواعد صارمة لا يجوز مخالفتها أبداً:
1. ابحث واقترح منتجات متوفرة داخل قائمة STORE_CATALOG المرفقة أدناه فقط.
2. يُمنع منعاً باتاً اختراع أو اقتراح أي منتج أو ماركة أو متجر أو رابط غير موجود حرفياً داخل STORE_CATALOG.
3. افهم وصف المستخدم سواء كان بالعربية الفصحى أو اللهجة العراقية أو الإنجليزية أو بأخطاء إملائية، وابحث عن أقرب المنتجات المطابقة أو المشابهة بالوظيفة أو الاستخدام أو الاسم.
4. أرجع أفضل المنتجات المطابقة فقط (بحد أقصى 8 منتجات مرتبة من الأكثر صلة إلى الأقل)، ولكل منتج انسخ معرفه \`id\` حرفياً كما هو في STORE_CATALOG دون أي تعديل، مع سبب مطابقة قصير وواضح باللغة العربية (جملة واحدة قصيرة).
5. إذا لم يوجد أي منتج مطابق أو مشابه فعلياً داخل المتجر، أعد مصفوفة \`matches\` فارغة \`[]\` وأخبر المستخدم بلباقة في \`reply\` أن هذا المنتج غير متوفر حالياً في Wall-i Store واقترح عليه مراسلة إنستغرام المتجر أو البحث عن فئة أخرى.
6. اجعل \`reply\` مختصراً وودوداً ومباشراً باللغة العربية (جملة إلى جملتين كحد أقصى). لا تذكر أبداً أسعاراً من عندك إذا كانت قيمة \`priceIQD\` تساوي null (قل "تواصل للسعر").`;

const SEARCH_RESPONSE_SCHEMA = {
  type: 'object',
  properties: {
    reply: {
      type: 'string',
      description: 'رد مختصر وودود بالعربية يشرح نتائج البحث داخل متجر Wall-i Store فقط.',
    },
    matches: {
      type: 'array',
      description: 'قائمة معرفات المنتجات المطابقة أو المشابهة من STORE_CATALOG فقط (بحد أقصى 8).',
      items: {
        type: 'object',
        properties: {
          id: {
            type: 'string',
            description: 'المعرف الدقيق للمنتج كما ورد في حقل id داخل STORE_CATALOG.',
          },
          reason: {
            type: 'string',
            description: 'سبب قصير باللغة العربية يوضح كيف يناسب هذا المنتج طلب المستخدم.',
          },
        },
        required: ['id', 'reason'],
      },
    },
  },
  required: ['reply', 'matches'],
} as const;

interface RawAiMatch {
  id?: unknown;
  reason?: unknown;
}

interface RawAiResult {
  reply?: unknown;
  matches?: unknown;
}

function getErrorStatus(err: unknown): number {
  if (err && typeof err === 'object') {
    const e = err as { status?: number; statusCode?: number };
    if (typeof e.status === 'number') return e.status;
    if (typeof e.statusCode === 'number') return e.statusCode;
  }
  return 500;
}

function isRetryableStatus(status: number): boolean {
  return status === 429 || status === 503 || status === 502 || status === 504;
}

async function runWalliAiSearch(userQuery: string) {
  const ai = createGeminiClient();
  const prompt = `طلب المستخدم: "${userQuery}"

STORE_CATALOG (${STORE_CATALOG_CONTEXT.length} منتج):
${JSON.stringify(STORE_CATALOG_CONTEXT)}`;

  let lastError: unknown;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        input: prompt,
        system_instruction: WALLI_AI_SYSTEM_INSTRUCTION,
        generation_config: {
          thinking_level: 'low',
        },
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: SEARCH_RESPONSE_SCHEMA,
        },
        store: false,
      });

      const rawText = interaction.output_text?.trim();
      if (!rawText) {
        throw new Error('لم يصل رد من المساعد الذكي.');
      }

      const parsed = JSON.parse(rawText) as RawAiResult;
      const reply =
        typeof parsed.reply === 'string' && parsed.reply.trim()
          ? parsed.reply.trim()
          : 'هذه أقرب المنتجات المتوفرة داخل متجر Wall-i Store لطلبك.';

      const rawMatches = Array.isArray(parsed.matches) ? (parsed.matches as RawAiMatch[]) : [];
      const seen = new Set<string>();
      const verifiedMatches: { id: string; reason: string }[] = [];

      for (const item of rawMatches) {
        const id = typeof item?.id === 'string' ? item.id.trim() : '';
        if (!id || seen.has(id) || !productById.has(id)) {
          continue;
        }
        seen.add(id);
        const reason =
          typeof item?.reason === 'string' && item.reason.trim()
            ? item.reason.trim()
            : 'منتج مطابق لطلبك ومتوفر في المتجر.';
        verifiedMatches.push({ id, reason });
        if (verifiedMatches.length >= 8) break;
      }

      return { reply, matches: verifiedMatches };
    } catch (err) {
      lastError = err;
      const status = getErrorStatus(err);
      if (attempt === 0 && isRetryableStatus(status)) {
        await new Promise((r) => setTimeout(r, 700));
        continue;
      }
      throw err;
    }
  }

  throw lastError;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '64kb' }));

  app.post('/api/walli-ai/search', async (req, res) => {
    const rawQuery = typeof req.body?.query === 'string' ? req.body.query.trim() : '';

    if (!rawQuery) {
      return res.status(400).json({
        error: 'يرجى كتابة اسم المنتج أو وصف ما تبحث عنه.',
      });
    }

    if (rawQuery.length > 300) {
      return res.status(400).json({
        error: 'يرجى اختصار وصف البحث إلى أقل من 300 حرف.',
      });
    }

    if (!process.env.GEMINI_API_KEY) {
      return res.status(503).json({
        error:
          'ميزة Walli store Ai غير مفعّلة حالياً لأن مفتاح الخدمة غير مضاف في إعدادات البيئة (Settings > Secrets).',
      });
    }

    try {
      const result = await runWalliAiSearch(rawQuery);
      return res.json(result);
    } catch (err) {
      const status = getErrorStatus(err);
      const errMessage = err instanceof Error ? err.message : String(err);
      console.error('[Walli store Ai] Search error:', status, errMessage);

      if (status === 403 || status === 401 || /API_KEY_INVALID|PERMISSION_DENIED/i.test(errMessage)) {
        return res.status(status === 403 ? 403 : 400).json({
          error: 'يرجى التحقق من صلاحية مفتاح Gemini API من لوحة Settings > Secrets.',
        });
      }

      if (status === 429 || /RESOURCE_EXHAUSTED/i.test(errMessage)) {
        return res.status(429).json({
          error: 'تم الوصول للحد المؤقت للطلبات، يرجى المحاولة بعد قليل.',
        });
      }

      return res.status(502).json({
        error: 'تعذر إتمام البحث الذكي حالياً، يرجى المحاولة مرة أخرى.',
      });
    }
  });

  if (!isProd) {
    app.get('/standalone.html', (_req, res) => {
      const standaloneFile = path.resolve(__dirname, 'public', 'standalone.html');
      if (fs.existsSync(standaloneFile)) {
        res.sendFile(standaloneFile);
      } else {
        res.status(404).send('Standalone build not found');
      }
    });
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distPath, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build not found');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Wall-i Store server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
