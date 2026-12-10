/**
 * Membuat ikon Arus (PNG) dari bentuk blok warna DESIGN.md, tanpa dependensi.
 * Jalankan: node scripts/make-icons.mjs  → menulis ke assets/images/.
 */
import { writeFileSync } from 'node:fs';
import { deflateSync } from 'node:zlib';

const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const C = { bg: hex('#ffe8d6'), olive: hex('#6b705c'), terracotta: hex('#cb997e'), income: hex('#7e9a63'), white: [255, 255, 255] };

function crc32(buf) {
  let c, crc = 0xffffffff;
  for (let n = 0; n < buf.length; n++) {
    c = (crc ^ buf[n]) & 0xff;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    crc = (crc >>> 8) ^ c;
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function png(w, h, rgba) {
  const chunk = (type, data) => {
    const len = Buffer.alloc(4);
    len.writeUInt32BE(data.length);
    const td = Buffer.concat([Buffer.from(type), data]);
    const crc = Buffer.alloc(4);
    crc.writeUInt32BE(crc32(td));
    return Buffer.concat([len, td, crc]);
  };
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0);
  ihdr.writeUInt32BE(h, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  const raw = Buffer.alloc((w * 4 + 1) * h);
  for (let y = 0; y < h; y++) {
    raw[y * (w * 4 + 1)] = 0;
    rgba.copy(raw, y * (w * 4 + 1) + 1, y * w * 4, (y + 1) * w * 4);
  }
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
}

// Bentuk dalam koordinat 0..1 (relatif terhadap area gambar).
const roundRect = (x0, y0, x1, y1, r) => (x, y) => {
  const cx = Math.max(x0 + r, Math.min(x, x1 - r));
  const cy = Math.max(y0 + r, Math.min(y, y1 - r));
  return (x - cx) ** 2 + (y - cy) ** 2 <= r * r && x >= x0 && x <= x1 && y >= y0 && y <= y1;
};
const circle = (cx, cy, r) => (x, y) => (x - cx) ** 2 + (y - cy) ** 2 <= r * r;

/** Tanda Arus: slab olive, cakram terracotta, pil hijau — sesuai ilustrasi onboarding. */
function mark(scale = 1, offset = 0) {
  const t = (v) => offset + v * scale;
  return [
    { shape: roundRect(t(0.18), t(0.36), t(0.66), t(0.7), 0.07 * scale), color: 'olive' },
    { shape: circle(t(0.66), t(0.36), 0.17 * scale), color: 'terracotta' },
    { shape: roundRect(t(0.3), t(0.76), t(0.82), t(0.83), 0.035 * scale), color: 'income' },
  ];
}

function render(size, { background, layers, mono = false }) {
  const buf = Buffer.alloc(size * size * 4);
  const SS = 4;
  for (let py = 0; py < size; py++) {
    for (let px = 0; px < size; px++) {
      let r = 0, g = 0, b = 0, a = 0;
      for (let sy = 0; sy < SS; sy++) {
        for (let sx = 0; sx < SS; sx++) {
          const x = (px + (sx + 0.5) / SS) / size;
          const y = (py + (sy + 0.5) / SS) / size;
          let col = background ? C[background] : null;
          for (const l of layers) if (l.shape(x, y)) col = mono ? C.white : C[l.color];
          if (col) {
            r += col[0];
            g += col[1];
            b += col[2];
            a += 255;
          }
        }
      }
      const n = SS * SS;
      const i = (py * size + px) * 4;
      const cov = a / 255;
      buf[i] = cov ? Math.round(r / cov) : 0;
      buf[i + 1] = cov ? Math.round(g / cov) : 0;
      buf[i + 2] = cov ? Math.round(b / cov) : 0;
      buf[i + 3] = Math.round(a / n);
    }
  }
  return png(size, size, buf);
}

const out = 'assets/images/';
// Ikon penuh (dipakai juga sebagai fallback): latar krem.
writeFileSync(out + 'icon.png', render(1024, { background: 'bg', layers: mark(0.8, 0.1) }));
// Adaptive icon: foreground di zona aman 66% tengah.
writeFileSync(out + 'android-icon-foreground.png', render(1024, { layers: mark(0.56, 0.22) }));
writeFileSync(out + 'android-icon-background.png', render(1024, { background: 'bg', layers: [] }));
writeFileSync(out + 'android-icon-monochrome.png', render(1024, { layers: mark(0.56, 0.22), mono: true }));
// Splash: tanda saja di atas latar transparan (warna latar dari app.json).
writeFileSync(out + 'splash-icon.png', render(512, { layers: mark(1, 0) }));
writeFileSync(out + 'favicon.png', render(64, { background: 'bg', layers: mark(0.8, 0.1) }));
console.log('Ikon dibuat di', out);
