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
function setupToolbar() {
  tools.forEach((s, i) => {
    let b = document.createElement("button");
    b.title = i + 1 + " · " + s;
    b.setAttribute("aria-label", s);
    b.innerHTML = "<small>" + (i + 1) + '</small><canvas width="28" height="28"></canvas><b></b>';
    icon(b.children[1], i);
    b.onclick = () => select(i);
    $("bar").append(b);
  });
  {
    let p = g;
    g = ctx($("drop"));
    oval(8, 11, 5, 5, 25);
    poly(25, 3, 10, 8, 1, 14, 11);
    oval(7, 10, 3, 4, 31);
    rect(5, 10, 2, 3, 9);
    g = p;
  }
}
function select(i) {
  tool = i;
  update();
  sound("plant");
  $("bar").children[i].scrollIntoView({ inline: "nearest", block: "nearest", behavior: "smooth" });
}
function clock() {
  let m = floor(S.time);
  $("clock").textContent = String(floor(m / 60)).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0");
}
function update() {
  clock();
  $("day").textContent = "Día " + S.day;
  $("coins").textContent = "$ " + S.money;
  $("tool").textContent = S.market ? "Mercado" : ranching ? "Rancho" : tools[tool];
  $("route").hidden = S.inside;
  $("route").textContent = S.market ? (ranching ? "Rancho" : "Granja") : "Mercado";
  $("sleep").hidden = S.market;
  $("bar").hidden = S.market || ranching;
  $("herd").hidden = !ranching || !onFarm();
  updateHerd();
  $("shops").hidden = !S.market;
  $("en").textContent = S.e + "/100";
  $("wa").textContent = S.w + "/12";
  $("energy").style.width = S.e + "%";
  $("water").style.width = (S.w / 12) * 100 + "%";
  $("leave").hidden = !S.inside;
  $("tasks").innerHTML =
    "<div>Tareas · +$40</div>" +
    (ranching ? ["Alimentar", "Recolectar", "Vender"] : ["Cosechar", "Regar", "Vender"])
      .map(
        (s, i) =>
          '<div class="row">' + s + "<span>" + min(S.tasks[i], goals()[i]) + "/" + goals()[i] + "</span></div>",
      )
      .join("") +
    (S.reward ? "¡Completadas!" : "");
  if (!ranching)
    [...$("bar").children].forEach((b, i) => {
      b.classList.toggle("chosen", i === tool);
      b.lastChild.textContent = i >= 2 ? S.seeds[i - 2] : "";
    });
}
function modal(m) {
  mode = m;
  $("overlay").hidden = !m;
  keys = {};
  if (!m) return;
  $("note").hidden = true;
  path = [];
  pending = null;
  sound("page");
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
  if (m === "tasks") html += $("tasks").innerHTML;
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
  $("modal").innerHTML = html;
  $("modal")
    .querySelectorAll("canvas")
    .forEach((c, i) => icon(c, i + 2, m === "buy"));
}
$("overlay").onclick = (e) => {
  let b = e.target.dataset;
  if (e.target === $("overlay")) modal("");
  else if (b.m === "trip") {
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
$("taskBtn").onclick = () => modal("tasks");
