// Pixel-art scenes for the project screen. Each one paints a 320x180 canvas.
// They are illustrations of the projects, not screenshots.
export const WIDTH = 320;
export const HEIGHT = 180;

const rand = (n) => {
  const x = Math.sin(n * 127.1 + 11.7) * 43758.5453;
  return x - Math.floor(x);
};
const lerp = (a, b, f) => a + (b - a) * f;
const wrap = (v, size) => ((v % size) + size) % size;

function box(c, color, x, y, w, h) {
  c.fillStyle = color;
  c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

function bands(c, colors) {
  const h = HEIGHT / colors.length;
  colors.forEach((color, i) => box(c, color, 0, i * h, WIDTH, h + 1));
}

function disc(c, color, x, y, r) {
  for (let i = -r; i < r; i += 2) {
    const half = Math.sqrt(Math.max(0, r * r - (i + 1) * (i + 1)));
    box(c, color, x - half, y + i, half * 2, 2);
  }
}

function cloud(c, color, x, y, s) {
  box(c, color, x, y, 40 * s, 6 * s);
  box(c, color, x + 6 * s, y - 5 * s, 24 * s, 6 * s);
  box(c, color, x + 13 * s, y - 9 * s, 11 * s, 5 * s);
}

// 10x18 figure; x and y are its top left corner.
function person(c, x, y, shirt) {
  box(c, "#2b1a3d", x, y, 10, 4);
  box(c, "#ffd9b8", x + 1, y + 3, 9, 5);
  box(c, "#2b1a3d", x + 7, y + 4, 2, 2);
  box(c, shirt, x, y + 8, 10, 6);
  box(c, "#2c3a6b", x + 1, y + 14, 3, 4);
  box(c, "#2c3a6b", x + 6, y + 14, 3, 4);
}

function skyhop(c, t) {
  bands(c, ["#3a7bd5", "#4b92e2", "#62abeb", "#80c3f2", "#a5daf7", "#cdeefb"]);
  disc(c, "#fff3c4", 258, 42, 18);
  for (let i = 0; i < 5; i++) cloud(c, "#e4f6ff", wrap(i * 90 - t * 8, 450) - 70, 36 + rand(i) * 60, 1);
  for (let i = 0; i < 4; i++) cloud(c, "#ffffff", wrap(i * 120 - t * 18, 480) - 90, 132 + rand(i + 9) * 34, 1.7);

  const gap = 76;
  const world = t * 62;
  const step = Math.floor(world / gap);
  const f = world / gap - step;
  const top = (n) => 92 + rand(n) * 44;
  for (let n = step - 2; n < step + 5; n++) {
    const x = 112 + n * gap - world;
    box(c, "#7a4b2e", x - 22, top(n) + 5, 44, 8);
    box(c, "#5c3522", x - 14, top(n) + 13, 28, 5);
    box(c, "#63c74d", x - 24, top(n), 48, 6);
    box(c, "#9be36f", x - 24, top(n), 48, 2);
    if (n > step) box(c, "#ffd23f", x - 3, top(n) - 34, 6, 8);
  }
  person(c, 107, lerp(top(step), top(step + 1), f) - Math.sin(f * Math.PI) * 40 - 18, "#ff5d5d");
}

function mash(c, t) {
  bands(c, ["#2a0d1f", "#340f24", "#3e1229", "#4a152e"]);
  for (let x = 0; x < WIDTH; x += 32) box(c, "#5a1b38", x, 0, 1, HEIGHT);
  for (let y = 18; y < HEIGHT; y += 32) box(c, "#5a1b38", 0, y, WIDTH, 1);

  const beat = t / 0.85;
  const n = Math.floor(beat);
  const f = beat - n;
  const spot = (i) => [(i % 2 ? 210 : 40) + rand(i) * 60, 30 + rand(i + 50) * 112];
  const [ax, ay] = spot(n);
  const [bx, by] = spot(n + 1);
  const move = (v) => 1 - Math.pow(1 - Math.min(1, Math.max(0, v) / 0.45), 3);

  for (let i = 0; i < 5; i++) {
    const ex = 30 + rand(i + 70) * 250 + Math.sin(t * 2 + i) * 8;
    const ey = 22 + rand(i + 80) * 125;
    box(c, "#8d2f6b", ex, ey, 14, 12);
    box(c, "#ffe14d", ex + 3, ey + 4, 2, 3);
    box(c, "#ffe14d", ex + 9, ey + 4, 2, 3);
  }

  // The enemy in the dash path, then its burst.
  const mx = (ax + bx) / 2;
  const my = (ay + by) / 2;
  if (f < 0.1) {
    box(c, "#ff3d6e", mx - 3, my, 18, 16);
    box(c, "#ffe14d", mx + 1, my + 5, 3, 4);
    box(c, "#ffe14d", mx + 8, my + 5, 3, 4);
  } else {
    const d = (f - 0.1) * 70;
    const s = Math.max(0, 6 - f * 8);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      box(c, i % 2 ? "#ffe14d" : "#ff3d6e", mx + 6 + Math.cos(a) * d, my + 8 + Math.sin(a) * d, s, s);
    }
  }

  for (let i = 6; i > 0; i--) {
    const g = move(f - i * 0.028);
    c.globalAlpha = 0.5 - i * 0.065;
    box(c, "#5cf2ff", lerp(ax, bx, g), lerp(ay, by, g), 12, 18);
  }
  c.globalAlpha = 1;
  person(c, lerp(ax, bx, move(f)), lerp(ay, by, move(f)), "#5cf2ff");
}

function dreams(c, t) {
  bands(c, ["#1c1446", "#2a1b5e", "#402774", "#5f3787", "#874b95", "#b56399"]);
  for (let i = 0; i < 40; i++) {
    if (Math.sin(t * 1.5 + i * 2) > -0.4) box(c, "#f9e0ff", rand(i) * WIDTH, rand(i + 40) * 110, 2, 2);
  }
  disc(c, "#ffe9c9", 82, 58, 34);
  disc(c, "#f5cfb5", 74, 50, 7);
  disc(c, "#f5cfb5", 96, 70, 5);

  for (let i = 0; i < 5; i++) {
    const s = 8 + rand(i + 5) * 10;
    const x = wrap(rand(i + 20) * WIDTH + t * 6, WIDTH + 40) - 20;
    const y = 112 + rand(i + 30) * 50 + Math.sin(t + i) * 5;
    box(c, "#8fe3ff", x, y, s, s);
    box(c, "#d6f7ff", x, y, s, 2);
    box(c, "#4b8fc4", x + s - 3, y + 2, 3, s - 2);
  }

  // Floating stairs up to a lit door.
  const bob = (i) => Math.sin(t * 1.3 + i * 0.6) * 3;
  const stair = (i) => 150 - i * 13 + bob(i);
  for (let i = 0; i < 7; i++) {
    box(c, "#f7a6c4", 118 + i * 20, stair(i), 22, 5);
    box(c, "#7c3f86", 118 + i * 20, stair(i) + 5, 22, 7);
  }
  const top = 60 + bob(7);
  box(c, "#f7a6c4", 256, top, 50, 5);
  box(c, "#7c3f86", 262, top + 5, 38, 9);
  box(c, "#3b1d5c", 270, top - 42, 24, 42);
  box(c, "#fff6c9", 273, top - 39, 18, 39);
  box(c, "#ffdc85", 273, top - 39, 4, 39);

  const at = Math.min(6, Math.floor(wrap(t * 1.2, 8)));
  person(c, 124 + at * 20, stair(at) - 18, "#ffffff");
}

function sprout(c, t) {
  bands(c, ["#123a3a", "#17494a", "#1e5b54", "#2b7160"]);
  for (let i = 0; i < 9; i++) {
    const x = wrap(i * 48 - t * 14, 432) - 50;
    box(c, "#14504a", x, 0, 14, 150);
    box(c, "#1b6253", x - 14, 16 + rand(i) * 34, 42, 18);
  }
  c.globalAlpha = 0.12;
  for (let i = 0; i < 4; i++) box(c, "#fff7b0", 30 + i * 82, 0, 24, 150);
  c.globalAlpha = 1;
  box(c, "#5b3a29", 0, 146, WIDTH, 34);
  box(c, "#7ed957", 0, 142, WIDTH, 6);
  for (let i = 0; i < 24; i++) box(c, "#452a1e", wrap(i * 29 - t * 70, 696) - 20, 155 + rand(i) * 18, 8, 3);

  // Spikes pass under the sprout at x = 113.
  const gap = 130;
  const passed = wrap(t * 70, gap);
  for (let i = 0; i < 4; i++) {
    const x = 99 + i * gap - passed;
    for (let k = 0; k < 3; k++) {
      for (let j = 0; j < 6; j++) box(c, j < 2 ? "#ffb3c7" : "#d6336c", x + k * 9 + 4 - j * 0.7, 130 + j * 2, 1 + j * 1.5, 2);
    }
  }
  const near = Math.min(passed, gap - passed);
  const lift = near < 42 ? Math.cos((near / 42) * (Math.PI / 2)) * 46 : Math.abs(Math.sin(t * 12)) * 3;
  const y = 120 - lift;
  box(c, "#ffe8b5", 104, y + 4, 18, 15);
  box(c, "#e8c584", 104, y + 15, 18, 4);
  box(c, "#2b1a3d", 112, y + 8, 2, 4);
  box(c, "#2b1a3d", 118, y + 8, 2, 4);
  box(c, "#59b83a", 112, y - 5, 2, 9);
  box(c, "#8bea5c", 103, y - 10, 9, 6);
  box(c, "#8bea5c", 114, y - 12, 10, 7);
  box(c, "#7a4b2e", 106, y + 19, 4, 3);
  box(c, "#7a4b2e", 116, y + 19, 4, 3);
}

// The ship follows the pointer when there is one.
function space(c, t, pointer) {
  bands(c, ["#080a1f", "#0a0d2a", "#0d1136", "#111542"]);
  disc(c, "#3b4bb3", 262, 148, 46);
  disc(c, "#5566d8", 254, 140, 34);
  for (let i = 0; i < 70; i++) {
    const v = 20 + rand(i) * 90;
    box(c, v > 80 ? "#ffffff" : "#7c8ad6", wrap(rand(i + 100) * WIDTH - t * v, WIDTH), rand(i + 200) * HEIGHT, v > 80 ? 4 : 2, 1);
  }

  const y = pointer ? Math.min(158, Math.max(10, pointer.y * HEIGHT - 8)) : 84 + Math.sin(t * 1.4) * 46;
  for (let i = 0; i < 6; i++) box(c, "#7df9ff", 72 + wrap(i * 46 + t * 260, 276), y + 7, 14, 2);
  for (let i = 0; i < 5; i++) {
    const x = wrap(i * 75 - t * 46, 375) - 25;
    const ey = 22 + rand(i + 3) * 120 + Math.sin(t * 2 + i) * 10;
    if (Math.abs(ey - y) < 13 && x > 90) {
      for (let k = 0; k < 8; k++) {
        const a = k * 0.785 + t * 5;
        box(c, k % 2 ? "#ffd23f" : "#ff6b4a", x + 8 + Math.cos(a) * 11, ey + 6 + Math.sin(a) * 11, 5, 5);
      }
    } else {
      box(c, "#ff4f79", x + 4, ey, 14, 14);
      box(c, "#b62a5c", x + 10, ey - 5, 8, 24);
      box(c, "#ffe14d", x + 6, ey + 5, 4, 4);
    }
  }
  box(c, "#ff9d3f", 32 - Math.sin(t * 40) * 3, y + 5, 10, 6);
  box(c, "#8fa3d9", 42, y - 2, 12, 20);
  box(c, "#e9efff", 40, y + 3, 26, 10);
  box(c, "#e9efff", 66, y + 6, 8, 4);
  box(c, "#4dd8ff", 54, y + 4, 8, 4);
}

function vending(c, t) {
  bands(c, ["#141a2e", "#18203a", "#1d2746"]);
  box(c, "#0f1424", 0, 152, WIDTH, 28);
  box(c, "#28345c", 0, 152, WIDTH, 2);
  box(c, "#8e2436", 92, 12, 136, 148);
  box(c, "#d63c50", 92, 12, 130, 144);
  box(c, "#0d1a2b", 100, 20, 84, 104);

  const cycle = Math.floor(t / 2.4);
  const f = t / 2.4 - cycle;
  const pick = Math.floor(rand(cycle) * 12);
  const colors = ["#ffd23f", "#5cf2ff", "#8bea5c", "#ff8fb8"];
  const can = (color, x, y) => {
    box(c, color, x, y, 12, 19);
    box(c, "#ffffff", x + 2, y + 5, 8, 5);
  };
  for (let row = 0; row < 3; row++) box(c, "#33506e", 100, 49 + row * 33, 84, 3);
  for (let i = 0; i < 12; i++) {
    const x = 106 + (i % 4) * 19;
    const y = 30 + Math.floor(i / 4) * 33;
    const drop = i === pick ? Math.max(0, f - 0.35) ** 2 * 640 : 0;
    if (i === pick && f < 0.35) box(c, "#2f6390", x - 3, y - 4, 18, 23);
    if (y + drop < 106) can(colors[i % 4], x, y + drop);
  }
  box(c, "#0d1a2b", 104, 130, 76, 20);
  if (f > 0.78) {
    box(c, colors[pick % 4], 132, 136, 19, 12);
    box(c, "#ffffff", 137, 138, 5, 8);
  }
  box(c, "#0d1a2b", 191, 26, 24, 16);
  for (let i = 0; i < 3; i++) box(c, "#8bea5c", 194 + i * 7, 32, 4, f > 0.35 ? 6 : 3);
  for (let i = 0; i < 9; i++) {
    const pressed = i === pick % 9 && f < 0.35;
    box(c, pressed ? "#ffffff" : "#f3a1ac", 192 + (i % 3) * 8, 50 + Math.floor(i / 3) * 9, 6, 6);
  }
  box(c, "#0d1a2b", 202, 84, 4, 14);
}

export const scenes = { skyhop, mash, dreams, sprout, space, vending };
