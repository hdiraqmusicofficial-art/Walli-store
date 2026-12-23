# دليل تحويل Wall-i Store إلى تطبيق أندرويد (APK / Google Play)

> تم تجهيز المشروع مسبقاً ليعمل كتطبيق **PWA** متوافق مع أندرويد (أيقونات `192×192` و`512×512` و`Maskable` + ملف تعريف `manifest.webmanifest` + Service Worker)، بالإضافة إلى ملف `capacitor.config.json` الجاهز للبناء.

## الطريقة 1: الأسرع بدون برامج (ملف APK مباشر خلال دقيقتين)
1. انشر التطبيق أولاً للحصول على رابط **HTTPS** مباشر (عبر **Publish** أو من نسخة **Remix** نظيفة).
2. افتح موقع [PWABuilder](https://www.pwabuilder.com/) وضع رابط المتجر المنشور.
3. سيتعرف الموقع تلقائياً على `manifest.webmanifest` والأيقونات والعمل دون إنترنت.
4. اضغط **Package for stores → Android** لتنزيل:
   - ملف **APK** للتثبيت المباشر على هواتف أندرويد.
   - أو ملف **AAB** لرفعه إلى **Google Play Console**.

> **ملاحظة:** لكي تعمل ميزة البحث الذكي **Walli store Ai** داخل تطبيق الأندرويد، يجب أن يكون الخادم الخلفي (`server.ts`) منشوراً ويعمل على نفس الرابط مع ضبط `GEMINI_API_KEY`.

## الطريقة 2: التغليف الرسمي عبر Capacitor و Android Studio
بعد تصدير المشروع إلى حاسوبك (أو عبر **GitHub**)، نفّذ الأوامر التالية داخل مجلد المشروع:

```bash
npm install
npm run build
npm install @capacitor/core @capacitor/cli @capacitor/android
npx cap add android
npx cap sync android
npx cap open android
```

ثم داخل **Android Studio**:
- اختر **Build → Build Bundle(s) / APK(s) → Build APK(s)** لاستخراج ملف التثبيت `app-debug.apk`.
- أو **Build → Generate Signed Bundle / APK** لإنشاء نسخة موقعة للنشر على **Google Play**.

## ملاحظة حول الـ Backend في Capacitor
إذا كنت تريد بقاء ميزة **Walli store Ai** فعالة داخل تطبيق APK مبني عبر Capacitor (والذي يشغل ملفات `dist/` محلياً بدون خادم Express):
- وجّه طلب البحث في `WalliAiModal.tsx` إلى رابط الخادم المنشور الكامل بدلاً من `/api/walli-ai/search`.
- أو استخدم الطريقة الأولى (**PWABuilder / TWA**) لأنها تتصل تلقائياً بخادمك المنشور بدون أي تعديل إضافي.
