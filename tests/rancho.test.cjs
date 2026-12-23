// Ejecutar con node --test. La simulación no requiere un navegador ni dependencias.
const test = require("node:test");
const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { join } = require("node:path");
const vm = require("node:vm");

function simulation() {
  const storage = new Map();
  const context = vm.createContext({
    max: Math.max,
    started: true,
    sequence: "",
    localStorage: {
      getItem: (key) => storage.get(key) ?? null,
      setItem: (key, data) => storage.set(key, data),
    },
    sound() {},
    notify() {},
    fail() {},
    progress() {},
  });
  const run = (code) => vm.runInContext(code, context);
  for (const name of ["livestock", "roles"]) {
    run(readFileSync(join(__dirname, "../public/js", name + ".js"), "utf8"));
  }
  run("function updateHerd() {} ranching=true;key=ranchKey;S=initialState(true)");
  return { run, state: () => JSON.parse(run("JSON.stringify(S)")) };
}

test("Cada corral consume una sola ración diaria y aporta estiércol", () => {
  const { run, state } = simulation();
  run("tend(0); tend(1); tend(0); production(12)");
  assert.deepEqual(state().herd.ready, [3, 0, 1]);
  assert.equal(state().w, 10);
  assert.equal(state().e, 92);
  run("tend(0);tend(2);production(6);tend(1);tend(2);tend(0);tend(1);production(30)");
  assert.deepEqual(state().stock, [3, 2, 3]);
  assert.deepEqual(state().herd.feed, [2, 2]);
  assert.deepEqual(state().herd.ready, [0, 0, 0]);
  run("S.day++;tend(0);tend(1);production(Infinity)");
  assert.deepEqual(state().herd.ready, [3, 2, 3]);
});

test("Sin recursos no se inicia la producción ni se descuenta una ración", () => {
  const { run, state } = simulation();
  for (const missing of ["S.w=0", "S.e=3", "S.herd.feed[1]=0"]) {
    run("S=initialState(true);" + missing);
    const before = state();
    run("tend(1);production(60)");
    assert.deepEqual(state(), before);
  }
});

test("Recargar el rancho conserva el tiempo pendiente y la partida agrícola", () => {
  const { run, state } = simulation();
  run("S=initialState(false); S.day=7; key=farmKey;save()");
  run("S=initialState(true);key=ranchKey;tend(1);production(8);save();S=readSave(ranchKey)");
  assert.equal(state().herd.seconds[1], 10);
  run("production(10);save()");
  assert.deepEqual(state().herd.ready, [0, 2, 2]);
  assert.equal(run("readSave(farmKey).day"), 7);
  assert.equal(run("Object.keys(readSave(farmKey).soil).length"), 28);
});
