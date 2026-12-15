import { H, W, box, cat, disc, type Ctx } from "../screen";

// the five-second tasks. each is a factory: call it and it deals a fresh
// round. `hard` goes up as the visitor gets on (0, 1, 2 ...). positions are
// in screen pixels, 256x192; colours are the handheld's own (lib/ds-colours).

export interface Task {
  word: string;
  /** winning is lasting until the time is up, not finishing something */
  wait?: boolean;
  state: "on" | "won" | "lost";
  /** part: how far through the time we are, 0 to 1 */
  tick(dt: number, part: number): void;
  move(x: number, y: number, down: boolean): void;
  press(x: number, y: number): void;
  draw(c: Ctx, art: HTMLImageElement): void;
}

const rnd = (a: number, b: number) => a + Math.random() * (b - a);
const near = (x: number, y: number, a: number, b: number, r: number) => (x - a) ** 2 + (y - b) ** 2 <= r * r;
const nothing = () => {};

function pop(hard: number): Task {
  const n = Math.min(3 + hard, 6);
  const colours = ["#fb0018", "#fb9200", "#00a238", "#8a00d3", "#fb0092", "#0059f3"];
  // one to a column, so no two start on top of each other
  const all = Array.from({ length: n }, (_, i) => ({
    x: ((i + 0.5) * W) / n,
    y: rnd(50, 140),
    vy: rnd(14, 22 + hard * 5) * (Math.random() < 0.5 ? -1 : 1),
    colour: colours[i],
    gone: false,
  }));
  const me: Task = {
    word: "pop!",
    state: "on",
    tick(dt) {
      for (const b of all) {
        b.y += b.vy * dt;
        if (b.y < 22 || b.y > H - 40) b.vy = -b.vy;
        b.y = Math.min(H - 40, Math.max(22, b.y));
      }
    },
    move: nothing,
    press(x, y) {
      for (const b of all) if (near(x, y, b.x, b.y, 19)) b.gone = true;
      if (all.every((b) => b.gone)) me.state = "won";
    },
    draw(c) {
      box(c, "#cfeefb", 0, 0, W, H);
      for (const b of all) {
        if (b.gone) continue;
        box(c, "#61829a", b.x, b.y + 14, 1, 22);
        disc(c, "#000", b.x, b.y, 14);
        disc(c, b.colour, b.x, b.y, 13);
        disc(c, "#fff", b.x - 5, b.y - 5, 2);
      }
    },
  };
  return me;
}

function slice(hard: number): Task {
  const n = Math.min(2 + Math.floor(hard / 2), 4);
  const toss = (i: number) => ({ x: ((i + 0.5) * W) / n + rnd(-10, 10), y: H + 20 + i * 24, vx: rnd(-12, 12), vy: -rnd(225, 250), cut: 0 });
  const all = Array.from({ length: n }, (_, i) => toss(i));
  let from: [number, number] | null = null;
  const me: Task = {
    word: "slice!",
    state: "on",
    tick(dt) {
      all.forEach((m, i) => {
        m.vy += 190 * dt;
        m.x += m.vx * dt;
        m.y += m.vy * dt;
        if (m.cut) m.cut += dt * 40;
        // one that gets away comes round again
        else if (m.y > H + 30 && m.vy > 0) all[i] = { ...toss(i), y: H + 20 };
      });
    },
    move(x, y) {
      const [a, b] = from ?? [x, y];
      from = [x, y];
      const len = Math.hypot(x - a, y - b);
      if (len < 2) return; // resting on one is not a swipe
      for (let k = 0; k <= len; k += 3) {
        for (const m of all) if (!m.cut && near(a + ((x - a) * k) / len, b + ((y - b) * k) / len, m.x, m.y, 18)) m.cut = 1;
      }
      if (all.every((m) => m.cut)) me.state = "won";
    },
    press(x, y) {
      from = [x, y];
    },
    draw(c) {
      box(c, "#fde2c4", 0, 0, W, H);
      for (const m of all) {
        if (!m.cut) {
          disc(c, "#000", m.x, m.y, 17);
          disc(c, "#00a238", m.x, m.y, 16);
          for (const dx of [-9, -3, 3, 9]) box(c, "#006e26", m.x + dx - 1, m.y - 12, 2, 25);
          continue;
        }
        for (const side of [-1, 1]) {
          const x = m.x + side * (3 + m.cut / 2);
          c.save();
          c.beginPath();
          c.rect(side < 0 ? Math.round(x) - 20 : Math.round(x), Math.round(m.y) - 20, 20, 40);
          c.clip();
          disc(c, "#000", x, m.y, 17);
          disc(c, "#00a238", x, m.y, 16);
          disc(c, "#fff", x, m.y, 14);
          disc(c, "#fb0018", x, m.y, 12);
          for (const dy of [-6, 1, 7]) box(c, "#000", x + side * 5, m.y + dy, 2, 2);
          c.restore();
        }
      }
    },
  };
  return me;
}

function dont(): Task {
  let r = 34;
  let blink = 0;
  let pressed = false;
  const me: Task = {
    word: "don't!",
    wait: true,
    state: "on",
    tick(dt, part) {
      blink += dt;
      r = 34 + Math.round(part * 18); // it would like to be pressed
    },
    move: nothing,
    press(x, y) {
      if (!near(x, y, W / 2, 110, r + 2)) return;
      pressed = true;
      me.state = "lost";
    },
    draw(c) {
      box(c, "#e3e3e3", 0, 0, W, H);
      const y = pressed ? 114 : 108;
      disc(c, "#000", W / 2, 116, r + 4);
      disc(c, "#8a8a8a", W / 2, 116, r + 3);
      disc(c, "#000", W / 2, y, r);
      disc(c, "#fb0018", W / 2, y, r - 1);
      disc(c, "#ff8a94", W / 2 - r * 0.4, y - r * 0.45, 4);
      if (blink % 0.6 < 0.4) {
        // an arrow, for encouragement
        const top = 108 - r - 34;
        box(c, "#0059f3", W / 2 - 4, top, 9, 14);
        for (let i = 0; i < 10; i++) box(c, "#0059f3", W / 2 - 9 + i, top + 14 + i, 19 - i * 2, 1);
      }
    },
  };
  return me;
}

function catchStars(hard: number): Task {
  const n = Math.min(3 + Math.floor(hard / 3), 4);
  const stars = Array.from({ length: n }, (_, i) => ({ x: rnd(24, W - 24), y: -20, from: 0.06 + (i * 0.55) / n, got: false }));
  let basket = W / 2;
  const me: Task = {
    word: "catch!",
    state: "on",
    tick(_dt, part) {
      for (const s of stars) {
        if (s.got) continue;
        s.y = -12 + ((part - s.from) / 0.36) * 180;
        if (s.y >= 152 && s.y < 170 && Math.abs(s.x - basket) < 24) s.got = true;
        if (s.y >= 176) me.state = "lost";
      }
      if (stars.every((s) => s.got)) me.state = "won";
    },
    move(x) {
      basket = Math.min(W - 20, Math.max(20, x));
    },
    press(x) {
      basket = Math.min(W - 20, Math.max(20, x));
    },
    draw(c) {
      box(c, "#000092", 0, 0, W, H);
      for (let i = 0; i < 24; i++) box(c, "#61829a", (i * 97) % W, (i * 53) % 150, 1, 1);
      for (const s of stars) {
        if (s.got || s.y < -12) continue;
        // four points: two thin diamonds across each other
        for (let k = -9; k <= 9; k++) {
          const half = Math.max(0, Math.round((9 - Math.abs(k)) / 3));
          box(c, "#f3e300", s.x - half, s.y + k, half * 2 + 1, 1);
          box(c, "#f3e300", s.x + k, s.y - half, 1, half * 2 + 1);
        }
      }
      box(c, "#000", basket - 21, 161, 43, 18);
      box(c, "#fb9200", basket - 20, 162, 41, 16);
      for (let i = 0; i < 5; i++) box(c, "#ba4900", basket - 20 + i * 9, 162, 3, 16);
      box(c, "#ba4900", basket - 20, 168, 41, 2);
    },
  };
  return me;
}

function wipe(): Task {
  const CELL = 4;
  const cols = W / CELL;
  const rows = H / CELL;
  const fog = new Uint8Array(cols * rows).fill(1);
  let left = fog.length;
  let from: [number, number] | null = null;
  const rub = (x: number, y: number) => {
    for (let r = 0; r < rows; r++) {
      for (let k = 0; k < cols; k++) {
        const i = r * cols + k;
        if (fog[i] && near(k * CELL + 2, r * CELL + 2, x, y, 24)) {
          fog[i] = 0;
          left--;
        }
      }
    }
  };
  const me: Task = {
    word: "wipe!",
    state: "on",
    tick: nothing,
    move(x, y) {
      const [a, b] = from ?? [x, y];
      const steps = Math.max(1, Math.ceil(Math.hypot(x - a, y - b) / 12));
      for (let s = 1; s <= steps; s++) rub(a + ((x - a) * s) / steps, b + ((y - b) * s) / steps);
      from = [x, y];
      if (left < fog.length * 0.2) {
        fog.fill(0);
        me.state = "won";
      }
    },
    press(x, y) {
      from = [x, y];
      rub(x, y);
    },
    draw(c, art) {
      box(c, "#30baf3", 0, 0, W, H);
      disc(c, "#f3e300", 206, 40, 16);
      disc(c, "#49db8a", 60, 250, 120);
      disc(c, "#00a238", 190, 262, 120);
      cat(c, art, 178, 143, 0, false);
      for (let r = 0; r < rows; r++) {
        for (let k = 0; k < cols; k++) {
          if (fog[r * cols + k]) box(c, (r + k) % 2 ? "#d3dbe3" : "#e3ebf3", k * CELL, r * CELL, CELL, CELL);
        }
      }
      for (const x of [0, W / 2 - 3, W - 6]) box(c, "#ba4900", x, 0, 6, H);
      for (const y of [0, H / 2 - 3, H - 6]) box(c, "#ba4900", 0, y, W, 6);
    },
  };
  return me;
}

function pet(hard: number): Task {
  const need = 420 + hard * 40; // pixels of stroking
  const x = rnd(60, W - 60);
  let done = 0;
  let from: [number, number] | null = null;
  const hearts: { x: number; y: number }[] = [];
  const me: Task = {
    word: "pet!",
    state: "on",
    tick(dt) {
      for (const h of hearts) h.y -= 30 * dt;
    },
    move(px, py) {
      const [a, b] = from ?? [px, py];
      from = [px, py];
      if (Math.abs(px - x) > 30 || Math.abs(py - 124) > 26) return;
      // a jump across the whole cat counts as one stroke, not as ten
      const before = Math.floor(done / 70);
      done += Math.min(40, Math.hypot(px - a, py - b));
      if (Math.floor(done / 70) > before) hearts.push({ x: x + rnd(-16, 16), y: 108 });
      if (done >= need) me.state = "won";
    },
    press(px, py) {
      from = [px, py];
    },
    draw(c, art) {
      box(c, "#fde3fd", 0, 0, W, H);
      box(c, "#fb8afb", 0, 134, W, H - 134);
      box(c, "#000", 0, 134, W, 1);
      // a cushion
      disc(c, "#000", x - 20, 137, 7);
      disc(c, "#000", x + 20, 137, 7);
      box(c, "#000", x - 20, 130, 41, 15);
      disc(c, "#0059f3", x - 20, 137, 6);
      disc(c, "#0059f3", x + 20, 137, 6);
      box(c, "#0059f3", x - 20, 131, 41, 13);
      cat(c, art, x, 133, Math.floor(done / 60) % 2, false);
      for (const h of hearts) {
        if (h.y < 20) continue;
        const heart = [".##.##.", "#######", "#######", ".#####.", "..###..", "...#..."];
        heart.forEach((row, dy) => [...row].forEach((ch, dx) => ch === "#" && box(c, "#fb0092", h.x + dx, h.y + dy, 1, 1)));
      }
    },
  };
  return me;
}

export const TASKS = [pop, slice, dont, catchStars, wipe, pet];
