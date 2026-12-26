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
  for (const name of ["livestock", "mill", "bakery", "orchard", "roles", "pedestrians"]) {
    run(readFileSync(join(__dirname, "../public/js", name + ".js"), "utf8"));
  }
  run("ranching=true;key=ranchKey;S=initialState(true)");
  return { run, state: () => JSON.parse(run("JSON.stringify(S)")) };
}

test("Tres lotes independientes consumen una ración cada uno y se pueden repetir", () => {
  const {run,state} = simulation();
  run("startPen(0);startPen(1);startPen(2)");
  assert.deepEqual(state().herd.seconds,[40,60,40]);
  assert.equal(state().herd.feed,3);
  assert.ok(!run("startPen(0) || collectPen(1)"));
  run("production(39)");
  assert.deepEqual(state().herd.ready,[0,0,0]);
  run("production(1)");
  assert.deepEqual(state().herd.ready,[5,0,10]);
  assert.ok(!run("startPen(2)"));
  run("collectPen(0);collectPen(2);production(20);collectPen(1)");
  assert.deepEqual(state().stock,[6,3,11]);
  assert.ok(!run("collectPen(1)"));
  assert.ok(run("startPen(1)"));
  assert.equal(state().herd.feed,2);
  assert.equal(state().w,12);
});

test("Sin alimento no se inicia ningún lote", () => {
  const {run,state} = simulation();
  run("S.herd.feed=0");
  const before=state();
  run("startPen(0);startPen(1);startPen(2);production(60)");
  assert.deepEqual(state(),before);
});

test("El rancho conserva el alimento y el estiércol pendiente del sistema anterior",()=>{
  const {run,state}=simulation();
  run("S.herd={feed:[3,4],fedDay:[1,1],seconds:[2,5],ready:[0,0,4]};delete S.bread;save();S=readSave(key)");
  assert.equal(state().herd.feed,7);
  assert.equal(state().bread,3);
  assert.deepEqual(state().herd.seconds,[2,5,0]);
  run("production(2);save();S=readSave(key);production(3)");
  assert.equal(state().herd.ready[2],7);
  run("collectPen(0);startPen(0);production(40)");
  assert.equal(state().herd.ready[2],7);
  run('localStorage.setItem(settingsKey+"-1","[100,3,8,4,2,1]"); S=newGame(1)');
  assert.equal(state().herd.feed,11);
  assert.deepEqual(state().stock,[4,2,1]);
});

test("El Molinero vende alimento, la venta directa no cobra comisión y la Ciudad cobra el 10 %",()=>{
  const {run,state}=simulation();
  assert.ok(!run("ranchBuy(0,1) || ranchSell(0,true)"));
  run("S.market=true");
  assert.ok(!run("ranchBuy(0,5)"));
  assert.ok(run("ranchBuy(0,1) && ranchBuy(1,1)"));
  assert.equal(state().herd.feed,7);
  assert.equal(state().bread,4);
  assert.equal(state().money,58);
  assert.ok(run("ranchSell(0,false)"));
  assert.equal(state().money,72);
  run("S.market=false;S.city=true");
  assert.ok(!run("ranchBuy(0,1) || ranchSell(1,false)"));
  assert.ok(run("ranchSell(1,true)"));
  assert.equal(state().money,100.8);
  assert.ok(run("ranchSell(-1,true)"));
  assert.equal(state().money,106.2);
  assert.ok(!run("ranchSell(-1,true)"));
  assert.deepEqual(state().stock,[0,0,0]);
});

test("Recargar el rancho conserva el tiempo pendiente y la partida agrícola", () => {
  const { run, state } = simulation();
  run("S=initialState(false); S.day=7; key=farmKey;save()");
  run("S=initialState(true);key=ranchKey;startPen(1);production(8);save();S=readSave(ranchKey)");
  assert.equal(state().herd.seconds[1], 52);
  run("production(52);save()");
  assert.deepEqual(state().herd.ready, [0, 2, 0]);
  assert.equal(run("readSave(farmKey).day"), 7);
  assert.equal(run("Object.keys(readSave(farmKey).soil).length"), 28);
});

test("Las rutas del rancho cruzan las puertas y terminan dentro de cada corral", () => {
  const { run } = simulation();
  run("var window = { addEventListener() {} }, document = window, $ = () => ({}), abs = Math.abs, rand = () => 0");
  for (const name of ["market", "city", "world", "actions"]) {
    run(readFileSync(join(__dirname, "../public/js", name + ".js"), "utf8"));
  }
  run("started = true; setupWorld()");
  assert.equal(run("ranchMap.some(o => o.k === 'pond')"), false);
  assert.equal(run("blocks[0][[2,7]].k"), "cafe");
  assert.equal(run("blocks[3][[2,7]].k"), "cafe");
  assert.equal(run("can(11,9,11,8) || can(8,14,7,14) || can(8,14,7,13)"), false);
  for (const i of [0, 1, 2]) {
    run("goPen(" + i + ")");
    assert.equal(run("pending.o.k"), run("pens[" + i + "].k"));
    if (i < 2) {
      assert.ok(run("path.some(cell => cell.join() === pens[" + i + "].gate.join())"));
      assert.equal(run("penAt(...path.at(-1)).k"), run("pending.o.k"));
    }
    run("[S.x, S.y] = path.at(-1); pending = null");
  }
  assert.equal(run("blocks[3][[10,12]].k"), "lamp");
  assert.ok(run("free(9,15)"));
  run("walk(8,9)");
  assert.equal(run("selection.destination.join()"), "8,9");
  assert.equal(run("selection.cells"), null);
  run("walk(6,7)");
  assert.equal(run("selection.destination.join()"), run("path.at(-1).join()"));
  assert.equal(run("selection.cells[0].join()"), "6,7");
  assert.equal(run("Math.abs(path.at(-1)[0]-6) + Math.abs(path.at(-1)[1]-7)"), 1);
  assert.equal(run("pending.o.k"), "well");
  run("walk(2,7)");
  assert.equal(run("path.at(-1).join()"), "4,7");

  run("ranching=false; S=initialState(false); walk(2,7)");
  assert.equal(run("path.at(-1).join()"), "4,7");
  run("walk(13,12)");
  assert.equal(run("pending.o.k"), "pond");
  assert.equal(run("pending.o.cells.length"), 9);
  run("S.soil['12,7'] = {i:1, s:2, wet:true}; S.soil['12,11'] = {i:2, s:3, wet:true}; relocatePlots(S.soil)");
  assert.equal(run("Object.keys(S.soil).length"), 30);
  assert.ok(run("Object.keys(S.soil).every(cell => !blocks[0][cell])"));
  assert.equal(run("Object.values(S.soil).filter(plot => plot.wet).length"), 2);
  assert.ok(run("outside.every(o => o.k !== 'bee')"));
  assert.equal(run("blocks[0][[12,7]].y"), run("blocks[0][[10,7]].y"));
  assert.ok(run("[[5,16],[7,16],[13,16],[16,15],[16,12],[15,16],[14,8],[4,14]].every(c => free(...c))"));
});

test("Cada tramo de cerca se ordena por su base, antes del camino exterior", () => {
  const { run } = simulation();
  run(`
    const iso = (x,y) => [(x-y)*20, (x+y)*10];
    const project = (x,y) => [x-y, (x+y)/2];
    const px = 8, py = 10, t = 0, R = Math.round, sin = Math.sin, cos = Math.cos;
    const abs = Math.abs, g = {save(){}, restore(){}, translate(){}};
    function box() {} function rect() {} function block() {} function plane() {}
    function chicken() {} function shadow() {} function stamp() {} function cowSprite() {}
    function penShelter() {}
    let depth;
    const rails = [];
    function fence(x, y) { rails.push([depth, (y+5)/10]); }
    function layer(x, y, draw, bias) {
      depth = x + y + bias;
      draw(...iso(x,y));
    }
    penLayers({k:"coop", x:12, y:7}, layer);
    penLayers({k:"pasture", x:5.5, y:12}, layer);
  `);
  assert.equal(run("rails.length"), 32);
  assert.ok(run("rails.every(([depth, expected]) => depth === expected)"));
});

test("Caminar consume hidratación, beber la restaura y las partidas anteriores se conservan", () => {
  const { run, state } = simulation();
  run(`
    var window = { addEventListener() {} }, document = window, $ = () => ({}),
        t = 0, updateHydration = () => {}, update = () => {};
  `);
  run(readFileSync(join(__dirname, "../public/js/actions.js"), "utf8"));
  run("started=true; delete S.hydration; save(); S=readSave(ranchKey); S.w=5");
  assert.equal(state().hydration, 100);
  run("move(0.05); move(0.05)");
  assert.equal(state().hydration, 100);
  run("path=[[8,9]]; move(0.05); S=readSave(ranchKey)");
  assert.equal(state().hydration, 99);
  assert.equal(state().w, 5);
  run('interact(6,7,{k:"well"})');
  assert.equal(state().hydration, 100);
  assert.equal(state().w, 12);
});

test("El rombo desaparece al terminar el último paso en todos los escenarios", () => {
  const { run } = simulation();
  run(`
    var window = { addEventListener() {} }, document = window, $ = () => ({}),
        abs = Math.abs, min = Math.min, hypot = Math.hypot, rand = () => 0,
        pointers = { size: 1 }, t = 0, updateHydration = () => {};
  `);
  for (const name of ["market", "city", "world", "actions"]) {
    run(readFileSync(join(__dirname, "../public/js", name + ".js"), "utf8"));
  }
  run("started=true; setupWorld()");
  for (const scene of ["farm", "ranch", "inside", "market"]) {
    run(`
      ranching = "${scene}" === "ranch";
      S = initialState(ranching);
      S.inside = "${scene}" === "inside";
      S.market = "${scene}" === "market";
      px = S.x = S.inside ? 6 : 8;
      py = S.y = S.inside ? 6 : 9;
      hover = [px, py - 2];
      walk(...hover);
    `);
    assert.equal(run("hover"), null);
    assert.equal(run("selection.cells"), null);
    run("move(0.1); move(0.2); move(0.1); move(0.1)");
    assert.ok(run("selection && !path.length && py !== S.y"), scene);
    run("move(0.2)");
    assert.equal(run("selection"), null, scene);
    run("walk(px, py)");
    assert.equal(run("selection"), null, scene);
    run("walk(...(S.inside ? [1,2] : S.market ? [3,9] : [4,2]))");
    assert.ok(run("selection.cells.length > 0"), scene);
  }
});

function millSimulation() {
  const sim = simulation();
  sim.run("save(); milling=true; ranching=false; key=millKey; S=initialState(false,true); var t=0; function updateHotbar() {}");
  return sim;
}

test("El molino descuenta los ingredientes de cada receta y entrega un solo saco por lote", () => {
  const {run,state} = millSimulation();
  for (const i of [0,1,2]) {
    assert.equal(run("startBatch("+i+")"), true);
    const before = state();
    assert.equal(run("startBatch(0) || packBatch()"), false);
    assert.deepEqual(state(),before);
    run("tickMill(30)");
    assert.equal(run("packBatch()"), true);
    assert.equal(run("packBatch()"), false);
  }
  assert.deepEqual(state().mill.inputs,[3,2,2,3]);
  assert.deepEqual(state().stock,[2,2,2]);
  assert.equal(state().e,70);
  run("S.mill.inputs[1]=1");
  assert.equal(run("startBatch(1)"), false);
  run("S.e=9");
  assert.equal(run("startBatch(0)"), false);
});

test("El ajuste del molino se guarda y no se puede repetir en el mismo lote", () => {
  const {run,state} = millSimulation();
  run('startBatch(1);tickMill(2);millStation("windmill","tune");save();S=readSave(millKey)');
  assert.equal(state().mill.batch.left,10);
  run('millStation("windmill","tune")');
  assert.equal(state().mill.batch.left,10);
  assert.equal(run("readSave(ranchKey).herd.feed"),6);
  run("tickMill(Infinity); S=readSave(millKey)");
  assert.equal(run("packBatch()"),true);
});

test("Los proveedores, los clientes y la ciudad respetan el saldo y las existencias", () => {
  const {run,state} = millSimulation();
  assert.equal(run('tradeMill("buy",0,1)'),false);
  run("S.market=true");
  assert.equal(run('tradeMill("buy",1,15)'),false);
  assert.equal(run('tradeMill("buy",2,5)'),true);
  assert.equal(run('tradeMill("sell",1,1)'),true);
  assert.equal(run('tradeMill("sell",1,1)'),false);
  assert.equal(run('tradeMill("goods",0,1)'),true);
  assert.equal(state().money,120-30+54+28);
  assert.deepEqual(state().stock,[0,0,1]);
  assert.equal(state().mill.inputs[2],9);
});

test("El molinero puede llegar a cada estación y a los servicios compartidos", () => {
  const {run} = millSimulation();
  run("var window={addEventListener(){}}, document=window, $=()=>({}), abs=Math.abs, rand=()=>0");
  for (const name of ["market","city","world","actions"]) {
    run(readFileSync(join(__dirname,"../public/js",name+".js"),"utf8"));
  }
  run("started=true; setupWorld()");
  assert.ok(run("millMap.every(o=>o.cells.every(c=>area()[c]===o))"));
  for(const k of ["windmill","hopper","mixer","packing","house","cafe","shed","well","truck"]) {
    run(`{ const o=exterior().find(o=>o.k==="${k}"); walk(o.x,o.y,o); }`);
    assert.equal(run("pending.o.k"),k);
    run("if(path.length) [S.x,S.y]=path.at(-1);pending=null");
  }
  assert.equal(run('millMap.some(o=>o.k==="wheat")'),false);
  run('const screenX = k => { const o = millMap.find(o=>o.k===k); return o.x-o.y }; var min=Math.min');
  assert.ok(run('screenX("windmill") < screenX("cafe")'));
  assert.equal(run("[S.x,S.y].join()"),"16,16");
  assert.equal(run("tripTarget='market'; arrive(); [S.x,S.y].join()"),"4,15");
  assert.equal(run("tripTarget='home'; arrive(); [S.x,S.y].join()"),"16,16");
});

function bakerySimulation() {
  const sim = simulation();
  sim.run(`
    save(); baking=true; ranching=false; key=bakeryKey;
    S=initialState(false,false,true);
    var t=0, tool=0, mode="";
    function updateHotbar() {}
    function update() {}
    function modal(m) { mode=m; }
  `);
  return sim;
}

test("Cada receta usa sus ingredientes una vez, se guarda y solo se recoge tras sacar la hornada", () => {
  for (const [i, inputs, output] of [
    [0,[5,3,4,4],6],
    [1,[5,2,3,4],2],
    [2,[5,3,3,3],3],
  ]) {
    const {run,state}=bakerySimulation();
    const stock=state().stock;
    run(`bakeryAction("knead",${i}); bakeryAction("knead",${i}); tickOven(100)`);
    assert.deepEqual(state().bakery.inputs,inputs);
    assert.equal(state().e,90);
    assert.equal(state().bakery.batch.stage,"dough");
    run('bakeryAction("oven"); bakeryAction("oven","wood"); save(); S=readSave(bakeryKey); bakeryAction("oven","wood")');
    assert.equal(state().bakery.batch.left,run("pastries["+i+"].time")-4);
    run('tickOven(Infinity); bakeryAction("counter")');
    assert.deepEqual(state().stock,stock);
    run('bakeryAction("oven"); bakeryAction("counter"); bakeryAction("counter")');
    stock[i]+=output;
    assert.deepEqual(state().stock,stock);
    assert.equal(state().bakery.batch,null);
    assert.equal(run("readSave(ranchKey).herd.feed"),6);
  }
});

test("Bodega, compras, ventas, alimentación y bonificación de repostería",()=>{
  const {run,state}=bakerySimulation();
  assert.equal(run('tradeMill("buy",0,1)'),false);
  run('S.market=true');
  assert.equal(run('tradeMill("buy",0,5)'),false);
  assert.equal(run('tradeMill("buy",0,1)'),true);
  assert.equal(run('tradeMill("sell",0,1)'),true);
  assert.equal(run('tradeMill("goods",2,1)'),true);
  assert.equal(state().money,120-36+8+30);
  run('S.market=false; S.e=60; taste(0); taste(1)');
  assert.equal(state().e,95);
  assert.equal(run("productionTime(1)"),1);
  run('bakeryAction("knead",0); bakeryAction("oven"); tickOven(productionTime(2))');
  assert.equal(state().bakery.batch.left,8);
  assert.equal(state().bonusSeconds,8);
  run('S.bakery.inputs[0]=0; S.bakery.batch=null');
  assert.equal(run('canKnead(0)'),false);
});

test("Las estaciones de la panadería son accesibles y no se solapan con otros objetos",()=>{
  const {run}=simulation();
  run("baking=true; ranching=false; S=initialState(false,false,true); var window={addEventListener(){}},document=window,$=()=>({}),abs=Math.abs,rand=()=>0");
  for (const name of ["market","city","world","actions"])
    run(readFileSync(join(__dirname,"../public/js",name+".js"),"utf8"));
  run("started=true; setupWorld()");
  assert.ok(run("bakeryMap.every(o=>o.cells.every(c=>area()[c]===o))"));
  assert.ok(run("free(S.x,S.y)"));
  assert.ok(run("free(8,8) && free(9,9)"));
  for(const k of ["knead","oven","counter","table","house","cafe","shed","well","truck"]) {
    run(`{ const o=exterior().find(o=>o.k==="${k}"); walk(o.x,o.y,o); }`);
    if (k==="oven") assert.equal(run("selection.destination.join()"),"4,13");
    assert.equal(run("pending.o.k"),k);
    run("if(path.length) [S.x,S.y]=path.at(-1);pending=null");
  }
});

function citySimulation() {
  const sim=simulation();
  sim.run("var window={addEventListener(){}},document=window,$=()=>({}),abs=Math.abs,min=Math.min,rand=()=>0");
  for (const name of ["market","city","world","actions"])
    sim.run(readFileSync(join(__dirname,"../public/js",name+".js"),"utf8"));
  sim.run("started=true; setupWorld()");
  return sim;
}

test("La ciudad tiene cinco plazas, acceso a los edificios y regreso a la camioneta",()=>{
  const {run}=citySimulation();
  run('tripTarget="city"; arrive()');
  assert.equal(run("parkingBays.length"),5);
  assert.ok(run("city.every(o=>o.cells.every(c=>area()[c]===o))"));
  assert.ok(run("parkingBays.slice(1).every(({x,y})=>[-.5,.5].every(i=>[-.5,.5].every(j=>free(x+i,y+j))))"));
  for(const k of ["townHall","foodStall","fountain","truck"]){
    run(`{const o=streetMap().find(item=>item.k==="${k}");walk(o.x,o.y,o)}`);
    assert.equal(run("pending?.o.k"),k);
    run("if(path.length) [S.x,S.y]=path.at(-1); pending=null");
  }
});

test("Cada rol puede viajar entre los tres destinos y guardar la ciudad sin modificar su inventario",()=>{
  const {run,state}=citySimulation();
  for(let i=0;i<4;i++){
    run(`ranching=${i===1}; milling=${i===2}; baking=${i===3}; key=[farmKey,ranchKey,millKey,bakeryKey][${i}]; S=initialState(ranching,milling,baking)`);
    const stock=state().stock;
    for(const place of ["city","market","home","market","city","home"]){
      assert.ok(run(`routeOptions().length===2 && !routeOptions().includes(currentPlace()) && routeOptions().includes("${place}")`));
      run(`tripTarget="${place}"; arrive(); S=readSave(key)`);
      assert.equal(run("currentPlace()"),place);
      assert.ok(run("free(S.x,S.y)"));
      assert.deepEqual(state().stock,stock);
    }
    assert.equal(state().time,660);
  }
});

test("La plaza conserva las lámparas y deja despejados los accesos a la fuente",()=>{
  const {run}=citySimulation();
  run('tripTarget="city"; arrive()');
  assert.ok(run('city.every(o=>["truck","parking","townHall","foodStall","fountain","lamp","visitor"].includes(o.k))'));
  assert.equal(run('city.filter(o=>o.k==="lamp").length'),4);
  assert.ok(run('free(8,8) && free(8,10) && free(12,8) && free(13,7) && free(14,9)'));
  run('const stand=city.find(o=>o.k==="foodStall"); walk(stand.x,stand.y,stand)');
  assert.equal(run('path.at(-1).join()'),"11,6");
});

test("El puesto de comida sirve una comida diaria y respeta el máximo de alimentación",()=>{
  const {run,state}=citySimulation();
  run('var update=()=>{},modal=()=>{},t=0; S.e=30; mode="foodStall"; townMeal()');
  assert.equal(state().e,30);
  run('tripTarget="city"; arrive(); townMeal(); S=readSave(key); townMeal()');
  assert.equal(state().e,75);
  run('S.day++; townMeal()');
  assert.equal(state().e,100);
});

test("La camioneta espera la elección antes de arrancar y no viaja sin un destino válido",()=>{
  const {run,state}=citySimulation();
  run(`W=720; var R=Math.round,t=0,modal=m=>{mode=m};
    startSequence("trip"); advance(.54); advance(.32); advance(.06)`);
  assert.equal(run("mode"),"destinations");
  run("arrive(); tripTarget='home'; arrive()");
  assert.equal(state().time,480);
  assert.equal(run("currentPlace()"),"home");
});

test("El inventario inicial se configura por rol y respeta las partidas guardadas", () => {
  const { run, state } = simulation();
  run("save()");
  const fields = [
    "[...S.seeds, S.fertilizer, S.bread]",
    "[S.herd.feed, S.bread]",
    "S.mill.inputs",
    "S.bakery.inputs",
  ];
  const inventories = [
    [200, 0, 2, 3, 4, 5, 6, 7, 8],
    [201, 9, 0, 11, 12, 13],
    [202, 14, 15, 16, 0, 18, 19, 20],
    [203, 21, 22, 23, 24, 25, 26, 0],
  ];
  inventories.forEach((values, i) => {
    run(`localStorage.setItem(inventoryKey(${i}), JSON.stringify(${JSON.stringify(values)}))`);
  });
  fields.forEach((inputs, i) => {
    run(`S = newGame(${i})`);
    assert.deepEqual([state().money, ...Array.from(run(inputs)), ...state().stock], inventories[i]);
  });
  assert.equal(run("readSave(ranchKey).money"), 120);
  assert.equal(run("readSave(ranchKey).herd.feed"), 6);
  run('localStorage.setItem(settingsKey+"-0","[-1]")');
  assert.equal(run("newGame(0).money"), 120);
});

function farmSimulation() {
  const sim = citySimulation();
  sim.run(readFileSync(join(__dirname, "../public/js/crops.js"), "utf8"));
  sim.run("ranching=false;key=farmKey;S=newGame(0)");
  return sim;
}

test("Huerto accesible por las entradas, sin trabajar a través de la cerca", () => {
  const {run, state} = farmSimulation();
  assert.equal(run("gardenPass(7,10,8,10)"), false);
  assert.equal(run("gardenPass(7,11,8,11)"), true);
  assert.equal(run("gardenPass(8,11,7,10)"), false);
  for (const cell of Object.keys(state().soil)) {
    run('pending=null;walk('+cell+')');
    assert.equal(run("pending && [pending.x,pending.y].join()"), cell);
    assert.ok(run("gardenPass(...(path.at(-1)||[S.x,S.y]),pending.x,pending.y)"));
  }
  assert.ok(run("free(5,7) && free(6,7)"));
});

test("El Agricultor tiene cinco herramientas y las tres cosechas van directamente a la bodega", () => {
  const {run, state} = farmSimulation();
  assert.equal(run('exterior().some(o => o.k === "depot")'), false);
  assert.deepEqual(Array.from(run("tools")), [
    "Pala", "Semilla de trigo", "Semilla de maíz", "Plantón de fruta", "Hoz",
  ]);
  const initial = state().stock;
  for (let i = 0; i < 3; i++) {
    assert.ok(run(`collectPlot(Object.values(S.soil).find(p => p.i === ${i} && p.s === 3))`));
    assert.equal(state().stock[i], initial[i] + 1);
  }
  assert.equal(run("farmCount(4)"), "");
});

test("El fertilizante acelera solo la parcela elegida y la cosecha entra una vez en bodega", () => {
  const {run, state} = farmSimulation();
  run('const fruit=S.soil["7,12"], grain=S.soil["7,13"]');
  assert.ok(run("sowPlot(7,12,2,true)"));
  assert.ok(!run("sowPlot(7,12,2,true)"));
  assert.ok(run("sowPlot(7,13,0,false)"));
  assert.deepEqual(state().seeds, [3,3,1]);
  assert.equal(state().fertilizer, 1);
  run("grow(18)");
  assert.equal(run("fruit.s"), 0);
  run("fruit.wet=grain.wet=true;grow(12)");
  assert.equal(run("fruit.s"), 3);
  assert.equal(run("grain.s"), 2);
  assert.ok(run("collectPlot(fruit)"));
  assert.ok(!run("collectPlot(fruit)"));
  run("grow(6);save();S=readSave(key)");
  assert.equal(state().soil["7,13"].s, 3);
  assert.deepEqual(state().stock, [1,1,2]);
});

test("Compras, clientes y excedentes respetan saldo, inventario y ubicación", () => {
  const {run, state} = farmSimulation();
  assert.ok(!run("farmTrade('buy',3,1)"));
  run("S.market=true");
  assert.ok(!run("farmTrade('buy',3,5)"));
  assert.ok(run("farmTrade('buy',3,1)"));
  assert.equal(state().fertilizer, 3);
  assert.ok(run("farmTrade('sell',1,1)"));
  assert.ok(!run("farmTrade('sell',1,1)"));
  run("S.market=false;S.city=true");
  assert.ok(run("farmTrade('surplus',-1,1)"));
  assert.deepEqual(state().stock, [0,0,0]);
  assert.equal(state().money, 120-26+30+20+36);
  assert.ok(run("farmTrade('nursery',2,1)"));
  assert.ok(!run("farmTrade('nursery',3,1)"));
  assert.equal(state().seeds[2], 3);
  assert.equal(state().money, 120-26+30+20+36-18);
});

test("Las partidas y dotaciones antiguas conservan sus semillas, parcelas y cosechas", () => {
  const {run, state} = farmSimulation();
  run('localStorage.setItem(settingsKey+"-0","[90,2,0,6,7,8,9]"); S=newGame(0)');
  const original = state();
  run("delete S.fertilizer;delete S.bread;save();S=readSave(key)");
  assert.deepEqual(state(), original);
  assert.deepEqual(state().stock, [7,8,9]);
  assert.deepEqual(state().seeds, [2,0,6]);
  assert.ok(!run('sowPlot(7,12,1,true)'));
});

test("La bodega incorpora el antiguo depósito una sola vez al cargar", () => {
  const {run, state} = farmSimulation();
  run("S.harvest=[2,3,4];save();S=readSave(key)");
  assert.deepEqual(state().stock, [3,4,5]);
  assert.equal(state().harvest, undefined);
  run("save();S=readSave(key)");
  assert.deepEqual(state().stock, [3,4,5]);
});

test("Los caminos exteriores son decorativos en los cuatro roles, mercado y ciudad", () => {
  const {run} = citySimulation();
  run(readFileSync(join(__dirname, "../public/js/countryside.js"), "utf8"));
  for (let i = 0; i < 4; i++) {
    run(`ranching=${i===1}; milling=${i===2}; baking=${i===3}; S=newGame(${i})`);
    for (const scene of ["home", "market", "city"]) {
      run(`S.market=${scene==="market"}; S.city=${scene==="city"}; path=[]; pending=null`);
      const drive = scene !== "home" ? 2 : i >= 2 ? 14 : 1;
      assert.ok(run(`countryRoad(${drive},17,${drive}) && countryRoad(17,9,${drive})`));
      for (const [x,y] of [[drive,17],[17,9],[0,8],[8,0]]) {
        assert.equal(run(`free(${x},${y})`), false);
        run(`walk(${x},${y})`);
        assert.equal(run("path.length"), 0);
        assert.equal(run("pending"), null);
      }
    }
  }
});

test("El mercado reserva cinco cajones y mantiene accesibles la camioneta y los puestos", () => {
  const {run} = citySimulation();
  run('tripTarget="market"; arrive()');
  assert.equal(run("parkingBays.length"), 5);
  assert.ok(run("plaza.every(o=>o.cells.every(c=>area()[c]===o))"));
  assert.ok(run("parkingBays.every(({x,y},i)=>[-.5,.5].every(a=>[-.5,.5].every(b=>i ? free(x+a,y+b) : area()[[x+a,y+b]]===parkedTruck())))"));
  for (const k of ["parking", "sell", "buy", "foodStall", "truck"]) {
    run(`{const o=plaza.find(obj=>obj.k==="${k}"); walk(o.x,o.y,o)}`);
    assert.equal(run("pending?.o.k"), k);
    run("if(path.length) [S.x,S.y]=path.at(-1); pending=null");
  }
});

test("Los peatones cambian de dirección y caminan por casillas libres", () => {
  const {run} = citySimulation();
  for (const place of ["market", "city"]) {
    run(`tripTarget="${place}"; arrive()`);
    assert.ok(run(`pedestrianRoutes.${place}.every((route,id) => {
      const directions = new Set();
      const steps = new Set();
      for (let time=0; time<30; time+=0.1) {
        const {x,y,back,step} = pedestrianPose(route,id,time);
        if (!free(Math.round(x),Math.round(y))) throw Error(currentPlace()+" · recorrido "+id+" en "+x+","+y);
        directions.add(back);
        steps.add(step);
      }
      return directions.size===2 && steps.size===3;
    })`));
  }
});

test("La ciudad deja libres los lugares de las bancas y árboles", () => {
  const {run} = citySimulation();
  run('tripTarget="city"; arrive()');
  assert.ok(run('!city.some(o=>["bench","pine","oak"].includes(o.k))'));
  assert.ok(run('free(5,11) && free(12,11) && free(1,2) && free(3,1)'));
});

test("Los peatones evitan al avatar y respetan el destino de su paso", () => {
  for (const [place,x,y] of [["city",6,12],["market",5,6]]) {
    const {run} = citySimulation();
    run(`tripTarget="${place}"; arrive(); px=S.x=${x}; py=S.y=${y}; const people=visitors()`);
    assert.ok(run(`(()=>{
      let turned=false;
      for(let i=0;i<250;i++){
        moveVisitors(.04);
        const p=people[0].pose;
        if(nearStep(p,px,py,S.x,S.y)) return false;
        turned ||= p.back;
      }
      return turned;
    })()`));
  }
});

test("El avatar rodea al peatón aunque ya hubiera iniciado la ruta", () => {
  const {run} = citySimulation();
  run('tripTarget="city"; arrive(); px=S.x=5; py=S.y=12');
  assert.equal(run("can(5,12,4,12)"),false);
  assert.equal(run("pedestrianBlocks(4,11,5,12)"),true);
  run("path=[[4,12],[3,12]]; move(.04)");
  assert.ok(run("path.length && !pedestrianBlocks(S.x,S.y,...path[0]) && path.at(-1).join()==='3,12'"));
});

test("La ciudad despeja el puesto de comida y traslada la lámpara a la esquina derecha", () => {
  const {run} = citySimulation();
  run('tripTarget="city"; arrive()');
  assert.equal(run('city.filter(o=>o.k==="visitor").length + visitors().length'), 3);
  assert.ok(run('free(10,6) && free(12,6) && area()[[16,1]].k==="lamp"'));
});

test("El mercado despeja la fuente y el segundo cajón sin quitar la banca lateral", () => {
  const {run} = citySimulation();
  run('tripTarget="market"; arrive()');
  assert.equal(run('plaza.filter(o=>o.k==="visitor").length + visitors().length'), 4);
  assert.ok(run('free(6,12) && free(7,12) && free(8,12) && free(13,10) && free(14,10)'));
  assert.equal(run('area()[[3,6]].k'), "bench");
});

test("El mercado separa las tiendas y deja despejado el puesto de comida", () => {
  const {run} = citySimulation();
  run('tripTarget="market"; arrive()');
  assert.equal(run('stalls[area()[[8,4]].k]'), "Comprar");
  assert.equal(run('stalls[area()[[3,10]].k]'), "Vender");
  assert.ok(run('free(16,6) && free(15,7) && area()[[13,4]].k==="foodStall"'));
  run('walk(13,4)');
  assert.equal(run('selection.destination.join()'), "13,6");
});

test("La ración diaria es compartida y comprar pan en el mercado descuenta oro", () => {
  const {run,state} = citySimulation();
  run('var update=()=>{},modal=()=>{},t=0; tripTarget="market"; arrive(); S.e=10; mode="foodStall"; townMeal()');
  assert.equal(state().e,55);
  run('S.money=7; taste(0)');
  assert.equal(state().e,55);
  run('S.money=8; taste(0)');
  assert.equal(state().money,0);
  assert.equal(state().e,90);
  run('tripTarget="city"; arrive(); townMeal()');
  assert.equal(state().e,90);
});

test("La pala y los tres cultivos se limitan a las 28 parcelas cercadas", () => {
  const {run, state} = farmSimulation();
  const plots = Object.keys(state().soil);
  run('var t=0,update=()=>{}; tool=0; S.soil={}');
  for (let x=1; x<=16; x++) for (let y=1; y<=16; y++) {
    const cell = [x,y].join();
    run(`S.e=100; interact(${cell},null,0)`);
    const allowed = plots.includes(cell);
    assert.equal(run(`!!S.soil["${cell}"]`), allowed, cell);
    assert.equal(run("S.e"), allowed ? 97 : 100, cell);
    for (let crop=0; crop<3; crop++) {
      run(`S.soil["${cell}"]={i:-1}; S.seeds=[1,1,1]; S.fertilizer=1`);
      assert.equal(run(`sowPlot(${cell},${crop},true)`), allowed, cell);
      assert.equal(run(`S.seeds[${crop}] + S.fertilizer`), allowed ? 0 : 2, cell);
    }
  }
  assert.equal(plots.length, 28);
});

test("Con la pala equipada, el césped exterior y el pasillo siguen siendo transitables", () => {
  const {run} = farmSimulation();
  for (const cell of ["4,14", "8,11", "11,14"]) {
    run(`tool=0; walk(${cell})`);
    assert.equal(run("pending"), null);
    assert.equal(run("selection.destination.join()"), cell);
  }
});

test("Las parcelas antiguas exteriores vuelven a ser césped al recoger la última cosecha", () => {
  const {run, state} = farmSimulation();
  const stock = state().stock[0];
  run(`var t=0,update=()=>{};
    S.soil["4,14"]={i:0,s:3}; S.soil["5,14"]={i:-1}; relocatePlots(S.soil);
    interact(4,14,null,4); interact(4,14,null,0)`);
  assert.equal(state().stock[0], stock+1);
  assert.ok(run('!S.soil["4,14"] && !S.soil["5,14"]'));
});

test("El Ayuntamiento tiene tres mesas accesibles, conserva la partida y devuelve al jugador a la plaza", () => {
  const {run} = citySimulation();
  run('var t=0, innerHeight=720, innerWidth=970, update=()=>{}; tripTarget="city"; arrive(); place(7,6); interact(4,6,area()[[4,6]]); advance(1.7)');
  assert.ok(run('S.inside && S.city && free(8,6) && !valid(10,6) && !valid(8,8)'));
  assert.ok(run("office.every(o => o.cells.every(c => area()[c]===o))"));
  assert.equal(run('office.filter(o=>counters.includes(o.k)).length'),3);
  run('S=readSave(key)');
  assert.ok(run('S.inside && S.city && !pedestrianBlocks(7,5,7,10)'));
  for (const k of ["counter0","counter1","counter2","forms","archive","files","exit"]) {
    run(`{const o=office.find(item=>item.k==="${k}");walk(o.x,o.y,o)}`);
    assert.equal(run('pending?.o.k'),k);
    assert.ok(run('path.every(([x,y])=>free(x,y))'));
    if (k.startsWith("counter")) assert.equal(run("selection.destination[1]"),4);
    run('if(path.length) [S.x,S.y]=path.at(-1);pending=null');
  }
  run('interact(9,7,area()[[9,7]]); advance(1.7)');
  assert.ok(run('S.city && !S.inside && S.x===7 && S.y===6 && free(7,6)'));
});

test("Cada escritorio liquida solo su producto municipal y solo ofrece insumos de la ciudad al agricultor", () => {
  const prices = [[20,24,36],[12.6,28.8,5.4],[28,42,18],[7,54,30]];
  for (let role=0; role<4; role++) {
    const {run,state}=citySimulation();
    run(`ranching=${role===1}; milling=${role===2}; baking=${role===3};
      S=initialState(ranching,milling,baking); S.city=true; mode="counter0"; S.stock=[1,1,1]`);
    assert.equal(run('officeTrade("sell")'),false);
    run('S.inside=true');
    for (let i=0; i<3; i++) {
      run(`mode=counters[${i}]`);
      const before=state();
      assert.equal(run('officeTrade("sell")'),true);
      assert.equal(run('officeTrade("sell")'),false);
      assert.equal(state().stock[i],0);
      assert.equal(Math.round((state().money-before.money)*10),prices[role][i]*10);
      assert.equal(run('officeTrade("buy")'),role===0);
      if (role===0) {
        assert.equal(state().seeds[i],before.seeds[i]+1);
        assert.equal(state().money,before.money+prices[role][i]-[10,12,18][i]);
      }
    }
    run('S.money=0');
    assert.equal(run('officeTrade("buy")'),false);
  }
});

test("Los pasillos y oficinas vecinos quedan fuera de la sala jugable de 9 × 7", () => {
  const {run} = citySimulation();
  for (let i=0; i<4; i++) {
    run(`ranching=${i===1}; milling=${i===2}; baking=${i===3}; S=newGame(${i});
      S.city=S.inside=true; px=S.x=8; py=S.y=6`);
    for (const [x,y] of [[0,4],[10,5],[4,0],[7,8],[-9,2],[14,3],[3,12],[5,-8]]) {
      run(`walk(${x},${y})`);
      assert.ok(run(`!free(${x},${y}) && !path.length && !pending`));
    }
    assert.ok(run("!can(9,6,10,6) && !can(8,7,8,8) && !can(4,1,4,0) && !can(1,4,0,4)"));
  }
});

test("El Ayuntamiento solo dibuja la cuadrícula de nueve oficinas y cabe al alejar la cámara", () => {
  const {run} = citySimulation();
  run("var project=(u,v,z=0)=>[u-v,Math.round((u+v)/2)-z]");
  run(readFileSync(join(__dirname, "../public/js/office-art.js"), "utf8"));
  assert.equal(run("hallWings.length"),9);
  assert.equal(run("hallWings.filter(w=>w.central).length"),1);
  assert.equal(run("new Set(hallWings.map(w=>[w.x,w.y].join())).size"),9);
  for (const [width,height] of [[360,740],[780,360],[970,720],[1920,1080]]) {
    run(`scale=${width>height ? Math.min(width/720,height/488) : width/635};
      W=Math.round(${width}/scale); H=Math.round(${height}/scale)`);
    assert.ok(run(`(()=>{
      const {fit,centerY}=hallOverview();
      const half=(hallWidth+hallDepth)/2;
      return fit>0 && (half+5)*fit < W/2 &&
        centerY-(half/2+wallHeight+4)*fit>0 && centerY+half/2*fit<H;
    })()`));
  }
});

test("El encuadre de la casa mantiene el piso y las paredes completos al alejar", () => {
  const {run} = citySimulation();
  run(readFileSync(join(__dirname, "../public/js/house.js"), "utf8"));
  run("S.inside=true; S.city=false");
  for (const [width,height] of [[360,740],[780,360],[970,720],[1920,1080]]) {
    run(`scale=${width>height ? Math.min(width/720,height/488) : width/635};
      W=Math.round(${width}/scale); H=Math.round(${height}/scale)`);
    assert.ok(run(`(()=>{
      const {fit,centerY}=roomOverview();
      return fit>0 && 165*fit<W/2 && centerY-150*fit>=0 && centerY+84*fit<H;
    })()`));
  }
});
