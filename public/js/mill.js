"use strict";

const millStations = ["windmill", "hopper", "mixer", "packing"];
const millTools = ["Trigo y maíz", "Estiércol", "Saco vacío", "Llave inglesa", "Pan"];
const supplies = [
  { name: "Trigo", source: "Agricultor", price: 10 },
  { name: "Maíz", source: "Agricultor", price: 12 },
  { name: "Estiércol", source: "Ganadero", price: 6 },
  { name: "Pan", source: "Panadero", price: 8 },
];
const recipes = [
  { name: "Harina", need: [2, 0, 0], time: 12, buyer: "Panadero", price: 36, city: 28 },
  { name: "Alimento animal", need: [1, 2, 0], time: 16, buyer: "Ganadero", price: 54, city: 42 },
  { name: "Fertilizante", need: [0, 0, 2], time: 10, buyer: "Agricultor", price: 26, city: 18 },
];
function newMill() {
  return { inputs: [6, 4, 4, 3], batch: null };
}
function millPath(x, y) {
  return (
    y === 9 ||
    (x === 7 && y >= 4 && y <= 9) ||
    (x === 11 && y >= 5 && y <= 9) ||
    (y === 5 && x >= 7 && x <= 13) ||
    (x === 8 && y >= 9 && y <= 12) ||
    (y === 10 && x >= 6 && x <= 11) ||
    (x <= 2 && y >= 9) ||
    (x === 3 && y >= 13)
  );
}
function buildMill() {
  for (const o of outside) {
    if (!["house", "cafe", "truck", "pine", "oak", "rock", "bush"].includes(o.k)) continue;
    if (o.k === "bush" && [4, 9, 12].includes(o.x)) continue;
    millMap.push(o);
    for (const cell of o.cells) blocks[4][cell] = o;
  }
  const put = (k, x, y, w = 1, h = 1) => add(k, x, y, w, h, 4);
  put("shed", 12, 3, 2, 2);
  put("windmill", 8, 6, 3, 3);
  put("hopper", 5, 7, 2, 2);
  put("mixer", 13, 7, 2, 2);
  put("packing", 10, 11, 2, 2);
  put("well", 6, 11);
  put("lamp", 4, 10);
  put("lamp", 12, 10);
  put("pine", 16, 12);
  put("oak", 14, 16);
  put("bush", 7, 15);
  put("bush", 12, 14);
  put("wheat", 4, 13, 3, 2);
  put("wheat", 13, 11, 2, 3);
}
function canMill(i) {
  return !S.mill.batch && S.e >= 10 && recipes[i].need.every((n, j) => S.mill.inputs[j] >= n);
}
function startBatch(i) {
  if (!canMill(i)) return false;
  const recipe = recipes[i];
  recipe.need.forEach((n, j) => (S.mill.inputs[j] -= n));
  S.e -= 10;
  S.mill.batch = { i, left: recipe.time, tuned: false };
  progress(0);
  return true;
}
function tickMill(dt) {
  const batch = S.mill.batch;
  if (!batch?.left) return;
  batch.left = max(0, batch.left - dt);
  if (!batch.left) {
    save();
    if (!sequence) {
      updateHotbar();
      sound("plant");
      notify("Lote listo · Usa el saco en la mesa de empacado", 4);
    }
  }
}
function packBatch() {
  const batch = S.mill.batch;
  if (!batch || batch.left > 0) return false;
  S.stock[batch.i]++;
  S.mill.batch = null;
  progress(1);
  return true;
}
function tradeMill(kind, i, qty) {
  if (!["sell", "goods", "buy"].includes(kind) || !S.market || !Number.isInteger(qty) || qty < 1) return false;
  if (kind === "buy") {
    if (!supplies[i]) return false;
    const cost = supplies[i].price * qty;
    if (S.money < cost) return false;
    S.money -= cost;
    S.mill.inputs[i] += qty;
  } else {
    if (!recipes[i] || S.stock[i] < qty) return false;
    S.stock[i] -= qty;
    S.money += qty * (kind === "goods" ? recipes[i].city : recipes[i].price);
    progress(2, qty);
  }
  return true;
}
let tuneUntil = 0;
function millStation(k, order) {
  const batch = S.mill.batch;
  if (k === "packing") {
    tool = 2;
    if (packBatch()) {
      notify("+1 saco · " + recipes[batch.i].name);
      sound("pick");
    } else notify(batch ? "Faltan " + Math.ceil(batch.left) + " s" : "Primero prepara un lote");
  } else if (k === "windmill" && order === "tune") {
    if (!batch?.left || batch.tuned) return notify("La llave se usa una vez por lote en marcha");
    batch.tuned = true;
    tuneUntil = t + 1.4;
    sound("dig");
    notify("Molino ajustado · −4 s");
    tickMill(4);
  } else if (Number.isInteger(order)) {
    if (!startBatch(order)) return notify("Revisa los insumos y la alimentación");
    sound("plant");
    notify(S.e <= 25 ? "¡Tienes hambre! Toca el pan para comer." : "En proceso · " + recipes[order].name);
  } else {
    if (k === "hopper") tool = 0;
    if (k === "mixer") tool = 1;
    millRecipe = k === "mixer" ? 2 : k === "hopper" ? 0 : millRecipe;
    modal("production");
  }
}
