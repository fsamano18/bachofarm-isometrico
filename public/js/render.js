"use strict";
function puff(x, y, n = 4) {
  for (let i = 0; i < n; i++) {
    let q = (t * 0.48 + i / n) % 1;
    g.globalAlpha = 0.8 * (1 - q);
    oval(x + q * 17 + sin(q * 7) * 3, y - q * 31, 2 + R(q * 5), 2 + R(q * 4), 9);
  }
  g.globalAlpha = 1;
}
function ride() {
  let u = elapsed,
    drive = u >= 0.54 && u < 10.6,
    open = u < 0.85 || (u > 10.1 && u < 11.25),
    moving = u > 2.1 && u < 9.7;
  let a = u < 4 ? max(0, (u - 2.1) / 1.9) ** 2 : max(0, (9.7 - u) / 1.7) ** 2;
  if (sequence !== "trip") {
    stamp(pickup(false, false, night(), false, false), 0, 0);
    return;
  }
  g.save();
  g.translate(-R(a * 160), R(a * 80) + R((drive && u>=1) * sin(44 * t)));
  const diagonal = usesDiagonalTruck();
  if (u >= 1 && u < 9.7) puff(39, diagonal ? -15 : -5);
  if (moving) {
    if (diagonal) {
      for (const x of [-38,-18]) {
        const y = -8 + (x+38)/2;
        poly("#fffca27a", x,y-2, x-56,y+18, x-40,y+32, x,y+2);
      }
    } else poly("#fffca27a", -40, -20, -95, -6, -91, 15, -40, -14);
    for (let i = 0; i < 7; i++) oval(33 + i * 5, (diagonal ? -6 - i * 2.5 : -3) + sin(i + t * 8) * 5, 4, 3, "#ffda8890");
  }
  stamp(pickup(open, drive, u > 1.85 && u < 10, u > 9.25 && u < 10.4, moving && floor(t * 15) % 2 === 1), 0, 0);
  g.restore();
}
function scenic() {
  sky();
  oval(W * 0.26, H * 0.3, 35, 35, 23);
  for (let j = 0; j < 3; j++)
    for (let x = 0; x < W; x += 3) {
      let y = H * (0.5 + 0.08 * j) + sin((x - t * (20 + j * 23)) * 0.014) * 28;
      rect(x, y, 3, H, [47, 13, 12][j]);
    }
  let old = seed;
  seed = 42;
  for (let j = 0; j < 26; j++) {
    let x = ((j * 85 + t * 95) % (W + 100)) - 50,
      y = H * 0.71;
    stamp(flora(j % 3 ? "pine" : "oak", j % 3), x, y);
    for (let k = 0; k < 12; k++) rect(x + rand(70) - 35, y - rand(13), 3, 2, rand(2) ? 15 : 22);
  }
  for (let i = 0; i < W / 50 + 2; i++) {
    let x = i * 50 + ((t * 142) % 50) - 50;
    rect(x, H * 0.695, 50, 5, 2);
    rect(x, H * 0.695, 50, 2, 6);
    box(x, H * 0.69, 7, R(H * 0.035), 41);
  }
  seed = old;
  rect(0, H * 0.72, W, H * 0.28, 36);
  rect(0, H * 0.93, W, H * 0.07, 13);
  rect(0, H * 0.93, W, 5, 6);
  rect(0, H * 0.74, W, 4, 7);
  for (let i = -1; i < W / 80; i++) rect(i * 80 + ((t * 180) % 80), H * 0.85, 48, 4, 8);
  g.save();
  g.translate(R(W * 0.5 + sin(t) * 42), R(H * 0.8 + sin(t * 52)));
  g.scale(3, 3);
  stamp(pickup(false, true, true, false, !!(floor(t * 14) % 2), true), 0, 0);
  puff(39, -4);
  g.restore();
  if (elapsed > 6.5) {
    box(W / 2 - 160, H * 0.25, 320, 36, 8);
    label(
      "Destino · " + destinationName(tripTarget),
      W / 2,
      H * 0.25 + 25,
      21,
      1,
    );
  }
}
function drawObj(o, x, y) {
  let { k, v } = o,
    lit = night(),
    c,
    mark = 0;
  g.save();
  g.translate(x, y);
  let [u, vv] = iso(px, py);
  if (
    started &&
    !sequence &&
    vv < y &&
    vv > y - (townBuildings[k] ? 140 : k === "windmill" ? 120 : k === "well" ? 38 : 58) &&
    abs(x - u) < (townBuildings[k] ? 76 : k === "house" || k === "oven" || k === "windmill" ? 48 : 22) &&
    k !== "pond" && k !== "coop" && k !== "pasture" &&
    k !== "compost" &&
    k !== "exit"
  )
    g.globalAlpha = 0.52;
  let penIndex = pens.findIndex((p) => p.k === k);
  if (townBuildings[k] || k==="parking") {
    ({c, mark}=drawCityBuilding(k,lit));
  } else if (baking && bakeryStations.includes(k)) {
    ({ c, mark } = drawBakery(k));
  } else if (milling && millStations.includes(k)) {
    ({ c, mark } = drawMillStation(k, lit));
  } else if (k === "well") {
    c = ranchWell();
    stamp(c, 0, 0);
  } else if (penIndex >= 0) {
    ({ c, mark } = drawRanch(o, penIndex));
  } else if (stalls[k]) {
    c = stallImage(k, lit);
    stamp(c, 0, 0);
    mark = -103 + R(sin(2 * t + v) * 2);
    box(-31, mark - 9, 63, 19, stallsColor(k));
    rect(-29, mark - 7, 59, 1, 8);
    label(stalls[k], 0, mark + 4, 12, 9);
  } else if (["flowers", "fountain", "bench", "bell"].includes(k)) {
    c = plazaProp(k, lit);
    stamp(c, 0, 0);
    if (k === "fountain") plazaWater();
  } else if (k === "visitor") {
    shadow(0, 0, 7, 3);
    c = sprite(
      "visitor" + v,
      () => {
        for (let d of [-4, 2]) box(d, -6, 4, 7, 2);
        merchant(0, -5, v);
      },
      32,
      40,
      16,
      34,
    );
    stamp(c, 0, R(sin(t * 3 + x) * 0.6));
  } else if (k === "house" || k === "shed" || k === "cafe") {
    const base = building(k, lit, k === "house" && sequence === "iris");
    // Cambiar de eje isométrico también orienta la máscara de toque.
    c = k === "cafe"
      ? sprite("comedor-centro-" + lit, () => stamp(base, 0, 0, true), base.width, base.height, base.ox, base.oy)
      : base;
    stamp(c, 0, 0);
    if (k === "house") {
      puff(-13, -106);
      if (sequence === "iris") {
        let a = limit(elapsed * 3, 0, 1);
        g.globalAlpha = a * 0.6;
        poly(23, -10, -9, 5, -3, -11, 13, -36, 1);
        g.globalAlpha = 1;
        pane(-8, -34, 1, R(14 * (1 - a)), 24, 18);
      }
    }
    if (k === "cafe") {
      puff(1, -94);
      mark = -94;
    }
  } else if (k === "pond") water();
  else if (k === "truck") {
    ride();
    c = pickup(false, false, lit, false, false);
    mark = -65;
  } else if (k === "oak" || k === "pine" || k === "bush") {
    c = flora(k, v);
    stamp(c, R(sin(t * 1.5 + x) * 0.65), 0);
  } else if (k === "exit") {
    gem(0, 0, 24, 12, 1);
    gem(0, 0, 22, 11, 18);
    label("SALIR", 0, 3 + sin(t * 3), 9, 9);
  } else {
    c = S.inside ? (S.city ? officeFurniture(k) : furniture(k)) : prop(k, lit);
    stamp(c, 0, 0);
    if (k === "bee")
      for (let i = 0; i < 3; i++) {
        let a = t * 3 + i * 2,
          b = cos(a) * 17,
          h = -23 + sin(a * 2) * 8;
        rect(b, h, 4, 2, 1);
        rect(b + 1, h, 2, 2, 22);
        rect(b, h - 2, 2, 2, 9);
      }
    if (k === "fire")
      for (let i = 0; i < 5; i++) {
        let h = R(2 * sin(t * 9 + i * 4)) + 5,
          x = 2 + 3 * i,
          y = -3 - 2 * i;
        oval(x, y - h, 2, h, 19);
        oval(x, y - 3, 1, 3, 22);
      }
    if (k === "lamp" && lit) oval(0, -25, 18, 18, "#ffda8844");
  }
  if (mark && !townBuildings[k] && !bakeryStations.includes(k) && !sequence && !stalls[k] && penIndex < 0 && !(milling && millStations.includes(k))) {
    if (abs(u - x) < 18 && abs(vv - 16 - y - mark) < 25) mark = 0;
    else badge(k, 0, mark);
  }
  hits.push({ o, x, y, c, mark });
  g.restore();
}
// Los vértices siguen la proyección del mapa incluso al desplazar o ampliar la cámara.
function drawSelection() {
  const { destination, cells, remaining } = selection;
  g.save();
  g.globalAlpha = min(1, remaining * 2);
  // Marco dorado alrededor de la base completa del objeto seleccionado.
  if (cells) {
    const [left, top] = cells[0], [right, bottom] = cells[cells.length - 1];
    for (const i of [-1, 1]) for (const j of [-1, 1]) {
      const [u, v] = iso((i < 0 ? left : right) + i / 2, (j < 0 ? top : bottom) + j / 2);
      for (const [color, width] of [[1, 4], [22, 2]]) {
        line(u - 1, v - 1, u - 1 - i * 10, v - 1 - i * 5, color, width);
        line(u - 1, v - 1, u - 1 + j * 10, v - 1 - j * 5, color, width);
      }
    }
    g.restore();
    return;
  }
  const [x, y] = iso(...destination);
  const stroke = scale * zoom < 1 ? 2 : 1;
  const radius = 20 + R(sin(t * 5)) * 2;
  gem(x, y, radius, radius / 2, "#ffdf3826");
  for (const offset of [1, 0]) {
    for (const i of [-1, 1]) for (const j of [-1, 1])
      line(x + i * radius, y + offset, x, y + j * radius / 2 + offset, offset ? 1 : 9, stroke);
  }
  // La flecha apunta al destino sin cubrir al personaje cuando se acerca.
  if (hypot(px - destination[0], py - destination[1]) > 1) {
    const tip = y - 5 + R(3 * sin(t * 5));
    poly(1, x - 11, tip - 12, x + 11, tip - 12, x, tip + 2);
    poly(22, x - 7, tip - 10, x + 7, tip - 10, x, tip - 2);
    rect(x - 6, tip - 10, 13, 2, 9);
  }
  g.restore();
}
// El suelo es estático. Los elementos superpuestos se ordenan cada fotograma.
function render() {
  if (sequence === "trip" && elapsed >= 4 && elapsed < 8) {
    scenic();
    return;
  }
  const inHall = S.inside && S.city;
  if (inHall) g.clearRect(0,0,W,H);
  else if (S.inside) sky();
  hits = [];
  cropHits.length = 0;
  let room = S.inside,
    z = zoom,
    iris = sequence === "iris";
  let focus = iris ? 1 - abs(elapsed - 0.82) / 0.82 : 0;
  if (iris) z *= 1 + 0.65 * focus;
  cx = R(W / 2 + panX - (room ? 20 * z : 0));
  cy = R(H * (started ? 0.48 : innerHeight < 500 ? 0.44 : 0.485) + panY + (room ? 20 * z : 0));
  if (S.city && !room) cy += R((innerHeight < 500 ? 81 : 47) * z);
  if (S.city && room) {
    const {fit,centerY} = hallOverview();
    const blend = limit((z-fit)/0.45,0,1);
    const normal = H*0.48 + (innerHeight < 500 ? 44 : 20)*z;
    cy = R(panY + centerY + (normal-centerY)*blend);
  }
  if (iris) {
    cx = R(cx * (1 - focus) + (W / 2 - (room ? 20 : 60) * z) * focus);
    cy = R(cy * (1 - focus) + (H / 2 + (room ? -45 : 70) * z) * focus);
  }
  g.save();
  g.translate(cx, cy);
  g.scale(z, z);
  g.translate(0, room ? -90 : -170);
  let base = room ? 90 : 170,
    queue = [];
  function layer(x, y, fn, bias = 0) {
    let [a, b] = iso(x, y);
    queue.push([x + y + bias, () => fn(a, b)]);
  }
  if (room && S.city) drawOfficeWings();
  else if (room) oval(25, base + 102, 138, 24, "#31545c26");
  else countryside(z);
  stamp(ground(room), 0, base);
  if (room) {
    stamp(walls(night()), 0, 90);
    for (const [period, length] of [
      [720, 3],
      [60, 5],
    ]) {
      const angle = (2 * PI * floor(S.time)) / period;
      line(68, -4, 68 + R(0.8 * length * sin(angle)), -4 - R(length * cos(angle)), 1);
    }
    if (S.city) {
      wallSign("ARCHIVO", -49, -17, -1);
      wallSign("TESORERÍA", 115, 15, 1);
    } else {
      for (let r of [17, 12, 8]) oval(-63, 58, r, R(r / 2), sin(t * 9) > 0 ? "#ffad3320" : "#ffa63218");
      wallSign("RECÁMARA", -56, -15, -1);
      wallSign("OFICINA", 118, 14, 1);
      wallSign("SALA", -113, 10, -1);
    }
  } else if (S.city) {
    cityShadows();
  } else if (S.market) {
    layer(2, 7, (x, y) => festoon(x - 23, y, 100));
    layer(11, 2, (x, y) => festoon(x - 56, y, 100));
  } else {
    for (let o of exterior()) {
      let [x, y] = iso(o.x, o.y);
      if (
        ["pine", "oak", "shed", "cafe", "house", "truck"].includes(o.k) &&
        !(o.k === "truck" && sequence === "trip")
      ) {
        let w = o.k === "house" ? 53 : o.k === "cafe" || o.k === "shed" || o.k === "truck" ? 38 : 16;
        poly("#31513442", x - w, y - 5, x, y - w / 2, x + w + 13, y, x + 21, y + 14);
      }
    }
    if (ranching) {
      for (const o of ranchMap)
        if (o.k === "coop" || o.k === "pasture") stamp(ranchFloor(o), ...iso(o.x, o.y));
    }
    if (isFarmer()) for (const [x,y,d] of gardenRails) layer(x,y,(u,v)=>gardenFence(u,v,d));
    for (let [key, a] of Object.entries(S.soil)) {
      let [x, y] = key.split(",").map(Number);
      stamp(tile(a.wet ? "wet" : "dry", (x + y) % 4), ...iso(x, y));
      if (a.i >= 0)
        layer(x, y, (u, v) => {
          let frame = floor((a.progress || 0) * 12),
            sway = a.s > 0 ? R(sin(t * 2 + x * 0.8 + y) * 0.8) : 0;
          let artwork = plant(a.i, a.s, frame, sway);
          stamp(artwork, u, v);
          cropHits.push({ x, y, u, v, artwork });
          if (a.s === 3) star(u + 7, v - [22, 23, 16][a.i] + sin(t * 4 + x) * 2, 23, 2 + R(sin(t * 4 + y)));
        });
    }
    for (let i = 0; i < 16; i++) {
      if (workshop() ? i < millDrive - 1 || i > millDrive : i > 1) layer(i + 0.5, 16.5, (x, y) => fence(x, y, 1), 0.5);
      if (i !== 8 && i !== 9) layer(16.5, i + 0.5, (x, y) => fence(x, y, -1), 0.5);
    }
    if (!ranching && !workshop()) for (let h of hens) layer(h.x, h.y, (x, y) => chicken(x, y, h.d));
  }
  // El destino se dibuja sobre el suelo, antes de los personajes de cualquier escena.
  if (selection && !selection.cells) drawSelection();
  if (!selection && hover && started && !sequence && !mode && (hover[0] !== px || hover[1] !== py)) {
    let [x, y] = iso(...hover);
    gem(x, y, 20, 10, "#ffffb966");
    for (let d of [-1, 1]) for (let e of [-1, 1]) line(x + 19 * d, y, x, y + 9 * e, 8);
  }
  if (!room && (S.market || S.city)) walkingVisitors(layer);
  for (let o of room ? (S.city ? office : inside) : streetMap()) {
    if (o.k === "coop" || o.k === "pasture") {
      penLayers(o, layer);
    }
    layer(
      o.x,
      o.y,
      (x, y) => drawObj(o, x, y),
      o.k === "truck" && sequence === "trip" ? 50 : o.k === "pond" ? -3 : 0,
    );
  }
  if (sequence !== "trip" || elapsed < 0.54 || elapsed >= 10.6)
    layer(
      px,
      py,
      (x, y) => {
        let walking = px !== S.x || py !== S.y,
          step = walking ? R(sin(t * 21)) : 0;
        if (sequence === "trip") {
          let a = elapsed < 1 ? elapsed / 0.54 : 1 - limit((elapsed - 10.6) / 0.6, 0, 1);
          const truck = parkedTruck();
          const [tx, ty] = iso(truck.x, truck.y);
          x += (tx - x) * a;
          y += (ty - 15 - y) * a;
          step = R(sin(t * 21));
        }
        shadow(x, y, 8, 3);
        stamp(
          farmer(
            dir,
            step,
            t < actionEnd ? action : 0,
            walking ? !!step : t < actionEnd ? actionEnd - t < 0.25 : sin(t * 3) > 0,
          ),
          x,
          y,
          flip,
        );
      },
      sequence === "trip" ? 51 : 0.2,
    );
  queue.sort((a, b) => a[0] - b[0]);
  for (let q of queue) q[1]();
  if (!room)
    for (let i = 0; i < 9; i++) {
      let x = sin(i * 7) * 175 + cos(t + i) * 25,
        y = 150 + sin(i * 5) * 88 + sin(t * 2 + i) * 8;
      for (let j of [-1, 1]) oval(x + j * (2 + sin(t * 14)), y, 1, 2, i % 2 ? 34 : 9);
      rect(x, y, 1, 3, 1);
    }
  if (ranching && onFarm()) drawRanchProgress();
  if (isFarmer() && onFarm()) drawGrowth();
  if (baking && onFarm()) drawOvenProgress();
  if (milling && onFarm()) drawMillProgress();
  if (selection?.cells) drawSelection();
  g.restore();
  // La iluminación del edificio no tiñe el relleno gris exterior.
  if (inHall) g.globalCompositeOperation = "source-atop";
  if (night()) {
    rect(0, 0, W, H, deep() ? "#24305a66" : "#ff652b33");
    for (let { o, x, y } of hits) {
      let light = {
        lamp: [0, -25],
        townHall: [20,-12],
        house: [-46, -50],
        cafe: [33, -37],
        shed: [15, -28],
        fire: [9, -12],
        floorlamp: [0, -34],
        night: [0, -30],
      }[o.k];
      if (light) {
        let u = cx + z * (x + light[0]),
          v = cy + z * (y - base + light[1]);
        for (let a of [24, 14, 8]) oval(u, v, R(a * z), R(a * z), "#ffce5633");
      }
    }
  }
  if (inHall) {
    g.globalCompositeOperation = "destination-over";
    rect(0,0,W,H,"#909090");
    g.globalCompositeOperation = "source-over";
  }
  if (iris) {
    g.fillStyle = colors[0];
    g.beginPath();
    g.rect(0, 0, W, H);
    g.moveTo(W / 2 + max(0, abs(elapsed - 0.82) - 0.08) * hypot(W, H), H / 2);
    g.arc(W / 2, H / 2, max(0, abs(elapsed - 0.82) - 0.08) * hypot(W, H), 0, 2 * PI, true);
    g.fill("evenodd");
  }
  if (sequence === "sleep") {
    g.globalAlpha = min(1, elapsed * 2, (2.6 - elapsed) * 2);
    rect(0, 0, W, H, 29);
    oval(W / 2, H / 2 - 50, 26, 26, 7);
    oval(W / 2 + 10, H / 2 - 57, 23, 23, 29);
    for (let i = 0; i < 20; i++) star(W / 2 + sin(i * 22) * 178, H / 2 - 60 + cos(i) * 60);
    label(elapsed < 1.3 ? "Buenas noches" : "Día " + S.day, W / 2, H / 2 + 25, 30);
    g.globalAlpha = 1;
  }
}
