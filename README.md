# OSS

تطبيق HSE (PWA) كيتنشر بـ GitHub Pages من الفرع `main`.

## فين كاين الكود

| فين | شنو فيه |
|---|---|
| `src/index.html` | الهيكل ديال الصفحة (HTML) مع لائحة ديال الملفات اللي كيتزادو فيه بالترتيب (`<!-- include … -->`) |
| `src/styles.css` | كاع الـ CSS |
| `src/js/NN-*.js` | الـ JavaScript مقسوم على حساب الأقسام (`/* ===== … ===== */`). الرقم كيعطي الترتيب |
| `src/loader.html` | الصفحة الصغيرة اللي كتفك الضغط وكتحل التطبيق (`{{BLOB}}` = الكود مضغوط) |
| `index.html` | **مبني أوتوماتيكيا** من `src/` (gzip + base64). ماشي خاصك تبدلو بيديك |
| `sw.js` | الـ service worker. رقم `hse-cache-vNNN` كيطلع بوحدو ملي كيتبنى `index.html` جديد، ومعاه `BUILD` ديال التطبيق (نفس الرقم) |
| `chess/` | الشطرنج: محرك Stockfish (stockfish.js 10.0.2، رخصة GPL v3، [الكود](https://github.com/niklasf/stockfish.js)) و3500 تمرين من [قاعدة Lichess](https://database.lichess.org/) (رخصة CC0) |
| `tests/` | التجارب (`node tests/run.mjs`) |
| `tools/` | `build.mjs` (src → index.html)، `split.mjs` (index.html → src)، `sync.mjs` (للـ GitHub Action) |

## كيفاش تبدل شي حاجة

**الطريقة العادية (من التيليفون):** حل الملف فـ `src/` على GitHub، بدل، دير Commit على `main`.
فـ دقيقتين تقريبا الـ GitHub Action (`.github/workflows/oss.yml`) كيبني `index.html`، كيطلع الرقم ديال `sw.js`، كيدوز التجارب، ومن بعد كيسجل. إلا شي تجربة طاحت، ما كيتسجل والو والموقع كيبقى كيف كان (كتوصلك إيمايل بعلامة حمرا ❌).

**إلا عندك `index.html` كامل جديد** (مثلا من شي محادثة): رفعو كيف ديما بـ "Add files via upload". الـ Action كيقسمو بوحدو فـ `src/`. ما تبدلش `src/` و`index.html` فنفس الـ commit.

## على الحاسوب (اختياري)

```
node tools/build.mjs          # src/ → index.html
node tools/build.mjs --check  # واش index.html مطابق لـ src/ ؟
node tools/split.mjs          # index.html → src/
npm install && npx playwright install chromium && node tests/run.mjs
```
