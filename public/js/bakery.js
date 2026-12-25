"use strict";
const ingredients = [
  { name: "Harina", source: "Molinero", price: 36 },
  { name: "Fruta", source: "Agricultor", price: 45 },
  { name: "Huevos", source: "Ganadero", price: 14 },
  { name: "Leche", source: "Ganadero", price: 32 },
];
const pastries = [
  {
    name: "Pan",
    need: [1, 0, 0, 0],
    time: 12,
    yield: 6,
    price: 8,
    city: 7,
    buyer: "Todos los roles",
    benefit: "+35 de alimentación",
  },
  {
    name: "Tarta de fruta",
    need: [1, 1, 1, 0],
    time: 22,
    yield: 2,
    price: 65,
    city: 54,
    buyer: "Clientes del valle",
    benefit: "−10 s de producción",
  },
  {
    name: "Pan dulce",
    need: [1, 0, 1, 1],
    time: 18,
    yield: 3,
    price: 38,
    city: 30,
    buyer: "Clientes del valle",
    benefit: "−5 s de producción",
  },
];
const bakingTools = ["Cuenco de mezclas", "Pala de panadero", "Cesta de pan", "Leña"];
const bakeryStations = ["knead", "oven", "counter"];
let bakingRecipe = 0,
  stokedUntil = 0;

function buildBakery() {
  for (const o of millMap) {
    if (!["house", "shed", "cafe", "truck", "bush", "oak", "pine"].includes(o.k)) continue;
    if (o.k === "bush" && o.x === 9 && o.y === 7) continue;
    bakeryMap.push(o);
    for (const cell of o.cells) blocks[5][cell] = o;
  }
  const put = (k, x, y, w = 1, h = 1) => add(k, x, y, w, h, 5);
  put("oven", 1, 12, 3, 3);
  put("knead", 6, 10, 2, 2);
  put("counter", 10, 7, 2, 2);
  put("well", 10, 13);
  put("table", 6, 7, 2, 1);
  put("lamp", 13, 12);
  put("bush", 14, 10);
  put("pine", 15, 6);
}
function bakeryPath(x, y) {
  return (
    (y === 5 && x >= 4 && x <= 13) ||
    (x === 7 && y === 4) ||
    (x === 4 && y >= 5 && y <= 13) ||
    (x === 12 && y >= 5 && y <= 9) ||
    (y === 9 && x >= 4) ||
    (x === 9 && y >= 5 && y <= 13) ||
    (y === 13 && x >= 4 && x <= 9) ||
    (x >= millDrive && x <= millDrive + 1 && y >= 10)
  );
}
function canKnead(i) {
  return !S.bakery.batch && S.e >= 10 && pastries[i].need.every((n, j) => S.bakery.inputs[j] >= n);
}
function tickOven(dt) {
  const b = S.bakery.batch;
  if (b?.stage !== "baking" || !b.left) return;
  b.left = Math.max(0, b.left - dt);
  if (!b.left) {
    notify("¡Listo! Usa la pala para sacar la hornada");
    sound("pick");
    updateHotbar();
    save();
  }
}
function bakeryAction(k, order) {
  const bakery = S.bakery,
    b = bakery.batch;
  tool = bakeryStations.indexOf(k);
  if (k === "knead" && Number.isInteger(order)) {
    if (!canKnead(order)) return fail("Revisa los ingredientes y la alimentación");
    const recipe = pastries[order];
    recipe.need.forEach((n, j) => (bakery.inputs[j] -= n));
    S.e -= 10;
    bakery.batch = { i: order, stage: "dough", left: recipe.time };
    sound("plant");
    notify("Masa preparada · Lleva la pala al horno");
  } else if (k === "oven" && order === "wood") {
    tool = 3;
    if (b?.stage !== "baking" || !b.left || b.fueled)
      return notify("Añade leña una vez por hornada en marcha");
    b.fueled = true;
    stokedUntil = t + 2;
    sound("dig");
    notify("Fuego avivado · −4 s");
    tickOven(4);
  } else if (k === "oven" && b?.stage === "dough") {
    b.stage = "baking";
    progress(0);
    sound("door");
    notify("Horneando · " + pastries[b.i].name);
  } else if (k === "oven" && b?.stage === "baking" && !b.left) {
    b.stage = "cool";
    sound("close");
    notify("Usa la cesta en el mostrador");
  } else if (k === "counter" && b?.stage === "cool") {
    const recipe = pastries[b.i];
    S.stock[b.i] += recipe.yield;
    bakery.batch = null;
    progress(1);
    sound("pick");
    notify(recipe.name + " ×" + recipe.yield + " en la bodega");
  } else modal("production");
}
function useBakingTool(i, order) {
  if (!started || sequence || mode || !onFarm()) return;
  tool = i;
  const o = bakeryMap.find((o) => o.k === bakeryStations[i === 3 ? 1 : i]);
  walk(o.x, o.y, o, i === 3 ? "wood" : order);
  updateHotbar();
}
function taste(i) {
  const item = pastries[i];
  const ownStock = baking && !S.market;
  if (!item || (ownStock ? !S.stock[i] : !S.market || S.money < item.price)) return;
  if (i === 0 && S.e >= 100) return;
  if (ownStock) S.stock[i]--;
  else S.money -= item.price;
  if (!i) S.e = Math.min(100, S.e + 35);
  else S.bonusSeconds = (S.bonusSeconds || 0) + (i === 1 ? 10 : 5);
  sound("meal");
  save();
  update();
  modal(mode);
}
function productionTime(dt) {
  if (!S.bonusSeconds) return dt;
  const busy = baking
    ? S.bakery.batch?.stage === "baking" && S.bakery.batch.left
    : milling
      ? S.mill.batch?.left
      : ranching
        ? S.herd.seconds.some((n) => n > 0)
        : Object.values(S.soil).some((a) => a.wet && a.i >= 0 && a.s < 3);
  if (!busy) return dt;
  const extra = Math.min(dt, S.bonusSeconds);
  S.bonusSeconds -= extra;
  return dt + extra;
}
