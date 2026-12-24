"use strict";
let ranchChoice = 0;
function useRanchTool(i) {
  if (!onFarm() || mode || sequence || !started) return;
  tool = i;
  updateHotbar();
  if (!i) return modal("livestock");
  goPen(i - 1);
}
function ranchStation(i, order) {
  ranchChoice = i;
  const n = S.herd.ready[i];
  if (order === "visit") return notify(pens[i].label + " · " + penStatus(i));
  if (order === "start") {
    if (!startPen(i)) return modal("livestock");
    tool = 0;
    sound(i === 0 ? "cluck" : "moo");
    notify(productNames[i] + " · " + pens[i].seconds + " s");
  } else if (collectPen(i)) {
    tool = i + 1;
    if (i === 2) {
      action = 1;
      actionEnd = t + 0.5;
    }
    sound("pick");
    notify("+" + n + " · " + productNames[i] + " en bodega");
  } else if (S.herd.seconds[i]) notify(pens[i].label + " · " + penStatus(i));
  else modal("livestock");
}

function ranchIcon(canvas, id) {
  const previous = g;
  g = ctx(canvas);
  g.translate(14, 14);
  if (id === "feed") feedArt();
  else if (id === "bread") pastryArt(0, 0, 0);
  else if (id === "shovel") toolArt(0);
  else if (id === "basket") {
    oval(0, 0, 10, 11, 2);
    oval(0, 0, 8, 9, 7);
    oval(0, 0, 7, 8, 1);
    animalProduct(0, 0, 0);
    box(-9, 2, 19, 9, 5);
    for (let x = -7; x < 9; x += 4) rect(x, 3, 2, 7, 7);
    rect(-9, 3, 19, 2, 21);
  } else if (id === "pail") {
    oval(0, -3, 9, 10, 1);
    oval(0, -3, 8, 9, 38);
    oval(0, -3, 7, 8, 2);
    poly(1, -10, -3, 10, -3, 7, 11, -7, 11);
    poly(37, -9, -3, 9, -3, 6, 10, -6, 10);
    rect(-5, 0, 3, 9, 39);
    oval(0, -3, 10, 4, 1);
    oval(0, -3, 9, 3, 38);
    oval(0, -3, 8, 2, 9);
  } else animalProduct(+id, 0, 0);
  g = previous;
}
function ranchPanel(m) {
  const panel = $("modal"),
    h = S.herd;
  const pic = (id) => `<canvas width="28" height="28" data-art="${id}"></canvas>`;
  const btn = (op, label, disabled = false) =>
    `<button data-ranch="${op}" ${disabled ? "disabled" : ""}>${label}</button>`;
  const title =
    {
      shed: "Bodega del ganadero",
      desk: "Escritorio del rancho",
      livestock: "Producción del rancho",
      surplus: "Venta a la ciudad",
    }[m] || "Mercado del Valle";
  let html = `<button style="float:right" data-m="">X</button><h2>${title}</h2>
    <div class="mill-sub">Día ${S.day} · ${S.money} de oro · Alimentación ${S.e}%</div>`;
  if (m === "livestock") {
    const i = ranchChoice,
      p = pens[i];
    html +=
      '<div class="mill-recipes">' +
      productNames.map((name, j) => btn("choose-" + j, pic(j) + name)).join("") +
      "</div>";
    html += `<h3>${p.label} · ${productNames[i]} ×${p.yield} · ${p.seconds} s</h3>`;
    if (h.ready[i] && !h.seconds[i]) html += btn("collect", penStatus(i));
    else if (h.seconds[i])
      html += "<p>En producción · " + penStatus(i) + " restantes</p>" + btn("visit", "Ir a la estación");
    else {
      html += `<div class="mill-item">${pic("feed")}<span>Alimento animal<small>Disponible / necesario</small></span><strong class="${h.feed ? "" : "missing"}">${h.feed} / 1</strong></div>`;
      html += btn("start", "Iniciar lote", !h.feed);
      if (!h.feed) html += ' <button data-m="trip">Comprar al Molinero</button>';
    }
    html += ' <button data-m="shed">Ver bodega</button>';
  } else if (m === "shed" || m === "desk") {
    html += `<h3>Insumos y sustento</h3>
      <div class="mill-item">${pic("feed")}<span>Alimento animal<small>Molinero</small></span>×${h.feed}</div>
      <div class="mill-item">${pic("bread")}<span>Pan ×${S.bread}<small>+35 de alimentación</small></span>${btn("bread", "Comer", !S.bread || S.e >= 100)}</div>
      <h3>Productos en bodega</h3><div class="mill-stock">`;
    productNames.forEach((name, j) => {
      html += `<div>${pic(j)}<b>×${S.stock[j]}</b><small>${name}</small></div>`;
    });
    html += "</div><h3>3 gallinas · 2 vacas</h3>";
    pens.forEach((p, j) => {
      html += `<div class="row">${p.label}<span>${penStatus(j)}</span></div>`;
    });
    if (m === "desk")
      html +=
        dailyTasks() +
        "<p>Valor en bodega · $" +
        S.stock.reduce((sum, n, i) => sum + n * ranchPrices()[i], 0) +
        "</p>";
    if (onFarm()) html += btn("produce", "Producir") + " ";
    html += '<button data-m="trip">Viajar</button>';
  } else {
    if (S.market)
      html +=
        '<div class="tabs">' +
        Object.entries(stalls)
          .map(([k, n]) => `<button data-m="${k}" class="${m === k ? "chosen" : ""}">${n}</button>`)
          .join("") +
        "</div>";
    if (m === "buy") {
      ["Alimento animal", "Pan"].forEach((name, j) => {
        const price = ranchCosts()[j];
        html += `<div class="mill-item">${pic(j ? "bread" : "feed")}<span>${name} ×${j ? S.bread : h.feed}<small>${j ? "Panadero" : "Molinero"} · $${price}</small></span>${btn("buy-" + j + "-1", "+1", S.money < price)}${btn("buy-" + j + "-5", "+5", S.money < price * 5)}</div>`;
      });
      html += foodMenu();
    } else {
      const city = m !== "sell";
      html += city
        ? "<h3>Ciudad · Precio fijo</h3><p>Comisión del 10 % incluida en el pago neto.</p>"
        : "<h3>Venta directa</h3>";
      let total = 0;
      ranchPrices().forEach((price, j) => {
        total += price * S.stock[j];
        const info = city
          ? `$${price} · Neto $${(price * 9) / 10}`
          : `${j === 2 ? "Molinero" : "Panadero"} · $${price}`;
        html += `<div class="mill-item">${pic(j)}<span>${productNames[j]} ×${S.stock[j]}<small>${info}</small></span>${btn("sell-" + j, "Vender", !S.stock[j])}</div>`;
      });
      html += btn("all", "Vender todo · $" + (city ? (total * 9) / 10 : total), !total);
      if (S.city) html += ' <button data-m="townHall">Ayuntamiento</button>';
    }
  }
  panel.innerHTML = html;
  panel.querySelectorAll("[data-art]").forEach((c) => ranchIcon(c, c.dataset.art));
  panel.querySelector('[data-ranch="choose-' + ranchChoice + '"]')?.classList.add("chosen");
  panel.scrollTop = 0;
}
function ranchCommand(command) {
  const [op, id, n] = command.split("-");
  if (op === "choose" || op === "produce") {
    if (op === "choose") ranchChoice = +id;
    return modal("livestock");
  }
  if (["start", "collect", "visit"].includes(op)) {
    modal("");
    return goPen(ranchChoice, op);
  }
  if (op === "bread") {
    if (!S.bread || S.e >= 100) return;
    S.bread--;
    S.e = min(100, S.e + 35);
    sound("meal");
  } else {
    const ok = op === "buy" ? ranchBuy(+id, +n) : ranchSell(op === "all" ? -1 : +id, mode !== "sell");
    if (!ok) return;
    sound("coin");
  }
  save();
  update();
  ranchPanel(mode);
}
