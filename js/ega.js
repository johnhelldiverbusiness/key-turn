// A 640 x 350 EGA screen: 16 colours, the ROM font, no smoothing. Everything on it is drawn by hand from these few calls.
export const C = { black: '#000000', blue: '#0000aa', green: '#00aa00', cyan: '#00aaaa', red: '#aa0000', brown: '#aa5500', grey: '#aaaaaa', dark: '#555555', lblue: '#5555ff', lgreen: '#55ff55', lcyan: '#55ffff', lred: '#ff5555', yellow: '#ffff55', white: '#ffffff' };
export async function screen(canvas) {
  const g = canvas.getContext('2d'); g.imageSmoothingEnabled = false; await document.fonts.load('14px "IBM EGA"'); await document.fonts.ready;
  // the font as pixels: drawn once, every pixel made fully on or fully off, then coloured
  const base = document.createElement('canvas'); base.width = 96 * 8; base.height = 14; const b = base.getContext('2d', { willReadFrequently: true }); b.font = '14px "IBM EGA"'; b.textBaseline = 'alphabetic'; b.fillStyle = '#fff';
  for (let i = 0; i < 96; i++) b.fillText(String.fromCharCode(32 + i), i * 8, 11);
  const bits = b.getImageData(0, 0, base.width, 14), sheets = {};
  const sheet = (col) => sheets[col] ??= (() => { const c = document.createElement('canvas'); c.width = base.width; c.height = 14; const x = c.getContext('2d'), d = x.createImageData(c.width, 14), v = [1, 3, 5].map((k) => parseInt(col.slice(k, k + 2), 16)); for (let i = 0; i < d.data.length; i += 4) if (bits.data[i + 3] > 110) d.data.set([...v, 255], i); x.putImageData(d, 0, 0); return c; })();
  const s = {
    g, hits: [],
    text(x, y, t, col = C.grey, k = 1) { const f = sheet(col); t = String(t); for (let i = 0; i < t.length; i++) { const n = t.charCodeAt(i) - 32; if (n > 0 && n < 96) g.drawImage(f, n * 8, 0, 8, 14, x + i * 8 * k, y, 8 * k, 14 * k); } },
    mid(x, w, y, t, col, k = 1) { s.text(Math.round(x + (w - t.length * 8 * k) / 2), y, t, col, k); },
    fill(x, y, w, h, col) { g.fillStyle = col; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); },
    box(x, y, w, h, col = C.grey, bg) { if (bg) s.fill(x, y, w, h, bg); s.fill(x, y, w, 1, col); s.fill(x, y + h - 1, w, 1, col); s.fill(x, y, 1, h, col); s.fill(x + w - 1, y, 1, h, col); },
    line(x0, y0, x1, y1, col) { x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1); g.fillStyle = col; const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1; let e = dx + dy; for (;;) { g.fillRect(x0, y0, 1, 1); if (x0 === x1 && y0 === y1) break; const k = 2 * e; if (k >= dy) { e += dy; x0 += sx; } if (k <= dx) { e += dx; y0 += sy; } } },
    arc(cx, cy, r, a0, a1, col) { g.fillStyle = col; const n = Math.ceil(r * Math.abs(a1 - a0) * 1.5); for (let i = 0; i <= n; i++) { const a = a0 + ((a1 - a0) * i) / n; g.fillRect(Math.round(cx + r * Math.cos(a)), Math.round(cy + r * Math.sin(a)), 1, 1); } },
    disc(cx, cy, r, col) { g.fillStyle = col; for (let y = -r; y <= r; y++) { const w = Math.floor(Math.sqrt(r * r - y * y)); g.fillRect(cx - w, cy + y, 2 * w + 1, 1); } },
    dots(x, y, w, h, col, k = 0) { g.fillStyle = col; for (let j = 0; j < h; j++) for (let i = (j + k) % 2; i < w; i += 2) g.fillRect(x + i, y + j, 1, 1); },
    hit(x, y, w, h, id, run) { s.hits.push({ x, y, w, h, id, run }); },
  };
  return s;
}
