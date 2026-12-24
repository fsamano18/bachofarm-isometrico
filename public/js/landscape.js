"use strict";
function tile(type, v) {
  return sprite(
    type + v,
    () => {
      gem(
        0,
        0,
        20,
        10,
        type === "grass"
          ? [14, 43, 14, 43][v % 4]
          : type === "path"
            ? 42
            : type === "floor"
              ? 41
              : type === "wet"
                ? 2
                : 40,
      );
      if (type === "floor") {
        for (let i = -9; i <= 9; i += 5) line(i - 10, -5 - i / 2, i + 10, 5 - i / 2, 40);
        return;
      }
      if (type === "dry" || type === "wet") {
        gem(0, 0, 19, 9, type === "dry" ? 41 : 3);
        for (let j = -6; j <= 6; j += 4) line(j - 8, -4 - j / 2, j + 8, 4 - j / 2, type === "dry" ? 40 : 2, 2);
      }
      for (let i = 0; i < 27; i++) {
        let x = rand(35) - 18,
          y = rand(17) - 8;
        if (abs(x) + abs(y) * 2 < 18)
          rect(
            x,
            y,
            1 + rand(3),
            1,
            type === "grass" ? [15, 44, 16][rand(3)] : type === "path" ? [41, 6, 7][rand(3)] : 5,
          );
      }
      if (type === "grass") {
        for (let j = 0; j < 3; j++) {
          let x = rand(20) - 10,
            y = rand(8) - 4;
          rect(x, y, 1, 3, 13);
          rect(x + 2, y + 1, 1, 2, 13);
          if (v % 5 === 0) flower(x, y - 1, [8, 22, 34][v % 3]);
        }
      }
    },
    44,
    24,
    22,
    12,
  );
}
function fence(x, y, d) {
  for (let k of [5, 10]) {
    line(x, y - k, x + 20 * d, y + 10 - k, 1, 4);
    line(x, y - k, x + 20 * d, y + 10 - k, 5, 2);
    line(x, y - k, x + 20 * d, y + 10 - k, 7);
  }
  box(x - 2, y - 14, 6, 17, 40);
  rect(x - 1, y - 13, 2, 13, 5);
  rect(x - 2, y - 14, 5, 3, 7);
  rect(x, y - 9, 1, 1, 1);
}
function flora(k, v) {
  return sprite(
    k + v,
    () => {
      shadow(2, 0, 15, 5);
      if (k !== "bush") {
        if (k === "oak") shadow(4, 1, 20, 7);
        box(-4, -31, 9, 34, 2);
        rect(-3, -27, 3, 28, 41);
        line(-5, 1, 0, -8, 2, 2);
        line(0, -14, 10, -25, 1, 3);
      }
      if (k === "pine") {
        for (let j = 0; j < 4; j++) {
          let a = 17 - j * 3,
            y = -12 - j * 11;
          poly(10, -a, y, 0, y - 28, a, y, 0, y + 6);
          poly(45, -a + 2, y - 2, 0, y - 26, a - 3, y - 3, 0, y + 2);
          poly(46, -a + 2, y - 2, 0, y - 26, -2, y - 5);
          for (let i = 0; i < 10; i++) rect(rand(a) - a / 2, y - rand(10), 2, 2, rand(2) ? 11 : 47);
        }
      } else {
        let b = k === "bush",
          y = b ? -6 : -32;
        for (let [x, j, r] of b
          ? [
              [0, 0, 8],
              [-7, 1, 6],
              [8, 1, 5],
            ]
          : [
              [0, 0, 21],
              [-15, 0, 10],
              [14, -3, 12],
              [0, -15, 13],
              [-10, -10, 12],
            ]) {
          oval(x, y + j, r, r - 1, 10);
          oval(x - 1, y + j - 2, r - 1, r - 3, 12);
          oval(x - 2, y + j - 4, r - 3, r - 4, 13);
        }
        for (let i = 0; i < (b ? 36 : 140); i++) {
          let x = rand(b ? 23 : 41) - (b ? 11 : 20),
            j = rand(b ? 9 : 31) - (b ? 6 : 21);
          if (!b && abs(x) + abs(j + 5) > 28) continue;
          let c = x + j < -8 ? (rand(2) ? 15 : 14) : rand(2) ? 12 : 13;
          oval(x, y + j, rand(3) + 1, rand(2) + 1, c);
          if (i % 17 === 0 && (b || v === 1)) flower(x, y + j, b ? 8 : 19);
        }
      }
    },
    64,
    88,
    32,
    76,
  );
}

// Fachadas en dos planos, con el alero orientado hacia el huerto.
function pane(x, y, d, w, h, c) {
  poly(c, x, y, x + w, y + (d * w) / 2, x + w, y + (d * w) / 2 + h, x, y + h);
}
function windowAt(x, y, d, lit) {
  pane(x - 2, y - 2, d, 16, 18, 1);
  pane(x, y, d, 12, 14, lit ? 22 : 25);
  pane(x + 1, y + 1, d, 10, 6, lit ? 8 : 27);
  pane(x + 5, y + 2 * d, d, 2, 14, 2);
  pane(x, y + 6, d, 12, 2, 2);
  pane(x - 2, y + 13 - d, d, 16, 3, 41);
}
function chimney(x, y) {
  box(x, y, 11, 24, 36);
  rect(x + 1, y + 1, 6, 20, 38);
  for (let j = 4; j < 21; j += 4) rect(x + 1, y + j, 9, 1, 37);
  box(x - 2, y - 3, 15, 6, 38);
  rect(x, y - 2, 9, 1, 39);
}
function building(k, lit, open) {
  return sprite(
    k + lit + open,
    () => {
      const house = k === "house",
        cafe = k === "cafe",
        shed = k === "shed",
        a = house ? 76 : cafe ? 58 : 44,
        b = house ? 44 : 38,
        h = house ? 39 : 32,
        L = -(a + b) / 2,
        M = L + a,
        E = M + b,
        Y = -a / 2,
        Z = -b / 2;
      shadow(-3, -8, 48, 15);
      if (shed) {
        box(23, -57, 21, 41, 4);
        oval(33, -57, 10, 4, 2);
        oval(33, -58, 9, 3, 20);
        rect(26, -54, 3, 34, 21);
        for (let i of [-50, -25]) rect(24, i, 19, 3, 36);
      }
      pane(L, Y - h, 1, a, h, 1);
      pane(M, -h, -1, b, h, 1);
      pane(L + 2, Y - h + 2, 1, a - 4, h - 5, shed ? 5 : 8);
      pane(M + 2, -h, -1, b - 4, h - 5, shed ? 40 : 6);
      for (let j = 1; j < h; j += 5) {
        pane(L + 2, Y - j, 1, a - 4, 1, shed ? 40 : 7);
        pane(M + 2, -j, -1, b - 4, 1, shed ? 2 : 5);
      }
      for (let j = 1; j < 9; j += 4) {
        pane(L, Y - j, 1, a, 4, 2);
        pane(L, Y - j, 1, a, 1, 5);
        pane(M, -j, -1, b, 4, 1);
        pane(M, -j, -1, b, 1, 40);
      }
      for (let x of [L, M - 2, E - 3]) {
        let y = x === L ? Y : x === E - 3 ? Z : 0;
        box(x, y - h, 4, h, 40);
      }
      let D = M - 25;
      pane(D, -h + 3, 1, 18, h - 6, 1);
      pane(D + 2, 6 - h, 1, 14, h - 11, open ? 22 : 17);
      for (let i = 3; i < 15; i += 4) pane(D + i, 6 - h + i / 2, 1, 2, h - 12, open ? 8 : 18);
      pane(D + 4, 10 - h, 1, 8, 7, lit || open ? 23 : 26);
      rect(D + 12, -13, 2, 2, 22);
      if (open) pane(D - 6, -h + 8, -1, 9, h - 10, 18);
      for (let j = 0; j < 2; j++) {
        let x = D - 4 - j * 4,
          y = -14 + j * 3;
        pane(x, y, 1, 22, 5, 2);
        pane(x, y, 1, 22, 2, 6);
      }
      if (!shed)
        for (let x = L + 7; x < D - 13; x += 21) {
          let y = Y - h + 10 + (x - L) / 2;
          windowAt(x, y, 1, lit);
          pane(x - 2, y + 14, 1, 17, 5, 3);
          for (let i = 0; i < 13; i += 3) flower(x + i, y + 13 + i / 2, i % 2 ? 19 : 22);
        }
      windowAt(M + 11, -h + 3, -1, lit);
      if (cafe) {
        pane(M + 8, -18, -1, 20, 5, 3);
        for (let i = 0; i < 19; i += 3) flower(M + 9 + i, -19 - i / 2, i % 2 ? 19 : 9);
      }
      let U = M + b / 2,
        V = -h - b / 4 - 22;
      poly(1, M, -h, U, V, E, Z - h);
      poly(shed ? 5 : 7, M + 3, -h - 1, U, V + 5, E - 3, Z - h);
      line(U, V + 2, U, -h - b / 4, 2, 2);
      oval(U, V + 14, 5, 5, 1);
      oval(U, V + 14, 3, 3, lit ? 22 : 25);
      rect(U, V + 11, 1, 7, 5);
      let roof = cafe ? [10, 45, 46, 47] : shed ? [2, 41, 42, 7] : [17, 18, 19, 20];
      let X = L - 5,
        B = Y - h - 2,
        A = a + 10,
        H = b / 2 + 5,
        F = R(H * 0.5 + 22);
      poly(1, X - 2, B, X + A, B + A / 2, X + A + H, B + A / 2 - F, X + H, B - F);
      for (let j = 6; j >= 0; j--) {
        let x = X + R((j * H) / 7),
          y = B - R((j * F) / 7);
        poly(roof[1], x, y, x + A, y + A / 2, x + A + 6, y + A / 2 - 8, x + 6, y - 8);
        for (let i = 0; i < A; i += 8) {
          let u = x + i,
            v = y + i / 2;
          line(u, v, u + 6, v - 7, roof[0], 2);
          line(u + 1, v - 1, u + 6, v - 7, roof[3]);
          line(u + 2, v - 2, u + 7, v, roof[2], 2);
          rect(u + 4, v - 4, 2, 1, roof[rand(2) + 2]);
        }
      }
      line(X, B, X + A, B + A / 2, 1, 4);
      line(X, B, X + A, B + A / 2, roof[3], 2);
      line(X + H, B - F, X + A + H, B - F + A / 2, roof[0], 5);
      line(X + H, B - F, X + A + H, B - F + A / 2, roof[3], 2);
      line(M + 5, -h, M + H + 5, V - 3, 1, 4);
      line(M + H + 5, V - 3, E + 5, Z - h, 1, 4);
      line(M + 5, -h - 2, M + H + 5, V - 5, 7, 2);
      line(M + H + 5, V - 5, E + 5, Z - h - 2, 6, 2);
      if (house) {
        chimney(-18, -104);
        poly(2, -39, -66, -26, -86, -8, -76, -16, -56);
        pane(-39, -77, 1, 21, 14, 8);
        poly(7, -39, -76, -29, -86, -18, -66);
        windowAt(-35, -78, 1, lit);
        line(-42, -77, -30, -90, 1, 4);
        line(-30, -90, -15, -65, 1, 4);
        line(-43, -79, -30, -92, 19, 3);
        line(-30, -92, -15, -67, 20, 3);
        poly(5, L - 13, Y + 6, L, Y, L + 42, Y + 21, L + 29, Y + 27);
        for (let i = 0; i < 40; i += 5) line(L - 13 + i, Y + 6 + i / 2, L + i, Y + i / 2, 2);
        for (let j of [0, 5, 10]) pane(L - 3, Y - 12 + j, 1, 23, 4, 40);
        for (let j of [0, 20]) rect(L - 4 + j, Y - 1 + j / 2, 3, 6, 1);
        fence(L - 13, Y + 6, 1);
        fence(L + 7, Y + 16, 1);
      }
      if (cafe) {
        chimney(-6, -91);
        for (let i = 0; i < a; i += 6) {
          let x = L + i,
            y = Y - h + 6 + i / 2,
            c = i % 12 ? 8 : 19;
          poly(c, x, y, x + 6, y + 3, x - 2, y + 13, x - 8, y + 10);
          pane(x - 8, y + 10, 1, 6, 5, i % 12 ? 7 : 18);
        }
        box(-39, -18, 16, 19, 10, 2);
        for (let i = 0; i < 4; i++) rect(-36, -15 + i * 3, rand(6) + 4, 1, 8);
        rect(-39, 0, 2, 3, 1);
        rect(-25, 0, 2, 3, 1);
      }
      if (shed) {
        box(-38, -21, 18, 11, 18);
        box(-33, -24, 8, 4, 36);
        rect(-37, -17, 15, 2, 20);
        rect(-30, -17, 3, 4, 7);
        box(24, -24, 22, 17, 36);
        box(26, -22, 13, 12, 29);
        for (let j = 0; j < 4; j++) rect(28, -20 + j * 2, 9, 1, 38);
        rect(41, -20, 3, 3, 19);
      }
    },
    168,
    152,
    84,
    124,
  );
}
function crate(x, y) {
  box(x, y, 25, 13, 40);
  for (let j = 0; j < 3; j++) rect(x + 1, y + 1 + j * 4, 23, 2, 5);
  for (let i of [2, 20]) {
    rect(x + i, y, 3, 13, 6);
    rect(x + i + 1, y + 2, 1, 1, 1);
  }
}
function prop(k, lit) {
  return sprite(k + lit, () => {
    shadow(0, 0, 14, 5);
    switch (k) {
      case "lamp":
        box(-7, -6, 15, 8, 37);
        box(-4, -21, 9, 17, 38);
        box(-7, -32, 15, 13, lit ? 22 : 6);
        rect(-4, -31, 5, 10, 8);
        box(-9, -34, 19, 4, 37);
        gem(0, -35, 9, 5, 38);
        rect(-2, -41, 5, 4, 36);
        rect(-3, -18, 2, 11, 39);
        rect(1, -31, 1, 10, 36);
        rect(-6, -26, 13, 1, 36);
        break;
      case "bee":
        for (let x of [-8, 6]) rect(x, -10, 3, 12, 1);
        box(-11, -22, 23, 19, 5);
        for (let j = 0; j < 3; j++) rect(-10, -21 + j * 6, 21, 4, 21);
        rect(-4, -8, 8, 3, 1);
        box(-13, -25, 27, 5, 8);
        break;
      case "table":
        for (let j of [12, 0, -12]) {
          let h = j ? 8 : 15;
          for (let i of [-14, 12]) rect(i + j, -h + i / 2 - j / 2, 4, h, 2);
          pane(-15 + j, -h - 8 - j / 2, 1, 32, 6, 2);
          pane(-15 + j, -h - 10 - j / 2, 1, 32, 5, 6);
        }
        poly(2, -22, -20, -10, -26, 22, -10, 10, -4);
        for (let j = 0; j < 3; j++) pane(-21 + 4 * j, -21 - j * 2, 1, 31, 4, 6);
        pane(-20, -20, 1, 31, 2, 5);
        box(-3, -25, 7, 8, 19);
        flower(-1, -27, 9);
        break;
      case "rock":
        oval(0, -3, 10, 7, 36);
        oval(-2, -5, 7, 5, 38);
        rect(-6, -8, 6, 2, 39);
        break;
    }
  });
}
// El eje de la caja sigue la rampa del molino, con pendiente de −1/2.
function millPickup(door, driver, light, brake, wheel) {
  return sprite("millPickup" + [door, driver, light, brake, wheel], () => {
    // u avanza hacia la batea, v hacia la puerta del conductor.
    function block(u, v, z, length, width, height, top, front, side) {
      const x = u + v, y = (v - u) / 2 - z;
      pane(x, y, 1, width, height, front);
      pane(x + width, y + width / 2, -1, length, height, side);
      poly(top, x,y, x+length,y-length/2, x+length+width,y+(width-length)/2, x+width,y+width/2);
    }
    poly("#39233355", -43,8, 13,-20, 47,-3, -9,25);
    oval(-30, -4, 6, 8, 0);
    block(-28,-14,21,56,28,15,24,0,0);
    block(-27,-13,20,54,26,13,27,26,25);
    pane(-14,3,-1,42,3,8);
    block(5,-14,23,23,28,7,5,3,2);
    for (const z of [30,36]) block(5,-14,z,23,2,4,6,3,4);
    block(10,-10,34,15,20,11,7,6,42);
    block(16,-10,35,2,20,12,4,3,3);
    for (const z of [29,35]) block(5,12,z,23,2,4,6,3,3);
    for (const x of [20,38]) rect(x, -32-(x-20)/2, 3, 15, 2);
    pane(37,-29,-1,5,7,brake ? 20 : 17);
    block(-15,-13,40,20,26,20,24,24,24);
    pane(-26,-37,1,22,15,29);
    pane(-25,-36,1,20,10,30);
    line(-24,-32,-20,-34,31,2);
    pane(0,-28,-1,16,14,29);
    pane(1,-27,-1,14,10,30);
    line(-20,-28,-14,-31,31,2);
    line(4,-22,10,-25,31,2);
    if (driver) {
      oval(-13,-22,4,4,35);
      oval(-13,-27,8,2,6);
      rect(-17,-32,9,5,7);
      rect(-17,-29,9,2,18);
      rect(-15,-23,1,2,0);
    }
    block(-17,-15,44,24,30,5,1,1,1);
    block(-16,-14,44,22,28,4,9,8,7);
    block(-28,-14,22,13,28,3,28,26,25);
    line(-42,-8,-15,5,24);
    line(-42,-15,-30,-21,24);
    line(-42,-15,-14,-1,24);
    line(-42,-15,-42,-2,24);
    pane(-41,-12,1,26,9,8);
    pane(-35,-9,1,14,9,0);
    for (const y of [-8,-5,-2]) pane(-34,y,1,12,1,39);
    for (const x of [-41,-21]) {
      const y = -12+(x+41)/2;
      pane(x,y,1,6,7,1);
      pane(x+1,y+1,1,4,5,light ? 23 : 6);
      rect(x+2,y+3,2,2,9);
    }
    block(-30,-15,9,4,30,4,39,36,0);
    for (const x of [0,32]) {
      const y = 6 - x/2;
      oval(x,y-2,9,10,24);
      oval(x,y,8,9,0);
      oval(x+1,y,5,6,36);
      oval(x+1,y,3,4,39);
      rect(x+(wheel ? 2 : -1),y-1,2,2,37);
    }
    if (door) {
      pane(0,-28,1,16,28,1);
      pane(1,-27,1,14,26,26);
      pane(2,-26,1,12,12,25);
      pane(1,-12,1,14,3,8);
      rect(11,-3,4,2,24);
    } else {
      pane(0,-13,-1,17,17,26);
      pane(0,-12,-1,17,3,8);
      rect(11,-14,5,2,24);
      rect(17,-37,2,33,24);
    }
  }, 104, 90, 52, 62);
}
const usesDiagonalTruck = () => S.city || (onFarm() && !ranching);
function pickup(door, driver, light, brake, wheel, side = false) {
  if (!side && usesDiagonalTruck()) return millPickup(door, driver, light, brake, wheel);
  return sprite(
    "truck" + [door, driver, light, brake, wheel, side, ranching, milling, baking],
    () => {
      shadow(0, -2, 39, 9);
      box(0, -32, 39, 23, 24);
      box(1, -31, 36, 16, 26);
      for (let i of [6, 33]) rect(i, -45, 3, 20, 2);
      for (let j of [-43, -36]) box(2, j, 37, 6, 5);
      box(15, -41, 21, 16, 21);
      for (let j = 0; j < 13; j++) rect(16 + rand(17), -40 + rand(12), 3, 1, 22);
      rect(23, -40, 2, 14, 3);
      (baking ? pastryArt : milling ? millProduct : ranching ? animalProduct : produce)(1, 8, -38);
      if (!ranching && !workshop()) produce(2, 14, -37);
      crate(1, -34);
      box(-37, -22, 75, 17, 24);
      rect(-36, -21, 72, 9, 26);
      rect(-34, -19, 70, 3, 8);
      for (let j of [-30, -24]) box(4, j, 35, 5, 5);
      box(-26, -43, 32, 34, 24);
      box(-24, -41, 28, 19, 8);
      rect(-23, -40, 25, 15, 29);
      rect(-22, -39, 23, 11, 25);
      line(-21, -34, -16, -39, 27, 2);
      rect(-11, -41, 3, 18, 8);
      if (!side) {
        poly(24, -26, -45, -19, -51, 10, -51, 6, -45);
        poly(8, -24, -45, -18, -50, 9, -50, 5, -45);
        poly(25, 5, -43, 10, -49, 10, -31, 5, -25);
      }
      if (driver) {
        oval(-5, -30, 4, 4, 35);
        oval(-6, -35, 7, 2, 6);
        rect(-10, -39, 8, 4, 7);
        rect(-10, -37, 8, 2, 18);
        rect(-8, -31, 1, 2, 1);
      }
      box(-27, -46, 34, 6, 8);
      rect(-24, -46, 27, 2, 9);
      box(-10, -25, 15, 17, 26);
      rect(-8, -22, 12, 3, 8);
      rect(-1, -21, 4, 2, 1);
      box(-42, -26, 30, 18, 25);
      rect(-41, -25, 28, 6, 26);
      rect(-40, -25, 26, 2, 28);
      rect(-41, -19, 28, 3, 8);
      box(-42, -21, side ? 5 : 14, 12, 36);
      for (let j = 0; j < 3; j++) rect(-41, -19 + j * 3, side ? 3 : 11, 1, 39);
      for (let x of side ? [-41] : [-41, -31]) box(x, -22, 6, 7, light ? 23 : 8);
      box(-44, -11, 19, 5, 39);
      if (!side) {
        line(-40, -27, -33, -32, 24, 2);
        poly(27, -40, -26, -33, -31, -25, -31, -25, -26);
      }
      box(34, -19, 6, 7, brake ? 19 : 17);
      rect(31, -7, 12, 3, 36);
      for (let x of [-19, 24]) {
        oval(x, -8, 11, 10, 24);
        oval(x, -7, 9, 9, 0);
        oval(x, -7, 6, 6, 36);
        oval(x, -7, 4, 4, 39);
        rect(x + (wheel ? 2 : -2), -9, 2, 3, 37);
      }
      if (door) {
        poly(1, -9, -39, 10, -31, 10, -1, -9, -9);
        pane(-8, -37, 1, 16, 26, 26);
        pane(-7, -36, 1, 14, 11, 25);
        pane(-8, -22, 1, 16, 3, 8);
        rect(4, -12, 3, 2, 1);
      }
    },
    100,
    66,
    50,
    57,
  );
}
function farmer(dir, step, act, breath) {
  return sprite(
    "farmer" + [dir, step, act, breath],
    () => {
      let back = dir >= 3,
        p = dir === 2,
        b = breath ? 1 : 0,
        dx = dir === 0 || dir === 4 ? 0 : p ? 4 : 2;
      function implement() {
        if (act === 1 || act === 2) {
          const c = sprite("implement" + act, () => toolArt(act - 1), 28, 28, 14, 14);
          stamp(c, breath ? 16 : 12, breath ? -8 : -21, !breath);
        } else if (act === 3) {
          for (let j = 0; j < 4; j++) rect(11 + j * 3, -12 + ((j * 3 + (breath ? 5 : 0)) % 12), 2, 3, 31);
        }
      }
      if (back) implement();
      for (let d of [-1, 1]) {
        let x = d * (p ? 1 : 3) + step * d * (p ? 5 : 2),
          y = d * step;
        box(x - 2, -8 + y, 5, 8, 29);
        box(x - 2, -4 + y, 6, 5, 2);
      }
      g.translate(0, -b);
      box(-6, -17, 13, 13, 18);
      box(-5, -12, 11, 8, 30);
      for (let d of [-1, 1]) {
        let x = d * 6 - step * d * (p ? 4 : 2);
        box(x - 2, -15 - step * d, 5, 7, 19);
        box(x - 2, -10 - step * d, 5, 5, 35);
        line(d * 4, -17, back ? -d * 4 : d * 3, -10, 30, 2);
        if (back) {
          rect(d * 3 - 1, -8, 3, 3, 29);
          rect(d * 3 - 1, -8, 3, 1, 31);
        }
      }
      rect(-4, -11, 10, 2, 29);
      rect(-1, -11, 3, 2, 5);
      oval(dx / 2, -21, p ? 6 : 8, 7, 1);
      oval(dx / 2, -20, p ? 5 : 7, 6, 2);
      if (dir < 4) {
        if (back) {
          rect(5, -21, 3, 5, 35);
          rect(6, -19, 2, 2, 7);
        }
        if (!back) {
          oval(dx, -20, p ? 5 : 6, 5, 35);
          rect(dx - 4, -23, 9, 4, 7);
          for (let j of p ? [3] : [-3, 3]) rect(dx + j, -21, 2, 3, 0);
          rect(dx + 1, -17, 2, 1, 2);
          if (p) rect(9, -20, 2, 2, 35);
        }
        rect(dx - 7, -21, 2, 4, 35);
      }
      oval(0, -26, 12, 4, 1);
      oval(0, -26, 11, 3, 6);
      box(-7, -34, 15, 10, 6);
      rect(-5, -34, 10, 2, 8);
      rect(-6, -32, 4, 4, 7);
      rect(-7, -28, 15, 3, 18);
      rect(-10, -25, 20, 1, 7);
      if (back || p) {
        let x = -dx * 2;
        rect(x - 3, -29, 7, 4, 19);
        rect(x, -29, 2, 4, 17);
        for (let d of [-1, 1]) line(x, -26, x + 3 * d + step + b, -21, 18, 2);
      }
      if (p) {
        rect(8, -20, 4, 2, 35);
        rect(7, -21, 2, 3, 0);
      }
      if (!back) implement();
    },
    58,
    52,
    26,
    44,
  );
}

function ground(room) {
  if (S.city) return sprite("cityGround", cityGround, 800, 460, 400, 210);
  if (S.market) return sprite("paving", paving, 800, 460, 400, 210);
  return sprite(
    "ground" + room + milling + baking,
    () => {
      if (room) {
        roomFloor();
        return;
      }
      for (let x = -320; x < 320; x++) {
        let y = 160 - abs(floor(x / 2)),
          h = R(21 + 17 * cos(x / 210) + 3 * sin(x * 0.08) + rand(4));
        rect(x, y, 1, h, 1);
        rect(x, y, 1, h - 3, x < 0 ? 3 : 2);
        rect(x, y, 1, R(h * 0.65) + rand(5), x < 0 ? 40 : 3);
        rect(x, y, 1, 10 + rand(7), x < 0 ? 41 : 40);
        for (let j = 0; j < 4; j++) rect(x, y + 5 + rand(h - 7), rand(3) + 1, 2, [2, 3, 41][rand(3)]);
        rect(x, y, 1, 6 + rand(6), 10);
        rect(x, y, 1, 4 + rand(5), 12);
        rect(x, y, 1, rand(5) + 2, 14);
      }
      for (let i = 1; i <= 16; i++)
        for (let j = 1; j <= 16; j++) {
          let [x, y] = iso(i - 8.5, j - 8.5);
          const path = baking ? bakeryPath(i,j) : milling ? millPath(i,j) : road(i,j);
          stamp(tile(path ? "path" : "grass", rand(23)), x, y);
        }
      const ramp = workshop() ? millDrive : 1;
      for (let j = 17; j <= 19; j++)
        for (let i = ramp; i <= ramp + 1; i++) {
          let [x, y] = iso(i - 8.5, j - 8.5);
          for (let k = 7; k > 0; k--) gem(x, y + k, 20, 10, k > 4 ? 2 : 40);
          stamp(tile("path", i + j), x, y);
        }
      for (let j = 0; j < 16; j++) {
        fence(-300 + j * 20, -10 - j * 10, -1);
        fence(j * 20, -160 + j * 10, 1);
      }
    },
    800,
    460,
    400,
    210,
  );
}
function water() {
  let prev = seed;
  seed = 28;
  gem(0, 0, 60, 30, 40);
  gem(0, 0, 57, 28, 6);
  gem(0, 0, 54, 27, 27);
  gem(0, 0, 50, 24, 26);
  gem(0, -3, 42, 19, 25);
  for (let i = 0; i < 44; i++) {
    let x = rand(84) - 42,
      y = rand(38) - 19;
    if (abs(x) + abs(y) * 2 < 45) rect(x + 3 * sin(t + i), y, rand(5) + 2, 1, i % 2 ? 27 : 26);
  }
  for (let i = 0; i < 3; i++) {
    let a = t * 0.55 + i * 2.1,
      x = cos(a) * 28,
      y = sin(a) * 12;
    oval(x, y, 5, 2, 8);
    rect(x - 2, y - 2, 3, 5, 19);
    rect(x + Math.sign(sin(a)) * 5, y - 1, 3, 3, 20);
  }
  for (let [x, y] of [
    [-28, 4],
    [-19, 9],
    [23, -8],
  ]) {
    oval(x, y, 6, 3, 11);
    oval(x, y - 1, 5, 2, 14);
  }
  flower(-28, 2, 34);
  stamp(prop("rock", false), -24, -12);
  for (let j = 0; j < 3; j++) {
    fence(-40 + 20 * j, -10 - 10 * j, -1);
  }
  seed = prev;
}
function badge(k, x, y) {
  y += R(sin(3 * t) * 2);
  oval(x, y, 11, 11, 1);
  oval(x, y, 10, 10, 5);
  oval(x, y - 1, 9, 9, 8);
  poly(1, x - 4, y + 10, x + 4, y + 10, x, y + 14);
  if (k === "truck") {
    oval(x, y, 7, 7, 24);
    oval(x, y, 5, 5, 8);
    line(x - 5, y - 1, x + 5, y - 1, 24, 2);
    rect(x - 1, y, 3, 6, 24);
  }
  if (k === "cafe") {
    oval(x, y, 5, 5, 36);
    oval(x, y, 4, 4, 9);
    oval(x, y, 2, 2, 39);
    for (let d of [-7, 7]) rect(x + d, y - 5, 1, 11, 1);
    rect(x - 9, y - 5, 1, 4, 1);
    rect(x - 5, y - 5, 1, 4, 1);
    rect(x - 9, y - 2, 5, 1, 1);
    oval(x + 7, y - 3, 1, 3, 1);
  }
}
function chicken(x, y, d) {
  shadow(x, y, 6, 2);
  let j = R(sin(t * 10));
  rect(x - 2, y - 3, 1, 4 + j, 4);
  rect(x + 2, y - 3, 1, 4 - j, 4);
  oval(x, y - 5, 6, 4, 39);
  oval(x, y - 6, 5, 3, 9);
  rect(x - d * 5, y - 9, 2, 4, 8);
  oval(x + d * 4, y - 9, 3, 3, 8);
  rect(x + d * 4, y - 10, 1, 1, 1);
  rect(x + d * 3 - 1, y - 14, 4, 3, 19);
  rect(x + d * 7 - 1, y - 9, 3, 2, 21);
}
let hens = [
  [6, 7],
  [12, 8],
  [9, 14],
].map(([x, y]) => ({ x, y, u: x, v: y, d: 1 }));
function sky() {
  let c = deep()
    ? ["#30305b", "#735d93", "#b494aa"]
    : night()
      ? ["#aa88ac", "#ffac80", "#ffe49f"]
      : ["#65bdea", "#a4e5f6", "#fff1c2"];
  let grad = g.createLinearGradient(0, 0, 0, H * 0.92);
  c.forEach((a, i) => grad.addColorStop(i / 2, a));
  rect(0, 0, W, H, grad);
  let old = seed;
  seed = 450;
  for (let i = 0; i < 55; i++) {
    let x = rand(W),
      y = rand(R(H * 0.7));
    if (deep() || i < 15) star(x, y, i % 2 ? 9 : 8, 1 + R(1 + sin(t * 2 + i)));
  }
  for (let i = 0; i < 16; i++) {
    let x = ((rand(W + 280) + t * (2 + (i % 4))) % (W + 280)) - 140,
      y = R(H * 0.13) + rand(R(H * 0.71)),
      r = rand(24) + 16;
    g.globalAlpha = 0.45 + rand(5) * 0.1;
    for (let [j, b] of [
      [5, deep() ? "#977d9c" : "#cceffa"],
      [0, night() ? 7 : 9],
    ]) {
      for (let k = -2; k <= 2; k++) {
        let w = R(r * (1 - abs(k) * 0.21));
        oval(x + k * r * 0.86, y + j - w * 0.35, w, R(w * 0.69), b);
      }
      rect(x - r * 2.3, y + j, r * 4.6, 5, b);
      rect(x - r * 2.6, y + j + 8, r, 2, b);
    }
    g.globalAlpha = 1;
  }
  for (let j = 0; j < 3; j++) {
    let c = (
      deep()
        ? ["#68598b", "#494774", "#35365f"]
        : night()
          ? ["#da8b76", "#996578", "#604963"]
          : ["#9cd8d2", "#69bdb1", "#428e89"]
    )[j];
    for (let x = 0; x < W; x += 2) {
      let y =
        H * (0.93 + j * 0.065 - 0.26 * Math.pow(abs(x / W - 0.5) * 2, 2)) +
        (sin(x * 0.018 + j * 3) + sin(x * 0.045 + j)) * 12;
      rect(x, y, 2, H, c);
      if (j && rand(6) === 0) {
        let h = rand(26) + 8;
        poly(c, x - 8, y + 9, x, y - h, x + 8, y + 9);
      }
    }
  }
  seed = old;
}
