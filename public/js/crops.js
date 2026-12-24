"use strict";
// Las espigas y las mazorcas se dibujan grano a grano al madurar.
function ear(x, y, size = 4) {
  line(x, y, x, y - size * 2 - 3, 2, 2);
  for (let j = 0; j < size; j++) {
    let h = y - j * 2;
    for (let d of [-1, 1]) {
      let u = x + (d < 0 ? -2 : 1);
      rect(u, h - 2, 2, 3, 40);
      rect(u, h - 2, 2, 2, d < 0 ? 22 : 21);
      rect(u + (d < 0 ? 0 : 1), h - 3, 1, 2, d < 0 ? 23 : 22);
    }
    rect(x, h - 1, 1, 2, 22);
  }
  rect(x, y - size * 2 - 3, 1, 4, 23);
  rect(x + 1, y - size * 2 - 2, 1, 3, 22);
}
function cob(x, y, size = 5) {
  oval(x, y - size, 3, size + 1, 40);
  for (let j = 0; j < size; j++)
    for (let i = -1; i <= 1; i++) {
      rect(x + i * 2 - 1, y - 2 * j - 2, 2, 2, i === 1 ? 21 : 22);
      rect(x + i * 2 - 1, y - 2 * j - 2, 1, 1, i === 1 ? 4 : 23);
    }
  for (let d of [-1, 1]) {
    line(x, y + 2, x + d * 5, y - 4, 10, 2);
    line(x, y + 1, x + d * 5, y - 5, d === 1 ? 13 : 15, 2);
  }
}
function berry(x, y, r = 3) {
  oval(x, y, r, r, 17);
  oval(x, y - 1, r - 1, r - 1, 19);
  rect(x - 1, y - 2, 1, 1, 8);
  rect(x - 1, y - r - 1, 3, 2, 11);
  rect(x + 1, y - r - 2, 2, 2, 14);
}
function produce(i, x, y) {
  if (i === 0) {
    for (let d of [-1, 1, 0]) {
      line(x - d * 2, y + 8, x + d * 5, y, 2, 2);
      line(x - d * 2, y + 7, x + d * 5, y, 21);
      ear(x + d * 5, y + (d ? 2 : -2), 3);
    }
    rect(x - 3, y + 4, 7, 2, 18);
  } else if (i === 1) cob(x, y + 5, 6);
  else {
    leaf(x, y, -1, 14);
    leaf(x, y, 1, 13);
    berry(x - 4, y, 4);
    berry(x + 4, y - 2, 4);
    berry(x + 1, y + 5, 4);
  }
}
function toolArt(i) {
  if (i === 0) {
    line(-7, -7, 5, 5, 1, 4);
    line(-7, -7, 5, 5, 5, 2);
    box(-11, -11, 8, 7, 5);
    rect(-9, -9, 4, 3, 1);
    poly(1, -2, 5, 5, -2, 11, 4, 11, 11, 4, 11);
    poly(29, 0, 5, 5, 0, 10, 5, 10, 10, 5, 10);
    poly(39, 0, 5, 5, 0, 8, 3, 3, 8);
    line(3, 4, 8, 9, 38, 2);
    rect(3, 1, 2, 2, 9);
  } else {
    line(-10, 8, -2, 0, 1, 5);
    line(-9, 9, 0, 0, 5, 3);
    line(-7, 7, -2, 2, 7);
    oval(2, -3, 9, 9, 0);
    oval(2, -3, 8, 8, 30);
    oval(1, -4, 7, 7, 39);
    // Hueco interior de la hoja curva.
    g.save();
    g.globalCompositeOperation = "destination-out";
    oval(-1, -5, 7, 7, 1);
    rect(-9, -11, 9, 11, 1);
    g.restore();
    line(6, -8, 8, -5, 9, 2);
    line(-3, 1, 0, 4, 2, 2);
    line(-2, 0, 1, 3, 7);
  }
}
function seedPacket(i) {
  if (i===2) {
    line(0,6,0,-9,2,2);
    leaf(0,-2,-1,13);
    leaf(1,-6,1,15);
    oval(0,7,7,4,1);
    oval(0,6,6,3,40);
    line(0,3,-3,7,6);
    line(0,3,3,8,5);
    return;
  }
  box(-9, -11, 19, 21, 7);
  rect(-8, -10, 17, 3, [21, 13, 18][i]);
  rect(-8, 6, 17, 3, 5);
  rect(-7, 7, 15, 1, 8);
  rect(-7, -6, 15, 12, 8);
  if (i === 0) {
    ear(-1, 2, 3);
    rect(-1, 3, 2, 3, 40);
  } else if (i === 1) cob(0, 3, 4);
  else {
    berry(-2, 1);
    berry(3, -2);
  }
}
// Tiempo de juego activo. Cada fase tiene doce fotogramas intermedios.
const phaseSeconds = [3, 6, 9];
function grow(dt) {
  for (let a of Object.values(S.soil)) {
    if (a.i < 0 || a.s === 3 || !a.wet) continue;
    let seconds = (a.progress || 0) * phaseSeconds[a.s] + dt * growRate(a);
    while (a.s < 3 && seconds >= phaseSeconds[a.s]) {
      seconds -= phaseSeconds[a.s++];
    }
    a.progress = a.s === 3 ? 0 : seconds / phaseSeconds[a.s];
    if (a.s === 3) save();
  }
}
function plant(i, stage, frame, sway) {
  return sprite(
    "crop" + [i, stage, frame, sway],
    () => {
      let p = stage + frame / 12;
      shadow(0, 0, 7, 2);
      if (p < 0.75) {
        for (let d of [-1, 0, 1]) {
          let x = d * 4,
            y = R(-max(0, 1 - p * 3) * (9 + 2 * d)) + abs(d);
          oval(x, y, 2, 1, 2);
          rect(x - 1, y - 1, 2, 2, [7, 22, 34][i]);
        }
        if (p < 0.42) return;
      }
      let q = limit((p - 0.4) / 1.6, 0, 1),
        ripe = limit(p - 2, 0, 1);
      function blade(x, y, d, length, color) {
        let n = R(length);
        if (n < 1) return;
        let u = x + d * n,
          v = y - R(n * 0.66);
        line(x, y, u, v, 10, 2);
        line(x, y - 1, u, v - 1, color);
        if (n > 4) line(u, v - 1, u + d * 3, v + 1, color);
      }
      if (i === 0) {
        for (let d of [0, -1, 1]) {
          let x = d * 4,
            h = R(q * (12 - abs(d) * 3) + ripe * 4),
            u = x + R(q * d * 2) + sway;
          if (!h) continue;
          line(x, 0, u, -h, 10, 2);
          line(x, -1, u, -h, ripe > 0.4 ? 21 : 14);
          blade(x, -2, -1, 5 * q, ripe > 0.5 ? 22 : 15);
          blade(x, -R(h / 3), 1, 5 * q, ripe > 0.6 ? 21 : 13);
          if (ripe > 0.1) ear(u, -h, 1 + floor(ripe * 3));
        }
      } else if (i === 1) {
        let h = R(17 * q + ripe * 6);
        line(0, 0, sway, -h, 10, 3);
        line(0, -1, sway, -h, 14);
        for (let j = 0; j < 5; j++) {
          let d = j % 2 ? -1 : 1,
            y = R(h * (0.12 + j * 0.16)),
            n = R(min(9, (h - y) * 0.74));
          blade(0, -y, d, n, 13);
          blade(0, -y - 1, d, n - 1, j % 2 ? 14 : 15);
        }
        if (ripe > 0) {
          for (let d of [-1, 0, 1]) line(sway, -h, sway + d * 3, -h - 4, 21);
          cob(-4 + sway, -7, 1 + floor(ripe * 4));
          if (ripe > 0.55) cob(5 + sway, -4, 1 + floor(ripe * 3));
        }
      } else {
        let h = R(10 * q + ripe * 2);
        line(0, 0, sway, -h, 10, 2);
        for (let j = 0; j < 5; j++) {
          let x = R(q * [-5, 5, 0, -4, 4][j]) + sway,
            y = -R(h * [0.44, 0.44, 1, 0.77, 0.77][j]),
            r = R(4 * q);
          if (r) {
            oval(x, y, r + 1, r, 10);
            oval(x, y - 1, r, r - 1, 12);
            rect(x - r + 1, y - r, r, 2, 14);
          }
        }
        if (p < 1.5) {
          blade(0, -h, -1, h * 0.8, 15);
          blade(1, -h, 1, h * 0.8, 14);
        }
        if (p > 1.6)
          for (let [x, y, d] of [
            [-6, -7, 0],
            [1, -12, 0.15],
            [6, -6, 0.28],
            [-1, -4, 0.42],
          ]) {
            if (ripe <= d) flower(x + sway, y, 8);
            else berry(x + sway, y, min(3, 2 + floor((ripe - d) * 2)));
          }
      }
    },
    40,
    44,
    20,
    34,
  );
}
