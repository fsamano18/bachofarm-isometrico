"use strict";
const isFarmer = () => !workshop() && !ranching;
const farmInputs = ["Semilla de trigo", "Semilla de maíz", "Plantón de fruta", "Fertilizante", "Pan"];
const farmPrices = [10, 12, 18, 26, 8];
const farmSources = ["Ciudad", "Ciudad", "Ciudad", "Molinero", "Panadero"];
const cityPrices = [20, 24, 36];
const buyers = ["Molinero", "Molinero", "Panadero"];
const farmAmounts = () => [...S.seeds, S.fertilizer, S.bread];
const farmCount = (i) => (i >= 1 && i <= 3 ? S.seeds[i - 1] : "");
const growRate = (plot) => (plot.fertilized ? 1.5 : 1);
const farmBeds = [
  [4, 7],
  [9, 11],
];
const firstBedRow = 10, lastBedRow = 13;
function inGarden(x, y) {
  return Number.isInteger(x) && Number.isInteger(y) && y >= firstBedRow && y <= lastBedRow &&
    farmBeds.some(([left, right]) => x >= left && x <= right);
}
const gardenRails = [];
const gardenEdges = new Set();
// Cada tramo se comparte entre el dibujo y la detección de cruces.
function gardenEdge(x, y, u, v) {
  const dx = u - x,
    dy = v - y;
  gardenRails.push([x + dx / 2, y + dy / 2, dx ? -1 : 1]);
  gardenEdges.add([x, y, u, v].join());
  gardenEdges.add([u, v, x, y].join());
}
for (const [left, right] of farmBeds) {
  for (let i = left; i <= right; i++) {
    if (i !== left + 1) gardenEdge(i, firstBedRow, i, firstBedRow - 1);
    gardenEdge(i, lastBedRow, i, lastBedRow + 1);
  }
  for (let j = firstBedRow; j <= lastBedRow; j++) {
    if (left !== 9 || j !== 11) gardenEdge(left, j, left - 1, j);
    if (right !== 7 || j !== 11) gardenEdge(right, j, right + 1, j);
  }
}
function gardenPass(x, y, u, v) {
  if (!isFarmer() || !onFarm()) return true;
  if (x === u || y === v) return !gardenEdges.has([x, y, u, v].join());
  return gardenPass(x, y, x, v) && gardenPass(x, v, u, v) && gardenPass(x, y, u, y) && gardenPass(u, y, u, v);
}
function sowPlot(x, y, i, enrich) {
  if (!isFarmer() || !onFarm() || !inGarden(x, y)) return false;
  const plot = S.soil[[x, y]];
  if (
    plot?.i !== -1 ||
    !Number.isInteger(i) ||
    i < 0 ||
    i > 2 ||
    S.seeds[i] < 1 ||
    (enrich && S.fertilizer < 1)
  )
    return false;
  S.seeds[i]--;
  if (enrich) S.fertilizer--;
  Object.assign(plot, { i, s: 0, progress: 0, fertilized: !!enrich });
  return true;
}
function collectPlot(a) {
  if (a.i < 0 || a.s !== 3) return false;
  S.stock[a.i]++;
  Object.assign(a, { i: -1, s: 0, progress: 0, wet: false, fertilized: false });
  progress(0);
  return true;
}
function farmTrade(place, i, n) {
  if (!isFarmer() || !Number.isInteger(i) || !Number.isInteger(n) || n < 1) return false;
  if ((place === "buy" && S.market) || (place === "nursery" && S.city && i < 3)) {
    if (i < 0 || i >= farmPrices.length || S.money < farmPrices[i] * n) return false;
    S.money -= farmPrices[i] * n;
    if (i < 3) S.seeds[i] += n;
    else if (i === 3) S.fertilizer += n;
    else S.bread += n;
    return true;
  }
  if (!(S.market && ["sell", "goods"].includes(place)) && !(S.city && place === "surplus")) return false;
  if (i < -1 || i > 2 || (i >= 0 && S.stock[i] < n)) return false;
  const prices = place === "sell" ? sell : cityPrices;
  let sold = 0;
  S.stock.forEach((amount, j) => {
    const qty = i === -1 ? amount : i === j ? n : 0;
    S.money += qty * prices[j];
    S.stock[j] -= qty;
    sold += qty;
  });
  if (sold) progress(2, sold);
  return sold > 0;
}
