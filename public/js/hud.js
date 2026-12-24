"use strict";
function icon(c, i, packet = true) {
  let prev = g;
  g = ctx(c);
  g.translate(14, 15);
  if (ranching) {
    if (packet) feedArt(i - 2);
    else animalProduct(i - 2, 0, 0);
  } else if (i < 2) toolArt(i);
  else if (packet) seedPacket(i - 2);
  else produce(i - 2, 0, 0);
  g = prev;
}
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
  if (S.city) k = k === "cafe" ? "tavern" : "fountain";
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
  const labels = ranching ? pens.map(p => p.label) : tools;
  labels.forEach((label, i) => {
    const b = document.createElement("button");
    b.title = (i + 1) + " · " + label;
    const picture = '<canvas width="28" height="28"></canvas>';
    if (ranching) {
      b.innerHTML = picture + "<span>" + label + "<small></small></span>";
      icon(b.firstChild, i + 2, false);
      b.onclick = () => goPen(i);
    } else {
      b.innerHTML = "<small>" + (i + 1) + "</small>" + picture + "<b></b>";
      icon(b.children[1], i);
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
      b.querySelector("small").textContent = penStatus(i);
      b.classList.toggle("ready", S.herd.ready[i] > 0);
    } else {
      b.classList.toggle("chosen", tool === i);
      b.setAttribute("aria-pressed", tool === i);
      const count = i >= 2 ? S.seeds[i - 2] : "";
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
  $("eat").title = S.city ? "Ir a la taberna" : "Ir al comedor";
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
let seedTarget;
function chooseSeed(x, y) {
  seedTarget = [x, y];
  modal("seeds");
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
  if (m === "tools" || m === "seeds") {
    const first = m === "tools" ? 0 : 2;
    $("modal").innerHTML = '<button style="float:right" data-m="">X</button><h2>' +
      (first ? "Sembrar" : "Herramientas") + "</h2>" +
      tools.slice(first).map((name, j) => {
        const i = first + j;
        return '<div class="row"><span><canvas width="28" height="28"></canvas>' +
          name + (i >= 2 ? " ×" + S.seeds[i - 2] : "") +
          '</span><button data-tool="' + i + '">' + (first ? "Sembrar" : "Usar") + "</button></div>";
      }).join("");
    $("modal").querySelectorAll("canvas").forEach((c, j) => icon(c, first + j));
    return;
  }
  let plants = Object.values(S.soil).filter((a) => a.i >= 0),
    total = S.stock.reduce((a, b) => a + b, 0),
    value = S.stock.reduce((a, b, i) => a + b * sell[i], 0),
    shop = !!stalls[m],
    selling = m === "sell";
  let title = shop
    ? stalls[m]
    : m === "desk"
      ? "Escritorio de Campo"
      : m === "tasks"
        ? "Tareas del día"
        : "Almacén";
  let html = '<button style="float:right" data-m="">X</button><h2>' + title + "</h2>";
  if (m === "tasks") html += dailyTasks();
  else {
    html += "Día " + S.day + " · $" + S.money;
    if (shop) {
      html +=
        '<div class="tabs">' +
        Object.entries(stalls)
          .map(
            ([id, title]) =>
              '<button data-m="' + id + '" class="' + (m === id ? "chosen" : "") + '">' + title + "</button>",
          )
          .join("") +
        "</div>";
      html +=
        "<p>" +
        (selling
          ? ranching
            ? "Productos del rancho · Precio por unidad"
            : "Tu cosecha · Precio por unidad"
          : m === "buy"
            ? ranching
              ? "Grano para gallinas y heno para vacas"
              : "Semillas para plantar · Precio por unidad"
            : "Productos para el almacén · Precio por unidad") +
        "</p>";
    }
    if (!shop) html += "<p>Reserva de agua " + S.w + "/12</p>" + dailyTasks();
    if (ranching && !shop) html += ranchReport();
    if (m === "desk" && !ranching)
      html +=
        "<p>Plantas sembradas " +
        plants.length +
        "<br>Maduras " +
        plants.filter((a) => a.s === 3).length +
        "<br>Secas " +
        plants.filter((a) => !a.wet).length +
        "</p>";
    if (m !== "desk")
      (ranching && m === "buy" ? ["Grano", "Heno"] : names).forEach((s, i) => {
        html +=
          '<div class="row"><span><canvas width="28" height="28"></canvas>' +
          s +
          " ×" +
          (m === "buy" ? (ranching ? S.herd.feed : S.seeds) : S.stock)[i] +
          "</span> $" +
          (m === "buy" ? buy : m === "goods" ? retail : sell)[i] +
          (shop
            ? '<button data-i="' +
              i +
              '">' +
              (selling ? "Vender" : "+1") +
              "</button>" +
              (!selling ? '<button data-i="' + i + '" data-n="5">+5</button>' : "")
            : "") +
          "</div>";
      });
    if (m !== "buy" && m !== "goods") html += "<p>En almacén " + total + " · Valor $" + value + "</p>";
    if (!shop) html += '<button data-m="trip">Viajar al mercado</button>';
    else if (selling) html += '<button data-i="-1">Vender todo</button>';
  }
  if (m==="goods") html+=foodMenu();
  $("modal").innerHTML = html;
  $("modal")
    .querySelectorAll("canvas")
    .forEach((c, i) => icon(c, i + 2, m === "buy"));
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
  } else if (b.visit && S.city) {
    const o=city.find(item=>item.k===b.visit);
    modal("");
    walk(o.x,o.y,o);
  } else if (b.dine !== undefined) townMeal();
  else if (b.eat !== undefined) taste(+b.eat);
  else if (baking && e.target.closest("[data-bake]")) bakeryCommand(e.target.closest("[data-bake]").dataset.bake);
  else if (workshop() && e.target.closest("[data-mill]")) millCommand(e.target.closest("[data-mill]").dataset.mill);
  else if (b.tool !== undefined) {
    const target = mode === "seeds" && seedTarget;
    modal("");
    select(+b.tool);
    if (target) walk(...target);
  } else if (b.m === "trip") {
    modal("");
    travel();
  } else if (b.m !== undefined) modal(b.m);
  else if (b.i !== undefined) {
    let i = +b.i,
      n = +(b.n || 1);
    if (mode === "buy" || mode === "goods") {
      let seeds = mode === "buy",
        price = (seeds ? buy : retail)[i] * n;
      if (S.money < price) return fail("Faltan monedas");
      S.money -= price;
      (seeds ? (ranching ? S.herd.feed : S.seeds) : S.stock)[i] += n;
      notify(
        "+" +
          n +
          " " +
          (seeds
            ? ranching
              ? pens[i].feed.toLowerCase()
              : "semillas de " + names[i].toLowerCase()
            : names[i].toLowerCase()) +
          " · -$" +
          price,
      );
    } else {
      let count = 0,
        initial = S.money;
      S.stock.forEach((v, j) => {
        let q = i < 0 ? v : j === i ? min(v, 1) : 0;
        S.money += q * sell[j];
        count += q;
        S.stock[j] -= q;
      });
      if (!count) return fail("No hay productos");
      notify("Venta · +$" + (S.money - initial));
      progress(2, count);
    }
    sound("coin");
    update();
    save();
    modal(mode);
    $("note").hidden = false;
  }
};
