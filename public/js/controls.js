"use strict";
// Conversión inversa desde píxeles CSS a coordenadas isométricas.
function point(x, y) {
  let u = ((x / innerWidth) * W - cx) / zoom,
    v = ((y / innerHeight) * H - cy) / zoom + (S.inside ? 90 : 170);
  return [u, v];
}
function cell(u, v) {
  return [R(v / 20 + u / 40), R(v / 20 - u / 40)];
}
function click(x, y) {
  let [u, v] = point(x, y),
    [i, j] = cell(u, v);
  if (!workshop() && !ranching && onFarm()) {
    const [ax, ay] = iso(px, py);
    if (abs(u - ax) < 12 && v >= ay - 33 && v <= ay) return modal("tools");
    if (S.soil[[i,j]]?.i === -1) return walk(i,j);
  }
  // Las espigas y las mazorcas pueden sobrepasar su loseta.
  if (onFarm()) {
    for (let l = cropHits.length - 1; l >= 0; l--) {
      let h = cropHits[l],
        c = h.artwork,
        dx = R(u - h.u) + c.ox,
        dy = R(v - h.v) + c.oy;
      if (
        dx >= 0 &&
        dx < c.width &&
        dy >= 0 &&
        dy < c.height &&
        c.getContext("2d").getImageData(dx, dy, 1, 1).data[3] > 130
      ) {
        walk(h.x, h.y);
        return;
      }
    }
  }
  if (onFarm() && S.soil[[i, j]]) {
    walk(i, j);
    return;
  }
  if (!S.inside)
    for (let h of hits) {
      if (
        h.mark &&
        (h.timer ? abs(u - h.x) <= 21 && abs(v - h.y - h.mark) <= 10
          : (stalls[h.o.k] || townBuildings[h.o.k])
          ? abs(u - h.x) < (h.o.k === "foodStall" ? 56 : townBuildings[h.o.k] ? 46 : 33) && abs(v - h.y - h.mark) < 12
          : hypot(u - h.x, v - h.y - h.mark) < 14)
      ) {
        walk(h.o.x, h.o.y, h.o);
        return;
      }
    }
  for (let l = hits.length - 1; l >= 0; l--) {
    let { o, x, y, c, mark } = hits[l],
      a = R(u - x),
      b = R(v - y);
    if (o.k === "windmill" && hypot(a-9, b+66) < 49) {
      walk(o.x, o.y, o);
      return;
    }
    if (
      c &&
      a >= -c.ox &&
      a < c.width - c.ox &&
      b >= -c.oy &&
      b < c.height - c.oy &&
      c.getContext("2d").getImageData(a + c.ox, b + c.oy, 1, 1).data[3] > 130
    ) {
      walk(o.x, o.y, o);
      return;
    }
  }
  walk(i, j);
}
function bounds() {
  let w = (S.inside ? 175 : 340) * zoom,
    h = (S.inside ? 130 : 200) * zoom;
  if (S.inside) {
    const {fit} = roomOverview();
    zoom = max(zoom,fit);
    w = (zoom-fit)*(S.city ? (hallWidth+hallDepth)/2 : 165);
    h = (zoom-fit)*(S.city ? ((hallWidth+hallDepth)/2+wallHeight)/2 : 117);
  }
  panX = limit(panX, -w, w);
  panY = limit(panY, -h, h);
}
function magnify(n, x = innerWidth / 2, y = innerHeight * 0.48) {
  if (!started || sequence || mode) return;
  manualZoom = true;
  let old = zoom;
  zoom = limit(zoom * n, S.inside ? roomOverview().fit : 0.6, 4);
  panX += ((x / innerWidth) * W - W / 2 - panX) * (1 - zoom / old);
  panY += ((y / innerHeight) * H - H * 0.48 - panY) * (1 - zoom / old);
  bounds();
}
C.onwheel = (e) => {
  e.preventDefault();
  magnify(e.deltaY > 0 ? 0.9 : 1.11, e.clientX, e.clientY);
};
const pointers = new Map();
let dragged = false,
  cool = 0;
function distance() {
  let [a, b] = pointers.values();
  return hypot(a.x - b.x, a.y - b.y);
}
C.onpointerdown = (e) => {
  if (!started || sequence) return;
  C.setPointerCapture(e.pointerId);
  pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  dragged = pointers.size > 1;
};
C.onpointermove = (e) => {
  let x = e.clientX,
    y = e.clientY,
    p = pointers.get(e.pointerId);
  if (!p) {
    hover = cell(...point(x, y));
    if (!valid(...hover)) hover = null;
    return;
  }
  if (pointers.size > 1) {
    let d = distance();
    p.x = x;
    p.y = y;
    let [a, b] = pointers.values();
    if (d) magnify(distance() / d, (a.x + b.x) / 2, (a.y + b.y) / 2);
    dragged = true;
    cool = t + 0.35;
  } else if (dragged || hypot(x - p.x, y - p.y) > 5) {
    dragged = true;
    panX += ((x - p.x) * W) / innerWidth;
    panY += ((y - p.y) * H) / innerHeight;
    p.x = x;
    p.y = y;
    bounds();
    hover = null;
  }
};
C.onpointerup = (e) => {
  if (!pointers.delete(e.pointerId)) return;
  if (!dragged && t > cool) click(e.clientX, e.clientY);
  if (pointers.size || (dragged && t < cool)) cool = t + 0.35;
};
C.onpointercancel = (e) => {
  pointers.delete(e.pointerId);
  dragged = true;
};
C.onpointerleave = () => (hover = null);
window.onblur = () => {
  releasePad();
  keys = {};
  pointers.clear();
};
window.onkeyup = (e) => delete keys[e.key.toLowerCase()];
window.onkeydown = (e) => {
  let k = e.key.toLowerCase();
  if (!started || (sequence && mode !== "destinations")) return;
  if (k === "escape") {
    if (mode) modal("");
    else if (S.inside) startSequence("iris");
    else if (S.market || S.city) travel();
    return;
  }
  if (mode) return;
  if (k === "m" && !e.repeat) $("sound").click();
  if (["a", "s", "d", "w", "arrowup", "arrowdown", "arrowright", "arrowleft"].includes(k)) {
    e.preventDefault();
    keys[k] = true;
  }
  if (k === " ") {
    e.preventDefault();
    if (!e.repeat) {
      useNearby();
    }
  }
  if (baking) {
    if (!e.repeat && /^[1-4]$/.test(k)) useBakingTool(+k - 1);
  } else if (milling) {
    if (!e.repeat && /^[1-5]$/.test(k)) useMillTool(+k - 1);
  } else if (ranching) {
    if (!e.repeat && /^[1-4]$/.test(k)) useRanchTool(+k - 1);
  } else if (onFarm() && /^[1-5]$/.test(k)) select(+k - 1);
};


function useNearby() {
  if (!started || mode || sequence) return;
  releasePad();
  const pen = penAt(S.x, S.y);
  if (pen) return walk(pen.x, pen.y, pen);
  let x = S.x + fx,
    y = S.y + fy,
    targets = [[x, y], [S.x + fx, S.y], [S.x, S.y + fy], ...[...dirs].map(([a, b]) => [S.x + a, S.y + b])];
  let best = targets.find(([i, j]) => area()[[i, j]] || (onFarm() && S.soil[[i, j]]));
  if (best && (workshop() || S.market || S.city || ranching || tool !== 0)) walk(...best);
  else walk(x, y);
}

const pad = $("dpad");
let padPointer = null;
function releasePad() {
  padPointer = null;
  delete keys.pad;
  delete keys.tap;
  for (const button of pad.children) button.classList.remove("pressed");
}
function steer(a,b) {
  keys.pad = [a,b];
  for (const button of pad.children) {
    const active = {up:b<0,down:b>0,left:a<0,right:a>0};
    button.classList.toggle("pressed", active[button.dataset.dir]);
  }
}
function steerPointer(e) {
  if (e.pointerId !== padPointer) return;
  const rect = pad.getBoundingClientRect();
  const x = e.clientX - rect.left - rect.width/2;
  const y = e.clientY - rect.top - rect.height/2;
  const threshold = max(rect.width*0.09, max(abs(x),abs(y))*0.45);
  steer(abs(x) >= threshold ? Math.sign(x) : 0, abs(y) >= threshold ? Math.sign(y) : 0);
}
pad.onpointerdown = e => {
  if (mode || sequence || padPointer !== null || e.button !== 0) return;
  e.preventDefault();
  padPointer = e.pointerId;
  pad.setPointerCapture(e.pointerId);
  steerPointer(e);
  // Un toque corto debe poder completar un paso entre dos fotogramas.
  keys.tap = keys.pad;
};
pad.onpointermove = steerPointer;
pad.onpointerup = e => {
  if (padPointer !== e.pointerId) return;
  const tap = keys.tap;
  releasePad();
  if (tap) keys.tap = tap;
};
pad.onpointercancel = pad.onlostpointercapture = e => {
  if (padPointer === e.pointerId) releasePad();
};
pad.onclick = e => {
  if (e.detail !== 0 || mode || sequence) return;
  const directions = {up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]};
  keys.tap = directions[e.target.dataset.dir];
};
$("interact").onclick = useNearby;
document.addEventListener("visibilitychange", releasePad);
