"use strict";
// Cada objeto conserva las casillas de su base para las colisiones y la ruta.
const outside = [],
  inside = [],
  office = [],
  millMap = [],
  bakeryMap = [],
  blocks = [{}, {}, {}, {}, {}, {}, {}, {}];
const exterior = () => baking ? bakeryMap : milling ? millMap : ranching ? ranchMap : outside;
function add(k, x, y, w = 1, h = 1, room = false) {
  let o = { k, x: x + (w - 1) / 2, y: y + (h - 1) / 2, cells: [], v: rand(3) };
  [outside, inside, plaza, ranchMap, millMap, bakeryMap, city, office][+room].push(o);
  for (let i = x; i < x + w; i++)
    for (let j = y; j < y + h; j++) {
      blocks[+room][[i, j]] = o;
      o.cells.push([i, j]);
    }
}
function setupWorld() {
  add("house", 4, 2, 4, 2);
  add("shed", 10, 3, 2, 2);
  add("cafe", 1, 6, 3, 3);
  add("pond", 12, 11, 3, 3);
  add("truck", 1, 14, 2, 2);
  for (let a of [
    ["lamp", 7, 6],
    ["table", 12, 7, 2, 1],
    ["rock", 2, 11],
    ["bush", 15, 13],
    ["bush", 3, 12],
    ["bush", 10, 15],
    ["bush", 8, 2],
    ["bush", 12, 3],
    ["bush", 12, 14],
    ["bush", 1, 10],
    ["bush", 5, 5],
    ["bush", 15, 6],
    ["bush", 4, 8],
    ["bush", 9, 8],
  ])
    add(...a);
  for (let [x, y] of [
    [1, 1],
    [1, 3],
    [3, 1],
    [8, 1],
    [10, 1],
    [12, 1],
    [14, 2],
    [16, 3],
    [15, 5],
    [1, 12],
    [16, 7],
  ])
    add((x + y) % 3 && x !== 7 && x !== 16 ? "pine" : "oak", x, y);
  for (let [k, x, y, w = 1, h = 1] of [
    ["bed", 1, 2, 2, 2],
    ["night", 3, 1],
    ["wardrobe", 5, 1],
    ["pot", 1, 1],
    ["divider", 5, 3],
    ["books", 7, 1, 2],
    ["desk", 8, 3, 2],
    ["chair", 8, 4],
    ["fire", 1, 5],
    ["sofa", 4, 5, 2],
    ["tea", 5, 6],
    ["seat", 3, 7],
    ["radio", 2, 7],
    ["floorlamp", 4, 4],
    ["pot", 9, 5],
    ["pot", 1, 6],
    ["pot", 9, 1],
    ["exit", 9, 7],
  ])
    add(k, x, y, w, h, true);
  marketMap();
  buildCity();
  counters.forEach((k,i) => add(k, 2 + i * 3, 2, 2, 2, 7));
  for (const [k,x,y,w=1,h=1] of [
    ["archive",1,2,1,2], ["files",5,1,2], ["waiting",1,5,1,2],
    ["pot",1,1], ["pot",1,7], ["pot",9,1], ["floorlamp",2,7],
    ["forms",4,7,2], ["pot",6,7], ["exit",9,7],
  ]) add(k,x,y,w,h,7);
  buildRanch();
  add("well", 10, 7);
  buildMill();
  buildBakery();
}
const onFarm = () => !S.inside && !S.market && !S.city;
const area = () => blocks[S.city ? (S.inside ? 7 : 6) : S.market ? 2 : S.inside ? 1 : baking ? 5 : milling ? 4 : ranching ? 3 : 0],
  valid = (x, y) => x >= 1 && y >= 1 && x <= (S.inside ? 9 : 16) && y <= (S.inside ? 7 : 16),
  free = (x, y) => valid(x, y) && !area()[[x, y]];
function road(x, y) {
  return (
    y === 9 ||
    (x === 8 && y >= 4 && y <= 14) ||
    (y === 5 && x >= 5 && x <= 12) ||
    (x <= 2 && y >= 9) ||
    (x === 3 && y >= 13) ||
    (y === 10 && x >= 12)
  );
}
let W,
  H,
  scale,
  zoom = 1,
  manualZoom = false,
  panX = 0,
  panY = 0,
  cx,
  cy,
  hover = null,
  hits = [],
  cropHits = [];
function resize() {
  const overview = started && S.city && S.inside && manualZoom && zoom <= hallOverview().fit;
  let portrait = innerHeight > innerWidth * 1.26;
  scale = started
    ? min(innerWidth / 720, innerHeight / 488)
    : min(innerWidth / 760, innerHeight / (innerHeight < 500 ? 694 : 622));
  if (portrait) scale = innerWidth / (started ? 635 : 745);
  if (!started) zoom = S.inside ? 1.45 : S.market ? 0.9 : 1;
  else if (!sequence && !manualZoom) reset();
  C.width = W = R(innerWidth / scale);
  C.height = H = R(innerHeight / scale);
  g = ctx(C);
  if (S.city && S.inside && manualZoom) {
    if (overview) zoom = hallOverview().fit;
    bounds();
  }
}
