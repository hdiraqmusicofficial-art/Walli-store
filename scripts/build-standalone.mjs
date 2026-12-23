import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import esbuild from 'esbuild';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

const distAssetsDir = path.join(rootDir, 'dist', 'assets');
const outPath = path.join(rootDir, 'public', 'standalone.html');
const ASSET_BASE_FALLBACK = 'https://ais-pre-4mkngyvmdevktctcnysrk4-100311416014.europe-west2.run.app';

if (!fs.existsSync(distAssetsDir)) {
  throw new Error('dist/assets not found. Run "npm run build" first.');
}

const cssFile = fs
  .readdirSync(distAssetsDir)
  .find((file) => file.startsWith('index-') && file.endsWith('.css'));

if (!cssFile) {
  throw new Error('Compiled CSS file not found in dist/assets.');
}

let cssContent = fs.readFileSync(path.join(distAssetsDir, cssFile), 'utf8');

// Inline the obsidian hero/page backdrop (~91KB) so file:// opens with full visual atmosphere
const backdropPath = path.join(rootDir, 'src', 'assets', 'images', 'walli_obsidian_backdrop_1796923562239.jpg');
if (fs.existsSync(backdropPath)) {
  const backdropBase64 = fs.readFileSync(backdropPath).toString('base64');
  const dataUri = `data:image/jpeg;base64,${backdropBase64}`;
  cssContent = cssContent.replace(
    /url\([^)]*walli_obsidian_backdrop_1796923562239[^)]*\)/g,
    `url("${dataUri}")`
  );
}

// Bundle src/main.tsx as a self-contained browser IIFE so it runs cleanly under file:// without CORS module errors
const buildResult = await esbuild.build({
  entryPoints: [path.join(rootDir, 'src', 'main.tsx')],
  bundle: true,
  minify: true,
  write: false,
  format: 'iife',
  platform: 'browser',
  target: ['es2020'],
  jsx: 'automatic',
  define: {
    'process.env.NODE_ENV': '"production"',
  },
  plugins: [
    {
      name: 'ignore-css-import',
      setup(build) {
        build.onLoad({ filter: /\.css$/ }, () => ({ contents: '', loader: 'js' }));
      },
    },
  ],
});

let jsCode = buildResult.outputFiles[0].text;
// Escape </script> so the HTML parser never closes the inline script tag prematurely
jsCode = jsCode.replace(/<\/script/gi, '<\\/script');

// Also inline the backdrop in HERO_IMAGE / BANNER_SLIDES inside the standalone bundle so the hero slide always renders offline
if (fs.existsSync(backdropPath)) {
  const backdropBase64 = fs.readFileSync(backdropPath).toString('base64');
  const dataUri = `data:image/jpeg;base64,${backdropBase64}`;
  jsCode = jsCode.replaceAll(
    '/src/assets/images/walli_obsidian_backdrop_1796923562239.jpg',
    dataUri
  );
}

const html = `<!doctype html>
<html lang="ar" dir="rtl" class="dark">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
    <title>Wall-i Store — كل ما تحتاجه في مكان واحد</title>
    <meta
      name="description"
      content="متجر Wall-i Store الإلكتروني — إلكترونيات، ألعاب، هواتف واكسسوارات، ومنتجات المنزل والمطبخ مع توصيل سريع لكل العراق."
    />
    <meta property="og:title" content="Wall-i Store — كل ما تحتاجه في مكان واحد" />
    <meta
      property="og:description"
      content="متجر Wall-i Store الإلكتروني — إلكترونيات، ألعاب، هواتف واكسسوارات، ومنتجات المنزل والمطبخ مع توصيل سريع لكل العراق."
    />
    <meta property="og:type" content="website" />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link
      href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;500;600;700;800&family=Cinzel:wght@400;500;600&family=Outfit:wght@500;600;700;800&display=swap"
      rel="stylesheet"
    />
    <script>
      window.__WALLI_ASSET_BASE__ = ${JSON.stringify(ASSET_BASE_FALLBACK)};
    </script>
    <style>${cssContent}</style>
  </head>
  <body class="bg-[#050608] text-white antialiased selection:bg-sky-500/30 selection:text-sky-200">
    <div id="root"></div>
    <script>${jsCode}</script>
  </body>
</html>
`;

fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, html, 'utf8');

const sizeMB = (fs.statSync(outPath).size / (1024 * 1024)).toFixed(2);
console.log(`Standalone HTML generated: ${outPath} (${sizeMB} MB)`);
