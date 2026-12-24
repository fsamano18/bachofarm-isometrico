"use strict";

// Recorridos de ida y vuelta por la plaza y los andenes exteriores.
const pedestrianRoutes = {
  market: [
    [5, 4, 5, 9],
    [7, 7, 7, 11],
    [12, 6, 12, 10],
    [14, 6, 14, 9],
    [11, 8, 11, 12],
  ],
  city: [
    [4, 12, 14, 12],
    [7, 5, 7, 10],
    [9, 3, 9, 7],
    [15, 5, 15, 8],
    [4, 3, 8, 3],
  ],
  sidewalks: [
    [6, 17.25, 16, 17.25],
    [17.25, 1, 17.25, 7],
  ],
};

function pedestrianPose(route, index, time) {
  const [x, y, u, v] = route;
  const duration = (Math.abs(u - x) + Math.abs(v - y)) / (0.86 + (index % 4) * 0.12);
  const leg = duration + 0.85;
  const phase = (time + index * 2.37) % (2 * leg);
  const reverseTime = time + leg + duration - 2 * Math.min(phase % leg, duration);
  const back = phase >= leg;
  const elapsed = phase % leg;
  const distance = Math.min(elapsed / duration, 1);
  const fraction = back ? 1 - distance : distance;
  return {
    x: x + (u - x) * fraction,
    y: y + (v - y) * fraction,
    back,
    reverseTime,
    flip: (x === u) !== back,
    step: elapsed >= duration ? 0 : Math.round(Math.sin(elapsed * 10)),
  };
}

function walker(id, back, step) {
  return sprite(
    "walker-" + [id, back, step],
    () => {
      const [coat, hair, skin, cap] = [
        [25, 2, 35, 22],
        [33, 3, 8, 34],
        [18, 1, 6, 0],
        [46, 40, 35, 26],
        [41, 2, 8, 0],
        [32, 1, 6, 34],
        [24, 5, 35, 21],
      ][id];
      for (const d of [-1, 1]) {
        const stride = d * step;
        const foot = 3 * d + 2 * stride;
        line(3 * d, -8, foot, -2 - stride, 1, 4);
        rect(foot - 1, -5 - stride, 3, 4, 29);
        box(foot - 2, -3 - stride, 6, 3, 40);
      }
      g.translate(0, step ? -1 : 0);
      box(-5, -17, 11, 12, coat);
      rect(-4, -16, 2, 10, 8);
      rect(-4, -14, 9, 2, cap || 7);
      for (const d of [-1, 1]) {
        const hand = d * (6 - step);
        line(6 * d, -15, hand, -9, 1, 4);
        line(6 * d, -15, hand, -9, coat, 2);
        rect(hand - 1, -10, 3, 3, skin);
        if (d < 0 && id % 2) {
          box(hand - 4, -8, 8, 6, 5);
          rect(hand - 3, -8, 6, 2, 22);
        }
      }
      oval(0, -21, 7, 7, 1);
      oval(0, -21, 6, 6, hair);
      if (!back) {
        oval(2, -20, 5, 5, skin);
        rect(6, -20, 2, 2, skin);
        for (const x of [1, 5]) rect(x, -22, 1, 3, 0);
        rect(2, -17, 2, 1, 2);
        rect(-3, -25, 8, 2, hair);
      } else rect(5, -21, 2, 3, skin);
      if (cap) {
        oval(1, -25, 9, 3, 1);
        oval(1, -26, 8, 2, cap);
        box(-5, -30, 11, 5, cap);
        rect(-4, -27, 9, 2, coat);
      } else {
        oval(-4, -25, 5, 4, hair);
        rect(-6, -27, 4, 1, 5);
      }
    },
    32,
    40,
    16,
    35,
  );
}

// Comprobar el segmento completo, incluidas las diagonales entre dos casillas.
function nearStep(point, x, y, u, v) {
  const dx = u - x, dy = v - y;
  const projection = ((point.x - x) * dx + (point.y - y) * dy) / (dx * dx + dy * dy || 1);
  const k = Math.max(0, Math.min(1, projection));
  return (point.x - x - k * dx) ** 2 + (point.y - y - k * dy) ** 2 < 0.9 ** 2;
}

let crowdScene, crowd = [];
function visitors() {
  const routes = S.city ? pedestrianRoutes.city : pedestrianRoutes.market;
  if (crowdScene !== routes) {
    crowdScene = routes;
    crowd = routes.map((route, id) => {
      let time = 0, pose = pedestrianPose(route, id, time);
      // Una partida guardada puede reanudarse sobre el punto inicial de un peatón.
      while (nearStep(pose, S.x, S.y, S.x, S.y)) {
        time += 0.5;
        pose = pedestrianPose(route, id, time);
      }
      return { route, time, pose };
    });
  }
  return crowd;
}

function pedestrianBlocks(x, y, u, v) {
  return (S.market || S.city) && visitors().some(({pose}) => nearStep(pose, x, y, u, v));
}

function moveVisitors(dt) {
  visitors().forEach((person, id) => {
    const next = pedestrianPose(person.route, id, person.time + dt);
    // Reservar también el destino mientras el avatar está entre dos casillas.
    if (nearStep(next, px, py, S.x, S.y)) {
      person.time = person.pose.reverseTime;
      person.pose = pedestrianPose(person.route, id, person.time);
    } else {
      person.time += dt;
      person.pose = next;
    }
  });
}

function walkingVisitors(layer) {
  function draw(pose, id) {
    layer(pose.x, pose.y, (x, y) => {
      shadow(x, y, 8, 3);
      stamp(walker(id, pose.back, pose.step), x, y, pose.flip);
    });
  }
  const people = visitors();
  people.forEach(({pose}, id) => draw(pose, id));
  pedestrianRoutes.sidewalks.forEach((route, i) => {
    const id = people.length + i;
    draw(pedestrianPose(route, id, t), id);
  });
}
