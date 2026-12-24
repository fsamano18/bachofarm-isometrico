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
    farmInputs,
    ["Alimento animal", "Pan"],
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
  const edited = new Set();
  function trackChange(i) {
    edited.add(i);
    status.textContent = "Sin guardar · " + Array.from(edited, j => role.options[j].text).join(", ");
  }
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
        trackChange(i);
      };
      label.append(input);
      fields.append(label);
    });
    if (reset) trackChange(i);
  }
  $("admin").onclick = () => {
    drafts.clear();
    edited.clear();
    status.textContent = "";
    showRole();
    panel.showModal();
    panel.scrollTop = 0;
  };
  $("closeAdmin").onclick = () => panel.close();
  role.onchange = () => showRole();
  $("defaults").onclick = () => showRole(true);
  $("settings").onsubmit = (e) => {
    e.preventDefault();
    if (!edited.size) {
      status.textContent = "No hay cambios pendientes.";
      return;
    }
    // Validar también los roles que ya no están visibles antes de escribir.
    for (const i of edited) {
      const invalid = drafts.get(i).findIndex(v => v === "" || !validQuantity(Number(v)));
      if (invalid !== -1) {
        role.selectedIndex = i;
        showRole();
        const input = fields.querySelectorAll("input")[invalid];
        input.focus();
        input.reportValidity();
        return;
      }
    }
    const saved = [];
    try {
      for (const i of edited) {
        localStorage.setItem(inventoryKey(i), JSON.stringify(drafts.get(i).map(Number)));
        saved.push(role.options[i].text);
        edited.delete(i);
      }
      status.textContent = "Guardado · " + saved.join(", ");
    } catch {
      status.textContent = "No se pudo guardar · " + Array.from(edited, i => role.options[i].text).join(", ");
    }
  };
}
