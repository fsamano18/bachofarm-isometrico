"use strict";

// Fondo en coordenadas del mundo. No añade casillas, colisiones ni destinos.
const landscapeChunks = new Map();
const chunkSize = 320;

function countryRoad(i, j, drive) {
  return (j > 16 && i >= drive && i <= drive + 1) || (i > 16 && j >= 9 && j <= 10);
}

// La misma posición produce los mismos detalles incluso en dos bloques contiguos.
function fieldNoise(x, y) {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return (n ^ (n >>> 16)) >>> 0;
}

function riverBank(x) {
  return -99 + R(33 * sin(x / 143) + 16 * cos(x / 67) + 3 * sin(x / 19));
}

function paintCountryside(left, top, drive) {
  const right = left + chunkSize,
    bottom = top + chunkSize;
  rect(left, top, chunkSize, chunkSize, 14);
  const shrubs = [];
  for (let y = top - 20; y <= bottom + 80; y += 10) {
    for (let x = left - 40 + (y % 20 ? 20 : 0); x <= right + 40; x += 40) {
      const i = y / 20 + x / 40,
        j = y / 20 - x / 40;
      const n = fieldNoise(x, y);
      const district = (S.market || S.city) && i >= -5 && j >= -5 && i <= 26 && j <= 26;
      const path = countryRoad(i, j, drive);
      stamp(tile(path ? "path" : "grass", n % 23), x, y);
      if (path || (i >= 1 && i <= 16 && j >= 1 && j <= 16)) continue;

      if (district && (i < 1 || j < 1 || i >= 18 || j >= 18)) continue;

      const u = x + ((n >>> 8) % 13) - 6,
        v = y + ((n >>> 16) % 7) - 3;
      const density = sin(u / 61 + v / 81) + cos(v / 45 - u / 93) + sin(u / 32 - v / 39) * 0.45;
      const edge = max(1 - i, i - 16, 1 - j, j - 16);
      const bank = v - riverBank(u);
      if (bank < 10 && bank > -57) continue;
      // Las copas se extienden hacia arriba hasta cuatro casillas.
      const besideRoad = (j > 16 && i >= drive - 1 && i <= drive + 5) || (i > 16 && j >= 8 && j <= 14);
      const tall = !besideRoad && n % 100 < 12 + density * 12 && edge > (v > 170 ? 4 : 1);
      if (tall || n % 12 === 0) {
        const kind = tall ? ((n >>> 9) % 3 ? "pine" : "oak") : "bush";
        shrubs.push([u, v, kind, (n >>> 20) % 3]);
      } else if (n % 29 === 0) shrubs.push([u, v, "rock", 0]);
    }
  }
  if (top < -40 && bottom > -220) {
    for (let x = left; x < right; x++) {
      const y = riverBank(x),
        h = 36 + R(7 * cos(x / 49));
      const n = fieldNoise(x, 31);
      rect(x, y - h - 4, 1, h + 9, 13);
      rect(x, y - h - 2, 1, h + 4, 41);
      rect(x, y - h, 1, h, 27);
      rect(x, y - h + 3, 1, h - 6, 26);
      rect(x, y - h + 6, 1, h - 12, 25);
      if (n % 17 === 0) rect(x, y - 5 - (n % (h - 10)), 1, 1, 28);
    }
    for (let x = left - 16; x < right; x += 8) {
      const n = fieldNoise(x, 42);
      if (n % 3) rect(x, riverBank(x) - 7 - (n % 17), 3 + (n % 7), 1, n % 4 ? 26 : 28);
    }
  }
  for (const [x, y, kind, variant] of shrubs) {
    if (kind === "pine" || kind === "oak") oval(x + 7, y + 2, 19, 6, "#31513442");
    stamp(kind === "rock" ? prop("rock", false) : flora(kind, variant), x, y);
  }
}

function countryside(z) {
  const drive = S.city ? 2 : S.market || !workshop() ? 1 : millDrive;
  const left = -cx / z,
    top = 170 - cy / z;
  const oldSeed = seed;
  for (let y = floor(top / chunkSize) * chunkSize; y < top + H / z; y += chunkSize) {
    for (let x = floor(left / chunkSize) * chunkSize; x < left + W / z; x += chunkSize) {
      const id = [S.market ? "market" : drive, x, y].join();
      let c = landscapeChunks.get(id);
      if (!c) {
        c = document.createElement("canvas");
        c.width = c.height = chunkSize;
        const prev = g;
        g = ctx(c);
        g.translate(-x, -y);
        paintCountryside(x, y, drive);
        g = prev;
      } else landscapeChunks.delete(id);
      landscapeChunks.set(id, c);
      g.drawImage(c, x, y);
    }
  }
  if (S.market || S.city) drawDistrict();
  seed = oldSeed;
  // Mantener a lo sumo 48 bloques o una pantalla en dispositivos panorámicos.
  const capacity = max(48, (Math.ceil(W / z / chunkSize) + 1) * (Math.ceil(H / z / chunkSize) + 1));
  while (landscapeChunks.size > capacity) landscapeChunks.delete(landscapeChunks.keys().next().value);
}

// Estas manzanas solo se dibujan en el fondo. No forman parte del mapa transitable.
function drawDistrict() {
  const cityView = S.city;
  const sites = cityView ? cityOutskirts : marketOutskirts;
  const lit = night();
  for (const [i, j, variant] of sites) {
    const [x,y] = iso(i,j);
    const flip = i < 0 || j > 16;
    const art = cityView ? neighborhoodHouse(variant,lit) : outerStall(variant,lit);
    stamp(art,x,y,flip);
  }
}
