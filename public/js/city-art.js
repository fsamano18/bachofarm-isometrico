"use strict";
function cityGround() {
  g.save();
  g.translate(0, -160);
  block(0, 0, -21, 320, 320, 21, 37, 37, 36);
  for (let j = 0; j < 320; j += 16) {
    frontPanel(j, 320, -19, 15, 8, 38);
    pane(304 - j, 180 + j / 2, -1, 15, 8, 37);
    frontPanel(j, 320, -9, 15, 6, 39);
    pane(304 - j, 169 + j / 2, -1, 15, 6, 38);
  }
  for (let v = 0; v < 320; v += 8)
    for (let u = 0; u < 320; u += 10) {
      const road = v >= 240;
      plane(u, v, 0, 10, 8, road ? 29 : 38);
      plane(u, v, 0, 9, 7, road ? (rand(14) ? 29 : 36) : [39, 39, 39, 7, 39, 38][rand(6)]);
      if (!road) plane(u, v, 0, 9, 1, 8);
    }
  for (const [u, v, w, d] of [
    [0, 0, 320, 40],
    [0, 40, 20, 180],
    [20, 160, 50, 60],
    [280, 40, 40, 70],
    [300, 110, 20, 130],
    [260, 190, 40, 50],
    [20, 40, 80, 28],
    [136, 40, 22, 42],
  ]) {
    block(u, v, 0, w, d, 3, 12, 39, 37);
    plane(u + 1, v + 1, 4, w - 2, d - 2, 13);
    for (let j = 0; j < (w * d) / 30; j++)
      plane(u + rand(w - 4), v + rand(d - 4), 4, 3, 2, [12, 14, 15][rand(3)]);
  }
  // Rosetón de piedra y azulejos alrededor de la fuente.
  for (const [r, col] of [
    [52, 37],
    [49, 8],
    [46, 24],
    [42, 26],
    [39, 8],
    [36, 39],
  ])
    plane(190 - r, 170 - r, 1, 2 * r, 2 * r, col);
  for (const a of [-1, 1])
    for (const b of [-1, 1]) {
      const [x, y] = project(190 + a * 41, 170 + b * 41);
      gem(x, y, 11, 6, 24);
      gem(x, y, 8, 4, 22);
    }
  // Cajones de tres por cuatro casillas. El acceso coincide con el eje del primero.
  block(0, 236, 0, 320, 4, 2, 8, 38, 37);
  for (let i = 0; i <= parkingBays.length; i++) plane(9 + i * 60, 240, 1, 2, 78, 8);
  for (const [i, bay] of parkingBays.entries()) {
    const u = (bay.x - 0.5) * 20;
    block(u - 14, 244, 0, 28, 5, 3, 6, 40, 2);
    const [x, y] = project(u, 284);
    gem(x, y, 17, 9, 24);
    gem(x, y, 14, 7, 25);
    const digit = [
      0b010110010010111, 0b111001111100111, 0b111001111001111, 0b101101111001001, 0b111100111001111,
    ][i];
    for (let n = 0; n < 15; n++)
      if (digit & (1 << (14 - n))) rect(x - 3 + (n % 3) * 2, y - 5 + floor(n / 3) * 2, 2, 2, 8);
  }
  block(12, 320, -6, 56, 60, 6, 29, 37, 36);
  for (let j = 0; j < 3; j++) {
    for (const u of [13, 65]) plane(u, 320 + j * 20, 0, 2, 20, 8);
    plane(39, 325 + j * 20, 0, 2, 10, 6);
  }
  g.restore();
}
function cityShadows() {
  for (const o of city) {
    if (o.k === "truck") continue;
    const [x, y] = iso(o.x, o.y);
    const size = townBuildings[o.k] ? 65 : o.k === "fountain" ? 38 : 16;
    shadow(x + 5, y + 3, size, R(size * 0.4));
  }
}
function civicRoof(u, v, z, w, d, rows, colors) {
  for (let j = 0; j < rows; j++) {
    const n = j * 3;
    block(u + n, v + n, z + j * 4, w - 2 * n, d - 2 * n, 4, colors[0], colors[1], colors[2]);
    for (let k = 3; k < w - 2 * n - 3; k += 7)
      frontPanel(u + n + k, v + d - n, z + j * 4 + 1, 2, 2, colors[0]);
  }
}
function townHallArt(lit) {
  block(-46, -32, 0, 90, 64, 6, 39, 38, 37);
  block(-43, -29, 6, 84, 58, 46, 7, 8, 6);
  for (const z of [7, 29, 51]) block(-44, -30, z, 86, 60, 3, 9, 39, 38);
  for (const u of [-38, -18, 2, 22]) for (const z of [25, 47]) windowAt(...project(u, 29, z), 1, lit);
  for (const v of [-24, 12]) for (const z of [25, 47]) windowAt(...project(41, v + 12, z), -1, lit);
  for (const u of [-43, -23, -3, 17, 37]) block(u, 29, 9, 4, 3, 42, 9, 39, 38);
  civicRoof(-48, -34, 54, 94, 68, 6, [46, 25, 24]);
  block(-31, -17, 77, 60, 34, 3, 26, 24, 24);
  // Pórtico y escalera orientados hacia la plaza.
  for (let j = 0; j < 4; j++) block(41, -17, j * 2, 18 - j * 4, 34, 2, 39, 38, 37);
  pane(30, -3, -1, 22, 28, 1);
  pane(32, -3, -1, 18, 25, 17);
  for (const x of [33, 42]) {
    pane(x, -4 - (x - 32) / 2, -1, 7, 9, lit ? 22 : 26);
    rect(x + 3, 9, 2, 2, 6);
  }
  for (const v of [-18, 13]) {
    block(48, v, 6, 6, 6, 5, 39, 38, 37);
    block(49, v + 1, 11, 4, 4, 23, 9, 8, 39);
    block(48, v, 34, 6, 6, 4, 39, 38, 37);
  }
  block(40, -22, 37, 16, 44, 4, 39, 8, 38);
  poly(1, 34, -3, 56, -29, 79, -26);
  poly(8, 38, -7, 56, -26, 74, -25);
  star(56, -20, 21, 4);
  // Torre de reloj con cubierta de cobre.
  block(-15, -15, 69, 30, 30, 32, 7, 8, 6);
  for (const u of [-15, 12]) for (const v of [-15, 12]) block(u, v, 74, 3, 3, 28, 8, 39, 38);
  for (const x of [-15, 15]) {
    oval(x, -80, 11, 12, 1);
    oval(x, -80, 10, 11, 5);
    oval(x, -80, 9, 10, lit ? 23 : 9);
    for (const d of [-1, 1]) {
      rect(x - 1, -81 + d * 8, 2, 2, 1);
      rect(x - 1 + d * 7, -81, 2, 2, 1);
    }
  }
  block(-17, -17, 101, 34, 34, 3, 39, 38, 37);
  civicRoof(-18, -18, 104, 36, 36, 6, [27, 25, 24]);
  rect(-1, -144, 3, 18, 1);
  oval(0, -145, 2, 2, 22);
}
function tavernArt(lit) {
  block(-34, -25, 0, 68, 50, 6, 38, 37, 36);
  block(-32, -23, 6, 64, 46, 38, 6, 8, 42);
  for (const u of [-32, -13, 8, 28]) block(u, 23, 5, 4, 3, 39, 5, 3, 2);
  for (const z of [6, 33, 41]) block(-33, -24, z, 66, 48, 3, 5, 3, 2);
  for (const u of [-28, 13]) {
    windowAt(...project(u, 24, 29), 1, lit);
    block(u - 1, 25, 9, 15, 4, 5, 13, 40, 2);
    for (let j = 0; j < 4; j++) flower(...project(u + j * 4, 28, 15), j % 2 ? 9 : 19);
  }
  frontPanel(-9, 24, 6, 17, 26, 1);
  frontPanel(-7, 24, 6, 13, 24, 18);
  frontPanel(-5, 24, 19, 9, 9, lit ? 22 : 25);
  rect(-21, 1, 2, 2, 22);
  for (let i = 0; i < 3; i++) block(-11, 24, i * 2, 22, 12 - 3 * i, 2, 6, 41, 2);
  for (const v of [-20, 1]) windowAt(...project(33, v + 13, 29), -1, lit);
  for (const v of [-23, -2, 20]) block(32, v, 5, 3, 3, 39, 5, 40, 2);
  for (let j = 0; j < 8; j++) {
    const v = 28 - j * 4,
      z = 44 + j * 4;
    block(-37, -v, z, 74, 2 * v, 4, 20, 18, 17);
    for (let u = -35 + (j % 2) * 4; u < 34; u += 8) frontPanel(u, v, z + 1, 5, 2, 19);
  }
  block(-38, -2, 76, 76, 4, 3, 6, 4, 2);
  chimney(14, -87);
  // Letrero de jarra suspendido de una viga.
  box(42, -39, 25, 4, 3);
  for (const x of [51, 63]) rect(x, -36, 2, 9, 1);
  box(46, -30, 23, 22, 2);
  box(48, -28, 19, 18, 24);
  box(59, -23, 6, 7, 7);
  box(52, -25, 10, 12, 21);
  rect(54, -22, 2, 7, 8);
  for (const x of [53, 57, 60]) oval(x, -24, 2, 2, 9);
  for (let j = 0; j < 8; j++) {
    const u = -16 + j * 4;
    plane(u, 23, 36, 4, 11, j % 2 ? 8 : 18);
    frontPanel(u, 34, 31, 4, 5, j % 2 ? 7 : 17);
  }
}
function drawCityBuilding(k, lit) {
  const c = sprite(
    k + lit,
    () => {
      if (k === "townHall") townHallArt(lit);
      else if (k === "tavern") tavernArt(lit);
      else {
        box(-2, -31, 5, 32, 37);
        box(-11, -44, 23, 23, 8);
        box(-10, -43, 21, 21, 25);
        rect(-4, -39, 3, 13, 9);
        box(-3, -39, 9, 8, 25, 9);
      }
    },
    200,
    220,
    100,
    170,
  );
  stamp(c, 0, 0);
  if (k === "parking") return { c, mark: 0 };
  if (k === "townHall") {
    for (const x of [-15, 15]) {
      for (const [period, r] of [
        [720, 5],
        [60, 7],
      ]) {
        const a = (2 * PI * S.time) / period;
        line(x, -80, x + R(sin(a) * r), -80 - R(cos(a) * r), 1, 2);
      }
    }
    const wave = R(2 * sin(4 * t));
    poly(18, 1, -143, 19, -141 + wave, 15, -136 + wave, 19, -131 + wave, 1, -133);
    rect(4, -140, 4, 4, 22);
  } else puff(20, -87);
  const mark = k === "townHall" ? -161 : -106;
  const w = k === "townHall" ? 46 : 32;
  box(-w, mark - 10, 2 * w, 20, k === "townHall" ? 24 : 17);
  rect(-w + 2, mark - 9, w * 2 - 4, 1, 6);
  label(townBuildings[k], 0, mark + 4, 12, 8);
  return { c, mark };
}
