"use strict";
function lampshade(x, y, green) {
  oval(x, y, 7, 3, 1);
  oval(x, y - 1, 6, 2, 5);
  rect(x - 1, y - 14, 3, 13, 2);
  rect(x - 1, y - 13, 1, 12, 7);
  oval(x, y - 11, 8, 4, 2);
  oval(x, y - 11, 7, 3, 23);
  poly(green ? 45 : 21, x - 8, y - 12, x - 4, y - 21, x + 4, y - 21, x + 8, y - 12);
  poly(green ? 47 : 7, x - 7, y - 12, x - 4, y - 20, x, y - 20, x - 1, y - 12);
  oval(x, y - 21, 4, 1, green ? 46 : 8);
  rect(x - 1, y - 23, 2, 2, 2);
}
function furniture(k) {
  return sprite(
    "interior-" + k,
    () => {
      switch (k) {
        case "bed":
          // El cabecero se apoya contra la pared izquierda.
          block(-19, -17, 0, 3, 34, 25);
          block(-20, -18, 24, 5, 36, 3, 6);
          for (let v of [-17, 15]) block(-20, v, 0, 4, 4, 29, 7, 5, 2);
          legs(18, 16, 7);
          block(-16, -16, 4, 34, 32, 5);
          block(-16, -16, 9, 34, 32, 5, 9, 8, 39, 37);
          for (let v of [-15, 1]) {
            block(-15, v, 14, 10, 14, 3, 8, 39, 38, 38);
            plane(-14, v + 1, 18, 8, 12, 9);
          }
          block(-4, -17, 8, 21, 34, 7, 19, 18, 17, 17);
          for (let i = 0; i < 3; i++)
            for (let j = 0; j < 5; j++) {
              let u = -3 + 6 * i,
                v = -15 + 6 * j;
              plane(u, v, 15, 5, 5, (i + j) % 2 ? 18 : 20);
              plane(u + 1, v + 1, 15, 3, 3, (i + j) % 2 ? 19 : 7);
            }
          block(-6, -17, 14, 4, 34, 3, 8, 7, 39, 37);
          block(17, -17, 1, 3, 34, 11);
          block(16, -18, 11, 4, 36, 2, 6);
          break;
        case "books":
        case "wardrobe": {
          let books = k === "books",
            a = books ? 18 : 10,
            h = books ? 40 : 45;
          block(-a, -9, 1, 2 * a, 14, h, 41, 2, 40);
          block(-a - 1, -10, h, 2 * a + 2, 16, 3, 6, 41, 3);
          block(-a - 1, -9, 0, 2 * a + 2, 15, 4);
          for (let i = 0; i < 2; i++) frontPanel(-a + 1 + i * (a - 1), 5, 4, a - 2, h - 5, books ? 0 : 5);
          if (books) {
            for (let row = 0; row < 3; row++) {
              let z = 5 + 12 * row;
              for (let j = 0; j < 11; j++) {
                let u = -16 + j * 3,
                  h = 6 + ((j * 7 + row) % 5);
                frontPanel(u, 5, z, 2, h, [19, 6, 26, 30, 14, 34, 8][(j + row * 3) % 7]);
                frontPanel(u, 5, z + 2, 2, 1, 7);
              }
              frontPanel(-a, 6, z - 1, 2 * a, 2, 5);
            }
          } else {
            for (let u of [-8, 1]) {
              frontPanel(u, 5, 7, 7, 29, 40);
              frontPanel(u + 1, 5, 8, 5, 27, 41);
              frontPanel(u, 5, 11, 7, 2, 5);
              frontPanel(u, 5, 29, 7, 2, 5);
            }
            for (let u of [-2, 2]) rect(...project(u, 6, 20), 2, 2, 22);
          }
          for (let i = 0; i < 3; i++) pane(a - 3 + i * 4, R((a + 3 - i * 4) / 2) - h + 4, -1, 2, h - 8, 2);
          break;
        }
        case "fire":
          block(-9, -9, 0, 13, 18, 50, 39, 37, 36);
          for (let i = 0; i < 3; i++)
            for (let j = 0; j < 3; j++) {
              let [x, y] = project(4, -9 + j * 6, 36 + i * 5);
              pane(x - 5, y - 3, -1, 5, 4, (i + j) % 2 ? 37 : 38);
            }
          block(-10, -14, 0, 18, 28, 30, 38, 37, 36);
          block(-10, -15, 29, 20, 30, 4, 6, 40, 2);
          for (let v of [-9, 8]) {
            let [x, y] = project(4, v, 33);
            oval(x, y, 3, 1, 40);
            rect(x - 1, y - 6, 3, 6, 8);
            oval(x, y - 8, 1, 2, 22);
          }
          block(-9, -15, 0, 23, 30, 4, 39, 38, 36);
          for (let i = 0; i < 4; i++)
            for (let v of [-14, 9]) {
              let [x, y] = project(8, v, 5 + i * 6);
              pane(x - 5, y - 3, -1, 5, 5, i % 2 ? 38 : 37);
            }
          pane(-1, -16, -1, 18, 20, 0);
          pane(0, -13, -1, 16, 15, 17);
          for (let j = 0; j < 3; j++) pane(j * 6 - 1, -21 - j * 3, -1, 5, 5, 39);
          break;
        case "sofa":
        case "seat":
        case "chair": {
          if (k === "seat") g.scale(-1, 1);
          let a = k === "sofa" ? 19 : 9,
            wood = k === "chair",
            b = 9;
          legs(a, b, 6);
          block(-a, -b, 3, 2 * a, 18, 6, 46, wood ? 40 : 45, wood ? 2 : 10);
          if (wood) {
            for (let u of [-8, 6]) block(u, 6, 7, 2, 3, 14);
            block(-9, 6, 17, 18, 3, 6, 6, 41, 2);
            break;
          }
          block(-a, -9, 8, 2 * a, 5, 16, 47, 46, 45, 10);
          for (let u = -a + 3; u < a - 3; u += 16) {
            let w = min(15, a - 3 - u);
            block(u, -4, 9, w, 13, 4, 47, 46, 45, 11);
            frontPanel(u, -4, 15, w, 7, 47);
            frontPanel(u + 4, -4, 18, 2, 2, 45);
          }
          for (let u of [-a, a - 4]) block(u, -6, 5, 4, 16, 12, 47, 46, 45, 10);
          if (k === "sofa")
            for (let u of [-12, 5]) {
              block(u, -3, 13, 7, 4, 8, 8, 7, 5, 40);
              flower(...project(u + 4, 1, 17), 19);
            }
          break;
        }
        case "divider":
          for (let v of [-9, 7]) block(-2, v, 0, 4, 3, 31, 6);
          for (let v = -6; v < 7; v += 3) block(-1, v, 3, 2, 2, 24, 6, 5, 41, 40);
          for (let z of [1, 24]) block(-2, -9, z, 4, 19, 4, 6);
          break;
        case "pot":
          oval(0, -2, 5, 2, 2);
          rect(-5, -12, 11, 10, 3);
          rect(-4, -11, 5, 9, 4);
          oval(0, -11, 7, 4, 2);
          oval(0, -13, 7, 3, 20);
          oval(0, -13, 5, 2, 1);
          for (let j = 0; j < 8; j++) {
            let x = R(6 * sin(j * 4)),
              y = -14 - ((j * 7) % 12);
            line(0, -13, x, y, 11);
            leaf(x, y, j % 2 ? 1 : -1, j % 3 ? 13 : 45);
          }
          flower(-4, -23, 34);
          flower(5, -18, 8);
          break;
        case "floorlamp":
          oval(0, 0, 7, 3, 1);
          oval(0, -1, 6, 2, 5);
          rect(-1, -22, 3, 21, 2);
          rect(-1, -22, 1, 21, 6);
          lampshade(0, -20, false);
          break;
        default: {
          let desk = k === "desk",
            tea = k === "tea",
            a = desk ? 19 : tea ? 12 : 9,
            b = tea ? 7 : 9,
            h = tea ? 10 : 16;
          legs(a, b, h - 2);
          if (k === "night" || desk) {
            let u = desk ? 7 : -8;
            block(u, -7, 2, a - u - 1, 15, 12);
            for (let z of [4, 9]) {
              frontPanel(u + 1, 8, z, a - u - 3, 4, 5);
              frontPanel(u + 4, 8, z + 2, 3, 1, 7);
            }
          }
          block(-a, -b, h - 3, 2 * a, 2 * b, 3, 6, 41, 2);
          for (let i = -b + 4; i < b; i += 5) plane(-a + 1, i, h, 2 * a - 2, 1, 5);
          if (desk) {
            plane(-7, -4, h, 15, 10, 9);
            plane(0, -4, h, 1, 10, 38);
            for (let j = 0; j < 3; j++) plane(2, -2 + j * 2, h, 4, 1, 38);
            block(10, -6, h, 4, 4, 5, 30, 29, 0);
            line(16, -19, 21, -31, 9, 2);
            line(18, -23, 21, -31, 36);
          }
          if (desk || k === "night") lampshade(desk ? -10 : 0, desk ? -22 : -16, desk);
          if (tea) {
            oval(0, -11, 7, 3, 8);
            oval(4, -15, 3, 2, 9);
            oval(4, -15, 2, 1, 2);
            rect(-4, -17, 8, 6, 39);
            oval(0, -17, 4, 2, 9);
            oval(0, -17, 3, 1, 2);
          }
          if (k === "radio") {
            block(-8, -4, 16, 16, 8, 12, 5, 40, 2);
            frontPanel(-7, 4, 18, 9, 8, 1);
            for (let i = 0; i < 4; i++) frontPanel(-7 + i * 2, 4, 19, 1, 6, 6);
            for (let z of [19, 24]) oval(...project(5, 4, z), 1, 1, 7);
          }
        }
      }
    },
    112,
    112,
    56,
    84,
  );
}
// El piso mide 320 × 160 píxeles proyectados. El marco incluye también
// las paredes de 66 píxeles, el zócalo y el espacio de los indicadores.
function houseOverview() {
  const top = (W < H || W * scale <= 540 ? 132 : 74) / scale;
  const fit = Math.min((W-24)/330, (H-top-14)/234);
  const centerY = Math.max(H/2 + 33*fit, top + 150*fit);
  return {fit, centerY};
}
const roomOverview = () => S.city ? hallOverview() : houseOverview();

// Mosaico continuo de madera. Comparte los ejes y la escala de las
// casillas interiores, pero no añade superficies de interacción.
function houseTiles(z) {
  const tiles = sprite("house-tiles", () => {
    rect(0,0,160,80,3);
    for (let row=0;row<=8;row++) for (let col=0;col<=4;col++) {
      const x=40*col + (row%2)*20, y=row*10;
      const grain=(row%8*3+col%4*5)%7;
      gem(x,y,20,10,40);
      gem(x,y,18,9,grain < 3 ? "#b76c36" : "#b16834");
      line(x-17,y,x,y-8,"#ce8247");
      line(x,y+9,x+18,y,3);
      for (let d=-1;d<=1;d++) {
        const u=x-6+grain, v=y+d*3;
        line(u,v,u+6,v+3,"#a45b2e");
      }
    }
  },160,80,0,0);
  g.save();
  g.translate(0,10);
  g.fillStyle = g.createPattern(tiles,"repeat");
  g.fillRect(-cx/z-1,80-cy/z-1,W/z+2,H/z+2);
  g.restore();
}

function roomFloor(civic = false) {
  g.save();
  g.translate(0, -80);
  if (!civic) {
    plane(-3,-3,0,186,146,2);
    plane(-2,-2,0,184,144,6);
  }
  plane(0, 0, 0, 180, 140, 40);
  for (let v = 0; v < 140; v += 7) {
    for (let u = -(v % 5) * 9; u < 180; u += 44) {
      let x = max(0, u),
        w = min(180, u + 44) - x;
      plane(x, v, 0, w, 7, 40);
      plane(x + 1, v, 0, w - 1, 6, [41, 41, 5, 41, 5][rand(5)]);
      plane(x + 2, v, 0, w - 2, 1, 5);
      if (w > 17) {
        plane(x + 4, v + 3, 0, 8, 1, 5);
        plane(x + w - 3, v + 2, 0, 1, 1, 40);
      }
    }
  }
  for (let [u, v, w, d, c, mid] of civic ? [[25,22,148,44,24,26],[45,76,108,38,17,18]] : [
    [12, 24, 56, 48, 33, 34],
    [126, 32, 52, 40, 25, 26],
    [60, 79, 62, 54, 17, 18],
  ]) {
    for (let [j, color] of [
      [0, 1],
      [1, 7],
      [3, c],
      [6, 7],
      [7, mid],
      [10, c],
    ])
      plane(u + j, v + j, 0, w - 2 * j, d - 2 * j, color);
    for (let x = 6; x < w - 3; x += 6) for (let y of [-2, d]) plane(u + x, v + y, 0, 2, 2, 8);
    let [x, y] = project(u + w / 2, v + d / 2);
    for (let i of [-12, 0, 12]) {
      gem(x + i, y, 6, 3, 7);
      gem(x + i, y, 3, 2, mid);
    }
  }
  // Sombras sobre el parquet, antes de superponer los muebles.
  for (let o of civic ? office : inside) {
    if (o.k === "exit") continue;
    let w = 10,
      d = 10;
    for (let [i, j] of o.cells) {
      w = max(w, abs(i - o.x) * 20 + 9);
      d = max(d, abs(j - o.y) * 20 + 9);
    }
    let u = o.x * 20 - 10 - w,
      v = o.y * 20 - 10 - d;
    plane(u + 4, v - 1, 0, w * 2 + 4, d * 2, "#39233339");
    plane(u + 2, v + 1, 0, w * 2, d * 2, "#39233338");
  }
  g.restore();
}
function walls(lit) {
  return sprite(
    "room-wall" + lit + deep(),
    () => {
      g.save();
      g.translate(0, -80);
      for (let sign of [-1, 1]) {
        let n = sign === 1 ? 180 : 140;
        g.save();
        g.scale(sign, 1);
        block(0, -4, 0, n, 4, 66, 6, sign === 1 ? 8 : 7, 2);
        for (let j = 0; j < n; j += 10) {
          frontPanel(j, 0, 0, 10, 15, 2);
          frontPanel(j + 1, 0, 1, 8, 12, 40);
          frontPanel(j + 2, 0, 2, 1, 10, 5);
          if (j % 40 === 0) block(j, 0, 0, 3, 2, 64, 6, 41, 40);
        }
        for (let z of [1, 14, 62]) block(0, 0, z, n, 3, 3, 6, 40, 2);
        for (let x of sign === 1 ? [46, 158] : [30, 113]) {
          block(x - 12, 0, 20, 24, 2, 32, 6);
          frontPanel(x - 10, 2, 22, 20, 28, deep() ? 29 : lit ? 20 : 31);
          frontPanel(x - 10, 2, 23, 20, 9, deep() ? 24 : lit ? 5 : 47);
          for (let i of [-8, 3]) frontPanel(x + i, 2, 37, 2, 11, deep() ? 30 : lit ? 21 : 28);
          frontPanel(x - 1, 2, 22, 2, 28, 2);
          frontPanel(x - 10, 2, 35, 20, 2, 2);
          block(x - 14, 0, 19, 28, 5, 3, 7, 41, 2);
          for (let i of [-12, 8]) {
            frontPanel(x + i, 3, 23, 5, 27, 18);
            frontPanel(x + i + 1, 3, 24, 2, 26, 19);
            frontPanel(x + i, 3, 30, 5, 2, 7);
          }
          block(x - 14, 0, 51, 28, 3, 2, 6);
        }
        g.restore();
      }
      block(0, 0, 0, 4, 4, 66, 6);
      // Cuadro, reloj y rótulos pegados a los planos verticales.
      block(8, 0, 28, 22, 2, 18, 6);
      frontPanel(10, 2, 30, 18, 14, 31);
      frontPanel(10, 2, 30, 18, 5, 13);
      frontPanel(20, 2, 35, 6, 3, 14);
      frontPanel(13, 2, 39, 3, 3, 22);
      oval(68, -14, 7, 9, 2);
      oval(68, -14, 5, 7, 8);

      g.restore();
    },
    410,
    250,
    190,
    160,
  );
}
function wallSign(s, x, y, d) {
  let board = sprite(
    "plaque" + s,
    () => {
      box(-22, -6, 44, 12, 2);
      label(s, 0, 3, 8);
    },
    44,
    12,
    22,
    6,
  );
  for (let j = -22; j < 22; j++) g.drawImage(board, j + 22, 0, 1, 12, x + j, y + R((j * d) / 2) - 6, 1, 12);
}
