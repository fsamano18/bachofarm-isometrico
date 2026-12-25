"use strict";
function setupIndicators() {
  const prev = g;
  g = ctx($("drop"));
  oval(8, 11, 5, 5, 25);
  poly(25, 3, 10, 8, 1, 14, 11);
  oval(7, 10, 3, 4, 31);
  rect(5, 10, 2, 3, 9);
  g = ctx($("bread"));
  oval(10, 9, 9, 6, 1);
  oval(10, 9, 8, 5, 41);
  oval(10, 8, 8, 4, 21);
  for (const x of [6, 10, 14]) line(x, 5, x - 2, 8, 8, 2);
  g = ctx($("coin"));
  oval(9, 9, 8, 8, 1);
  oval(9, 9, 7, 7, 41);
  oval(9, 8, 7, 6, 22);
  oval(9, 8, 5, 5, 21);
  rect(8, 5, 2, 7, 22);
  rect(4, 4, 3, 2, 9);
  g = prev;
}
function visit(k) {
  if (!started || sequence || mode) return;
  if (S.city && S.inside) return notify("Sal a la plaza para comer o beber");
  if (S.city || (S.market && k === "cafe")) k = k === "cafe" ? "foodStall" : "fountain";
  else if (!onFarm()) return notify("Regresa al exterior de tu " + (baking ? "panadería" : milling ? "molino" : ranching ? "rancho" : "granja"));
  const o = streetMap().find(item => item.k === k);
  walk(o.x, o.y, o);
}
$("drink").onclick = () => visit("well");
$("eat").onclick = () => visit("cafe");

function setupHotbar() {
  const bar = $("bar");
  if (workshop()) return setupMillBar(bar);
  bar.classList.toggle("ranch", ranching);
  bar.classList.toggle("farm", isFarmer());
  const labels = ranching ? ranchTools : tools;
  labels.forEach((label, i) => {
    const b = document.createElement("button");
    b.title = (i + 1) + " · " + label;
    const picture = '<canvas width="28" height="28"></canvas>';
    b.innerHTML = "<small>" + (i + 1) + "</small>" + picture + "<b></b>";
    if (ranching) {
      ranchIcon(b.children[1], ["feed","basket","pail","shovel"][i]);
      b.onclick = () => useRanchTool(i);
    } else {
      farmIcon(b.children[1], "tool", i);
      b.onclick = () => select(i);
    }
    bar.append(b);
  });
}
function updateHotbar() {
  const bar = $("bar");
  bar.hidden = !onFarm();
  if (bar.hidden) return;
  if (baking) return updateBakeryBar(bar);
  if (milling) return updateMillBar(bar);
  [...bar.children].forEach((b, i) => {
    if (ranching) {
      const count = i ? S.herd.ready[i - 1] : S.herd.feed;
      b.lastChild.textContent = i && !count ? "" : count;
      b.classList.toggle("ready", i > 0 && count > 0);
      b.classList.toggle("chosen", tool === i);
      b.setAttribute("aria-pressed", tool === i);
      b.setAttribute("aria-label", ranchTools[i] + " " + count);
    } else {
      b.classList.toggle("chosen", tool === i);
      b.setAttribute("aria-pressed", tool === i);
      const count = farmCount(i);
      b.lastChild.textContent = count;
      b.setAttribute("aria-label", tools[i] + " " + count);
    }
  });
}
function select(i) {
  tool = i;
  updateHotbar();
  $("bar").children[i].scrollIntoView({ inline: "nearest", block: "nearest" });
  sound("plant");
  notify(tools[i]);
}
function updateHydration() {
  $("wa").textContent = S.hydration + "%";
  $("water").style.width = S.hydration + "%";
}
function update() {
  $("drink").title = S.city ? "Beber de la fuente" : "Ir al pozo y beber agua";
  $("eat").title = S.city || S.market ? "Ir al puesto de comida" : "Ir al comedor";
  updateHotbar();
  updateHydration();
  $("en").textContent = S.e + "%";
  $("energy").style.width = S.e + "%";
  $("coins").textContent = S.money;
}
function dailyTasks() {
  return (
    "<div>Tareas · +$40</div>" +
    (baking ? ["Hornear","Recoger","Vender"] : milling ? ["Procesar", "Empacar", "Vender"] : ranching ? ["Alimentar", "Recolectar", "Vender"] : ["Cosechar", "Regar", "Vender"])
      .map(
        (s, i) =>
          '<div class="row">' + s + "<span>" + min(S.tasks[i], goals()[i]) + "/" + goals()[i] + "</span></div>",
      )
      .join("") +
    (S.reward ? "¡Completadas!" : "")
  );
}
function modal(m) {
  if (!m && mode==="destinations" && !tripTarget) {
    // Al cancelar, el conductor baja sin consumir tiempo de viaje.
    elapsed=10.09;
  }
  mode = m;
  $("overlay").hidden = !m;
  keys = {};
  if (!m) return;
  $("note").hidden = true;
  selection = null;
  path = [];
  pending = null;
  sound("page");
  if (cityPanel(m)) return;
  if (workshop()) return millPanel(m);
  if (isFarmer() && m!=="desk" && m!=="tasks") return farmPanel(m);
  if (ranching && m !== "tasks") return ranchPanel(m);
  let html = '<button style="float:right" data-m="">X</button>';
  if (m === "tasks") html += "<h2>Tareas del día</h2>" + dailyTasks();
  else {
    const plants = Object.values(S.soil).filter(a => a.i >= 0);
    const total = S.stock.reduce((a,b) => a+b,0);
    const value = S.stock.reduce((a,b,i) => a+b*sell[i],0);
    html += `<h2>Escritorio de Campo</h2>Día ${S.day} · $${S.money}
      <p>Reserva de agua ${S.w}/12</p>${dailyTasks()}
      <p>Plantas sembradas ${plants.length}<br>Maduras ${plants.filter(a=>a.s===3).length}
      <br>Secas ${plants.filter(a=>!a.wet).length}</p>
      <p>En almacén ${total} · Valor $${value}</p><button data-m="trip">Viajar al mercado</button>`;
  }
  $("modal").innerHTML = html;
}
$("overlay").onclick = (e) => {
  let b = e.target.dataset;
  if (e.target === $("overlay")) modal("");
  else if (e.target.closest("[data-route]") && mode==="destinations") {
    const target=e.target.closest("[data-route]").dataset.route;
    if (!routeOptions().includes(target)) return;
    tripTarget=target;
    modal("");
    $("skip").hidden=false;
  } else if (b.office && S.city && S.inside) {
    if (!officeTrade(b.office)) return;
    sound("coin");
    save();
    update();
    modal(mode);
  } else if (b.visit && S.city) {
    const o = (S.inside ? office : city).find(item => item.k === b.visit);
    modal("");
    if (o) walk(o.x,o.y,o);
    else if (S.inside && ["foodStall","truck"].includes(b.visit)) {
      afterExit = b.visit;
      startSequence("iris");
    }
  } else if (b.dine !== undefined) townMeal();
  else if (b.eat !== undefined) taste(+b.eat);
  else if (baking && e.target.closest("[data-bake]")) bakeryCommand(e.target.closest("[data-bake]").dataset.bake);
  else if (workshop() && e.target.closest("[data-mill]")) millCommand(e.target.closest("[data-mill]").dataset.mill);
  else if (ranching && e.target.closest("[data-ranch]")) ranchCommand(e.target.closest("[data-ranch]").dataset.ranch);
  else if (isFarmer() && e.target.closest("[data-farm]")) farmCommand(e.target.closest("[data-farm]").dataset.farm);
  else if (b.tool !== undefined) {
    modal("");
    select(+b.tool);
  } else if (b.m === "trip") {
    modal("");
    travel();
  } else if (b.m !== undefined) modal(b.m);

};
