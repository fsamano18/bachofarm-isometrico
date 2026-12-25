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
// Acceso inferior del molino, en el borde y = 16.
const millDrive = 14;
function millPath(x, y) {
  return (
    y === 9 ||
    (x === 7 && y >= 4 && y <= 9) ||
    (x === 4 && y >= 7 && y <= 13) ||
    (y === 13 && x >= 4 && x <= millDrive) ||
    (x === 9 && y >= 9 && y <= 13) ||
    (x === 12 && y >= 5 && y <= 9) ||
    (y === 5 && x >= 7 && x <= 13) ||
    (x >= millDrive && x <= millDrive+1 && y >= 13)
  );
}
function buildMill() {
  for (const o of outside) {
    if (!["house", "cafe", "pine", "oak"].includes(o.k) || o.y >= 10) continue;
    millMap.push(o);
    for (const cell of o.cells) blocks[4][cell] = o;
  }
  const put = (k, x, y, w = 1, h = 1) => add(k, x, y, w, h, 4);
  put("shed", 12, 3, 2, 2);
  put("windmill", 1, 12, 3, 3);
  put("hopper", 6, 11, 2, 2);
  put("mixer", 10, 6, 2, 2);
  put("packing", 11, 11, 2, 2);
  put("truck", millDrive, 15, 2, 2);
  put("well", 6, 7);
  put("lamp", 13, 8);
  put("table", 14, 6, 2, 1);
  put("pine", 16, 12);
  put("oak", 7, 16);
  put("pine", 9, 16);
  for (const [x, y] of [[1,10],[4,5],[8,2],[9,7],[15,11],[5,15],[12,15],[3,15]]) put("bush", x, y);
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
  const municipal = kind === "goods" && S.city && S.inside;
  if (!["sell", "goods", "buy"].includes(kind) || (!S.market && !municipal) || !Number.isInteger(qty) || qty < 1) return false;
  if (kind === "buy") {
    const item=(baking ? ingredients : supplies)[i];
    if (!item) return false;
    const cost = item.price * qty;
    if (S.money < cost) return false;
    S.money -= cost;
    (baking ? S.bakery : S.mill).inputs[i] += qty;
  } else {
    const item=(baking ? pastries : recipes)[i];
    if (!item || S.stock[i] < qty) return false;
    S.stock[i] -= qty;
    S.money += qty * (kind === "goods" ? item.city : item.price);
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
