/**
 * Flakon rasmlarining oq fonini olib tashlab, shaffof PNG qiladi.
 *
 * Ishga tushirish:  node seed/remove-bg.js   (download-images.sh o'zi chaqiradi)
 *
 * Usul: rasm chetidan boshlab "oq va rangsiz" piksellarni to'ldirib (flood fill) boramiz.
 * Faqat chetga ulangan oq joylar o'chadi, shisha ichidagi oq yaltirashlar qoladi.
 *
 * Tiniq shishali flakonlarda bu usul chetlarini yeb qo'yadi (shisha ham oq). Ular uchun
 * seed/outlines.json da flakon chizig'i bor: [x, y] nuqtalar, rasmga nisbatan foizda.
 */
const fs = require("fs");
const path = require("path");
const sharp = require("sharp");

const DIR = path.join(__dirname, "images");
const OUTLINES = JSON.parse(fs.readFileSync(path.join(__dirname, "outlines.json"), "utf8"));

// Chizig'i ma'lum flakon: chiziq ichini to'liq qoldirib, tashqarisini kesamiz
async function cutByOutline(file, outline) {
  const { width: w, height: h } = await sharp(file).metadata();
  const points = outline.map(([x, y]) => [(x / 100) * w, (y / 100) * h]);
  const xs = points.map((p) => p[0]);
  const ys = points.map((p) => p[1]);
  const left = Math.floor(Math.min(...xs));
  const top = Math.floor(Math.min(...ys));
  const mask = `<svg width="${w}" height="${h}"><polygon points="${points.map((p) => p.join(",")).join(" ")}" stroke-linejoin="round" fill="#fff"/></svg>`;

  // sharp bitta zanjirda avval kesib, keyin composite qiladi, shuning uchun ikki bosqich
  const cut = await sharp(file)
    .ensureAlpha()
    .composite([{ input: Buffer.from(mask), blend: "dest-in" }])
    .png()
    .toBuffer();
  const out = file.replace(/\.jpg$/, ".png");
  await sharp(cut)
    .extract({ left, top, width: Math.min(w, Math.ceil(Math.max(...xs))) - left, height: Math.min(h, Math.ceil(Math.max(...ys))) - top })
    .resize({ height: 1000, withoutEnlargement: true })
    .png({ compressionLevel: 9 })
    .toFile(out);
  return out;
}

async function removeBackground(file) {
  const { data, info } = await sharp(file).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: w, height: h } = info;
  const n = w * h;

  // fon rangi: to'rt burchakning o'rtachasi (oq yoki och kulrang bo'lishi mumkin)
  const corners = [0, w - 1, (h - 1) * w, n - 1];
  const bgColor = [0, 1, 2].map((c) => corners.reduce((sum, i) => sum + data[i * 3 + c], 0) / 4);

  // fon nomzodi: oq (min >= 236, rangsiz) yoki burchak rangiga yaqin
  const cand = new Uint8Array(n);
  const minv = new Uint8Array(n);
  for (let i = 0; i < n; i++) {
    const r = data[i * 3], g = data[i * 3 + 1], b = data[i * 3 + 2];
    const mn = Math.min(r, g, b), mx = Math.max(r, g, b);
    minv[i] = mn;
    const nearBg = Math.hypot(r - bgColor[0], g - bgColor[1], b - bgColor[2]) < 28;
    cand[i] = (mn >= 236 && mx - mn <= 22) || nearBg ? 1 : 0;
  }

  // chetdan flood fill
  const bg = new Uint8Array(n);
  const stack = [];
  const push = (i) => { if (cand[i] && !bg[i]) { bg[i] = 1; stack.push(i); } };
  for (let x = 0; x < w; x++) { push(x); push((h - 1) * w + x); }
  for (let y = 0; y < h; y++) { push(y * w); push(y * w + w - 1); }
  while (stack.length) {
    const i = stack.pop(), x = i % w, y = (i / w) | 0;
    if (x > 0) push(i - 1);
    if (x < w - 1) push(i + 1);
    if (y > 0) push(i - w);
    if (y < h - 1) push(i + w);
  }

  // alpha: fon 0, fon yonidagi oqish chetlar yarim shaffof
  const rgba = Buffer.alloc(n * 4);
  let x0 = w, y0 = h, x1 = 0, y1 = 0;
  for (let i = 0; i < n; i++) {
    const x = i % w, y = (i / w) | 0;
    let a = bg[i] ? 0 : 255;
    if (!bg[i]) {
      const nearBg =
        (x > 0 && bg[i - 1]) || (x < w - 1 && bg[i + 1]) || (y > 0 && bg[i - w]) || (y < h - 1 && bg[i + w]);
      if (nearBg) a = Math.round(Math.min(1, Math.max(0, (255 - minv[i]) / 55)) * 255);
    }
    rgba[i * 4] = data[i * 3];
    rgba[i * 4 + 1] = data[i * 3 + 1];
    rgba[i * 4 + 2] = data[i * 3 + 2];
    rgba[i * 4 + 3] = a;
    if (a > 8) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  }

  const out = file.replace(/\.jpg$/, ".png");
  await sharp(rgba, { raw: { width: w, height: h, channels: 4 } })
    .extract({ left: x0, top: y0, width: x1 - x0 + 1, height: y1 - y0 + 1 })
    .resize({ height: 1000, withoutEnlargement: true })
    .png({ compressionLevel: 9 })
    .toFile(out);
  return out;
}

(async () => {
  const files = fs.readdirSync(DIR).filter((f) => f.endsWith(".jpg"));
  for (const f of files) {
    const outline = OUTLINES[path.basename(f, ".jpg")];
    const file = path.join(DIR, f);
    const out = outline ? await cutByOutline(file, outline) : await removeBackground(file);
    console.log(`  ✓ ${path.basename(out)}`);
  }
  console.log(`Fon olib tashlandi: ${files.length} ta rasm.`);
})();
