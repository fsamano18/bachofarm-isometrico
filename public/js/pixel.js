"use strict";
const $ = (id) => document.getElementById(id),
  C = $("world"),
  R = Math.round,
  { sin, cos, PI, abs, min, max, floor, hypot } = Math,
  limit = (x, a, b) => min(b, max(a, x));
if (!CanvasRenderingContext2D.prototype.roundRect)
  CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h, r = 0) {
    r = min(+r || 0, w / 2, h / 2);
    this.moveTo(x + r, y);
    for (let a of [
      [x + w, y, x + w, y + h],
      [x + w, y + h, x, y + h],
      [x, y + h, x, y],
      [x, y, x + w, y],
    ])
      this.arcTo(...a, r);
    this.closePath();
    return this;
  };
const colors =
  "392333 573127 81412a a95830 cf7637 e09a4e f6bc69 ffda88 fff0bd fffbe5 214536 31613d 468444 6ba63d 92c94b b3db55 d8ec71 882e31 b93c29 e75931 ff8542 ffaf27 ffdf38 fff684 17515a 237584 32afb0 66d8cd b2f4de 364665 457baa 65bfe4 724376 ac5690 f08da1 f8b479 695051 977668 b69a7e dcc4a1 9e582f c58141 e8ad57 a8cf4b 70a04a 357152 65a568 99c979"
    .split(" ")
    .map((s) => "#" + s);
function ctx(c) {
  let g = c.getContext("2d");
  g.imageSmoothingEnabled = false;
  return g;
}
let g = ctx(C),
  seed = 89,
  t = 0;
function rand(n) {
  seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
  return floor((seed / 4294967296) * n);
}
function rect(x, y, w, h, c) {
  g.fillStyle = colors[c] || c;
  g.fillRect(R(x), R(y), R(w), R(h));
}
function line(x, y, a, b, c, w = 1) {
  let n = max(1, abs(a - x), abs(b - y));
  for (let i = 0; i <= n; i++) rect(x + ((a - x) * i) / n, y + ((b - y) * i) / n, w, w, c);
}
function oval(x, y, a, b, c) {
  for (let j = -b; j <= b; j++) {
    let k = R(a * Math.sqrt(1 - (j * j) / (b + 0.35) ** 2));
    rect(x - k, y + j, k * 2 + 1, 1, c);
  }
}
function poly(c, ...v) {
  let ys = v.filter((_, i) => i % 2);
  for (let j = min(...ys); j < max(...ys); j++) {
    let xs = [];
    for (let i = 0; i < v.length; i += 2) {
      let k = (i + 2) % v.length;
      if (v[i + 1] > j != v[k + 1] > j)
        xs.push(R(v[i] + ((v[k] - v[i]) * (j - v[i + 1])) / (v[k + 1] - v[i + 1])));
    }
    xs.sort((a, b) => a - b);
    for (let i = 0; i < xs.length; i += 2) rect(xs[i], j, xs[i + 1] - xs[i], 1, c);
  }
}
function box(x, y, w, h, c, b = 1) {
  rect(x, y, w, h, b);
  rect(x + 1, y + 1, w - 2, h - 2, c);
}
function gem(x, y, a, b, c) {
  poly(c, x - a, y, x, y - b, x + a, y, x, y + b);
}
function star(x, y, c = 23, r = 3) {
  rect(x - r, y, r * 2 + 1, 1, c);
  rect(x, y - r, 1, r * 2 + 1, c);
  rect(x - 1, y - 1, 3, 3, c);
}
function label(s, x, y, size = 8, c = 8) {
  g.font = size + "px Pixel,monospace";
  g.textAlign = "center";
  g.fillStyle = colors[c];
  g.fillText(s, R(x), R(y));
}
const cache = new Map();
function sprite(key, fn, w = 120, h = 120, ox = w / 2, oy = h - 22) {
  if (!cache.has(key)) {
    let prev = g,
      c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    c.ox = ox;
    c.oy = oy;
    g = ctx(c);
    g.translate(ox, oy);
    fn();
    g = prev;
    cache.set(key, c);
  }
  return cache.get(key);
}
function stamp(c, x, y, flip = false) {
  if (flip) {
    g.save();
    g.translate(R(x), R(y));
    g.scale(-1, 1);
    x = y = 0;
  }
  g.drawImage(c, R(x - c.ox), R(y - c.oy));
  if (flip) g.restore();
}
function flower(x, y, c) {
  rect(x - 1, y - 2, 3, 5, c);
  rect(x - 2, y - 1, 5, 3, c);
  rect(x, y, 1, 1, 21);
}
function leaf(x, y, d, c) {
  line(x, y, x + 4 * d, y - 4, 10, 3);
  line(x, y, x + 4 * d, y - 4, c, 2);
  rect(x + (d > 0 ? 3 : -4), y - 4, 3, 2, 15);
}
function logo() {
  let prev = g;
  g = ctx($("logo"));
  g.clearRect(0, 0, 320, 54);
  let s = "Valle Dorado";
  g.font = "40px Pixel";
  g.textAlign = "center";
  let w = g.measureText(s).width;
  g.save();
  g.translate(160, 0);
  g.scale(242 / w, 1);
  for (let [c, r, h] of [
    [1, 3, 4],
    [2, 2, 3],
    [1, 2, 0],
    [5, 0, 2],
    [8, 0, 0],
  ]) {
    g.fillStyle = colors[c];
    for (let i = -r; i <= r; i++) for (let j = -r; j <= r; j++) g.fillText(s, i, 38 + j + h);
  }
  g.beginPath();
  g.rect(-200, 28, 400, 12);
  g.clip();
  g.fillStyle = colors[7];
  g.fillText(s, 0, 38);
  g.restore();
  for (let d of [-1, 1]) {
    let x = 160 + d * 136;
    line(x, 26, x - d * 8, 43, 10, 3);
    leaf(x, 35, d, 13);
    leaf(x - 6 * d, 39, -d, 12);
    g.save();
    g.translate(x, 22);
    g.scale(1.6, 1.6);
    produce(0, 0, 0);
    g.restore();
    star(x + 18 * d, 12);
    star(x + 14 * d, 36, 9, 2);
    star(x - d * 23, 7, 23, 2);
  }
  g = prev;
}
const iso = (x, y) => [(x - y) * 20, (x + y) * 10];
function shadow(x, y, w, h) {
  oval(x + 3, y + 2, w, h, "#39233342");
}
// Coordenadas locales en los dos ejes del suelo y altura vertical.
// Un paso de 20 en cualquiera de los ejes equivale a una loseta.
function project(u, v, z = 0) {
  return [u - v, R((u + v) / 2) - z];
}
function plane(u, v, z, w, d, c) {
  poly(c, ...project(u, v, z), ...project(u + w, v, z), ...project(u + w, v + d, z), ...project(u, v + d, z));
}
function block(u, v, z, w, d, h, top = 5, front = 40, side = 2, edge = 1) {
  let a = project(u, v, z + h),
    b = project(u + w, v, z + h),
    c = project(u + w, v + d, z + h),
    e = project(u, v + d, z + h);
  let B = project(u + w, v, z),
    C = project(u + w, v + d, z),
    E = project(u, v + d, z);
  poly(front, ...e, ...c, ...C, ...E);
  poly(side, ...c, ...b, ...B, ...C);
  poly(top, ...a, ...b, ...c, ...e);
  if (edge !== null)
    for (let [p, q] of [
      [a, b],
      [b, c],
      [c, e],
      [e, a],
      [e, E],
      [b, B],
      [c, C],
      [E, C],
      [C, B],
    ])
      line(...p, ...q, edge);
}
// Plano vertical paralelo a la cara iluminada.
function frontPanel(u, v, z, w, h, c) {
  pane(u - v, R((u + v) / 2) - z - h, 1, w, h, c);
}
function legs(a, b, h) {
  for (let u of [-a + 1, a - 4]) for (let v of [-b + 1, b - 4]) block(u, v, 0, 3, 3, h, 5, 40, 2);
}
