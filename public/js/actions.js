"use strict";
let started = false,
  tool = 1,
  mode = "",
  sequence = "",
  elapsed = 0,
  tip = 0,
  toastTime = 0;
function notify(s, d = 2.4) {
  $("note").hidden = false;
  $("note").textContent = s;
  toastTime = t + d;
}
document.addEventListener("visibilitychange", save);
window.addEventListener("pagehide", save);
const night = () => S.time >= 1080,
  deep = () => S.time >= 1200;
let px = S.x,
  py = S.y,
  dir = 0,
  flip = false,
  fx = 1,
  fy = 1,
  path = [],
  selection = null,
  pending = null,
  action = 0,
  actionEnd = 0,
  keys = {},
  nextStep = 0;
const dirs = [
  [1, 0],
  [0, 1],
  [-1, 0],
  [0, -1],
  [1, 1],
  [-1, 1],
  [1, -1],
  [-1, -1],
];
function face(x, y) {
  if (!(x || y)) return;
  fx = Math.sign(x);
  fy = Math.sign(y);
  let a = fx - fy,
    b = fx + fy;
  flip = a < 0;
  dir = !a ? (b > 0 ? 0 : 4) : !b ? 2 : b > 0 ? 1 : 3;
}
function can(x, y, u, v, ignorePeople = false) {
  return free(u, v) && (ignorePeople || !pedestrianBlocks(x,y,u,v)) && gardenPass(x,y,u,v) && passesFence(x, y, u, v) && (x === u || y === v || (free(x, v) && free(u, y)));
}
// BFS con diagonales sin atravesar las esquinas de los obstáculos.
function walk(x, y, o, order, ignorePeople = false) {
  if (sequence || mode || !started) return;
  o = o || area()[[x, y]];
  if (!o && !valid(x, y)) return;
  const work = o || (onFarm() && isFarmer() &&
    (S.soil[[x, y]]?.i >= 0 || (inGarden(x, y) && (tool === 0 || S.soil[[x, y]]))));
  let targets = o ? o.cells : [[x, y]],
    dist = work ? 1 : 0;
  if (o && o.k === "house") (targets = [[7, 4]]), (dist = 0);
  if (o?.k === "cafe") {
    targets = [[4, 7]];
    dist = 0;
  }
  if (o?.k === "townHall" || o?.k === "foodStall") {
    targets = o.k === "townHall" ? [[7,6]] : [[o.x,6]];
    dist = 0;
  }
  if (counters.includes(o?.k)) {
    targets = [[Math.floor(o.x),4],[Math.ceil(o.x),4]];
    dist = 0;
  }
  const pen = pens.find((p) => p.k === o?.k);
  if (pen) {
    targets = [pen.work];
    dist = 0;
  }
  if (o && stalls[o.k]) {
    targets = o.k === "sell" ? [[5, 10]] : [[o.x, 6]];
    dist = 0;
  }
  if (o?.k === "truck" || o?.k === "windmill" || o?.k === "oven") {
    targets = o.k === "truck" ? [truckDoor(o)] : [[o.x + 2, o.y]];
    dist = 0;
  }
  let queue = [[S.x, S.y, []]],
    seen = new Set([[S.x, S.y].join()]);
  for (let [a, b, p] of queue) {
    let goal = targets.find(([u, v]) => abs(a - u) + abs(b - v) <= dist && (o || gardenPass(a, b, u, v)));
    if (goal) {
      path = p;
      // El destino transitable puede estar junto al objeto o la parcela.
      hover = null;
      selection = work || px !== a || py !== b
        ? { destination: [a, b], cells: work ? (o ? o.cells : [[x, y]]) : null, remaining: 2.5 }
        : null;
      pending = work ? { x: goal[0], y: goal[1], o, tool, order } : null;
      return;
    }
    for (let [i, j] of dirs) {
      let u = a + i,
        v = b + j,
        k = [u, v].join();
      if (!seen.has(k) && can(a, b, u, v, ignorePeople)) {
        seen.add(k);
        queue.push([u, v, p.concat([[u, v]])]);
      }
    }
  }
  // Si el único acceso está ocupado, conservar el destino hasta que se libere.
  if (!ignorePeople && (S.market || S.city)) return walk(x, y, o, order, true);
  fail("No hay paso");
}
function fail(s) {
  sound("error");
  notify(s);
}
function progress(i, n = 1) {
  S.tasks[i] += n;
  if (!S.reward && S.tasks.every((v, j) => v >= goals()[j])) {
    S.reward = true;
    S.money += 40;
    sound("coin");
    notify("¡Tareas completas! +$40");
  }
}
function interact(x, y, o, k = tool, order) {
  face(x - S.x, y - S.y);
  if (o) {
    switch (o.k) {
      case "oven":
      case "knead":
      case "counter":
        bakeryAction(o.k, order);
        break;
      case "windmill":
      case "hopper":
      case "mixer":
      case "packing":
        millStation(o.k, order);
        break;
      case "pasture":
      case "coop":
      case "compost":
        face(o.x - S.x, o.y - S.y);
        ranchStation(pens.findIndex((p) => p.k === o.k), order);
        break;
      case "sell":
      case "buy":
      case "counter0":
      case "counter1":
      case "counter2":
      case "files":
      case "archive":
      case "forms":
      case "foodStall":
        modal(o.k);
        break;
      case "waiting":
        notify("Toca un escritorio o consulta el directorio en la mesa de formularios.");
        break;
      case "parking":
        notify("Estacionamiento · 5 cajones. Tu camioneta está en el 1.");
        break;
      case "visitor":
        if (S.city) {
          notify(["El ayuntamiento lleva el registro de tus tareas.", "El puesto de comida sirve guiso con pan.", "Dejé la camioneta junto a la plaza."][o.v]);
          break;
        }
        if (baking) { notify(pastries[o.v].name+" · "+pastries[o.v].benefit); break; }
        if (milling) {
          notify(["El panadero compra harina.", "El ganadero busca alimento animal.", "El agricultor necesita fertilizante."][o.v]);
          break;
        }
        notify(
          [
            ranching ? "Busco huevos para el desayuno." : "Hoy busco mazorcas frescas.",
            ranching ? "Aquí encuentro la mejor leche." : "Me encanta la fruta del valle.",
            ranching ? "El estiércol es un gran abono." : "¡Qué bien huele el pan de trigo!",
          ][o.v],
        );
        break;
      case "bell":
        notify("Mercado del Valle · Abierto todos los días");
        break;
      case "fountain":
        if (S.city) {
          S.hydration = 100;
          sound("fill");
          notify("Agua de la fuente · Hidratación al 100%");
        } else notify("El agua fresca de la plaza");
        break;
      case "townHall":
      case "house":
      case "exit":
        startSequence("iris");
        break;
      case "bed":
        startSequence("sleep");
        break;
      case "well":
        S.hydration = 100;
        S.w = 12;
        sound("fill");
        notify(ranching ? "Bebiste agua · Hidratación al 100%" : "Bebiste agua · Hidratación al 100% · Reserva 12/12");
        break;
      case "pond":
        S.w = 12;
        sound("fill");
        notify("Agua repuesta · 12/12");
        break;
      case "shed":
        modal("shed");
        break;
      case "desk":
      case "chair":
        modal("desk");
        break;
      case "books":
        sound("page");
        if (baking) { notify("Prepara la masa, usa la pala para hornear y recoge la hornada con la cesta.",5); break; }
        if (milling) { notify("Carga granos en la tolva o estiércol en la mezcladora. Empaca en la mesa.", 5); break; }
        if (ranching) {
          notify(ranchTips[tip++ % ranchTips.length], 4);
          break;
        }
        notify(
          [
            "El riego permite madurar en unos 18 segundos.",
            "Toca el estanque para reponer el agua.",
            "Toca un cultivo maduro para llevarlo a la bodega.",
            "Descansa en el sofá para recuperar energía.",
            "Toca una planta seca para regarla.",
          ][tip++ % 5],
          4,
        );
        break;
      case "sofa":
      case "cafe": {
        let food = o.k === "cafe",
          field = food ? "ate" : "rest",
          n = food ? 45 : 15;
        if (S[field]) fail("Vuelve mañana");
        else if (S.e === 100) fail("Ya tienes toda la energía");
        else {
          S[field] = true;
          n = min(n, 100 - S.e);
          S.e += n;
          sound("meal");
          notify((food ? "Comida casera" : "Siesta") + " · +" + n + " energía");
        }
        break;
      }
      case "truck":
        startSequence("trip");
        break;
      default:
        notify(
          {
            bee: "La miel huele a flores",
            table: "Un buen lugar para un picnic",
            fire: "El fuego crepita",
            radio: "Una vieja radio de válvulas",
          }[o.k] || "¡Qué tranquilidad!",
        );
    }
  } else if (!workshop() && !ranching && onFarm() && valid(x, y)) {
    const a = S.soil[[x, y]];
    const insideBed = inGarden(x, y);
    if (!insideBed && (!a || a.i < 0 || order?.sow !== undefined)) return;
    function waterPlot() {
      a.wet = true;
      S.w--;
      S.e -= 2;
      action = 3;
      actionEnd = t + 0.45;
      sound("water");
      progress(1);
    }
    if (a && a.i >= 0 && a.s === 3) {
      notify("+1 " + names[a.i] + " · Bodega");
      collectPlot(a);
      if (!insideBed) delete S.soil[[x, y]];
      tool = 4;
      action = 2;
      actionEnd = t + 0.5;
      sound("pick");
    } else if (!a && k === 0) {
      if (road(x, y)) return fail("Busca una parcela de césped");
      if (S.e < 3) return fail("Te falta energía");
      S.e -= 3;
      S.soil[[x, y]] = { i: -1, s: 0, wet: false };
      action = 1;
      actionEnd = t + 0.45;
      sound("dig");
    } else if (!a) return fail("Prepara el césped con la pala");
    else if (a.i >= 0) {
      if (a.wet) notify(names[a.i] + " · Creciendo");
      else if (!S.w) return fail("Repón agua en el estanque");
      else if (S.e < 2) return fail("Te falta energía");
      else waterPlot();
    } else if (order?.sow !== undefined) {
      if (!sowPlot(x, y, order.sow, order.enrich)) return fail("Revisa los insumos y la parcela");
      tool=a.i+1;
      sound("plant");
      notify("Sembraste " + names[a.i].toLowerCase());
      if (!a.wet) {
        if (S.w && S.e >= 2) waterPlot();
        else
          notify(S.w ? "Descansa y toca el brote para regarlo" : "Repón agua en el estanque y toca el brote");
      }
    } else chooseSeed(x,y,k);
  }
  update();
  save();
}
function move(dt) {
  let x = px - S.x,
    y = py - S.y;
  if (x || y) {
    let d = min(1, (dt * 5) / hypot(x, y));
    px -= d * x;
    py -= d * y;
    if (d === 1) {
      px = S.x;
      py = S.y;
      // La última casilla se reserva antes de que el avatar termine el paso.
      if (!path.length && !selection?.cells) selection = null;
    }
    if (!pointers.size) {
      let [u, v] = iso(px, py),
        dx = panX + (u - (S.inside ? 20 : 0)) * zoom,
        dy = panY + (v - (S.inside ? 70 : 170)) * zoom;
      panX += limit(dx, -W * 0.39, W * 0.39) - dx;
      panY += limit(dy, -H * 0.3, H * 0.32) - dy;
      bounds();
    }
    return;
  }
  let a = +(keys.d || keys.arrowright || false) - +(keys.a || keys.arrowleft || false),
    b = +(keys.s || keys.arrowdown || false) - +(keys.w || keys.arrowup || false);
  if (keys.pad || keys.tap) {
    [a,b] = keys.pad || keys.tap;
    delete keys.tap;
  }
  if (a || b) {
    selection = null;
    pending = null;
    path = [];
    let u = Math.sign(b + a),
      v = Math.sign(b - a);
    face(u, v);
    if (can(S.x, S.y, S.x + u, S.y + v)) path.push([S.x + u, S.y + v]);
    else if (u * v) {
      for (let [i, j] of [
        [u, 0],
        [0, v],
      ])
        if (can(S.x, S.y, S.x + i, S.y + j)) {
          path.push([S.x + i, S.y + j]);
          break;
        }
    }
  }
  if (path.length) {
    // Un peatón puede haber entrado en la ruta después del toque.
    if (pedestrianBlocks(S.x, S.y, ...path[0])) {
      const [x, y] = path[path.length - 1];
      if (pending) walk(pending.x, pending.y, pending.o, pending.order);
      else walk(x, y);
      return;
    }
    let [u, v] = path.shift();
    face(u - S.x, v - S.y);
    S.x = u;
    S.y = v;
    if (S.hydration > 0) {
      S.hydration--;
      updateHydration();
      if (!S.hydration) notify(S.city ? "Tienes sed. Toca la fuente para beber." : "Tienes sed. Toca el pozo para beber.");
    }
    if (t > nextStep) {
      sound("step");
      nextStep = t + 0.25;
    }
    save();
  } else if (pending) {
    let q = pending;
    pending = null;
    interact(q.x, q.y, q.o, q.tool, q.order);
  } else if (selection) {
    selection.remaining -= dt;
    if (selection.remaining <= 0) selection = null;
  }
}
const streetMap = () => S.city ? city : S.market ? plaza : exterior();
const parkedTruck = () => streetMap().find(o => o.k === "truck");
const truckDoor = truck => [truck.x + 1.5, truck.y + 0.5];
let afterExit = false, tripTarget = null;
function travel() {
  if (!started || sequence || mode) return;
  if (S.inside) {
    afterExit = "truck";
    startSequence("iris");
  } else {
    const truck = parkedTruck();
    walk(truck.x, truck.y, truck);
  }
}
$("skip").onclick = () => {
  if (sequence === "trip" && !mode && (tripTarget || elapsed >= 8)) {
    if (elapsed < 8) arrive();
    elapsed = 11.5;
    advance(0.11);
  }
};
function reset() {
  manualZoom = false;
  panX = panY = 0;
  if (S.city) {
    zoom = S.inside
      ? (innerHeight > innerWidth * 1.26 ? 1.76 : 1.44)
      : (innerHeight < 500 ? 0.88 : 0.94);
    return;
  }
  zoom = started
    ? S.market
      ? innerHeight > innerWidth * 1.26
        ? 0.98
        : 0.94
      : S.inside
        ? houseOverview().fit
        : innerHeight > innerWidth * 1.26
          ? (workshop() ? 1.14 : 1.52)
          : 1
    : 1;
}
// Las secuencias suspenden el reloj normal y las entradas de movimiento.
function startSequence(k) {
  if (sequence || mode) return;
  selection = null;
  sequence = k;
  elapsed = 0;
  keys = {};
  path = [];
  pending = null;
  hover = null;
  $("hud").hidden = true;
  $("note").hidden = true;
  toastTime = 0;
  sound(k === "trip" ? "car" : k === "iris" ? "door" : "sleep");
  if (k === "trip") {
    tripTarget = null;
    $("skip").hidden = true;
    zoom = min(1, W / 810);
    panX = R(34 * zoom);
    panY = 0;
  }
}
function place(x, y) {
  px = S.x = x;
  py = S.y = y;
  dir = 0;
  flip = false;
  fx = fy = 1;
  reset();
}
function arrive() {
  if (!routeOptions().includes(tripTarget)) return;
  const target = tripTarget;
  S.market = target === "market";
  S.city = target === "city";
  [S.x, S.y] = truckDoor(parkedTruck());
  px = S.x;
  py = S.y;
  S.time = min(1320, S.time + 30);
  hover = null;
  save();
}
function advance(dt) {
  let last = elapsed;
  elapsed += dt;
  let at = (n) => last < n && elapsed >= n;
  if (sequence === "iris" && at(0.82)) {
    S.inside = !S.inside;
    if (S.city && !S.inside) crowdScene = null;
    place(...(S.inside ? [8, 6] : S.city ? [7, 6] : [7, 4]));
    sound("close");
  }
  if (sequence === "sleep" && at(1.3)) {
    if (ranching) production(Infinity);
    if (baking) tickOven(Infinity);
    if (milling) tickMill(Infinity);
    S.day++;
    S.time = 480;
    S.e = 100;
    S.tasks = [0, 0, 0];
    S.reward = S.rest = S.ate = false;
    for (let a of Object.values(S.soil)) {
      if (a.i >= 0 && a.wet) {
        a.s = min(3, a.s + 1);
        a.progress = 0;
      }
      a.wet = false;
    }
    place(...(S.inside ? [3, 3] : [7, 4]));
    sound("morning");
  }
  if (sequence === "trip") {
    if (at(0.92)) {
      modal("destinations");
      return;
    }
    for (let [n, k] of [
      [0.85, "car"],
      [1, "engine"],
      [1.7, "horn"],
      [2.15, "go"],
      [4, "go"],
      [7, "go"],
      [9.4, "brake"],
      [10.1, "car"],
      [11.2, "car"],
    ])
      if (at(n)) sound(k);
    if (at(8)) arrive();
  }
  if (elapsed >= { iris: 1.64, sleep: 2.6, trip: 11.6 }[sequence]) {
    if (sequence === "trip") {
      reset();
      $("skip").hidden = true;
      if (onFarm() && !workshop()) panX = min(0.32 * W, max(0, 260 * zoom - W * 0.35));
      notify(
        !tripTarget ? "Viaje cancelado" : S.city ? "Ciudad Dorada · Ayuntamiento y puesto de comida" : S.market
          ? "Mercado del Valle · Elige un puesto"
          : baking ? "De vuelta en la panadería" : milling ? "De vuelta en el molino" : ranching
            ? "De vuelta en el rancho"
            : "De vuelta en la granja",
        3,
      );
    }
    tripTarget = null;
    sequence = "";
    if (afterExit) {
      const target = streetMap().find(o => o.k === afterExit);
      afterExit = false;
      if (target) walk(target.x,target.y,target);
    }
    $("hud").hidden = false;
    update();
    save();
  }
}
