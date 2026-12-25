"use strict";
const bakeryKey = "valle-dorado-panaderia-v1",
  farmKey = "valle-dorado-v1",
  millKey = "valle-dorado-molino-v1",
  ranchKey = "valle-dorado-rancho-v1";
const crops = ["Trigo", "Maíz", "Fruta"];
const tools = ["Pala", ...farmInputs.slice(0, 3), "Hoz"];
const workshop = () => baking || milling;
const goals = () => (workshop() || ranching ? [2, 2, 2] : [4, 4, 2]);
let baking = false,
  milling = false,
  ranching = false,
  key = farmKey,
  names = crops,
  sell = [25, 30, 45];
function initialState(ranch, mill = false, baker = false) {
  let state = {
    day: 1,
    time: 480,
    money: 120,
    e: 100,
    w: 12,
    hydration: 100,
    seeds: ranch ? [] : [4, 3, 2],
    stock: [0, 0, 0],
    soil: {},
    tasks: [0, 0, 0],
    ate: false,
    rest: false,
    x: 8,
    y: 10,
    inside: false,
    market: false,
    city: false,
    mute: false,
  };
  if (baker) {
    state.bakery = { inputs: [6, 3, 4, 4], batch: null };
    state.seeds = [];
    state.stock = [2, 1, 1];
  } else if (mill) {
    state.mill = newMill();
    state.seeds = [];
    state.stock = [1, 1, 1];
  } else if (ranch) {
    state.herd = newHerd();
    state.stock = [1, 1, 1];
    state.bread = 3;
  }
  else {
    state.fertilizer=2;
    state.bread=3;
    state.stock=[1,1,1];
    for (let [left,right] of farmBeds) for(let x=left;x<=right;x++)
      for (let y = firstBedRow; y <= lastBedRow; y++) {
        let i = x < 8 ? (y - 10) % 3 : x - 9;
        state.soil[[x, y]] = {
          i: x === 7 && y > 11 ? -1 : i,
          s: x === 11 || x === 4 || (x === 5 && y !== 11) || (x === 10 && y === 12) ? 3 : (x + y) % 3,
          wet: false,
        };
      }
  }
  return state;
}
function readSave(slot) {
  try {
    const data = JSON.parse(localStorage.getItem(slot));
    if (!data?.soil || !data.stock || !data.seeds || (slot === ranchKey && !data.herd)) return null;
    if (slot === bakeryKey && !data.bakery) return null;
    if (slot === millKey && !data.mill) return null;
    if (data.seeds.length === 5) {
      const group = ([a, b, c, d, e]) => [a, b, c + d + e];
      data.seeds = group(data.seeds);
      data.stock = group(data.stock);
      for (let a of Object.values(data.soil)) if (a.i > 2) a.i = 2;
    }
    if (slot === ranchKey) migrateHerd(data);
    if(slot===farmKey){
      data.fertilizer ??= 2;
      data.bread ??= 3;
      // Integra las cosechas pendientes de las partidas con depósito.
      if (Array.isArray(data.harvest)) {
        data.stock = data.stock.map((n, i) => n + (data.harvest[i] ?? 0));
        delete data.harvest;
      }
    }
    if (!Number.isFinite(data.hydration)) data.hydration = 100;
    data.city = !!data.city;
    data.market = !data.city && !!data.market && !data.inside;
    return data;
  } catch {
    return null;
  }
}
const slots = [readSave(farmKey), readSave(ranchKey), readSave(millKey), readSave(bakeryKey)];
let S = initialState(false),
  storageWarning = false;
function save() {
  if (!started) return;
  try {
    localStorage.setItem(key, JSON.stringify(S));
  } catch {
    if (!storageWarning) {
      notify("Guardado local no disponible");
      storageWarning = true;
    }
  }
}
// Conserva las parcelas de partidas anteriores si cambió la distribución de la granja.
function relocatePlots(soil) {
  for (const [cell, plot] of Object.entries(soil)) {
    const [x, y] = cell.split(",").map(Number);
    // Fuera del huerto solo se conservan los cultivos pendientes de cosecha.
    if (!inGarden(x, y) && plot.i === -1) {
      delete soil[cell];
      continue;
    }
    if (!blocks[0][cell]) continue;
    let nearest, distance = Infinity;
    for (let i = 1; i <= 16; i++) for (let j = 1; j <= 16; j++) {
      if (blocks[0][[i,j]] || road(i,j) || soil[[i,j]]) continue;
      const d = Math.abs(i - x) + Math.abs(j - y);
      if (d < distance) {
        distance = d;
        nearest = [i,j];
      }
    }
    if (nearest) {
      soil[nearest] = plot;
      delete soil[cell];
    }
  }
}
const settingsKey = "valle-dorado-inventario-v1";
const inventoryKey = i => settingsKey + "-" + i + (i === 1 ? "-v2" : "");
const validQuantity = n => Number.isSafeInteger(n) && n >= 0 && n <= 999999;
function startingInventory(i, defaults = false, state = initialState(i === 1, i === 2, i === 3)) {
  const items = state.herd ? [state.herd.feed, state.bread] : state.mill?.inputs ?? state.bakery?.inputs ?? [...state.seeds,state.fertilizer,state.bread];
  const values = [state.money, ...items, ...state.stock];
  if (defaults) return values;
  try {
    let saved = JSON.parse(localStorage.getItem(inventoryKey(i)));
    if (i === 1 && !saved) {
      const old = JSON.parse(localStorage.getItem(settingsKey + "-1"));
      if (Array.isArray(old) && old.length === 6)
        saved = [old[0], Math.min(999999, old[1] + old[2]), state.bread, ...old.slice(3)];
    }
    if(i===0 && Array.isArray(saved) && saved.length===7) saved.splice(4,0,state.fertilizer,state.bread);
    if (Array.isArray(saved) && saved.length === values.length &&
        saved.every(validQuantity)) return saved;
  } catch {}
  return values;
}
function newGame(i) {
  const state = initialState(i === 1, i === 2, i === 3);
  const [money, ...values] = startingInventory(i, false, state);
  state.money = money;
  state.stock = values.splice(-3);
  if (state.herd) [state.herd.feed, state.bread] = values;
  else if (state.mill) state.mill.inputs = values;
  else if (state.bakery) state.bakery.inputs = values;
  else {state.seeds = values.slice(0,3); [state.fertilizer,state.bread]=values.slice(3); }
  return state;
}
function chooseRole(i) {
  if (started) return;
  const muted = S.mute;
  baking = i === 3;
  milling = i === 2;
  ranching = i === 1;
  key = [farmKey, ranchKey, millKey, bakeryKey][i];
  S = slots[i] || newGame(i);
  if (!workshop() && !ranching) relocatePlots(S.soil);
  if ((S.city || S.market) && !free(S.x,S.y)) {
    [S.x,S.y]=S.inside ? [8,6] : truckDoor(parkedTruck());
  } else if (onFarm() && !free(S.x, S.y)) {
    S.x = 8;
    S.y = 10;
  }
  if (soundChanged) S.mute = muted;
  tool = isFarmer() ? 4 : 0;
  if (ranching) {
    names = productNames;
    sell = ranchPrices();
  }
  started = true;
  px = S.x;
  py = S.y;
  hover = null;
  hits = [];
  cropHits.length = 0;
  resize();
  reset();
  speaker();
  $("playerName").hidden = $("welcome").hidden = $("logo").hidden = true;
  $("sound").hidden = true;
  setupHotbar();
  $("hud").hidden = false;
  update();
  sound("morning");
  notify(
    S.city && S.inside ? "Ayuntamiento · Elige un escritorio" : S.city ? "Ciudad Dorada · Ayuntamiento y puesto de comida" : S.market
      ? "Elige un puesto para comprar o vender"
      : S.inside
        ? "Bienvenido a casa"
        : baking ? "Prepara la masa con el cuenco" : milling ? "Toca el molino para iniciar un lote" : ranching
          ? "Toca el alimento para iniciar un lote"
          : "Toca una parcela vacía para sembrar",
    3,
  );
  save();
  if (!slots[i]) modal("shed");
}
let soundChanged = false;
function setupRoles() {
  for (let i = 0; i < slots.length; i++) {
    const b = $(["start", "rancher", "miller", "baker"][i]);
    let prev = g;
    g = ctx(b.querySelector("canvas"));
    if (i === 3) {
      bakeryEmblem();
    } else if (i === 2) {
      millEmblem();
    } else if (i) {
      stamp(cowSprite(false, 0, false, 0), 23, 34);
      chicken(7, 38, -1);
    } else {
      produce(0, 15, 23);
      produce(1, 30, 20);
      produce(2, 39, 28);
    }
    g = prev;
    b.querySelector("small").textContent = slots[i] ? "Continuar · Día " + slots[i].day : "Nueva partida";
    b.onclick = () => chooseRole(i);
    function preview() {
      if (started || i === (baking ? 3 : milling ? 2 : +ranching)) return;
      const mute = S.mute;
      ranching = i === 1;
      baking = i === 3;
      milling = i === 2;
      S = initialState(ranching, milling, baking);
      S.mute = mute;
    }
    b.onfocus = preview;
    b.onpointerenter = preview;
  }
}
