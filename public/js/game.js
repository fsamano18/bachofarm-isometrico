"use strict";
let prev = performance.now(),
  lastSave = 0;
function frame(now) {
  try {
    let dt = limit((now - prev) / 1000, 0, 0.06);
    prev = now;
    t += dt;
    if (milling) rotor = (rotor + dt * (S.mill.batch?.left ? 1.55 : .48)) % (2 * PI);
    if (t > toastTime && !$("note").hidden) $("note").hidden = true;
    if (sequence && !mode) advance(dt);
    else if (started && !mode) {
      const workTime = productionTime(dt);
      if (baking) tickOven(workTime);
      else if (milling) tickMill(workTime);
      else if (ranching) {
        if (production(workTime)) updateHotbar();
      } else grow(workTime);
      if (!S.inside && (S.city || S.market)) moveVisitors(dt);
      move(dt);
      S.time = min(1320, S.time + dt * 2);
      if (t - lastSave > 10) {
        save();
        lastSave = t;
      }
    }
    if (onFarm() && !ranching && !workshop())
      for (let h of hens) {
        let x = h.u - h.x,
          y = h.v - h.y;
        if (hypot(x, y) < 0.04) {
          h.x = h.u;
          h.y = h.v;
          if (Math.random() < dt * 0.55) {
            let [i, j] = dirs[rand(4)];
            if (
              free(h.x + i, h.y + j) &&
              !S.soil[[h.x + i, h.y + j]] &&
              !(h.x + i >= 12 && h.x + i <= 15 && h.y + j >= 10 && h.y + j <= 13) &&
              !(h.x + i <= 3 && h.y + j >= 13)
            ) {
              h.u += i;
              h.v += j;
              h.d = Math.sign(i - j);
            }
          }
        } else {
          h.x += Math.sign(x) * dt * 0.6;
          h.y += Math.sign(y) * dt * 0.6;
        }
      }
    render();
    requestAnimationFrame(frame);
  } catch (e) {
    console.error("Valle Dorado: error durante la animación", e);
    notify("Error de animación. Recarga para continuar.");
  }
}
document.addEventListener("DOMContentLoaded", () => {
  try {
    logo();
    if (document.fonts)
      document.fonts
        .load("40px Pixel")
        .then(logo)
        .catch(() => {});
    setupWorld();
    setupIndicators();
    setupRoles();
    resize();
    window.addEventListener("resize", resize);
    requestAnimationFrame(frame);
  } catch (e) {
    console.error("Valle Dorado: no se pudo iniciar el juego", e);
    $("resume").hidden = false;
    $("resume").textContent = "No se pudo iniciar el juego.";
  }
});
