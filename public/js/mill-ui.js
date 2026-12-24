"use strict";
let millRecipe = 0;

function millIcon(canvas, kind, i) {
  const prev = g;
  g = ctx(canvas);
  g.translate(14, 14);
  if (kind === "tool") (baking ? bakingToolArt : millToolArt)(i);
  else if (kind === "input") (baking ? ingredientArt : millInput)(i, 0, 0);
  else (baking ? pastryArt : millProduct)(i, 0, 0);
  g = prev;
}
function setupMillBar(bar) {
  (baking ? bakingTools : millTools).forEach((name, i) => {
    const button = document.createElement("button");
    button.title = i + 1 + " · " + name;
    button.setAttribute("aria-label", name);
    button.innerHTML = "<small>" + (i + 1) + '</small><canvas width="28" height="28"></canvas><b></b>';
    millIcon(button.children[1], "tool", i);
    button.onclick = () => (baking ? useBakingTool(i) : useMillTool(i));
    bar.append(button);
  });
}
function updateMillBar(bar) {
  const { inputs, batch } = S.mill;
  const counts = [inputs[0] + "·" + inputs[1], inputs[2], batch?.left === 0 ? "1" : "", "", inputs[3]];
  [...bar.children].forEach((b, i) => {
    b.classList.toggle("chosen", i === tool);
    b.classList.toggle("ready", (i === 2 && batch?.left === 0) || (i === 4 && S.e <= 25));
    b.setAttribute("aria-pressed", i === tool);
    b.lastChild.textContent = counts[i];
  });
}
function goMill(k, order) {
  const o = millMap.find((item) => item.k === k);
  walk(o.x, o.y, o, order);
}
function useMillTool(i) {
  if (!onFarm() || mode || sequence || !started) return;
  tool = i;
  if (i === 4) {
    if (S.e === 100) notify("Ya estás satisfecho");
    else if (!S.mill.inputs[3]) notify("Compra pan en el puesto de insumos");
    else {
      S.mill.inputs[3]--;
      const gain = Math.min(35, 100 - S.e);
      S.e += gain;
      sound("meal");
      notify("Pan · +" + gain + " de alimentación");
      save();
    }
  } else {
    goMill(["hopper", "mixer", "packing", "windmill"][i], i === 3 ? "tune" : undefined);
    notify(
      ["Tolva · Trigo y maíz", "Mezcladora · Estiércol", "Mesa de empacado", "Ajustar molino · −4 s"][i],
    );
  }
  update();
}
function millCommand(command) {
  const [op, id, count] = command.split("-");
  const i = Number(id);
  if (op === "recipe") {
    millRecipe = i;
    modal("production");
  } else if (op === "start") {
    modal("");
    tool = i === 2 ? 1 : 0;
    updateHotbar();
    goMill(i === 2 ? "mixer" : "hopper", i);
  } else if (op === "pack" || op === "tune") {
    modal("");
    useMillTool(op === "pack" ? 2 : 3);
  } else if (op === "mill") {
    modal("");
    goMill("windmill");
  } else if (op === "trade") {
    const qty = Number(count);
    if (!tradeMill(mode, i, qty)) return fail("Revisa el oro o las existencias");
    sound("coin");
    save();
    update();
    modal(mode);
  }
}
function millPanel(m) {
  const { inputs, batch } = baking ? S.bakery : S.mill;
  const shop = !!stalls[m];
  const title = shop
    ? "Mercado del Valle"
    : baking
      ? m === "production"
        ? "Horno de piedra"
        : m === "desk"
          ? "Escritorio del panadero"
          : "Bodega del panadero"
      : m === "production"
        ? "Producción"
        : m === "desk"
          ? "Escritorio del molino"
          : "Bodega del molinero";
  const image = (kind, i) =>
    '<canvas width="28" height="28" data-kind="' + kind + '" data-index="' + i + '"></canvas>';
  const button = (command, text, disabled = false) =>
    '<button data-mill="' + command + '"' + (disabled ? " disabled" : "") + ">" + text + "</button>";
  let html = '<button style="float:right" data-m="">X</button><h2>' + title + "</h2>";
  html +=
    '<div class="mill-sub">Día ' + S.day + " · " + S.money + " de oro · Alimentación " + S.e + "%</div>";
  if (shop) {
    html +=
      '<div class="tabs">' +
      Object.entries(stalls)
        .map(
          ([k, name]) =>
            '<button data-m="' + k + '" class="' + (k === m ? "chosen" : "") + '">' + name + "</button>",
        )
        .join("") +
      "</div>";
    const buying = m === "buy",
      city = m === "goods";
    html +=
      "<h3>" +
      (buying ? "Comprar a proveedores" : city ? "Vender excedentes a la ciudad" : "Vender a clientes") +
      "</h3>";
    (buying ? (baking ? ingredients : supplies) : baking ? pastries : recipes).forEach((item, i) => {
      const n = buying ? inputs[i] : S.stock[i],
        price = city ? item.city : item.price;
      const row =
        '<div class="mill-item">' +
        image(buying ? "input" : "output", i) +
        "<span>" +
        item.name +
        " ×" +
        n +
        "<small>" +
        (buying ? item.source : city ? "Ciudad" : item.buyer) +
        " · " +
        price +
        " de oro</small></span>";
      html +=
        row +
        button("trade-" + i + "-1", buying ? "+1" : "Vender", buying ? S.money < price : !n) +
        (buying
          ? button("trade-" + i + "-5", "+5", S.money < price * 5)
          : n > 1
            ? button("trade-" + i + "-" + n, "Todo")
            : "") +
        "</div>";
    });
  } else if (baking) {
    html += bakeryBody(m, image);
  } else if (m === "production") {
    if (batch) {
      html += "<h3>" + image("output", batch.i) + recipes[batch.i].name + "</h3>";
      html += batch.left
        ? "<p>En proceso · " +
          Math.ceil(batch.left) +
          " s restantes</p>" +
          button("tune", "Ajustar con la llave · −4 s", batch.tuned)
        : button("pack", "Recoger en la mesa de empacado");
      html += "<p>Cierra esta ventana para volver al mapa.</p>";
    } else {
      const r = recipes[millRecipe];
      html +=
        '<div class="mill-recipes">' +
        recipes.map((item, i) => button("recipe-" + i, image("output", i) + item.name)).join("") +
        "</div>";
      html +=
        "<h3>" +
        (millRecipe === 2 ? "Mezcladora" : "Tolva de carga") +
        " · " +
        r.time +
        " s</h3>Disponible / necesario";
      r.need.forEach((n, i) => {
        if (n)
          html +=
            '<div class="mill-item">' +
            image("input", i) +
            "<span>" +
            supplies[i].name +
            '</span><strong class="' +
            (inputs[i] < n ? "missing" : "") +
            '">' +
            inputs[i] +
            " / " +
            n +
            "</strong></div>";
      });
      html += "<p>Un saco para el " + r.buyer.toLowerCase() + " · " + r.price + " de oro</p>";
      html += button("start-" + millRecipe, "Procesar · −10 de alimentación", !canMill(millRecipe));
      if (!canMill(millRecipe))
        html +=
          S.e < 10
            ? "<p>Come pan o visita el comedor.</p>"
            : '<p>Faltan insumos.</p><button data-m="trip">Ir al mercado</button>';
    }
  } else {
    for (const [title, list, kind, amount] of [
      ["Materias primas", supplies.slice(0, 3), "input", inputs],
      ["Productos terminados", recipes, "output", S.stock],
      ["Sustento", [supplies[3]], "input", [inputs[3]]],
    ]) {
      html +=
        "<h3>" +
        title +
        '</h3><div class="mill-stock">' +
        list
          .map(
            (item, i) =>
              "<div>" +
              image(kind, list.length === 1 ? 3 : i) +
              "<b>×" +
              amount[i] +
              "</b><small>" +
              item.name +
              "</small></div>",
          )
          .join("") +
        "</div>";
    }
    if (m === "desk") html += dailyTasks();
    else
      html +=
        "<p>Usa la tolva para los granos y la mezcladora para el estiércol. Recoge cada lote con el saco.</p>";
    if (batch)
      html +=
        "<p>" +
        recipes[batch.i].name +
        " · " +
        (batch.left ? Math.ceil(batch.left) + " s" : "Listo para empacar") +
        "</p>";
    html +=
      '<div class="tabs">' +
      (onFarm() ? button("mill", "Ir al molino") : "") +
      '<button data-m="trip">Mercado</button></div>';
  }
  if (milling && m === "buy") html += foodMenu();
  const panel = $("modal");
  panel.innerHTML = html;
  panel.querySelectorAll("canvas").forEach((c) => millIcon(c, c.dataset.kind, +c.dataset.index));
  panel.querySelector('[data-mill="recipe-' + millRecipe + '"]')?.classList.add("chosen");
  panel.querySelector('[data-bake="recipe-' + bakingRecipe + '"]')?.classList.add("chosen");
  panel.scrollTop = 0;
}
