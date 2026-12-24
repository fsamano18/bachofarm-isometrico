"use strict";

// El suelo es transitable. Solo se cruza la cerca por la puerta.
const ranchMap = [];
const pens = [
  { k: "coop", label: "Gallinero", yield: 5, seconds: 40, gate: [12, 8], work: [11, 8], w: 5, h: 3 },
  { k: "pasture", label: "Establo", yield: 2, seconds: 60, gate: [7, 13], work: [6, 13], w: 4, h: 5 },
  { k: "compost", label: "Estercolero", yield: 10, seconds: 40, work: [13, 10] },
];
const productNames = ["Huevos", "Leche", "Estiércol"];
const ranchTools = ["Alimento animal", "Cesta de huevos", "Cubeta de leche", "Pala de limpieza"];
const ranchTips = [
  "Toca el alimento para elegir un lote. Cada lote consume una ración.",
  "El Molinero vende alimento animal en el mercado.",
  "Usa la cesta, la cubeta o la pala para recoger cada lote.",
  "El Panadero compra huevos y leche. El Molinero compra estiércol.",
  "La ciudad cobra un 10 % de comisión por los excedentes.",
];
const penTiles = new Map();
function buildRanch() {
  for (const o of outside) {
    if (["table", "lamp", "pond"].includes(o.k)) continue;
    if (["pine", "oak"].includes(o.k) && o.x >= 12 && o.y <= 5) continue;
    if (o.k === "bush" && o.x === 12 && o.y === 3) continue;
    ranchMap.push(o);
    for (const cell of o.cells) blocks[3][cell] = o;
  }
  add("pine", 13, 16, 1, 1, 3);
  add("oak", 16, 15, 1, 1, 3);
  add("pine", 15, 16, 1, 1, 3);
  add("bee", 13, 3, 1, 1, 3);
  add("bee", 14, 2, 1, 1, 3);
  add("well", 6, 7, 1, 1, 3);
  add("compost", 13, 11, 2, 2, 3);
  add("lamp", 10, 12, 1, 1, 3);
  for (const [p, x, y, obstacles] of [
    [pens[0], 10, 6, [[10,6],[11,6],[10,7],[11,7],[14,6],[13,7]]],
    [pens[1], 4, 10, [[4,10],[5,10],[7,10],[5,12],[5,13],[6,12],[7,12]]],
  ]) {
    add(p.k, x, y, p.w, p.h, 3);
    const o = blocks[3][[x,y]];
    for (const cell of o.cells) {
      penTiles.set(cell.join(), o);
      delete blocks[3][cell];
    }
    for (const cell of obstacles) blocks[3][cell] = o;
  }
}
function penAt(x, y) {
  return ranching && onFarm() && penTiles.get(x + "," + y);
}
function passesFence(x, y, u, v) {
  const from = penAt(x, y), to = penAt(u, v);
  if (from === to) return true;
  const pen = from || to;
  const [a, b] = pens.find(p => p.k === pen.k).gate;
  const [i,j,m,n] = from ? [x,y,u,v] : [u,v,x,y];
  if (i !== a || j !== b) return false;
  return pen.k === "coop" ? m === a && n === b + 1 : m === a + 1 && n === b;
}
function newHerd() {
  return { feed: 6, seconds: [0, 0, 0], ready: [0, 0, 0] };
}
function migrateHerd(data) {
  const h = data.herd;
  if (Array.isArray(h.feed)) {
    h.feed = h.feed[0] + h.feed[1];
    // Conservar el estiércol ya comprometido por lotes del sistema anterior.
    h.legacyWaste = h.seconds.map((left, i) => left ? i + 1 : 0);
    h.seconds.push(0);
    delete h.fedDay;
  }
  data.bread ??= 3;
}
function penStatus(i) {
  const {ready, seconds, feed} = S.herd;
  if (seconds[i]) return Math.ceil(seconds[i]) + " s";
  if (ready[i]) return (i === 1 ? "Ordeñar" : "Recoger") + " · " + ready[i];
  return feed ? "Disponible" : "Sin alimento";
}
function startPen(i) {
  const h = S.herd;
  if (!pens[i] || !h.feed || h.ready[i] || h.seconds[i]) return false;
  h.feed--;
  h.seconds[i] = pens[i].seconds;
  progress(0);
  return true;
}
function collectPen(i) {
  const h = S.herd;
  if (!h.ready[i] || h.seconds[i]) return false;
  S.stock[i] += h.ready[i];
  h.ready[i] = 0;
  progress(1);
  return true;
}
function production(dt) {
  const h = S.herd;
  let changed = false, finished = false;
  for (let i = 0; i < pens.length; i++) {
    const before = h.seconds[i];
    if (!before) continue;
    h.seconds[i] = max(0, before - dt);
    if (Math.ceil(before) !== Math.ceil(h.seconds[i])) changed = true;
    if (!h.seconds[i]) {
      if (h.legacyWaste?.[i]) {
        h.ready[i] += i === 0 ? 3 : 2;
        h.ready[2] += h.legacyWaste[i];
        h.legacyWaste[i] = 0;
        if (!h.legacyWaste.some(Boolean)) delete h.legacyWaste;
      } else h.ready[i] += pens[i].yield;
      finished = true;
    }
  }
  if (finished) {
    save();
    if (!sequence) {
      sound("plant");
      notify("¡Lote listo! Usa la herramienta de recolección.");
    }
  }
  return changed;
}
function goPen(i, order) {
  if (!ranching || !onFarm() || !started || sequence || mode) return;
  const o = ranchMap.find((o) => o.k === pens[i].k);
  walk(o.x, o.y, o, order);
}
const ranchPrices = () => [ingredients[2].price, ingredients[3].price, supplies[2].price];
const ranchCosts = () => [recipes[1].price, pastries[0].price];
function ranchBuy(i, n) {
  if (!ranching || !S.market || ![0,1].includes(i) || ![1,5].includes(n)) return false;
  const price = ranchCosts()[i] * n;
  if (price > S.money) return false;
  S.money = Math.round((S.money - price) * 10) / 10;
  if (i === 0) S.herd.feed += n;
  else S.bread += n;
  return true;
}
function ranchSell(i, city) {
  if (!ranching || !(S.market || (city && S.city)) || ![-1,0,1,2].includes(i)) return false;
  const prices = ranchPrices();
  let count = 0, gross = 0;
  S.stock.forEach((n,j) => {
    const qty = i === -1 ? n : i === j && n ? 1 : 0;
    count += qty;
    gross += qty * prices[j];
    S.stock[j] -= qty;
  });
  if (!count) return false;
  // Trabajar en décimas de oro para cobrar exactamente el 10 %.
  S.money = (Math.round(S.money * 10) + gross * (city ? 9 : 10)) / 10;
  progress(2,count);
  return true;
}
function animalProduct(i, x, y) {
  if (i === 0) {
    for (let d of [-4, 4, 0]) {
      let h = y + (d ? 1 : -3);
      oval(x + d, h, 4, 6, 2);
      oval(x + d, h, 3, 5, d ? 8 : 9);
      rect(x + d - 1, h - 3, 1, 2, 9);
    }
    oval(x, y + 5, 9, 3, 40);
    rect(x - 6, y + 4, 12, 2, 6);
  } else if (i === 1) {
    box(x - 4, y - 10, 9, 6, 28);
    box(x - 6, y - 6, 13, 15, 39);
    rect(x - 4, y - 6, 9, 13, 9);
    rect(x - 5, y - 1, 11, 5, 26);
    rect(x - 3, y - 1, 2, 5, 28);
    rect(x - 4, y - 10, 9, 3, 18);
    rect(x - 3, y - 10, 5, 1, 20);
  } else {
    for (let [u, v, r] of [
      [-4, 3, 5],
      [4, 3, 5],
      [0, -1, 6],
      [-1, -5, 3],
    ]) {
      oval(x + u, y + v, r, r - 1, 1);
      oval(x + u, y + v - 1, r - 1, r - 2, 2);
      rect(x + u - 2, y + v - 2, 3, 1, 5);
    }
    rect(x + 1, y - 5, 1, 4, 11);
    leaf(x + 1, y - 5, 1, 13);
  }
}
function feedArt() {
  oval(0, 2, 9, 8, 1);
  oval(0, 2, 8, 7, 6);
  oval(0, -4, 8, 4, 2);
  for (let j = 0; j < 10; j++) rect(((j * 7) % 13) - 6, -6 + (j % 4), 2, 2, j % 2 ? 21 : 22);
  rect(-7, 2, 15, 3, 18);
}
function cowSprite(brown, step, graze, tail) {
  return sprite(
    "vaca" + [brown, step, graze, tail],
    () => {
      const patch = brown ? 3 : 0;
      line(-13, -19, -20, -13 + tail, 1, 2);
      line(-20, -13 + tail, -19, -7 + tail, 1, 2);
      oval(-19, -6 + tail, 2, 2, patch);
      for (let x of [-11, 8]) {
        let y = x < 0 ? step : -step;
        box(x - 3, -10, 5, 9 + y, 38);
        rect(x - 3, -3 + y, 5, 3, 0);
      }
      oval(-7, -7, 6, 4, 34);
      rect(-10, -5, 2, 3, 34);
      rect(-6, -5, 2, 3, 34);
      oval(-1, -15, 16, 10, 1);
      oval(-1, -16, 15, 8, 39);
      oval(-2, -17, 14, 7, 9);
      oval(-10, -17, 5, 6, patch);
      oval(-5, -21, 5, 3, patch);
      oval(4, -14, 4, 5, patch);
      rect(-3, -11, 2, 2, 37);
      for (let x of [-10, 8]) {
        let y = x < 0 ? -step : step;
        box(x, -10, 5, 11 + y, 8);
        rect(x, -2 + y, 5, 3, 0);
      }
      g.translate(13, graze ? 7 : 0);
      for (let d of [-1, 1]) {
        line(d * 5, -22, d * 8, -27, 1, 3);
        line(d * 5, -22, d * 8, -27, 7, 2);
        oval(d * 9, -20, 4, 2, patch);
        rect(d * 9 - 1, -20, 3, 1, 34);
      }
      oval(0, -16, 9, 9, 1);
      oval(0, -16, 8, 8, 8);
      oval(-3, -19, 5, 5, patch);
      rect(0, -23, 3, 8, 9);
      for (let d of [-4, 5]) {
        rect(d, -18, 2, 4, 0);
        rect(d, -18, 1, 1, 9);
      }
      oval(1, -11, 7, 5, 1);
      oval(1, -11, 6, 4, 34);
      rect(-3, -13, 8, 1, 35);
      for (let d of [-2, 4]) rect(d, -11, 2, 2, 1);
      if (graze) rect(3, -7, 5, 2, 14);
    },
    64,
    44,
    31,
    35,
  );
}
function ranchFloor(o) {
  let p = pens.find((p) => p.k === o.k);
  return sprite(
    "corral-" + o.k,
    () => {
      let a = p.w * 10,
        b = p.h * 10;
      plane(-a, -b, 0, a * 2, b * 2, 14);
      for (let i = 0; i < 125; i++) {
        let x = rand(a * 2 - 6) - a + 3,
          y = rand(b * 2 - 6) - b + 3;
        rect(...project(x, y), rand(3) + 1, 1, [13, 15, 16][i % 3]);
      }
    },
    216,
    178,
    108,
    110,
  );
}
// El gallinero y el establo tienen su propia base, independiente del suelo.
function penShelter(o) {
  return sprite(
    "refugio-" + o.k,
    () => {
      if (o.k === "coop") {
        block(-44, -22, 0, 30, 22, 22, 6, 5, 40);
        for (let j = 0; j < 4; j++) {
          frontPanel(-43, 0, 2 + j * 5, 28, 1, 41);
          pane(-13, -7 - 3 - j * 5, -1, 20, 1, 2);
        }
        for (let j = 0; j < 3; j++) pane(-8 + j * 4, -19 - j * 2, -1, 3, 6, 1);
        pane(-9, -14, -1, 14, 2, 6);
        for (let i = -41; i < -19; i += 11) frontPanel(i, 0, 1, 9, 14, 1);
        for (let j = 0; j < 5; j++) {
          let u = -46 + j * 7;
          poly(
            j % 2 ? 18 : 19,
            ...project(u, -25, 31),
            ...project(u + 7, -25, 31),
            ...project(u + 7, 3, 22),
            ...project(u, 3, 22),
          );
          line(...project(u, -25, 31), ...project(u, 3, 22), 17, 1);
        }
        block(-46, 2, 21, 35, 2, 2, 20, 17, 2);
        plane(-34, 0, 1, 12, 14, 41);
        for (let j = 1; j < 14; j += 4) plane(-34, j, 1, 12, 1, 2);
      } else {
        // Establo abierto con pacas bajo una cubierta de tejas a dos aguas.
        block(-38,-48,0,38,3,25,6,40,2);
        block(-3,-46,0,3,18,25,6,5,2);
        for (const u of [-36,-21]) {
          block(u,-43,0,14,13,12,22,21,5);
          for (const d of [3,10]) frontPanel(u+d,-30,0,2,12,40);
        }
        for (const u of [-38,-21,-4]) block(u,-29,0,4,4,25,7,6,40);
        block(-39,-29,22,40,4,4,7,6,40);
        poly(5,...project(0,-51,26),...project(0,-36,37),...project(0,-21,26));
        for (const d of [-1,1]) {
          for(let j=0;j<7;j++) {
            const u=-41+j*6;
            poly(j%2?18:19,...project(u,-36,37),...project(u+6,-36,37),
              ...project(u+6,-36+d*15,26),...project(u,-36+d*15,26));
            line(...project(u,-36,37),...project(u,-36+d*15,26),17);
          }
          line(...project(1,-36,37),...project(1,-36+d*15,26),2,2);
        }
        line(...project(-41,-36,37),...project(1,-36,37),20,2);
      }
    },
    216,
    178,
    108,
    110,
  );
}
function penLayers(o, layer) {
  const p = pens.find(p => p.k === o.k);
  const a = p.w * 10, b = p.h * 10;
  const coop = o.k === "coop";
  const [u, v] = iso(px, py);
  // Los desplazamientos locales están en píxeles. Diez píxeles verticales
  // equivalen a una unidad de profundidad en el mapa 2:1.
  function part(dx, dy, draw, width, height) {
    layer(o.x, o.y, (x, y) => {
      const behind = v < y + dy && v > y + dy - height && abs(u - x - dx) < width;
      g.save();
      if (behind) g.globalAlpha = 0.45;
      draw(x, y);
      g.restore();
    }, dy / 10);
  }
  function rail(i, j, d, open = false) {
    const [dx, dy] = project(i, j);
    part(dx + 10 * d, dy + 5, (x, y) => {
      if (!open) return fence(x + dx, y + dy, d);
      box(x + dx - 2, y + dy - 14, 6, 17, 40);
      rect(x + dx - 2, y + dy - 14, 6, 3, 22);
    }, 20, 18);
  }
  for (let i = -a; i < a; i += 20) {
    rail(i, -b, 1);
    rail(i, b, 1, coop && i + 10 === (p.gate[0] - o.x) * 20);
  }
  for (let j = -b; j < b; j += 20) {
    rail(-a, j, -1);
    rail(a, j, -1, !coop && j + 10 === (p.gate[1] - o.y) * 20);
  }
  const [dx, dy] = project(a, b);
  part(dx, dy, (x, y) => {
    box(x + dx - 2, y + dy - 13, 6, 16, 41);
    rect(x + dx - 2, y + dy - 13, 6, 3, 7);
  }, 12, 15);

  part(coop ? -20 : 16, coop ? -14 : -25, (x, y) => {
    stamp(penShelter(o), x, y);
    if (coop && S.herd.ready[0]) animalProduct(0, x - 23, y - 10);
  }, 33, 46);
  const [tx, ty] = project(a - 18, -b + 11);
  part(tx, ty, (x, y) => {
    g.translate(x, y);
    block(a - 29, -b + 5, 0, 23, 11, 7, 40, 41, 2);
    const full = S.herd.seconds[coop ? 0 : 1] || S.herd.seconds[2];
    plane(a - 27, -b + 7, 7, 19, 7, full ? 21 : 2);
    if (full) plane(a - 24, -b + 10, 7, 10, 1, 22);
  }, 24, 13);

  for (let j = 0; j < (coop ? 3 : 2); j++) {
    if (coop) {
      const phase = t * 0.75 + j * 2;
      const x = R(j * 17 + sin(phase) * 3), y = R([4, 13, 9][j] + cos(phase) * 3);
      part(x, y, (cx, cy) => chicken(cx + x, cy + y, cos(phase) > 0 ? 1 : -1), 15, 15);
    } else {
      const phase = t * 0.48 + j * 3.1;
      const x = R((j ? 23 : -24) + sin(phase) * 4), y = R((j ? 12 : -4) + cos(phase) * 3);
      part(x, y, (cx, cy) => {
        shadow(cx + x, cy + y, 18, 6);
        stamp(cowSprite(j, R(sin(t * 5 + j)), sin(t * 1.4 + j * 3) > 0.6, R(sin(t * 4) * 2)), cx + x, cy + y, j === 0);
      }, 30, 29);
    }
  }
}
function drawRanch(o, i) {
  let herd = S.herd,
    c;
  if (i === 2) {
    c = sprite("compost", () => {
      shadow(0, 0, 23, 9);
      block(-15, -14, 0, 30, 28, 10, 2, 40, 2);
      for (let z of [0, 5, 10]) {
        block(-15, 14, z, 30, 2, 4, 6, 41, 2);
        block(15, -14, z, 2, 30, 4, 5, 40, 2);
      }
      for (let u of [-16, 14]) for (let v of [-15, 14]) block(u, v, 0, 3, 3, 17, 7, 5, 2);
      line(-15, -5, -19, -29, 1, 3);
      line(-15, -5, -19, -29, 5, 2);
      box(-22, -32, 8, 6, 38);
    });
    stamp(c, 0, 0);
    if (herd.ready[2]) animalProduct(2, 0, -14);
  } else {
    // Máscara de toque que incluye el tejado, aunque se pinte en otra capa.
    c = sprite("zona-" + o.k, () => {
      stamp(ranchFloor(o), 0, 0);
      stamp(penShelter(o), 0, 0);
    }, 216, 178, 108, 110);
  }
  const [x, y] = iso(o.x, o.y), [ax, ay] = iso(px, py);
  let mark = [-70, -80, -49][i];
  if (abs(x - ax) < 35 && abs(y + mark - ay + 17) < 31) {
    mark = min(mark, ay - y - 49);
  }
  return { c, mark };
}

function drawRanchProgress() {
  for (const hit of hits) {
    const i = pens.findIndex(p => p.k === hit.o.k);
    if (i < 0) continue;
    const left = S.herd.seconds[i], ready = S.herd.ready[i];
    if (left) hit.timer = true;
    g.save();
    g.translate(hit.x, hit.y + hit.mark);
    if (left) {
      box(-21, -10, 43, 20, 2);
      label(Math.ceil(left) + " s", 0, 1, 11, 9);
      rect(-18, 3, 37, 4, 40);
      rect(-18, 3, R(37 * (1 - left / pens[i].seconds)), 4, 15);
    } else {
      poly(1, -4, 10, 4, 10, 0, 15);
      oval(0, 0, 12, 12, 1);
      oval(0, -1, 11, 11, ready ? 22 : 8);
      animalProduct(i, 0, -1);
      if (ready) star(12, -9 + R(sin(t*3)*2), 22, 4);
    }
    g.restore();
  }
}

function ranchWell() {
  return sprite("well", () => {
    shadow(1, 1, 17, 6);
    for (let z of [0, 4, 8]) {
      block(-8,-8,z,16,16,4,38,37,36);
      line(0, -z, 0, -z-3, 1);
    }
    plane(-6,-6,12,12,12,26);
    plane(-4,-3,12,6,1,28);
    for (let u of [-14,12]) box(u,-29,4,22,5);
    box(-14,-26,30,4,6);
    line(0,-24,0,-16,7);
    box(-4,-18,9,6,41);
    poly(1,-20,-28,0,-39,20,-28,0,-18);
    poly(19,-18,-28,0,-37,0,-20);
    poly(17,0,-37,18,-28,0,-20);
    line(-17,-28,0,-20,20,2);
  });
}
