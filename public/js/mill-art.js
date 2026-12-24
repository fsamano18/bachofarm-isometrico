"use strict";

function millProduct(i, x, y) {
  const band = [26, 18, 13][i];
  oval(x, y + 8, 10, 3, 1);
  poly(
    1,
    x - 9,
    y + 8,
    x - 9,
    y,
    x - 4,
    y - 7,
    x - 7,
    y - 11,
    x + 6,
    y - 11,
    x + 4,
    y - 7,
    x + 10,
    y,
    x + 10,
    y + 8,
  );
  oval(x, y + 3, 8, 6, 42);
  oval(x - 2, y + 2, 6, 6, 8);
  rect(x - 4, y - 5, 9, 3, 8);
  rect(x - 4, y - 10, 8, 4, 7);
  rect(x - 5, y - 7, 11, 2, 40);
  rect(x - 8, y, 17, 6, band);
  rect(x - 7, y, 12, 1, 9);
  if (i === 0) oval(x, y + 3, 3, 2, 9);
  if (i === 1) for (let j of [-4, 0, 4]) rect(x + j, y + 2, 2, 3, 22);
  if (i === 2) line(x - 3, y + 4, x + 3, y + 1, 15, 2);
}
function millInput(i, x, y) {
  if (i < 2) produce(i, x, y);
  else if (i === 2) {
    animalProduct(2, x, y - 3);
    box(x - 9, y, 19, 10, 40);
    for (let j of [-6, -2, 2, 6]) rect(x + j, y + 1, 2, 8, 6);
    rect(x - 9, y + 3, 19, 2, 36);
  } else {
    oval(x, y, 12, 8, 1);
    oval(x, y, 11, 7, 41);
    oval(x - 1, y - 2, 10, 5, 21);
    for (const j of [-5, 0, 5]) line(x + j, y - 6, x + j - 2, y - 2, 8, 2);
  }
}
function millToolArt(i) {
  if (i === 0) {
    ear(-5, 6, 6);
    cob(5, 7, 7);
  }
  if (i === 1) millInput(2, 0, 0);
  if (i === 2) {
    millProduct(0, 0, 0);
    oval(0, -7, 8, 4, 1);
    oval(0, -7, 7, 3, 7);
    oval(0, -7, 5, 2, 2);
    rect(-7, 0, 15, 6, 7);
    rect(-4, 1, 2, 4, 8);
  }
  if (i === 3) {
    line(-10, 7, 4, -7, 1, 6);
    line(-9, 8, 5, -6, 36, 4);
    line(-9, 8, 5, -6, 38, 1);
    oval(6, -6, 6, 6, 1);
    oval(6, -6, 5, 5, 37);
    poly(1, 6, -12, 6, -6, 13, -6, 13, -10, 10, -12);
    rect(-8, 9, 2, 2, 1);
  }
  if (i === 4) millInput(3, 0, 0);
}
// La rueda gira en el plano vertical de la fachada. Cada vela se proyecta por separado.
function sails(cx, cy, r, angle) {
  for (let i = 0; i < 4; i++) {
    const a = angle + (i * PI) / 2;
    function point(d, w) {
      const u = r * (d * cos(a) - w * sin(a));
      return [R(cx + u * 0.88), R(cy + r * (d * sin(a) + w * cos(a)) + u * 0.25)];
    }
    const bar = (d, w, e, v, c, n = 1) => line(...point(d, w), ...point(e, v), c, n);
    const cloth = (d, e, c) => poly(c, ...point(d, 0), ...point(e, 0), ...point(e, 0.22), ...point(d, 0.15));
    cloth(0.25, 1, 1);
    cloth(0.28, 0.97, 8);
    cloth(0.79, 0.91, 18);
    bar(0.25, 0.15, 1, 0.22, 2);
    for (let j = 0; j < 5; j++) bar(0.28 + j * 0.17, 0, 0.28 + j * 0.17, 0.15 + j * 0.016, 41);
    bar(0, 0, 1, 0, 1, r > 25 ? 4 : 2);
    bar(0, 0, 1, 0, 6, r > 25 ? 2 : 1);
  }
  oval(cx, cy, 6, 6, 1);
  oval(cx, cy, 5, 5, 40);
  oval(cx - 1, cy - 1, 3, 3, 22);
}
function millEmblem() {
  poly(1, 15, 41, 19, 13, 38, 13, 42, 41);
  poly(8, 17, 39, 21, 13, 36, 13, 40, 39);
  poly(18, 14, 15, 28, 2, 43, 15);
  box(25, 30, 8, 11, 40);
  sails(27, 19, 20, 0.55);
}
function tower(lit) {
  return sprite(
    "windmill" + lit,
    () => {
      shadow(0, 1, 44, 17);
      block(-22, -22, 0, 44, 44, 9, 38, 37, 36);
      for (let h = 0; h < 70; h++) {
        const w = R(37 - h * 0.21);
        rect(-w, -h - 5, w * 2, 1, 1);
        rect(1 - w, -h - 5, w * 2 - 2, 1, 42);
        rect(2 - w, -h - 5, R(w * 1.35), 1, 7);
        rect(5 - w, -h - 5, w - 3, 1, 8);
        if (h % 6 === 0) for (let j = 0; j < 3; j++) rect(rand(w * 2 - 12) - w + 5, -h - 5, 4, 1, 42);
      }
      oval(0, -5, 37, 14, 1);
      oval(0, -6, 36, 13, 42);
      rect(-35, -22, 50, 18, 7);
      rect(-31, -23, 32, 22, 8);
      for (let j of [0, 5, 10]) {
        for (let d of [-1, 1]) line(0, 12 - j, 36 * d, -4 - j, 40, 3);
      }
      pane(-22, -18, 1, 16, 23, 1);
      pane(-20, -15, 1, 12, 20, 18);
      for (let j = 0; j < 3; j++) pane(-20, -13 + j * 6, 1, 12, 2, 40);
      rect(-12, 0, 2, 2, 22);
      for (let x of [-23, 4, 24]) {
        box(x, -32, 8, 12, lit ? 22 : 25);
        rect(x + 3, -31, 1, 10, 2);
        rect(x, -27, 8, 1, 2);
        rect(x - 1, -20, 10, 2, 40);
      }
      for (const h of [37, 68]) {
        oval(0, -h, h === 37 ? 36 : 29, 7, 1);
        oval(0, -h - 2, h === 37 ? 35 : 28, 6, 40);
        line(-24, -h - 1, 10, -h + 3, 6, 2);
      }
      rect(-23, -67, 47, 23, 7);
      rect(-21, -67, 19, 23, 8);
      rect(11, -67, 12, 23, 42);
      for (let i = -2; i <= 2; i++) rect(i * 11, -67, 3, 22, 40);
      for (let x = -33; x <= 33; x += 11) {
        const y = -41 + R((33 - abs(x)) * 0.14);
        box(x - 1, y - 10, 4, 12, 6);
        if (x < 33) line(x, y - 9, x + 11, -50 + R((33 - abs(x + 11)) * 0.14), 2, 2);
      }
      for (let j = 0; j < 7; j++) {
        const w = 33 - 4 * j,
          y = -72 - j * 5;
        oval(0, y, w, 7, 1);
        oval(0, y - 1, w - 1, 6, 17);
        oval(-R(w * 0.22), y - 2, R(w * 0.7), 5, 18);
        line(-R(w * 0.7), y - 2, -R(w * 0.28), y + 1, 19, 2);
      }
      line(0, -105, 0, -119, 1, 2);
      poly(19, 2, -118, 18, -114, 2, -110);
      rect(1, -119, 3, 3, 22);
    },
    140,
    160,
    70,
    130,
  );
}
function workbench(k) {
  return sprite(k, () => {
    shadow(0, 0, 29, 10);
    if (k === "hopper") {
      legs(12, 11, 22);
      block(-6, -6, 9, 12, 12, 10, 6, 40, 2);
      poly(1, -30, -33, 29, -33, 9, -9, -11, -9);
      poly(41, -28, -32, 0, -21, 0, -10, -10, -11);
      poly(40, 0, -21, 28, -32, 8, -11, 0, -10);
      block(-15, -15, 28, 30, 30, 6, 6, 5, 2);
      plane(-12, -12, 34, 24, 24, 1);
      oval(-1, -34, 17, 7, 21);
      for (let i = 0; i < 35; i++) rect(rand(23) - 12, rand(9) - 39, 2, 2, i % 2 ? 22 : 6);
      box(-10, -10, 14, 8, 41);
    } else if (k === "mixer") {
      for (let h of [0, 4, 12, 17, 21]) {
        oval(0, -h, 23, 10, 1);
        oval(0, -h - 2, 22, 9, h === 0 || h === 17 ? 36 : 41);
      }
      for (let x = -19; x <= 19; x += 5) {
        const y = R(8 * Math.sqrt(1 - (x * x) / 484));
        rect(x, y - 17, 2, 12, x > 5 ? 2 : 5);
        rect(x, y - 3, 2, 2, 38);
      }
      oval(0, -22, 19, 7, 1);
      oval(0, -22, 16, 6, 2);
      for (let i = 0; i < 16; i++) rect(rand(24) - 12, -24 + rand(6), 2, 2, 40);
      line(0, -22, 0, -41, 36, 4);

      flower(-12, -4, 15);
    } else {
      legs(16, 10, 14);
      block(-17, -11, 14, 34, 22, 5, 6, 41, 2);
      for (let i = 0; i < 5; i++) plane(-16, -10 + i * 4, 19, 32, 1, 40);
      millProduct(0, -9, -27);
      box(1, -23, 14, 9, 8);
      rect(3, -21, 9, 2, 40);
      box(11, -29, 6, 10, 13);
    }
  });
}
let rotor = 0;
function drawMillStation(k, lit) {
  const c = k === "windmill" ? tower(lit) : workbench(k);
  stamp(c, 0, 0);
  if (k === "windmill") {
    sails(-9, -66, 54, rotor);
    if (t < tuneUntil) for (let i = 0; i < 4; i++) star(20 + i * 5, -30 - R((t * 42 + i * 9) % 28), 22, 3);
    return { c, mark: 0 };
  }
  const active = S.mill.batch;
  if (k === "mixer") {
    const angle = active?.left && active.i === 2 ? t * 4 : 0.5;
    const x = R(15 * cos(angle)),
      y = R(6 * sin(angle));
    line(-x, -39 - y, x, -39 + y, 1, 4);
    line(-x, -39 - y, x, -39 + y, 6, 2);
    box(x - 1, y - 46, 5, 10, 18);
  }
  if (k === "hopper" && active?.left && active.i !== 2) {
    for (let i = 0; i < 6; i++) rect(-8 + i * 3, -49 + R((t * 24 + i * 7) % 16), 2, 3, 22);
  }
  const mark = (k === "packing" ? -54 : -62) + R(2 * sin(t * 3));
  const ready = k === "packing" && S.mill.batch?.left === 0;
  oval(0, mark, 13, 13, 1);
  oval(0, mark, 12, 12, ready ? 22 : 8);
  g.save();
  g.translate(0, mark);
  g.scale(0.8, 0.8);
  if (ready) millProduct(S.mill.batch.i, 0, 0);
  else millToolArt(millStations.indexOf(k) - 1);
  g.restore();
  return { c, mark };
}
function drawMillProgress() {
  const batch = S.mill.batch;
  if (!batch) return;
  const [x, y] = iso(9, 7);
  const recipe = recipes[batch.i];
  box(x - 44, y - 146, 88, 24, 1);
  label(batch.left ? Math.ceil(batch.left) + " s" : "¡Empaca!", x, y - 133, 12, 8);
  rect(x - 39, y - 130, 78, 5, 2);
  rect(x - 39, y - 130, R(78 * (1 - batch.left / recipe.time)), 5, 22);
}
function millFields(layer) {
  for (const [x, y, n] of [
    [3.5, 14.5, 3],
    [12.5, 13.5, 2],
  ]) {
    for (let i = 0; i < n; i++) layer(x + i, y, (a, b) => fence(a, b, 1), 0.5);
    layer(x + n, y, (a, b) => box(a - 2, b - 14, 5, 16, 6));
  }
  for (const o of millMap)
    if (o.k === "wheat")
      for (const [x, y] of o.cells) layer(x, y, (u, v) => stamp(plant(0, 3, 12, R(sin(t * 2 + x + y))), u, v));
}
