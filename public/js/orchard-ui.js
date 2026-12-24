"use strict";
let seedTarget,
  seedChoice = 0,
  enrichSeed = false;
function chooseSeed(x, y, k) {
  seedTarget = [x, y];
  if (k >= 1 && k <= 3) seedChoice = k - 1;
  enrichSeed = k === 4 && S.fertilizer > 0;
  modal("seeds");
}
function farmIcon(canvas, kind, i) {
  const old = g;
  g = ctx(canvas);
  g.translate(14, 14);
  if (kind === "tool" && (i === 0 || i === 5)) toolArt(i === 0 ? 0 : 1);
  else if (kind === "crop") produce(i, 0, 0);
  else {
    const n = kind === "tool" ? i - 1 : i;
    if (n === 3) millProduct(2, 0, 0);
    else if (n === 4) pastryArt(0, 0, 0);
    else seedPacket(n);
  }
  g = old;
}
function farmPanel(m) {
  const panel = $("modal");
  const picture = (kind, i) => `<canvas width="28" height="28" data-kind="${kind}" data-id="${i}"></canvas>`;
  const button = (cmd, label, disabled = false) =>
    `<button data-farm="${cmd}" ${disabled ? "disabled" : ""}>${label}</button>`;
  const items = (kind, names, counts) =>
    '<div class="mill-stock ' +
    kind +
    '">' +
    names.map((n, i) => `<div>${picture(kind, i)}<b>×${counts[i]}</b><small>${n}</small></div>`).join("") +
    "</div>";
  const title =
    {
      seeds: "Huerto · Siembra",
      tools: "Herramientas",
      shed: "Bodega del agricultor",
      depot: "Depósito de cosecha",
      nursery: "Vivero de la ciudad",
      surplus: "Venta a la ciudad",
    }[m] || "Mercado del Valle";
  let html = `<button style="float:right" data-m="">X</button><h2>${title}</h2>
    <div class="mill-sub">Día ${S.day} · ${S.money} de oro · Alimentación ${S.e}%</div>`;
  const pendingCount = S.harvest.reduce((a, b) => a + b, 0);
  if (m === "tools") {
    tools.forEach((n, i) => {
      html +=
        '<div class="mill-item">' +
        picture("tool", i) +
        "<span>" +
        n +
        " " +
        farmCount(i) +
        '</span><button data-tool="' +
        i +
        '">Usar</button></div>';
    });
    html += '<button data-m="shed">Ver bodega</button>';
  } else if (m === "seeds") {
    const i = seedChoice;
    const missing = !S.seeds[i] || (enrichSeed && !S.fertilizer);
    html +=
      '<div class="mill-recipes">' +
      crops.map((n, j) => button("choose-" + j, picture("input", j) + n)).join("") +
      "</div>";
    html += "<h3>Disponible / necesario</h3>";
    for (const id of [i, 3]) {
      const n = farmAmounts()[id],
        required = id === 3 ? Number(enrichSeed) : 1;
      html += `<div class="mill-item">${picture("input", id)}<span>${farmInputs[id]}</span><strong class="${n < required ? "missing" : ""}">${n} / ${required}</strong></div>`;
    }
    html += `<label class="fertilize"><input type="checkbox" id="fertilize" ${enrichSeed ? "checked" : ""} ${S.fertilizer ? "" : "disabled"}>Agregar fertilizante</label>
      <p>${enrichSeed ? "12 s con fertilizante" : "18 s sin fertilizante"} · Riego automático con 1 de agua y 2 de alimentación.</p>`;
    if (!S.w || S.e < 2) html += "<p>Faltan recursos para regar. Toca la parcela después de reponerlos.</p>";
    html += button("sow", "Sembrar " + crops[i].toLowerCase(), missing);
    if (missing || !S.fertilizer) html += ' <button data-m="trip">Comprar insumos</button>';
  } else if (m === "shed" || m === "depot") {
    if (m === "shed") {
      html +=
        "<h3>Insumos</h3>" +
        items("input", farmInputs.slice(0, 4), farmAmounts()) +
        "<h3>Cosechas en bodega</h3>" +
        items("crop", crops, S.stock) +
        '<div class="mill-item">' +
        picture("input", 4) +
        "<span>Pan ×" +
        S.bread +
        "<small>+35 de alimentación</small></span>" +
        button("bread", "Comer", !S.bread || S.e >= 100) +
        "</div>";
      html += "<p>Agua " + S.w + "/12 · Depósito " + pendingCount + "</p>";
      if (onFarm())
        html +=
          '<div class="tabs">' +
          button("visit", "Ir al depósito") +
          '<button data-m="trip">Viajar</button></div>';
    } else {
      html +=
        "<h3>Recién cosechado</h3>" +
        items("crop", crops, S.harvest) +
        "<p>Traslada la cosecha a la bodega antes de venderla.</p>" +
        button("store", "Trasladar todo", !pendingCount) +
        ' <button data-m="shed">Ver bodega</button>';
    }
  } else {
    const buying = m === "buy" || m === "nursery",
      direct = m === "sell";
    if (S.market)
      html +=
        '<div class="tabs">' +
        Object.entries(stalls)
          .map(([k, n]) => `<button data-m="${k}" class="${k === m ? "chosen" : ""}">${n}</button>`)
          .join("") +
        "</div>";
    html +=
      "<h3>" +
      (buying ? "Comprar a proveedores" : direct ? "Vender a clientes" : "Excedentes · Precio fijo") +
      "</h3>";
    const catalog = m === "nursery" ? farmInputs.slice(0, 3) : buying ? farmInputs : crops;
    catalog.forEach((name, i) => {
      const n = buying ? farmAmounts()[i] : S.stock[i],
        price = (buying ? farmPrices : direct ? sell : cityPrices)[i];
      const partner = buying ? farmSources[i] : direct ? buyers[i] : "Ciudad";
      html +=
        '<div class="mill-item">' +
        picture(buying ? "input" : "crop", i) +
        `<span>${name} ×${n}<small>${partner} · $${price}</small></span>` +
        button("trade-" + i + "-1", buying ? "+1" : "Vender", buying ? S.money < price : !n) +
        (buying ? button("trade-" + i + "-5", "+5", S.money < 5 * price) : "") +
        "</div>";
    });
    if (!buying) html += button("all", "Vender todo", !S.stock.some(Boolean));
    if (pendingCount)
      html += "<p>Hay " + pendingCount + " unidades pendientes de traslado en el depósito.</p>";
    if (m === "buy") html += foodMenu();
    if (S.city) html += ' <button data-m="townHall">Ayuntamiento</button>';
  }
  panel.innerHTML = html;
  panel.querySelectorAll("canvas").forEach((c) => farmIcon(c, c.dataset.kind, +c.dataset.id));
  panel.querySelector('[data-farm="choose-' + seedChoice + '"]')?.classList.add("chosen");
  const check = $("fertilize");
  if (check)
    check.onchange = () => {
      enrichSeed = check.checked;
      farmPanel("seeds");
      $("fertilize").focus();
    };
  panel.scrollTop = 0;
}
function farmCommand(command) {
  const [op, id, count] = command.split("-");
  if (op === "choose") {
    seedChoice = Number(id);
    return farmPanel("seeds");
  }
  if (op === "sow") {
    modal("");
    return walk(...seedTarget, null, { sow: seedChoice, enrich: enrichSeed });
  }
  if (op === "visit") {
    modal("");
    const o = outside.find((o) => o.k === "depot");
    return walk(o.x, o.y, o);
  }
  if (op === "bread") {
    if (!S.bread || S.e >= 100) return;
    S.bread--;
    S.e = min(100, S.e + 35);
    sound("meal");
  } else if (op === "store") {
    if (!storeHarvest()) return;
    sound("pick");
  } else if (op === "trade" || op === "all") {
    if (!farmTrade(mode, op === "all" ? -1 : +id, op === "all" ? 1 : +count)) return;
    sound("coin");
  } else return;
  save();
  update();
  farmPanel(mode);
}

function gardenFence(x, y, d) {
  for (const h of [4, 8]) {
    line(x - 10, y - h - 5 * d, x + 10, y - h + 5 * d, 1, 3);
    line(x - 10, y - h - 5 * d, x + 10, y - h + 5 * d, 5, 2);
    line(x - 10, y - h - 5 * d, x + 10, y - h + 5 * d, 7);
  }
  for (const sign of [-1, 1]) {
    const u = x + sign * 10,
      v = y + d * sign * 5;
    box(u - 2, v - 11, 5, 13, 40);
    rect(u - 1, v - 10, 2, 9, 6);
    rect(u - 1, v - 11, 3, 2, 8);
  }
}
function depotArt(amounts) {
  const visible = amounts.map((n) => n > 0);
  return sprite("depot" + visible, () => {
    shadow(0, 1, 30, 10);
    block(-19, -10, 0, 38, 20, 5, 6, 40, 2);
    for (let i = 0; i < 4; i++) plane(-18, -9 + i * 5, 5, 36, 1, 41);
    for (let j = 0; j < 2; j++) {
      if (!visible[j]) continue;
      const x = j * 13 - 10,
        y = j * 6 - 22;
      millProduct(0, x, y);
      rect(x - 8, y, 17, 6, j ? 13 : 4);
      if (j) cob(x, y + 5, 4);
      else ear(x, y + 4, 3);
    }
    if (visible[2]) produce(2, 12, -14);
    crate(1, -9);
    for (let j = 0; j < 3; j++) if (visible[2]) berry(5 + j * 7, -10 - (j % 2) * 3);
    box(-20, -17, 12, 13, 24);
    line(-17, -8, -12, -14, 8, 2);
    line(-17, -14, -12, -8, 8, 2);
  });
}
function drawGrowth() {
  for (const [cell, a] of Object.entries(S.soil)) {
    if (a.i < 0 || a.s === 3 || !a.wet) continue;
    const [x, y] = iso(...cell.split(",").map(Number));
    const left =
      phaseSeconds.slice(a.s).reduce((sum, n) => sum + n, 0) - (a.progress || 0) * phaseSeconds[a.s];
    const v = y - 34;
    box(x - 10, v - 10, 21, 15, 1);
    label(Math.ceil(left / growRate(a)) + "s", x, v, 9, 8);
    rect(x - 8, v + 1, 17, 2, 36);
    rect(x - 8, v + 1, R(17 * (1 - left / 18)), 2, a.fertilized ? 22 : 15);
  }
}
