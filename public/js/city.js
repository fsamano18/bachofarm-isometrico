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
  } else if (m === "townHall") {
    html =
      "<h2>Ayuntamiento</h2><p>Ciudad Dorada · Día " +
      S.day +
      "</p>" +
      dailyTasks() +
      '<p>Tu camioneta está en el cajón 1.</p><div class="tabs"><button data-visit="foodStall">Ir al puesto de comida</button><button data-visit="truck">Camioneta</button></div>';
    if (ranching) html += '<button class="route" data-m="surplus">Vender excedentes · Comisión del 10 %</button>';
    if (isFarmer()) html +=
      '<button class="route" data-m="nursery">Comprar semillas y plantones</button>' +
      '<button class="route" data-m="surplus">Vender excedentes a la ciudad</button>';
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
