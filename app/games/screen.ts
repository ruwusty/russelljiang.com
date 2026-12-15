// what the two canvas games share: one screen of the handheld, 256x192, shown
// at two css pixels each (.game-screen in ds.css)
export const W = 256;
export const H = 192;

/** where on the screen a pointer is, in the screen's own pixels */
export function at(e: React.PointerEvent): [number, number] {
  const r = e.currentTarget.getBoundingClientRect();
  return [((e.clientX - r.left) * W) / r.width, ((e.clientY - r.top) * H) / r.height];
}

export type Ctx = CanvasRenderingContext2D;

export function box(c: Ctx, colour: string, x: number, y: number, w: number, h: number) {
  c.fillStyle = colour;
  c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

/** a filled circle with hard edges: the canvas's own arc() is smoothed */
export function disc(c: Ctx, colour: string, x: number, y: number, r: number) {
  c.fillStyle = colour;
  const cx = Math.round(x);
  const cy = Math.round(y);
  for (let dy = -r; dy <= r; dy++) {
    const half = Math.round(Math.sqrt(r * r + r * 0.8 - dy * dy));
    if (half >= 0) c.fillRect(cx - half, cy + dy, half * 2 + 1, 1);
  }
}

/** the site's cat: two 22x22 frames side by side, drawn facing left */
export function cat(c: Ctx, art: HTMLImageElement, x: number, y: number, frame: number, right: boolean) {
  if (!art.complete || !art.naturalWidth) return;
  c.save();
  c.translate(Math.round(x), Math.round(y));
  if (right) c.scale(-1, 1);
  c.drawImage(art, frame * 22, 0, 22, 22, -11, -22, 22, 22);
  c.restore();
}

export function catArt() {
  const img = new Image();
  img.src = "/gifs/found/cat.png";
  return img;
}

export function best(key: string) {
  try {
    return Number(localStorage.getItem(key)) || 0;
  } catch {
    return 0;
  }
}

export function setBest(key: string, n: number) {
  try {
    localStorage.setItem(key, String(n));
  } catch {
    // private mode: it is only a score
  }
}
