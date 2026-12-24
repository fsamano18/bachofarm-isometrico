"use strict";
function updateBakeryBar(bar) {
  const b = S.bakery.batch;
  const next = !b ? 0 : b.stage === "cool" ? 2 : b.stage === "dough" || !b.left ? 1 : b.fueled ? -1 : 3;
  [...bar.children].forEach((button, i) => {
    button.classList.toggle("chosen", tool === i);
    button.classList.toggle("ready", next === i);
    button.setAttribute("aria-pressed", tool === i);
    button.lastChild.textContent = next === i && b ? (i === 2 ? pastries[b.i].yield : "!") : "";
  });
}
function bakeryCommand(command) {
  const [op, id] = command.split("-");
  if (op === "recipe") {
    bakingRecipe = +id;
    modal("production");
  } else {
    modal("");
    if (op === "start") useBakingTool(0, +id);
    else useBakingTool(+id);
  }
}
function foodMenu() {
  const rows = pastries.map((item, i) => {
    if ((milling || isFarmer()) && i === 0) return "";
    const disabled = (baking ? !S.stock[i] : S.money < item.price) || (!i && S.e >= 100);
    return `<div class="mill-item"><span>${item.name}<small>${item.benefit}</small></span>
      <button data-eat="${i}" ${disabled ? "disabled" : ""}>${baking ? "Comer" : "Comer · $" + item.price}</button></div>`;
  });
  return (
    "<h3>Panadería · Consumo inmediato</h3>" +
    rows.join("") +
    "<small>La repostería duplica la velocidad mientras quede tiempo extra. Reserva · " +
    Math.ceil(S.bonusSeconds || 0) +
    " s</small>"
  );
}
function bakeryBody(m, image) {
  const { batch: b, inputs } = S.bakery;
  const button = (cmd, label, disabled = false) =>
    `<button data-bake="${cmd}" ${disabled ? "disabled" : ""}>${label}</button>`;
  const status =
    b &&
    (b.stage === "dough"
      ? "Masa preparada"
      : b.stage === "cool"
        ? "En el mostrador"
        : b.left
          ? Math.ceil(b.left) + " s de horno"
          : "Listo para sacar");
  if (m === "production") {
    if (b) {
      const r = pastries[b.i];
      return (
        `<h3>${image("output", b.i)} ${r.name} ×${r.yield}</h3><p>${status}</p>` +
        (b.stage === "cool"
          ? button("go-2", "Recoger con la cesta")
          : b.stage === "dough"
            ? button("go-1", "Cargar el horno")
            : !b.left
              ? button("go-1", "Sacar con la pala")
              : button("go-3", b.fueled ? "Leña añadida" : "Añadir leña · −4 s", b.fueled) +
                "<p>Cierra para continuar el horneado.</p>")
      );
    }
    const r = pastries[bakingRecipe];
    let html =
      '<div class="mill-recipes">' +
      pastries.map((item, i) => button("recipe-" + i, image("output", i) + item.name)).join("") +
      "</div>";
    html += `<h3>${r.name} ×${r.yield} · ${r.time} s</h3>Disponible / necesario`;
    r.need.forEach((n, i) => {
      if (n)
        html += `<div class="mill-item">${image("input", i)}<span>${ingredients[i].name}</span>
        <strong class="${inputs[i] < n ? "missing" : ""}">${inputs[i]} / ${n}</strong></div>`;
    });
    html += "<p>" + r.benefit + " · " + r.price + " de oro por unidad</p>";
    html += button("start-" + bakingRecipe, "Amasar · −10 de alimentación", !canKnead(bakingRecipe));
    if (!canKnead(bakingRecipe))
      html +=
        S.e < 10
          ? '<button data-m="shed">Comer en la bodega</button>'
          : '<button data-m="trip">Comprar ingredientes</button>';
    return html;
  }
  let html = "";
  for (const [label, kind, list, stock] of [
    ["Ingredientes", "input", ingredients, inputs],
    ["Productos terminados", "output", pastries, S.stock],
  ]) {
    html +=
      `<h3>${label}</h3><div class="mill-stock ${kind}">` +
      list
        .map((item, i) => `<div>${image(kind, i)}<b>×${stock[i]}</b><small>${item.name}</small></div>`)
        .join("") +
      "</div>";
  }
  html += b
    ? "<p>" + pastries[b.i].name + " · " + status + "</p>"
    : "<p>Mezcla con el cuenco, hornea con la pala y recoge con la cesta.</p>";
  if (m === "desk") html += dailyTasks();
  return (
    html +
    '<div class="tabs">' +
    (onFarm() ? '<button data-m="production">Hornear</button>' : "") +
    '<button data-m="trip">Mercado</button></div>' +
    foodMenu()
  );
}
