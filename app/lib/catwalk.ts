// the rules of "walk the cat home" (app/games/catwalk), with no drawing in
// them so scripts/check-catwalk.mjs can play every level. the world is one
// screen of solid and empty pixels. the cat walks by itself and turns round
// when it meets something too tall; the visitor only draws ground.

export const W = 256;
export const H = 192;
export const TICKS = 40; // steps a second: one pixel walked, or three fallen

export interface Level {
  /** where the cat's feet start, and which way it faces */
  cat: [x: number, y: number, dir: 1 | -1];
  bowl: [x: number, y: number];
  /** how many pixels of line there are to spend */
  ink: number;
  ground: [x: number, y: number, w: number, h: number][];
  say?: string;
}

export const LEVELS: Level[] = [
  { cat: [30, 140, 1], bowl: [225, 140], ink: 90, ground: [[0, 140, 100, 52], [150, 140, 106, 52]], say: "draw a bridge. the cat sets off when you lift the pen." },
  { cat: [30, 150, 1], bowl: [225, 120], ink: 80, ground: [[0, 150, 130, 42], [130, 120, 126, 72]], say: "it walks up slopes, but not steep ones." },
  { cat: [20, 110, 1], bowl: [238, 130], ink: 130, ground: [[0, 110, 70, 82], [120, 130, 60, 62], [220, 130, 36, 62]] },
  { cat: [30, 150, 1], bowl: [225, 150], ink: 80, ground: [[0, 150, 256, 42], [120, 110, 16, 40]], say: "it does not mind a drop." },
  { cat: [130, 150, 1], bowl: [25, 100], ink: 85, ground: [[0, 150, 256, 42], [0, 100, 60, 10]], say: "it turns round at walls." },
  { cat: [20, 90, 1], bowl: [225, 60], ink: 150, ground: [[0, 90, 70, 102], [190, 60, 66, 132]] },
  { cat: [20, 130, 1], bowl: [225, 130], ink: 98, ground: [[0, 130, 60, 62], [100, 130, 40, 62], [185, 130, 71, 62]], say: "not much ink." },
  { cat: [30, 70, 1], bowl: [12, 150], ink: 45, ground: [[0, 70, 150, 12], [60, 150, 196, 42], [0, 150, 30, 42]] },
  { cat: [15, 170, 1], bowl: [240, 70], ink: 150, ground: [[0, 170, 60, 22], [90, 140, 40, 12], [150, 105, 40, 12], [210, 70, 46, 12]] },
  { cat: [140, 160, 1], bowl: [25, 110], ink: 100, ground: [[0, 160, 180, 32], [0, 110, 70, 10]], say: "there is nothing over there." },
];

export interface World {
  level: Level;
  /** 0 empty, 1 ground, 2 ink */
  solid: Uint8Array;
  ink: number;
  x: number;
  y: number;
  dir: 1 | -1;
  walked: number;
  falling: boolean;
  state: "on" | "home" | "lost";
}

export function load(level: Level): World {
  const solid = new Uint8Array(W * H);
  for (const [x, y, w, h] of level.ground) {
    for (let r = y; r < y + h; r++) solid.fill(1, r * W + x, r * W + x + w);
  }
  const [x, y, dir] = level.cat;
  return { level, solid, ink: level.ink, x, y, dir, walked: 0, falling: false, state: "on" };
}

const at = (w: World, x: number, y: number) => x >= 0 && x < W && y >= 0 && y < H && w.solid[y * W + x] > 0;

/** a line three pixels thick. it stops when the ink does, and leaves the
 *  cat's own body clear: nobody gets walled into their own cat */
export function draw(w: World, x0: number, y0: number, x1: number, y1: number) {
  const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
  for (let i = 1; i <= steps && w.ink > 0; i++) {
    const x = Math.round(x0 + ((x1 - x0) * i) / steps);
    const y = Math.round(y0 + ((y1 - y0) * i) / steps);
    let fresh = false;
    for (let r = y - 1; r <= y + 1; r++) {
      for (let c = x - 1; c <= x + 1; c++) {
        if (c < 0 || c >= W || r < 0 || r >= H || w.solid[r * W + c]) continue;
        if (Math.abs(c - w.x) < 9 && r < w.y && r >= w.y - 18) continue;
        w.solid[r * W + c] = 2;
        fresh = true;
      }
    }
    if (fresh) w.ink--; // scribbling over ground, or the same line, is free
  }
}

const STAND = [-2, -1, 0, 1, 2]; // how wide its feet are
const CLIMB = 2;

export function step(w: World) {
  if (w.state !== "on") return;
  const stands = (x: number, y: number) => STAND.some((d) => at(w, x + d, y));

  w.falling = !stands(w.x, w.y);
  if (w.falling) {
    for (let i = 0; i < 3 && !stands(w.x, w.y); i++) w.y++;
    if (w.y > H + 24) w.state = "lost";
    return;
  }

  const x = w.x + w.dir;
  // the ground's height where it is about to tread
  let y = w.y;
  while (y > w.y - CLIMB - 1 && at(w, x, y - 1)) y--;
  // something in front of its face, or a step too tall
  let wall = y < w.y - CLIMB || x < 8 || x > W - 8;
  for (let r = w.y - 16; r <= w.y - 9; r++) wall ||= at(w, x + w.dir * 6, r);
  if (wall) {
    w.dir = w.dir === 1 ? -1 : 1;
    return;
  }
  // and down a slope the same way, rather than hopping
  if (y === w.y) while (y < w.y + CLIMB && !at(w, x, y) && at(w, x, y + CLIMB)) y++;
  w.x = x;
  w.y = y;
  w.walked++;
  const [bx, by] = w.level.bowl;
  if (Math.abs(x - bx) <= 8 && Math.abs(y - by) <= 4) w.state = "home";
}
