"use strict";
// La ciudad es un destino común. El inventario y el reloj siguen siendo del viajero.
const city = [];
const parkingBays = Array.from({ length: 5 }, (_, i) => ({ x: 2.5 + 3 * i, y: 14.5 }));
function placeParking(put) {
  const spot = parkingBays[0];
  put("truck", spot.x - 0.5, spot.y - 0.5, 2, 2);
  put("parking", 1, 12);
}
function buildCity() {
  const put = (k, x, y, w = 1, h = 1) => add(k, x, y, w, h, 6);
  placeParking(put);
  put("townHall", 2, 5, 5, 4);
  put("foodStall", 10, 4, 3, 2);
  put("fountain", 9, 8, 3, 3);
  for (const [x, y] of [[4, 10], [8, 4], [16, 1], [14, 11]]) put("lamp", x, y);
  put("visitor", 5, 10);
}
const currentPlace = () => (S.city ? "city" : S.market ? "market" : "home");
const routeOptions = () => ["city", "market", "home"].filter((id) => id !== currentPlace());
const townBuildings = { townHall: "Ayuntamiento", foodStall: "Puesto de comida" };
const homeName = () => (baking ? "Panadería" : milling ? "Molino" : ranching ? "Rancho" : "Granja");
function destinationName(place) {
  return place === "city" ? "Ciudad Dorada" : place === "market" ? "Mercado del Valle" : homeName();
}
function cityPanel(m) {
  const close = '<button style="float:right" data-m="">X</button>';
  let html = "";
  if (m === "destinations") {
    html = "<h2>¿A dónde vamos?</h2><p>Salida · " + destinationName(currentPlace()) + "</p>";
    for (const id of routeOptions()) {
      const hint =
        id === "city" ? "Ayuntamiento y puesto de comida" : id === "market" ? "Comprar y vender" : homeName();
      html +=
        '<button class="route" data-route="' +
        id +
        '">' +
        (id === "home" ? "Casa" : destinationName(id)) +
        "<small>" +
        hint +
        " · 30 min</small></button>";
    }
  } else if (S.city && S.inside && counters.includes(m)) {
    counterPanel(counters.indexOf(m));
    return true;
  } else if (S.city && S.inside && ["archive", "forms", "files"].includes(m)) {
    html = "<h2>Ayuntamiento · Día " + S.day + "</h2>" + dailyTasks() +
      counters.map((k,i) => `<button class="route" data-visit="${k}">Mesa ${i+1} · ${municipalItem(i).name}</button>`).join("") +
      '<div class="tabs"><button data-visit="foodStall">Puesto de comida</button><button data-visit="truck">Camioneta</button></div>';
  } else if (m === "foodStall") {
    const eaten = S.tavernDay === S.day;
    html =
      "<h2>Puesto de comida</h2><p>Guiso de verduras y pan de la casa</p><p>Alimentación · " +
      S.e +
      "%</p><button data-dine " +
      (eaten || S.e >= 100 ? "disabled" : "") +
      ">" +
      (eaten ? "Vuelve mañana" : S.e >= 100 ? "Ya estás satisfecho" : "Comer · +45 de alimentación") +
      "</button><p>Una comida gratuita al día entre la ciudad y el mercado.</p>";
    if (S.market) html += "<p>Oro disponible · $" + S.money + "</p>" + foodMenu();
  } else return false;
  $("modal").innerHTML = close + html;
  $("modal").scrollTop = 0;
  return true;
}
function townMeal() {
  if ((!S.city && !S.market) || mode !== "foodStall" || S.tavernDay === S.day || S.e >= 100) return;
  const amount = Math.min(45, 100 - S.e);
  S.e += amount;
  S.tavernDay = S.day;
  modal("");
  sound("meal");
  update();
  save();
  notify("Guiso de la casa · +" + amount + " de alimentación");
}

// Cada ventanilla atiende una línea de productos del oficio actual.
const counters = ["counter0", "counter1", "counter2"];
function municipalItem(i) {
  if (workshop()) {
    const item = (baking ? pastries : recipes)[i];
    return { name: item.name, price: item.city };
  }
  if (ranching) return { name: productNames[i], price: ranchPrices()[i] * 9 / 10 };
  return { name: crops[i], price: cityPrices[i] };
}
function officeTrade(op) {
  const i = counters.indexOf(mode);
  if (!S.city || !S.inside || i < 0) return false;
  if (op === "buy") return isFarmer() && farmTrade("nursery", i, 1);
  if (op !== "sell") return false;
  if (ranching) return ranchSell(i, true);
  if (workshop()) return tradeMill("goods", i, 1);
  return farmTrade("surplus", i, 1);
}
function counterPanel(i) {
  const item = municipalItem(i);
  const row = (op, name, count, price, disabled) =>
    `<div class="mill-item"><canvas width="28" height="28" data-item="${op}"></canvas>
      <span>${name}<small>En bodega · ${count}</small></span>
      <button data-office="${op}" ${disabled ? "disabled" : ""}>${op === "sell" ? "Vender" : "Comprar"} · $${price}</button></div>`;
  const panel = $("modal");
  panel.innerHTML = `<button style="float:right" data-m="">X</button>
    <h2>Ayuntamiento · Mesa ${i+1}</h2><p>Oro disponible · $${S.money}</p>
    <h3>Vender a la ciudad</h3>${row("sell",item.name,S.stock[i],item.price,!S.stock[i])}` +
    (ranching ? "<small>El precio ya descuenta la comisión del 10 %.</small>" : "") +
    (isFarmer() ? "<h3>Comprar a la ciudad</h3>" +
      row("buy",farmInputs[i],S.seeds[i],farmPrices[i],S.money < farmPrices[i]) : "");
  for (const c of panel.querySelectorAll("canvas")) {
    if (ranching) ranchIcon(c,i);
    else if (workshop()) millIcon(c,"output",i);
    else farmIcon(c,c.dataset.item === "buy" ? "input" : "crop",i);
  }
  panel.scrollTop = 0;
}
