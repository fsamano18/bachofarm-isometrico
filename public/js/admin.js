"use strict";
{
  const previous = g;
  g = ctx($("playerName").querySelector("canvas"));
  stamp(farmer(0, 0, 0, false), 16, 34);
  g = ctx($("admin").querySelector("canvas"));
  for (let i = 0; i < 8; i++) {
    const angle = (i * PI) / 4;
    box(9 + 8 * cos(angle), 9 + 8 * sin(angle), 5, 5, 6);
  }
  for (const [r, color] of [
    [8, 1],
    [7, 6],
    [5, 5],
    [4, 1],
    [3, 24],
  ])
    oval(11, 11, r, r, color);
  g = previous;

  const panel = $("adminPanel"),
    role = $("adminRole"),
    fields = $("quantities"),
    status = $("adminStatus");
  const inputs = [
    crops.map((n) => "Semillas de " + n.toLowerCase()),
    ["Grano", "Heno"],
    supplies.map((item) => item.name),
    ingredients.map((item) => item.name),
  ];
  const outputs = [
    crops,
    productNames,
    recipes.map((item) => item.name),
    pastries.map((item) => item.name),
  ];
  const drafts = new Map();
  function showRole(reset = false) {
    const i = role.selectedIndex;
    if (reset || !drafts.has(i)) drafts.set(i, startingInventory(i, reset));
    const values = drafts.get(i);
    fields.replaceChildren();
    const labels = ["Oro inicial", ...inputs[i], ...outputs[i]];
    labels.forEach((text, j) => {
      if (j === 1 || j === 1 + inputs[i].length) {
        const heading = document.createElement("h3");
        heading.textContent = j === 1 ? "Insumos" : "Productos en bodega";
        fields.append(heading);
      }
      const label = document.createElement("label");
      label.textContent = text;
      const input = document.createElement("input");
      Object.assign(input, {
        type: "number",
        inputMode: "numeric",
        min: "0",
        max: "999999",
        step: "1",
        required: true,
        value: values[j],
      });
      input.oninput = () => {
        values[j] = input.value;
        status.textContent = "";
      };
      label.append(input);
      fields.append(label);
    });
    status.textContent = reset
      ? "Pulsa Guardar para aplicar los valores originales."
      : "";
  }
  $("admin").onclick = () => {
    drafts.clear();
    showRole();
    panel.showModal();
    panel.scrollTop = 0;
  };
  $("closeAdmin").onclick = () => panel.close();
  role.onchange = () => showRole();
  $("defaults").onclick = () => showRole(true);
  $("settings").onsubmit = (e) => {
    e.preventDefault();
    const i = role.selectedIndex;
    try {
      localStorage.setItem(
        settingsKey + "-" + i,
        JSON.stringify(drafts.get(i).map(Number)),
      );
      status.textContent = "Guardado para " + role.value + ".";
    } catch {
      status.textContent = "No se pudo guardar en este navegador.";
    }
  };
}
