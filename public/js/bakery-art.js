"use strict";
function ingredientArt(i, x, y) {
  if (i === 0) millProduct(0, x, y);
  else if (i === 1) produce(2, x, y);
  else animalProduct(i - 2, x, y);
}
function pastryArt(i, x, y) {
  if (i === 0) return millInput(3, x, y);
  if (i === 1) {
    oval(x, y + 3, 12, 7, 1);
    oval(x, y + 2, 11, 7, 41);
    oval(x, y, 12, 7, 1);
    oval(x, y, 11, 6, 6);
    oval(x, y, 9, 5, 18);
    for (const d of [-1, 1])
      for (const a of [-5, 0, 5]) line(x + a - 3 * d, y - 3, x + a + 3 * d, y + 3, 7, 2);
    rect(x - 3, y - 7, 5, 4, 19);
    line(x, y - 7, x + 4, y - 9, 13, 2);
  } else {
    for (const [u, v, r] of [
      [-8, 3, 4],
      [8, 3, 4],
      [-5, 0, 6],
      [5, 0, 6],
      [0, -3, 7],
    ]) {
      oval(x + u, y + v, r, r, 1);
      oval(x + u, y + v, r - 1, r - 1, 4);
      oval(x + u, y + v - 2, r - 2, r - 3, 6);
      rect(x + u - 2, y + v - 3, 3, 2, 8);
    }
  }
}
function bakeryEmblem() {
  pastryArt(0, 19, 18);
  pastryArt(2, 37, 19);
  pastryArt(1, 28, 31);
}
function bakingToolArt(i) {
  if (i === 0) {
    oval(0, 1, 11, 10, 1);
    oval(0, 1, 10, 9, 25);
    oval(-2, 2, 7, 6, 27);
    oval(0, -2, 12, 6, 1);
    oval(0, -2, 11, 5, 8);
    oval(0, -2, 8, 3, 7);
    line(2, -2, 10, -12, 1, 3);
    line(2, -2, 10, -12, 5, 2);
  } else if (i === 1) {
    line(-11, 9, 4, -6, 1, 4);
    line(-10, 9, 4, -5, 6, 2);
    gem(4, -5, 10, 9, 1);
    gem(4, -5, 8, 8, 5);
    for (const j of [-2, 2]) line(j, -4, j + 6, -8, 7);
  } else if (i === 2) {
    pastryArt(0, 0, -3);
    box(-11, 0, 23, 11, 4);
    for (let j = -9; j <= 9; j += 4) rect(j, 1, 2, 9, 6);
    box(-12, -1, 25, 5, 5);
  } else {
    for (const [x, y] of [
      [-11, 3],
      [-3, 7],
      [-7, 0],
    ]) {
      pane(x, y - 3, -1, 12, 8, 1);
      pane(x, y - 2, -1, 12, 6, 3);
      line(x, y - 1, x + 11, y - 7, 5);
      oval(x, y + 1, 4, 4, 1);
      oval(x, y + 1, 3, 3, 6);
      rect(x - 1, y, 2, 2, 40);
    }
  }
}
// Horno circular sobre un zócalo de sillares. La boca está orientada al patio.
const ovenFace = (x, z) => project(27, -x, z);
function stoneOven() {
  shadow(0, 2, 51, 17);
  block(-24, -24, 0, 48, 48, 15, 39, 38, 36);
  for (const d of [-1, 1]) {
    for (let j = 0; j < 6; j++) {
      const x = d * 8 * j,
        y = 9 - 4 * j;
      pane(x, y, -d, 8 * d, 7, j % 2 ? 37 : 36);
    }
    line(0, 16, 46 * d, -7, 1);
    for (let j = 1; j < 6; j++) line(j * 8 * d, 17 - 4 * j, j * 8 * d, 23 - 4 * j, 1);
  }
  block(-26, -26, 15, 52, 52, 4, 39, 37, 36);
  g.save();
  g.scale(-1, 1);
  block(1, -24, 33, 13, 14, 37, 4, 40, 2);
  for (let z = 39; z < 70; z += 6) {
    frontPanel(1, -10, z, 13, 1, 1);
    frontPanel(z % 12 === 3 ? 5 : 10, -10, z, 1, 6, 1);
  }
  block(-1, -26, 69, 17, 18, 5, 39, 37, 36);
  plane(2, -23, 74, 11, 12, 0);
  g.restore();
  for (let j = 0; j < 7; j++) {
    const r = [41, 40, 38, 35, 31, 25, 17][j],
      y = -19 - j * 5;
    oval(0, y, r, Math.ceil(r * 0.44), 1);
    oval(0, y - 1, r - 1, Math.ceil(r * 0.44) - 1, 17);
    oval(-4, y - 2, r - 5, Math.ceil(r * 0.4) - 1, 18);
    oval(-8, y - 3, r - 10, Math.ceil(r * 0.32) - 1, 19);
    for (let x = -r + 6 + (j % 2) * 4; x < r - 3; x += 10) {
      const b = y + R(0.44 * Math.sqrt(r * r - x * x));
      rect(x, b - 5, 1, 5, 2);
      rect(x + 2, b - 4, 4, 1, x < 0 ? 20 : 4);
    }
  }
  oval(0, -52, 13, 5, 1);
  oval(0, -53, 12, 4, 6);
  // La boca y el fuego comparten el plano de la cara derecha del horno.
  const arch = (angle, r) => ovenFace(R(cos(angle) * r), 34 + R(sin(angle) * r));
  for (let j = 0; j < 11; j++) {
    const a = (PI * j) / 11, b = (PI * (j + 1)) / 11;
    poly(1, ...arch(a, 0), ...arch(a, 21), ...arch(b, 21));
    poly(j % 2 ? 38 : 39, ...arch(a, 15), ...arch(a, 20), ...arch(b - 0.05, 20), ...arch(b - 0.05, 15));
  }
  pane(...ovenFace(-21, 34), -1, 42, 14, 1);
  pane(...ovenFace(-14, 34), -1, 28, 14, 0);
  for (const x of [-20, 15])
    for (const z of [34, 27]) pane(...ovenFace(x, z), -1, 6, 6, 38);
  block(24, -23, 17, 7, 46, 4, 39, 37, 36);
  for (const [x, y] of [
    [-33, 2],
    [-26, 6],
    [-29, -1],
    [-19, 9],
  ]) {
    oval(x, y, 5, 5, 1);
    oval(x, y, 4, 4, 5);
    oval(x, y, 2, 2, 3);
  }
}
function bakeryTable(counter) {
  shadow(0, 2, 34, 10);
  legs(20, 13, 16);
  if (counter) block(-20, -12, 3, 40, 24, 13, 5, 40, 2);
  block(-21, -14, 16, 42, 28, 5, 6, 4, 3);
  for (let j = 0; j < 6; j++) plane(-20, -13 + j * 4, 21, 40, 1, 5);
  if (counter) {
    for (let j = 0; j < 10; j++) {
      const u = j * 4 - 20,
        c = j % 2 ? 9 : 18;
      plane(u, 2, 22, 4, 12, c);
      frontPanel(u, 14, 12, 4, 10, c);
    }
    for (let i = 0; i < 3; i++) {
      g.save();
      g.translate(i * 13 - 10, i * 6 - 33);
      g.scale(0.68, 0.68);
      pastryArt(i, 0, 0);
      g.restore();
    }
    for (const u of [-20, 17]) block(u, -13, 20, 3, 3, 26, 6, 4, 2);
    block(-22, -15, 46, 44, 6, 3, 6, 4, 2);
    for (let j = 0; j < 7; j++) {
      const x = -8 + j * 6,
        y = -65 + j * 3;
      poly(j % 2 ? 6 : 18, x, y, x + 6, y + 3, x + 3, y + 10);
    }
  } else {
    millProduct(0, -8, -35);
    oval(6, -21, 11, 5, 8);
    oval(6, -23, 7, 4, 7);
    line(-12, -18, 8, -8, 1, 3);
    line(-8, -18, 3, -12, 4, 6);
    line(-7, -17, 3, -12, 6, 2);
    g.save();
    g.translate(18, -25);
    g.scale(0.65, 0.65);
    bakingToolArt(0);
    g.restore();
  }
}
function drawBakery(k) {
  const b = S.bakery.batch,
    oven = k === "oven";
  const c = sprite(
    "bakery-" + k,
    () => (oven ? stoneOven() : bakeryTable(k === "counter")),
    128,
    128,
    64,
    96,
  );
  stamp(c, 0, 0);
  if (oven) {
    const hot = t < stokedUntil,
      active = b?.stage === "baking" && b.left;
    puff(-18, -81, hot ? 6 : 3);
    for (let j = -2; j <= 2; j++) {
      const [x, y] = ovenFace(j * 5, 22),
        h = R((hot ? 19 : active ? 14 : 9) - Math.abs(j) * 2 + sin(t * 11 + j * 4) * 3);
      poly(19, x - 4, y, x + R(2 * sin(t * 9 + j)), y - h, x + 4, y - 2);
      oval(x, y - 2, 3, 2, 20);
      oval(x, y - 2, 2, 1 + R(h / 5), 22);
    }
    if (b?.stage === "baking" && !b.left) pastryArt(b.i, ...ovenFace(0, 28));
    return { c, mark: 0 };
  }
  const mark = (k === "knead" ? -62 : -73) + R(sin(t * 3) * 2);
  g.save();
  g.translate(0, mark);
  if (k === "counter" && b?.stage === "cool") {
    pastryArt(b.i, 0, 0);
    star(13, -6, 22, 3);
  } else bakingToolArt(k === "knead" ? 0 : 2);
  g.restore();
  return { c, mark };
}
function drawOvenProgress() {
  const b = S.bakery.batch;
  if (!b) return;
  const oven = bakeryMap.find((o) => o.k === "oven");
  const [x, y] = iso(oven.x, oven.y);
  const status =
    b.stage === "dough"
      ? "Cargar horno"
      : b.stage === "cool"
        ? "Recoger"
        : b.left
          ? Math.ceil(b.left) + " s"
          : "Usar pala";
  box(x - 47, y - 110, 94, 24, 1);
  label(status, x, y - 96, 12, 8);
  rect(x - 42, y - 93, 84, 4, 2);
  rect(x - 42, y - 93, R(84 * (1 - b.left / pastries[b.i].time)), 4, 22);
}
