"use strict";
// Plaza del mercado. Las tres tiendas comparten existencias con la granja.
const stalls = { sell: "Vender", goods: "Comprar", buy: "Semillas" };
const plaza = [];
function marketMap() {
  const put = (k, x, y, w = 1, h = 1) => add(k, x, y, w, h, 2);
  placeParking(put);
  put("sell", 3, 9, 2, 3);
  put("goods", 7, 4, 3, 2);
  put("buy", 12, 4, 3, 2);
  put("fountain", 9, 9, 2, 2);
  put("bell", 2, 2, 2, 2);
  for (let [x, y] of [
    [1, 5],
    [1, 8],
    [5, 1],
    [9, 1],
    [14, 1],
    [16, 3],
    [16, 6],
    [16, 11],
  ])
    put("oak", x, y);
  for (let [x, y] of [
    [1, 3],
    [8, 1],
    [12, 1],
    [16, 5],
    [16, 12],
  ])
    put("bush", x, y);
  for (let [x, y] of [
    [2, 12],
    [5, 3],
    [10, 3],
    [15, 7],
    [14, 12],
    [6, 12],
  ])
    put("lamp", x, y);
  for (let [x, y] of [
    [3, 6],
    [7, 12],
    [13, 10],
  ])
    put("bench", x, y, 2);
  for (let [x, y] of [
    [13, 12],
    [2, 6],
    [10, 2],
    [15, 9],
  ])
    put("flowers", x, y);
  for (let [x, y] of [
    [4, 7],
    [11, 7],
    [12, 11],
    [9, 7],
  ])
    put("visitor", x, y);
}
function paving() {
  g.save();
  g.translate(0, -160);
  block(0, 0, -5, 320, 320, 5, 38, 39, 37);
  for (let v = 0; v < 320; v += 8)
    for (let u = v % 16 === 0 ? 0 : -8; u < 320; u += 16) {
      let a = max(0, u),
        w = min(320, u + 16) - a;
      let rim = a < 16 || v < 16 || v >= 304 || u >= 304;
      let color = rim ? [40, 41, 5][rand(3)] : [39, 39, 39, 7, 39, 38][rand(6)];
      plane(a, v, 0, w - 1, 7, color);
      plane(a, v, 0, w - 1, 1, rim ? 6 : 8);
      if (rand(3) === 0) plane(a + 2, v + 4, 0, 3, 1, rim ? 41 : 38);
    }
  for (let a of [0, 1, 2, 3]) {
    for (let j = 0; j < 16; j++) {
      let [u, v] = [
        [j * 20, 0],
        [0, j * 20],
        [j * 20, 300],
        [300, j * 20],
      ][a];
      if ((u < 40 && v >= 260) || u + v === 0) continue;
      plane(u, v, 1, 20, 20, 13);
      for (let k = 0; k < 10; k++) plane(u + rand(18), v + rand(18), 1, 2, 2, rand(2) ? 14 : 12);
    }
  }
  for (let [size, col] of [
    [110, 37],
    [106, 8],
    [100, 25],
    [96, 26],
    [90, 8],
    [86, 39],
  ]) {
    plane(180 - size / 2, 180 - size / 2, 1, size, size, col);
  }
  for (let i = 0; i < 4; i++) {
    let x = R(cos((i * PI) / 2) * 48),
      y = R(sin((i * PI) / 2) * 24);
    gem(x, 179 + y, 15, 8, 25);
    gem(x, 179 + y, 11, 6, 8);
    gem(x, 179 + y, 7, 4, 21);
  }
  plane(0, 240, 0, 320, 80, 29);
  for (let v = 240; v < 320; v += 8)
    for (let u = 0; u < 320; u += 10)
      if (rand(14) === 0) plane(u, v, 0, 9, 7, 36);
  parkingSurface();
  for (let o of plaza) {
    let [x, y] = iso(o.x - 0.5, o.y - 0.5);
    if (stalls[o.k]) {
      gem(x, y, 63, 32, 1);
      gem(x, y, 61, 31, stallsColor(o.k));
      gem(x, y, 55, 28, 7);
      gem(x, y, 51, 26, stallsColor(o.k));
    }
    oval(x + 6, y + 4, stalls[o.k] ? 43 : 17, stalls[o.k] ? 15 : 6, "#39233335");
  }
  g.restore();
}
function stallsColor(k) {
  return k === "sell" ? 18 : k === "goods" ? 25 : 45;
}
function merchant(x, y, v) {
  g.save();
  g.translate(x, y);
  let shirt = [33, 25, 18][v],
    skin = [35, 6, 5][v];
  box(-5, -9, 12, 11, shirt);
  rect(-3, -6, 8, 7, 8);
  for (let d of [-1, 1]) {
    rect(d * 6, -7, 3, 7, shirt);
    rect(d * 6, -2, 3, 3, skin);
  }
  oval(0, -15, 7, 7, 1);
  oval(-1, -13, 5, 6, skin);
  for (let d of [-3, 1]) rect(d, -14, 2, 3, 0);
  rect(-2, -9, 3, 1, 2);
  oval(0, -18, 8, 3, 2);
  oval(0, -19, 7, 3, [34, 27, 21][v]);
  rect(-5, -23, 11, 5, shirt);
  rect(-3, -23, 6, 1, 8);
  if (v === 0) flower(5, -18, 8);
  g.restore();
}
function stallImage(k, lit, display = null) {
  return sprite(
    display ? "outer-stall-" + display.id + lit : "shop-" + k + lit + ranching + milling + baking,
    () => {
      const goods = display?.goods ?? (baking ? pastryArt : milling ? millProduct : ranching ? animalProduct : produce);
      let color = display?.shade ?? stallsColor(k),
        light = display?.color ?? (k === "sell" ? 19 : k === "goods" ? 26 : 46);
      if (k === "sell") g.scale(-1, 1);
      block(-27, -16, 0, 54, 5, 27, 6, 40, 2);
      for (let i = 0; i < 3; i++) {
        block(-26 + i * 18, -14, 18, 16, 8, 7, 41);
        goods(i, -6 + i * 18, -36 + i * 9);
      }
      for (let u of [-26, 23]) for (let v of [-15, 12]) block(u, v, 0, 3, 3, 59, 6, 5, 2);
      merchant(0, -6, display ? display.id % 3 : k === "sell" ? 0 : k === "goods" ? 1 : 2);
      block(-27, 6, 0, 54, 13, 13, 5, 40, 2);
      for (let j = 0; j < 9; j++) frontPanel(-26 + j * 6, 19, 2, 5, 10, j % 2 ? 5 : 41);
      block(-28, 5, 12, 56, 15, 3, 6, 5, 3);
      for (let j = 0; j < 3; j++) {
        let u = -26 + j * 18;
        block(u, 7, 15, 16, 11, 4, 2, 41, 40);
        let [x, y] = project(u + 8, 13, 22);
        if (k === "buy") {
          g.save();
          g.translate(x, y);
          g.scale(0.68, 0.68);
          if (baking) ingredientArt(j,0,0);
          else if (milling) millInput(j, 0, 0);
          else if (ranching) feedArt();
          else seedPacket(j);
          g.restore();
        } else goods(j, x, y);
        frontPanel(u, 18, 16, 16, 2, 6);
      }
      block(-32, -3, 0, 12, 12, 11, 6);
      goods(k === "buy" ? 0 : 2, -29, -17);
      g.translate(0, -15);
      // Toldo de lona a dos aguas, con faldón festoneado.
      for (let j = 0; j < 10; j++) {
        let u = -30 + j * 6;
        for (let d of [-1, 1]) {
          poly(
            j % 2 ? (d > 0 ? 8 : 7) : d > 0 ? light : color,
            ...project(u, 0, 62),
            ...project(u + 6, 0, 62),
            ...project(u + 6, d * 21, 44),
            ...project(u, d * 21, 44),
          );
          line(...project(u, 0, 62), ...project(u, d * 21, 44), j % 2 ? 9 : color);
        }
        frontPanel(u, 21, 37, 6, 8, j % 2 ? 7 : color);
        frontPanel(u + 1, 21, 35, 4, 3, j % 2 ? 7 : color);
      }
      poly(color, ...project(30, 0, 62), ...project(30, -21, 44), ...project(30, 21, 44));
      for (let d of [-1, 1]) line(...project(30, 0, 62), ...project(30, d * 21, 44), 1, 2);
      line(...project(-30, 0, 62), ...project(30, 0, 62), 1, 3);
      line(...project(-30, 0, 63), ...project(30, 0, 63), 7, 2);
      for (let u of [-27, 27]) {
        let [x, y] = project(u, 19, 34);
        line(x, y, x, y + 5, 1);
        box(x - 3, y + 4, 7, 8, lit ? 23 : 21);
        rect(x - 1, y + 5, 2, 5, 8);
      }
    },
    144,
    155,
    72,
    120,
  );
}
function plazaProp(k, lit) {
  return sprite(
    "plaza-" + k + lit,
    () => {
      if (k === "bell") {
        block(-17, -17, 0, 34, 34, 6, 39, 38, 36);
        block(-14, -14, 6, 28, 28, 44, 7, 8, 6);
        for (let i of [-13, 10]) for (let j of [-13, 10]) block(i, j, 6, 3, 3, 46, 6);
        block(-16, -16, 50, 32, 32, 4, 5);
        for (let d of [-1, 1]) {
          oval(d * 13, -32, 9, 10, 2);
          oval(d * 13, -32, 7, 8, 8);
          line(d * 13, -32, d * 13, -38, 1);
          line(d * 13, -32, d * 13 + 4, -30, 1);
        }
        for (let j = 0; j < 6; j++) {
          let a = 21 - j * 3,
            h = 55 + j * 5;
          poly(17, -a, -h, 0, -h - 21, a, -h, 0, -h + a / 2);
          poly(19, -a, -h, 0, -h - 21, 0, -h + a / 2);
          line(-a, -h, 0, -h + a / 2, 20);
        }
        rect(-1, -104, 2, 20, 1);
        poly(18, 1, -104, 15, -100, 1, -96);
        oval(0, -105, 2, 2, 22);
      } else if (k === "flowers") {
        block(-9, -9, 0, 18, 18, 9, 2, 3, 40);
        block(-10, -10, 8, 20, 20, 3, 5);
        for (let j = 0; j < 16; j++) {
          let x = rand(19) - 9,
            y = rand(7) - 16;
          leaf(x, y, j % 2 ? 1 : -1, 13);
          flower(x, y - 4, [8, 34, 19, 22][j % 4]);
        }
      } else if (k === "bench") {
        legs(17, 7, 8);
        block(-18, -7, 7, 36, 14, 3, 6);
        for (let j of [9, 15]) block(-18, -7, j, 36, 3, 6, 6, 5, 3);
      } else if (k === "fountain") {
        for (let j = 0; j < 10; j++) oval(0, -j, 38, 18, j === 0 ? 36 : j === 9 ? 8 : 38);
        oval(0, -10, 34, 15, 36);
        oval(0, -9, 32, 14, 26);
        oval(-3, -10, 27, 11, 27);
        for (let j = 0; j < 12; j++) {
          let a = (j * PI) / 6;
          line(cos(a) * 34, -10 + sin(a) * 16, cos(a) * 38, -10 + sin(a) * 18, 37);
        }
        block(-5, -5, 9, 10, 10, 20, 39, 38, 37);
        for (let j = 0; j < 5; j++) oval(0, -27 - j, 12 + j, (6 + j * 0.5) | 0, j === 4 ? 8 : 37);
        oval(0, -31, 12, 5, 26);
        oval(0, -33, 5, 4, 39);
        oval(0, -39, 4, 5, 21);
        oval(-1, -40, 2, 3, 22);
      }
    },
    130,
    155,
    65,
    120,
  );
}
function plazaWater() {
  for (let d of [-1, 1])
    for (let j = 0; j < 17; j++) {
      let p = (j / 17 + t * 0.7) % 1;
      rect(d * (12 + 13 * p), -32 + 24 * p * p, 2, 3, j % 3 ? 28 : 9);
      rect(d * (3 + 10 * p), -39 - 26 * p + 34 * p * p, 2, 2, 28);
    }
  for (let i = 0; i < 6; i++) rect(22 * cos(i + t * 0.2), -7 + 9 * sin(i + t * 0.2), 5, 1, 28);
}
function festoon(x, y, w) {
  for (let d of [0, w]) {
    box(x + d - 2, y - 46, 5, 47, 5);
    oval(x + d, y - 47, 3, 3, 21);
  }
  for (let j = 0; j < w; j++) {
    let h = y - 44 + R(11 * sin((j * PI) / w));
    rect(x + j, h, 1, 2, 2);
    if (j % 12 === 6)
      poly([19, 22, 26, 34][floor(j / 12) % 4], x + j - 5, h + 1, x + j + 5, h + 1, x + j, h + 11);
  }
}

// Puestos sin rótulos ni acciones, a ambos lados de los accesos a la plaza.
const marketOutskirts = [
  [-2, 2, 0], [-2, 5.5, 1], [-2, 9, 2], [-2, 12.5, 3], [-2, 16, 4],
  [2, -2, 3], [5.5, -2, 4], [9, -2, 0], [12.5, -2, 1], [16, -2, 2],
  [-2, 20, 1], [20, -2, 4],
  [6, 21.5, 2], [9.5, 21.5, 4], [13, 21.5, 1], [16.5, 21.5, 0],
  [21.5, 1.5, 3], [21.5, 5, 0], [21.5, 13, 4], [21.5, 16.5, 2],
  [21.5, 20, 1], [-2, -2, 2], [19.5, 23, 3],
  // Segunda hilera de toldos, separada por un pasillo.
  [-7,0,3], [-7,3.5,4], [-7,7,0], [-7,10.5,2], [-7,14,1], [-7,17.5,3], [-7,21,0],
  [0,-7,1], [3.5,-7,2], [7,-7,3], [10.5,-7,4], [14,-7,0], [17.5,-7,1], [21,-7,3],
  [6,26.5,0], [9.5,26.5,3], [13,26.5,2], [16.5,26.5,1], [20,26.5,4], [23.5,26.5,0],
  [26.5,1.5,0], [26.5,5,2], [26.5,13,1], [26.5,16.5,4], [26.5,20,3], [26.5,23.5,2],
].sort(([a,b],[c,d]) => a+b-c-d);

function flowerPot(i,x,y) {
  box(x-5,y,11,8,18);
  box(x-6,y-2,13,4,6);
  leaf(x,y-1,-1,13);
  leaf(x,y-2,1,15);
  for(const d of [-4,0,4]) flower(x+d,y-(d?6:10),[34,9,22][i]);
}

function outerStall(id, lit) {
  return sprite("outer-stand-" + id + lit, () => {
    const [shade,color,goods] = [
      [4,21,pastryArt], [25,27,ingredientArt], [17,19,produce],
      [32,34,flowerPot], [11,46,produce],
    ][id];
    plane(-35,-27,0,70,71,42);
    for (let a=-30; a<32; a+=12) plane(a,30,0,9,6,7);
    shadow(3,4,38,14);
    g.scale(0.75,0.75);
    stamp(stallImage("outer",lit,{id,shade,color,goods}),0,0);
  },144,130,72,85);
}
