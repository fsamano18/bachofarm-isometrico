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
  const back = phase >= leg;
  const elapsed = phase % leg;
  const distance = Math.min(elapsed / duration, 1);
  const fraction = back ? 1 - distance : distance;
  return {
    x: x + (u - x) * fraction,
    y: y + (v - y) * fraction,
    back,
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

function walkingVisitors(layer) {
  const routes = S.city ? pedestrianRoutes.city : pedestrianRoutes.market;
  routes.concat(pedestrianRoutes.sidewalks).forEach((route, id) => {
    const pose = pedestrianPose(route, id, t);
    layer(pose.x, pose.y, (x, y) => {
      g.save();
      if (hypot(px - pose.x, py - pose.y) < 0.95) g.globalAlpha = 0.4;
      shadow(x, y, 8, 3);
      stamp(walker(id, pose.back, pose.step), x, y, pose.flip);
      g.restore();
    });
  });
}
