# Wall-i Store — ملف المعلومات والمواصفات الكامل لإعادة البناء (Full Blueprint)

> يوثّق هذا الملف كامل هيكل وتطبيق **Wall-i Store** (الواجهة، الخادم، الذكاء الاصطناعي، جميع المنتجات الـ 103، الخلفيات الـ 12، إعدادات PWA، وإعدادات Android/Capacitor) لتتمكن من إعادة بنائه بالكامل من الصفر.

## 1. هوية المتجر والمعلومات الأساسية
- **اسم المتجر:** `Wall-i Store` (`WALLI - STORE — Everything You Need`)
- **اللغة والاتجاه:** العربية (`lang="ar" dir="rtl"`)
- **عنوان المحل:** `الموصل - حي الإخاء - كنيسة تايتنك، مقابل كاسر الأسعار`
- **هاتف الدعم الظاهر في الواجهة:** `0770 000 8492`
- **رابط الطلب عبر إنستغرام:** `https://www.instagram.com/wall.istore?bqrl=dXV3aG15cTdyZ2Z1`
- **سعر التوصيل الموحد لكل محافظات العراق:** `5,000 IQD` (18 محافظة)
- **اسم مساعد الذكاء الاصطناعي:** `Walli store Ai`
- **معرّف تطبيق أندرويد (Capacitor):** `com.wallistore.app`

## 2. نظام التصميم والألوان والخطوط
- **الخلفية الأساسية (Obsidian):** `#050608` (البطاقات: `#090c12` / `#0d1017` / `#06070a`)
- **اللون المميز (Electric Blue):** `#0077ff` → `#008cff` / `#38bdf8` (`sky-400`)
- **الخطوط (Google Fonts):** `Cairo` (العربية)، `Outfit` (الأرقام واللاتيني مع `tabular-nums`)، `Cinzel` (شعار محفور `WALLI - STORE`)
- **الحالة الافتراضية للمستخدم الجديد:** السلة والمفضلة والطلبات والإشعارات وحقول الحساب فارغة تماماً `[]` عند أول زيارة.

## 3. متغيرات البيئة (`.env.example`)
- `GEMINI_API_KEY`: مفتاح Gemini API (سري على الخادم فقط — ممنوع وضعه في الواجهة).
- `PORT`: المنفذ الافتراضي `3000`.
- `APP_URL`: رابط التطبيق المنشور.

## 4. الحزم والاعتماديات (`package.json`)
### Scripts
```json
{
  "dev": "tsx server.ts",
  "build": "vite build",
  "start": "node server.ts",
  "preview": "vite preview",
  "clean": "rm -rf dist server.js",
  "lint": "tsc --noEmit"
}
```
### Dependencies
```json
{
  "@google/genai": "^2.4.0",
  "@tailwindcss/vite": "^4.3.3",
  "@vitejs/plugin-react": "^6.1.1",
  "lucide-react": "^0.546.0",
  "react": "^19.0.1",
  "react-dom": "^19.0.1",
  "vite": "^8.3.0",
  "express": "^4.21.2",
  "dotenv": "^17.2.3"
}
```
### DevDependencies
```json
{
  "@types/express": "^4.17.21",
  "@types/node": "^22.14.0",
  "@types/react": "^19.3.0",
  "@types/react-dom": "^19.3.0",
  "esbuild": "^0.25.0",
  "tailwindcss": "^4.3.3",
  "tsx": "^4.21.0",
  "typescript": "^7.0.2",
  "vite-plugin-pwa": "^2.0.0"
}
```

## 5. هيكل الملفات (Project Tree)
```text
/app/applet
├── index.html                        # مدخل HTML + Google Fonts + وسوم PWA/iOS
├── metadata.json                     # اسم المتجر وقدرة MAJOR_CAPABILITY_SERVER_SIDE_GEMINI_API
├── package.json                      # الحزم وسكربتات dev/build/start/lint
├── tsconfig.json                     # TypeScript + vite/client + vite-plugin-pwa/client
├── vite.config.ts                    # React + Tailwind v4 + VitePWA + نسخ src/assets
├── server.ts                         # خادم Express v4 + نقطة API /api/walli-ai/search
├── capacitor.config.json             # إعدادات تغليف Android (com.wallistore.app)
├── ANDROID_BUILD_GUIDE.md            # دليل بناء APK / AAB
├── WALLI_STORE_BLUEPRINT.md          # هذا الملف (المواصفات الكاملة)
├── scripts/build-standalone.mjs      # بناء ملف HTML واحد مستقل public/standalone.html
├── public/
│   ├── icon.svg                      # أيقونة المتجر SVG
│   ├── pwa-192x192.png               # أيقونة Android 192x192
│   ├── pwa-512x512.png               # أيقونة Android 512x512
│   ├── pwa-maskable-512x512.png      # أيقونة Android Maskable بهامش أمان
│   ├── apple-touch-icon.png          # أيقونة iOS Safari 180x180
│   ├── standalone.html               # النسخة المستقلة بملف واحد (HTML+CSS+JS)
│   └── assets/aistudio/              # 4 صور PNG مفرّغة مستخدمة في المنتجات
└── src/
    ├── main.tsx                      # نقطة البداية + AppErrorBoundary + تنظيف dev-sw القديم
    ├── index.css                     # Tailwind v4 + خلفية الأوبسيديان والخطوط
    ├── types.ts                      # جميع أنواع TypeScript للمتجر والخلفيات
    ├── App.tsx                       # الهيكل الرئيسي، التنقل، السلة، المفضلة، الطلبات
    ├── hooks/usePWAInstall.ts        # التقاط beforeinstallprompt وكشف iOS / standalone
    ├── data/
    │   ├── storeData.ts              # 103 منتجات + الأقسام + المحافظات + العنوان + resolveAssetUrl
    │   └── wallpapersData.ts         # 6 تصنيفات خلفيات + 12 خلفية OLED
    └── components/
        ├── BrandLogo.tsx             # شعار WALL-i Store
        ├── HeroBanner.tsx            # سلايدر العروض الرئيسي
        ├── CategoryQuickStrip.tsx    # شريط الأقسام السريع
        ├── Showcase3DCarousel.tsx    # شريط العرض الإعلاني ثلاثي الأبعاد 3D
        ├── ProductCard.tsx           # بطاقة المنتج
        ├── ProductMedia.tsx          # عارض صور المنتجات مع fallback SVG
        ├── ProductModal.tsx          # نافذة تفاصيل المنتج والمواصفات والألوان
        ├── CategoriesView.tsx        # تصفح وتصفية جميع المنتجات (103)
        ├── CartView.tsx              # السلة ونموذج إتمام الطلب وإرساله لإنستغرام
        ├── FavoritesView.tsx         # المنتجات المفضلة
        ├── AccountView.tsx           # الحساب والطلبات + عنوان المحل + زر تثبيت التطبيق
        ├── IraqDeliveryBanner.tsx    # بانر التوصيل السريع لكل العراق
        ├── StoreOverlays.tsx         # البحث + الإشعارات + القائمة الجانبية + أسعار التوصيل
        ├── WalliAiModal.tsx          # واجهة مساعد Walli store Ai (Gemini + بحث محلي على file://)
        ├── WallpaperArt.tsx          # عارض الخلفيات + مولّد تحميل PNG بدقة 1080x1920
        ├── WallpapersView.tsx        # معرض وتصنيفات الخلفيات + معاينة شاشة القفل + تحميل
        ├── WallpapersHomeTeaser.tsx  # قسم عرض الخلفيات في الرئيسية
        ├── PWAInstallButton.tsx      # زر تثبيت التطبيق + إرشادات iOS Safari
        └── OfflineIndicator.tsx      # مؤشر انقطاع الاتصال بالإنترنت
```

## 6. مفاتيح التخزين المحلي (`localStorage`)
- `walli_store_cart_v4`: سلة التسوق
- `walli_store_favs_v4`: المنتجات المفضلة
- `walli_store_orders_v4`: سجل الطلبات
- `walli_store_wp_favs_v1`: الخلفيات المحفوظة

## 7. عقد الخادم والذكاء الاصطناعي (`server.ts` — Walli store Ai)
- **المسار:** `POST /api/walli-ai/search`
- **المدخل (JSON):** `{ "query": "وصف المنتج بالعربية أو اللهجة العراقية أو الإنجليزية" }` (غير فارغ، ≤ 300 حرف)
- **النموذج:** `@google/genai` عبر `ai.interactions.create` بموديل `gemini-helium` مع `store: false` و `generation_config: { thinking_level: "low" }`.
- **تقييد الكتالوج:** يتم إرسال كتالوج المتجر فقط (الـ 103 منتجات) ضمن الطلب، ويتم التحقق بعد الرد عبر `productById.has(id)` بحد أقصى 8 منتجات لمنع أي اختراع خارجي.
- **المخرج (JSON):** `{ "reply": "...", "matches": [{ "id": "...", "reason": "..." }] }`
- **الأخطاء:** يعيد `400` للاستعلام الفارغ، `503` إذا كان `GEMINI_API_KEY` غير مضبوط، `429` عند تجاوز الحد، `403` لخطأ صلاحية المفتاح، `502` لأخطاء المزوّد.
- **وضع `file://` المستقل:** داخل `WalliAiModal.tsx` فقط، عند الفتح عبر `file://` بدون خادم، يستخدم بحث مرادفات محلي واضح ومصرّح به (`وضع البحث المحلي داخل الكتالوج — بدون خادم`).

## 8. إعدادات الأداء والتوافق مع النشر (مهم جداً)
- `devOptions: { enabled: false }` داخل `vite-plugin-pwa` أثناء التطوير لمنع تضارب `dev-sw.js` وحدوث `Rate exceeded` في المعاينة.
- في `src/main.tsx`: يتم إلغاء أي `dev-sw.js` قديم على نطاقات `ais-dev-*`.
- في الصفحة الرئيسية (`App.tsx`): يعرض قسم **وصلنا حديثاً** أحدث **8 منتجات فقط** مع زر **عرض جميع المنتجات (103)** لتقليل عدد الصور عند الفتح من 116 إلى 28.
- جميع الصور تمر عبر `resolveAssetUrl(src)` لدعم `http(s)://` و `file://`.
- أبعاد الصور محسّنة (PNG حتى `800x800`، JPG حتى `960x960` أو `1080x1920` للخلفيات) ليبقى `dist/` حوالي **12 MB فقط**.

## 9. أقسام المتجر (`CATEGORIES`)
- `special_offers`: عروض خاصة
- `phones_accessories`: هواتف واكسسوارات
- `home_kitchen`: منزل ومطبخ
- `gaming`: ألعاب
- `electronics`: إلكترونيات

## 10. المحافظات وأسعار التوصيل (`IRAQ_GOVERNORATES` — 18 محافظة)
| ID | المحافظة | الأجرة (IQD) | المدة المتوقعة |
| --- | --- | --- | --- |
| `baghdad` | بغداد | 5,000 | خلال 24 ساعة |
| `basra` | البصرة | 5,000 | 24 - 48 ساعة |
| `erbil` | أربيل | 5,000 | 24 - 48 ساعة |
| `najaf` | النجف الأشرف | 5,000 | 24 ساعة |
| `karbala` | كربلاء المقدسة | 5,000 | 24 ساعة |
| `nineveh` | نينوى (الموصل) | 5,000 | 48 ساعة |
| `sulaymaniyah` | السليمانية | 5,000 | 48 ساعة |
| `babil` | بابل | 5,000 | 24 ساعة |
| `kirkuk` | كركوك | 5,000 | 24 - 48 ساعة |
| `anbar` | الأنبار | 5,000 | 24 - 48 ساعة |
| `dhiqar` | ذي قار | 5,000 | 48 ساعة |
| `diyala` | ديالى | 5,000 | 24 ساعة |
| `wasit` | واسط | 5,000 | 24 - 48 ساعة |
| `maysan` | ميسان | 5,000 | 48 ساعة |
| `muthanna` | المثنى | 5,000 | 48 ساعة |
| `qadisiyyah` | القادسية | 5,000 | 24 - 48 ساعة |
| `saladin` | صلاح الدين | 5,000 | 24 - 48 ساعة |
| `duhok` | دهوك | 5,000 | 48 ساعة |

## 11. بانرات الرئيسية (`BANNER_SLIDES`)
- **slide-1**: كل ما تحتاجه / في مكان واحد → `all` (تسوق الآن) — `/src/assets/images/walli_obsidian_backdrop_1796923562239.jpg`
- **slide-2**: لوح الرسم الرقمي / XP-Pen Deco 01 V3 → `electronics` (عرض المنتج) — `/assets/aistudio/Segment_20261207_015900109_837163e1.png`
- **slide-3**: طابعة ملصقات محمولة / PRT بدون حبر → `electronics` (اطلبها الآن) — `/assets/aistudio/Segment_20261207_200634389_4ddbfe0a.png`
- **slide-4**: يد تحكم J-C PAD / بسعر 10,000 IQD → `gaming` (تصفح الألعاب) — `/assets/aistudio/Segment_20261207_212120428_363b44f4.png`

## 12. تصنيفات الخلفيات (`WALLPAPER_CATEGORIES`) والخلفيات (`WALLPAPERS` — 12)
- `all`: **الكل** (All) — جميع الخلفيات المختارة بدقة عالية
- `nature`: **الطبيعة** (Nature) — جبال وبحيرات وضباب الشفق القطبي
- `space`: **الفضاء** (Space) — سُدم كونية ومجرات وكواكب ليلية
- `cars`: **السيارات** (Cars) — سيارات خارقة بإضاءة ليلية سينمائية
- `abstract`: **تصميمات تجريدية** (Abstract) — خطوط زجاجية وتموّجات داكنة عصرية
- `architecture`: **عمارة ليلية** (Architecture) — ناطحات سحاب وزوايا هندسية حديثة
- `minimal`: **مينيمال OLED** (Minimal OLED) — خلفيات هادئة تحافظ على بطارية الشاشة

| # | ID | الاسم | التصنيف | الدقة | OLED | المصدر |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | `wp-aurora-lake` | بحيرة الشفق القطبي | `nature` | 4K UHD | نعم | `/src/assets/images/wp_nature_aurora_lake_1798030312280.jpg` |
| 2 | `wp-cobalt-nebula` | سديم الكوبالت الحلزوني | `space` | 4K UHD | نعم | `/src/assets/images/wp_space_cobalt_nebula_1798030312521.jpg` |
| 3 | `wp-obsidian-hypercar` | هايبركار ليلية مطفية | `cars` | 4K UHD | نعم | `/src/assets/images/wp_cars_obsidian_hypercar_1798030314120.jpg` |
| 4 | `wp-liquid-obsidian` | أمواج الزجاج السائل | `abstract` | 4K UHD | نعم | `/src/assets/images/wp_abstract_liquid_obsidian_1798030313741.jpg` |
| 5 | `wp-misty-pine-ridge` | قمم الصنوبر والضباب | `nature` | 4K UHD | لا | `/src/assets/images/wp_nature_misty_pine_ridge_1798030314876.jpg` |
| 6 | `wp-glass-monolith` | البرج الزجاجي الليلي | `architecture` | 4K UHD | نعم | `/src/assets/images/wp_arch_glass_monolith_1798030314583.jpg` |
| 7 | `wp-deep-eclipse` | كسوف الفضاء العميق | `space` | HD OLED | نعم | procedural: `deep_eclipse` |
| 8 | `wp-lunar-horizon` | أفق الكوكب الساكن | `minimal` | HD OLED | نعم | procedural: `lunar_horizon` |
| 9 | `wp-midnight-speedlines` | خطوط السرعة الليلية | `cars` | HD OLED | نعم | procedural: `midnight_speedlines` |
| 10 | `wp-carbon-grid-waves` | موجات الكربون الهندسية | `abstract` | HD OLED | نعم | procedural: `carbon_grid_waves` |
| 11 | `wp-obsidian-skyline` | أفق المدينة المعدني | `architecture` | HD OLED | نعم | procedural: `obsidian_skyline` |
| 12 | `wp-pure-oled-dune` | كثبان الظل الصامت | `minimal` | HD OLED | نعم | procedural: `pure_oled_dune` |

## 13. الكتالوج الكامل لجميع المنتجات (`PRODUCTS` — 103 منتج)
| # | ID | الاسم | القسم | السعر (IQD) | الأكثر مبيعاً | مسار الصورة |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | `prt-label-maker` | طابعة ملصقات محمولة PRT | `electronics` | تواصل للسعر | نعم | `/assets/aistudio/Segment_20261207_200634389_4ddbfe0a.png` |
| 2 | `xppen-deco-01-v3` | لوح رسم رقمي XP-Pen Deco 01 V3 | `electronics` | 125,000 | نعم | `/assets/aistudio/Segment_20261207_015900109_837163e1.png` |
| 3 | `electric-ear-washer` | جهاز غسل الأذن الكهربائي | `home_kitchen` | 55,000 | نعم | `/assets/aistudio/Segment_20261207_212105712_56a9bb2c.png` |
| 4 | `jc-pad-controller` | يد تحكم ألعاب J-C PAD (L/R) | `gaming` | 10,000 | نعم | `/assets/aistudio/Segment_20261207_212120428_363b44f4.png` |
| 5 | `curling-iron-ls906` | جهاز تجعيد الشعر الاحترافي LS-906 | `electronics` | 25,000 | لا | `/src/assets/images/cutout_ls906.jpg` |
| 6 | `tymo-ring-comb` | مشط تمليس الشعر TYMO RING | `electronics` | 5,000 | لا | `/src/assets/images/cutout_tymo_ring_exact_1796922363304.jpg` |
| 7 | `hair-styling-comb-410` | فرشاة تصفيف وتجعيد الشعر الحرارية 410°F | `electronics` | 20,000 | لا | `/src/assets/images/cutout_comb_410.jpg` |
| 8 | `wireless-straight-comb` | مشط تمليس الشعر اللاسلكي 200°C | `electronics` | 10,000 | لا | `/src/assets/images/cutout_wireless_comb.jpg` |
| 9 | `parwin-dryer-brush` | فرشاة تجفيف وتصفيف PARWIN PRO | `electronics` | 25,000 | لا | `/src/assets/images/cutout_parwin_brush.jpg` |
| 10 | `olsenmark-curler-omh4064` | مكواة تجعيد السيراميك OLSENMARK OMH4064 | `electronics` | 18,000 | لا | `/src/assets/images/cutout_olsenmark.jpg` |
| 11 | `power-straightener-3in1` | فرشاة تمليس الشعر 3 في 1 (450°F) | `electronics` | 25,000 | لا | `/src/assets/images/cutout_3in1_brush.jpg` |
| 12 | `lookback-lunch-box` | علبة غداء صحية LOOK BACK 1.3 لتر | `home_kitchen` | 10,000 | لا | `/src/assets/images/cutout_lunchbox.jpg` |
| 13 | `parwin-curler-210m` | مكواة تجعيد الشعر PARWIN PRO 210°C | `electronics` | 35,000 | لا | `/src/assets/images/cutout_parwin_210m.jpg` |
| 14 | `tower-rotisserie-grill` | شواية عمودية TOWER 1800W (6 في 1) | `home_kitchen` | 100,000 | لا | `/src/assets/images/isolated_tower_grill_1796917771549.jpg` |
| 15 | `portable-electric-breast-pump` | مضخة حليب كهربائية محمولة | `home_kitchen` | 25,000 | لا | `/src/assets/images/cutout_breast_pump.jpg` |
| 16 | `mns-x09-air-disinfection` | جهاز تعقيم وتنقية الهواء MNS-X09 | `home_kitchen` | 35,000 | لا | `/src/assets/images/cutout_mns_x09_exact_1796922363610.jpg` |
| 17 | `portable-mp3-player` | مشغل صوتيات MP3 محمول (ASP) | `electronics` | 10,000 | لا | `/src/assets/images/cutout_mp3_player.jpg` |
| 18 | `onco-baby-car-mirror` | مرآة مراقبة الطفل للسيارة Onco | `home_kitchen` | تواصل للسعر | لا | `/src/assets/images/cutout_onco_mirror.jpg` |
| 19 | `s80-wireless-charging-station` | محطة شحن لاسلكي 4 في 1 قابلة للطي S80 | `phones_accessories` | 20,000 | لا | `/src/assets/images/cutout_s80_exact_1796922365800.jpg` |
| 20 | `teckwave-massage-pillow` | وسادة مساج وتدليك حرارية TECKWAVE TW-M10 | `home_kitchen` | 25,000 | لا | `/src/assets/images/cutout_teckwave_pillow.jpg` |
| 21 | `osmile-laminator-sl299` | جهاز تغليف حراري وبارد OSMILE A4 | `electronics` | 15,000 | لا | `/src/assets/images/cutout_osmile_laminator.jpg` |
| 22 | `quiqlean-uv-sterilizer` | جهاز تعقيم بالأشعة فوق البنفسجية quiQlean | `phones_accessories` | 8,000 | لا | `/src/assets/images/cutout_quiqlean_uv.jpg` |
| 23 | `goso-massage-patch-pro` | لاصقة المساج الذكية المحمولة GOSO PRO | `electronics` | 15,000 | لا | `/src/assets/images/cutout_goso_patch.jpg` |
| 24 | `hand-pillow-nail-lamp-z29` | مصباح تجفيف الأظافر UV LED مع مسند يد Z29 | `electronics` | 15,000 | لا | `/src/assets/images/cutout_nail_lamp_z29.jpg` |
| 25 | `muximi-nipple-corrector` | جهاز تصحيح وشفط الحلمة الرقمي MUXIMI | `home_kitchen` | تواصل للسعر | لا | `/src/assets/images/cutout_muximi_exact_1796922362784.jpg` |
| 26 | `youha-wearable-breast-pump` | مضخة حليب لاسلكية بدون يدين YOUHA The INs | `home_kitchen` | 35,000 | لا | `/src/assets/images/cutout_youha_pump.jpg` |
| 27 | `kunphy-ultrasonic-cleaner` | جهاز تنظيف بالموجات فوق الصوتية Kunphy | `home_kitchen` | 15,000 | لا | `/src/assets/images/cutout_kunphy_ultrasonic.jpg` |
| 28 | `wireless-charger-3in1-15w` | شاحن لاسلكي سريع 3 في 1 قابل للطي (15W) | `phones_accessories` | تواصل للسعر | لا | `/src/assets/images/cutout_3in1_black_charger.jpg` |
| 29 | `cooling-fan-cf008` | مكيف ومبرد هواء مكتبي محمول CoolingFan CF-008 | `home_kitchen` | تواصل للسعر | لا | `/src/assets/images/cutout_cooling_fan_exact_1796922368886.jpg` |
| 30 | `minhuang-meridians-massager` | جهاز تدليك ومساج ذكي MinHuang | `electronics` | 15,000 | لا | `/src/assets/images/cutout_minhuang_exact_1796922361941.jpg` |
| 31 | `baby-bottle-drying-rack` | ستاند تجفيف رضاعات الأطفال (8 رضاعات) | `home_kitchen` | 6,000 | لا | `/src/assets/images/cutout_drying_rack_1796926835908.jpg` |
| 32 | `active-era-air-bed-king` | سرير هوائي فاخر Active Era (قياس كينغ) | `home_kitchen` | 60,000 | لا | `/src/assets/images/cutout_active_era_bed_1796926834320.jpg` |
| 33 | `vacuum-food-bag-pump` | مضخة شفط الهواء الكهربائية لأكياس حفظ الطعام | `home_kitchen` | 5,000 | لا | `/src/assets/images/cutout_vacuum_pump_food.jpg` |
| 34 | `proficook-toaster-pc-ta-1073` | محمصة خبز ستانلس ستيل ProfiCook PC-TA 1073 | `home_kitchen` | تواصل للسعر | لا | `/src/assets/images/cutout_proficook_toaster_1073.jpg` |
| 35 | `clatronic-coffee-maker-titanium` | ماكينة تحضير القهوة Clatronic Titanium (1.5 لتر) | `home_kitchen` | 30,000 | لا | `/src/assets/images/cutout_clatronic_coffee_1796926838112.jpg` |
| 36 | `proficook-beef-steaker-1178` | شواية ستيك بالغاز 800°C ProfiCook PC-GBS 1178 | `home_kitchen` | 60,000 | لا | `/src/assets/images/cutout_profisteaker_gbs1178_1796926836136.jpg` |
| 37 | `ultramaxx-nutritional-extractor` | خلاط وعصارة الفواكه والخضار Ultramaxx | `home_kitchen` | 25,000 | لا | `/src/assets/images/cutout_ultramaxx_extractor_1796926839086.jpg` |
| 38 | `honzhan-in-car-vents-mount` | حامل هاتف للسيارة لفتحات التكييف Honzhan QXS002 | `phones_accessories` | تواصل للسعر | لا | `/src/assets/images/cutout_honzhan_car_mount.jpg` |
| 39 | `normann-copenhagen-geo-thermos` | ترمس حافظ للحرارة والبرودة normann Geo 1 لتر | `home_kitchen` | تواصل للسعر | لا | `/src/assets/images/cutout_normann_geo_thermos.jpg` |
| 40 | `baby-nail-trimmer-td288` | مبرد ومقلم أظافر الأطفال الكهربائي TD-288 | `home_kitchen` | تواصل للسعر | لا | `/src/assets/images/cutout_baby_nail_trimmer.jpg` |
| 41 | `mini-keyboard-k1000` | كيبورد ميني نحيف K-1000 (Mac + PC) | `electronics` | 6,000 | لا | `/src/assets/images/cutout_mini_keyboard_k1000.jpg` |
| 42 | `led-digital-folding-fan` | مروحة محمولة قابلة للطي بشاشة LED رقمية | `home_kitchen` | 5,000 | لا | `/src/assets/images/cutout_led_folding_fan.jpg` |
| 43 | `desktop-water-dispenser-pump` | موزع ومضخة ماء مكتبية كهربائية أوتوماتيكية | `home_kitchen` | 10,000 | لا | `/src/assets/images/cutout_desktop_water_pump.jpg` |
| 44 | `pet-spray-massage-brush` | فرشاة مساج وبخار للحيوانات الأليفة PET BRUSH | `home_kitchen` | 3,000 | لا | `/src/assets/images/cutout_pet_spray_brush.jpg` |
| 45 | `cylinder-bluetooth-speaker` | سبيكر بلوتوث أسطواني محمول بصوت نقي | `electronics` | تواصل للسعر | لا | `/src/assets/images/cutout_cylinder_bt_speaker.jpg` |
| 46 | `wireless-mini-keyboard-mouse-combo` | طقم كيبورد وماوس لاسلكي ميني (عربي + إنجليزي) | `electronics` | 20,000 | لا | `/src/assets/images/cutout_wireless_kbd_combo.jpg` |
| 47 | `uyang-fruit-facial-mask-maker` | جهاز صنع ماسكات الوجه من الفواكه UYANG | `electronics` | 38,000 | لا | `/src/assets/images/cutout_uyang_mask_maker.jpg` |
| 48 | `mesh-nebulizer-ys31` | جهاز استنشاق وبخار طبي محمول Mesh Nebulizer YS31 | `home_kitchen` | 15,000 | لا | `/src/assets/images/cutout_nebulizer_ys31.jpg` |
| 49 | `baby-bottle-heating-jacket-42c` | غطاء تسخين رضاعة الأطفال الرقمي 42°C (USB) | `home_kitchen` | 10,000 | لا | `/src/assets/images/cutout_baby_bottle_warmer.jpg` |
| 50 | `shoe-slots-organizer` | منظم أحذية مزدوج موفر للمساحة Shoe Slots | `home_kitchen` | 5,000 | لا | `/src/assets/images/cutout_shoe_slots_organizer.jpg` |
| 51 | `maxxmee-chop-n-slice-plus` | قطاعة ومفرمة خضروات يدوية MAXXMEE Plus | `home_kitchen` | تواصل للسعر | لا | `/src/assets/images/cutout_maxxmee_chopper.jpg` |
| 52 | `pokeball-ultrasonic-dishwasher` | غسالة صحون وفواكه بالموجات فوق الصوتية Poke Ball | `home_kitchen` | 8,000 | لا | `/src/assets/images/cutout_pokeball_washer.jpg` |
| 53 | `trzlife-desktop-vacuum-cleaner` | مكنسة مكتبية صغيرة قابلة للشحن TRZLIFE | `home_kitchen` | 6,000 | لا | `/src/assets/images/cutout_trzlife_vacuum.jpg` |
| 54 | `smart-wireless-keyboard-10m` | كيبورد لاسلكي ذكي نحيف 10M Wireless | `electronics` | تواصل للسعر | لا | `/src/assets/images/cutout_10m_wireless_kbd.jpg` |
| 55 | `benq-ms500-plus-projector` | جهاز عرض بروجكتر رقمي BenQ MS500+ (3D Ready) | `electronics` | 25,000 | لا | `/src/assets/images/cutout_benq_ms500_projector.jpg` |
| 56 | `obi-lighting-vena-spotlight` | إضاءة سبوت لايت جدارية وسقفية LED OBI Vena | `home_kitchen` | 10,000 | لا | `/src/assets/images/cutout_obi_vena_spotlight.jpg` |
| 57 | `obi-lighting-cento-12a-outdoor` | إنارة جدارية خارجية LED برقم المنزل OBI Cento 12a | `home_kitchen` | 16,000 | لا | `/src/assets/images/cutout_obi_cento_12a.jpg` |
| 58 | `mesh-nebulizer-jsl-w302` | جهاز استنشاق وبخار طبي محمول Mesh Nebulizer JSL-W302 | `home_kitchen` | تواصل للسعر | لا | `/src/assets/images/cutout_nebulizer_jsl_w302.jpg` |
| 59 | `smart-sweeper-xm30` | مكنسة روبوت ذكية مدمجة SMART SWEEPER XM30 | `home_kitchen` | تواصل للسعر | لا | `/src/assets/images/cutout_smart_sweeper_xm30.jpg` |
| 60 | `garment-steamer-sc618` | مكواة بخار عمودية احترافية SC-618 بقوة 2000W | `home_kitchen` | تواصل للسعر | لا | `/src/assets/images/cutout_garment_steamer_sc618.jpg` |
| 61 | `fly-repellent-fan-2pack` | مروحة طرد الذباب والحشرات للطاولات (عبوة قطعتين) | `home_kitchen` | 7,000 | لا | `/src/assets/images/cutout_fly_repellent_fan.jpg` |
| 62 | `diamond-oil-pot-dispenser` | وعاء وموزع زيت زجاجي فاخر DIAMOND OIL POT | `home_kitchen` | 3,000 | لا | `/src/assets/images/cutout_diamond_oil_pot.jpg` |
| 63 | `vraiko-lily-neck-face-massager` | جهاز شد وتدليك الرقبة والوجه VRAIKO (The Lily Collections) | `electronics` | 30,000 | لا | `/src/assets/images/cutout_vraiko_massager_1796949428788.jpg` |
| 64 | `smart-table-water-dispenser` | موزع ماء ذكي للطاولة والمكتب Smart Table Water Dispenser | `home_kitchen` | 12,000 | لا | `/src/assets/images/cutout_smart_table_dispenser_1796949429472.jpg` |
| 65 | `mesh-nebulizer-usb-onekey` | جهاز بخار واستنشاق محمول بالموجات الدقيقة Mesh Nebulizer (USB) | `home_kitchen` | 20,000 | لا | `/src/assets/images/cutout_mesh_nebulizer_20k_1796949430608.jpg` |
| 66 | `ipl-wrinkles-instrument-es1081` | جهاز تقليل التجاعيد وشد الوجه بالضوء النبضي ES-1081 | `electronics` | 20,000 | لا | `/src/assets/images/cutout_ipl_wrinkles_es1081_1796949430540.jpg` |
| 67 | `moxcio-wifi-smart-plug-2pack` | قابس ومقبس ذكي واي فاي Moxcio (قطعتين) | `electronics` | 8,000 | لا | `/src/assets/images/cutout_moxcio_smart_plugs.jpg` |
| 68 | `ziqing-wrist-bp-monitor` | جهاز قياس ضغط الدم الرقمي للمعصم ziqing | `home_kitchen` | تواصل للسعر | لا | `/src/assets/images/cutout_ziqing_bp_monitor.jpg` |
| 69 | `n64-wii-to-hdmi-converter` | محول ألعاب كلاسيكية إلى HDMI (N64 / Wii / SNES) | `gaming` | 8,000 | لا | `/src/assets/images/cutout_n64_wii_hdmi.jpg` |
| 70 | `devia-smart-sport-earphone-em019` | سماعة بلوتوث رياضية ذكية DEVIA EM019 | `phones_accessories` | تواصل للسعر | لا | `/src/assets/images/cutout_devia_em019_earphone.jpg` |
| 71 | `elago-classic-apple-pencil-case` | كفر سيليكون كلاسيكي لقلم آبل (الجيل الثاني) elago | `phones_accessories` | 10,000 | لا | `/src/assets/images/cutout_elago_pencil_case.jpg` |
| 72 | `stained-glass-ceiling-fan-lamp` | مروحة سقف مع ثريا إضاءة زجاجية وريموت تحكم | `home_kitchen` | 5,000 | لا | `/src/assets/images/cutout_ceiling_fan_lamp.jpg` |
| 73 | `android-auto-wireless-adapter` | محول أندرويد أوتو اللاسلكي للسيارة Android Auto | `electronics` | تواصل للسعر | لا | `/src/assets/images/cutout_android_auto_adapter.jpg` |
| 74 | `ev-charger-adapter-tsl-j1772` | محول شحن السيارات الكهربائية TSL إلى J1772 (60A) | `electronics` | 15,000 | لا | `/src/assets/images/cutout_ev_adapter_tsl_j1772.jpg` |
| 75 | `levitural-anti-cellulite-roller` | أداة تدليك وتنحيف الجسم بالبكرة المزدوجة Levitural | `home_kitchen` | 5,000 | لا | `/src/assets/images/cutout_levitural_roller_massager.jpg` |
| 76 | `dobe-quest3-charging-dock-oq3` | قاعدة شحن لنظارة ومقابض Meta Quest 3 من DOBE | `gaming` | 35,000 | لا | `/src/assets/images/cutout_dobe_oq3_charging_dock.jpg` |
| 77 | `m4-4096-active-stylus-pen` | قلم لمس رقمي ذكي بدقة 4096 مستوى (M4-4096 Pen) | `phones_accessories` | تواصل للسعر | لا | `/src/assets/images/cutout_m4_4096_stylus_pen.jpg` |
| 78 | `moes-006-smart-thermostat` | منظم حرارة ذكي باللمس واي فاي Moes 006 Series | `electronics` | تواصل للسعر | لا | `/src/assets/images/cutout_moes_smart_thermostat.jpg` |
| 79 | `moxcio-smart-curtain-switch` | مفتاح ستائر ذكي باللمس واي فاي Moxcio | `electronics` | 10,000 | لا | `/src/assets/images/cutout_moxcio_curtain_switch.jpg` |
| 80 | `digital-hanging-luggage-scale` | ميزان حقائب وسفر رقمي محمول حتى 50 كغم | `home_kitchen` | تواصل للسعر | لا | `/src/assets/images/cutout_digital_luggage_scale.jpg` |
| 81 | `white-active-stylus-pen` | قلم لمس إلكتروني نشط للآيباد والتابلت (أبيض) | `phones_accessories` | تواصل للسعر | لا | `/src/assets/images/cutout_white_active_stylus_pen.jpg` |
| 82 | `new-environment-uv-mosquito-lamp` | صاعق ومصيدة البعوض والحشرات بالأشعة UV | `home_kitchen` | 6,000 | لا | `/src/assets/images/cutout_uv_mosquito_trap_lamp.jpg` |
| 83 | `x9-visualizable-smart-doorbell` | جرس باب ذكي بكاميرا مراقبة X9 Visualizable Smart Doorbell | `electronics` | 23,000 | لا | `/src/assets/images/cutout_x9_smart_doorbell.jpg` |
| 84 | `r6-livestreaming-ring-light-stand` | ستاند تصوير وبث مباشر مع إضاءة دائرية R6 Livestreaming Kit | `phones_accessories` | 12,000 | لا | `/src/assets/images/cutout_r6_ring_light_stand.jpg` |
| 85 | `ugreen-18w-uk-fast-charger` | شاحن جداري سريع يوغرين UGREEN 18W QC 3.0 (فيشة ثلاثية) | `phones_accessories` | 15,000 | نعم | `/src/assets/images/cutout_ugreen_18w_charger.jpg` |
| 86 | `sureflap-microchip-cat-flap` | باب ذكي للقطط بشريحة التعريف SURE FLAP Microchip Cat Flap | `home_kitchen` | 6,000 | لا | `/src/assets/images/cutout_sureflap_cat_flap.jpg` |
| 87 | `mirascreen-e9-wireless-receiver` | قطعة عرض شاشة الهاتف على التلفاز لاسلكياً MiraScreen E9 | `electronics` | 25,000 | لا | `/src/assets/images/cutout_mirascreen_e9_receiver.jpg` |
| 88 | `digital-water-timer-2outlet` | مؤقت ري الحدائق الرقمي بمخرجين مستقلين 2-Outlet Water Timer | `home_kitchen` | 15,000 | لا | `/src/assets/images/cutout_water_timer_2outlet.jpg` |
| 89 | `ugreen-25g-usb-ethernet-adapter` | محول شبكة UGREEN USB-A إلى RJ45 بسرعة 2.5G جيجابت | `electronics` | 8,000 | نعم | `/src/assets/images/cutout_ugreen_25g_ethernet.jpg` |
| 90 | `folding-frog-potty-seat` | مقعد تدريب أطفال قابل للطي على شكل ضفدع Folding Potty Seat | `home_kitchen` | 3,000 | لا | `/src/assets/images/cutout_folding_frog_potty_seat.jpg` |
| 91 | `mb1002-automatic-bubble-machine` | جهاز صانع الفقاعات التلقائي الكهربائي MB1002 Bubble Machine | `gaming` | 25,000 | لا | `/src/assets/images/cutout_mb1002_bubble_machine.jpg` |
| 92 | `kids-toy-kitchen-mixer-yh129` | لعبة خلاط المطبخ التفاعلي للأطفال مع وعاء شفاف (YH129-6CE) | `gaming` | 10,000 | لا | `/src/assets/images/cutout_toy_kitchen_mixer.jpg` |
| 93 | `turbothrust-saw-x10-tool` | منشار القطع والتجديد الدوار السريع TURBOTHRUST SAW X10 | `home_kitchen` | 35,000 | لا | `/src/assets/images/cutout_turbothrust_saw_x10.jpg` |
| 94 | `ftools-350w-jig-saw-hfjs06a` | منشار أركت كهربائي F Tools بقدرة 350 واط (HF-JS06A-55) | `home_kitchen` | 35,000 | لا | `/src/assets/images/cutout_ftools_jigsaw_350w.jpg` |
| 95 | `hot-air-comb-5in1-styler` | مصفف ومجفف الشعر الحراري 5 في 1 Multifunctional Hot Air Comb | `electronics` | 25,000 | نعم | `/src/assets/images/cutout_hot_air_comb_5in1.jpg` |
| 96 | `easymaxx-tube-racer-car` | سيارة السباق المضيئة داخل الأنابيب EASYmaxx Tube Racer | `gaming` | تواصل للسعر | لا | `/src/assets/images/cutout_easymaxx_tube_racer.jpg` |
| 97 | `fangzuan-quick-push-blue` | لعبة الفقاعات الإلكترونية السريعة FangZuan Quick Push (أزرق) | `gaming` | 6,000 | لا | `/src/assets/images/cutout_quick_push_blue.jpg` |
| 98 | `gardenline-watering-computer-2outlet` | حاسوب ري الحدائق الرقمي بمخرجين GARDENLINE Bewässerungscomputer | `home_kitchen` | 15,000 | لا | `/src/assets/images/cutout_gardenline_watering_computer.jpg` |
| 99 | `tuosiqi-cat-puzzle-console` | لعبة التحدي والألغاز الإلكترونية بشكل قطة tuosiqi Puzzle Machine | `gaming` | 6,000 | لا | `/src/assets/images/cutout_tuosiqi_cat_puzzle.jpg` |
| 100 | `belavi-led-lantern-station` | فانوس LED لاسلكي متعدد الألوان مع قاعدة شحن belavi | `home_kitchen` | 10,000 | لا | `/src/assets/images/cutout_belavi_led_lantern.jpg` |
| 101 | `fast-push-astronaut-console` | لعبة الكونسول الإلكترونية رائد الفضاء FAST PUSH Game Console | `gaming` | 6,000 | لا | `/src/assets/images/cutout_fast_push_astronaut.jpg` |
| 102 | `boxiki-kids-funphone-toy` | هاتف التعليم الذكي للأطفال Boxiki Kids FunPhone | `gaming` | 5,000 | لا | `/src/assets/images/cutout_boxiki_funphone.jpg` |
| 103 | `pin-art-3d-sculpture-board` | لوح منحوتة الدبابيس ثلاثية الأبعاد 3D Pin Art | `gaming` | تواصل للسعر | لا | `/src/assets/images/cutout_pin_art_3d_board.jpg` |

## 14. أوامر التشغيل والبناء والتحويل إلى أندرويد
```bash
# 1. تثبيت الحزم
npm install

# 2. تشغيل بيئة التطوير (Express + Vite على المنفذ 3000)
npm run dev

# 3. فحص TypeScript والبناء للإنتاج
npm run lint && npm run build

# 4. تشغيل نسخة الإنتاج
NODE_ENV=production npm start

# 5. توليد نسخة HTML واحدة مستقلة (public/standalone.html)
node scripts/build-standalone.mjs

# 6. تحويل المشروع إلى تطبيق Android (بعد رفعه إلى حاسوبك)
npm install @capacitor/core @capacitor/cli @capacitor/android
npx cap add android && npx cap sync android && npx cap open android
```

## 15. ملاحظة حول الكود المصدري الكامل
للحصول على كل ملفات الكود المصدرية كاملة مع الصور الجاهزة للبناء الفوري، استخدم **GitHub** أو **Remix** داخل المنصة.