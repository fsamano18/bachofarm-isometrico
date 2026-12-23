"use strict";
let audio;
function unlock() {
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    if (audio.state === "suspended") audio.resume();
  } catch {}
}
document.addEventListener("pointerdown", unlock);
document.addEventListener("keydown", unlock);
const notes = {
  step: [95],
  cluck: [510, 760, 490],
  moo: [123, 110, 98, 98, 110],
  dig: [160, 70],
  plant: [350, 530],
  water: [700, 550, 400],
  fill: [330, 440, 550, 660],
  pick: [490, 655, 980],
  coin: [988, 1319],
  error: [170, 110],
  morning: [523, 659, 784, 1046],
  door: [220, 130],
  close: [147, 90],
  page: [450, 340],
  meal: [330, 392, 494, 660],
  car: [110, 65],
  engine: [70, 55, 85, 70],
  horn: [370, 0, 370],
  go: [80, 120, 160, 220],
  brake: [420, 300, 150],
  sleep: [392, 330, 262],
};
function sound(k) {
  if (!audio || S.mute) return;
  let noisy = ["water", "dig", "step", "page", "brake", "car", "engine"].includes(k);
  notes[k].forEach((f, i) => {
    if (!f) return;
    let a = audio,
      n = a.currentTime + i * (k === "horn" ? 0.14 : 0.085),
      gain = a.createGain(),
      o = a.createOscillator(),
      d = k === "step" ? 0.055 : k === "go" ? 0.35 : 0.15;
    o.type = noisy ? "triangle" : "square";
    o.frequency.setValueAtTime(f, n);
    if (k === "go") o.frequency.linearRampToValueAtTime(f * 1.6, n + d);
    gain.gain.setValueAtTime(k === "step" ? 0.025 : 0.052, n);
    gain.gain.exponentialRampToValueAtTime(0.0001, n + d);
    gain.connect(a.destination);
    o.connect(gain);
    o.start(n);
    o.stop(n + d);
    if (noisy) {
      let s = a.createBufferSource(),
        b = a.createBuffer(1, floor(a.sampleRate * d), a.sampleRate),
        data = b.getChannelData(0);
      for (let j = 0; j < data.length; j++) data[j] = Math.random() * 2 - 1;
      s.buffer = b;
      let filter = a.createBiquadFilter();
      filter.frequency.value = f * 5;
      s.connect(filter);
      filter.connect(gain);
      s.start(n);
    }
  });
}
function speaker() {
  let prev = g;
  g = ctx($("speaker"));
  g.clearRect(0, 0, 28, 26);
  rect(3, 10, 6, 8, 1);
  poly(1, 8, 10, 15, 4, 15, 23, 8, 17);
  if (S.mute) {
    line(18, 10, 24, 16, 17, 2);
    line(18, 16, 24, 10, 17, 2);
  } else
    for (let i of [0, 4]) {
      line(17 + i, 9 - i / 2, 19 + i, 12, 1, 2);
      line(19 + i, 13, 17 + i, 16 + i / 2, 1, 2);
    }
  g = prev;
}
speaker();
$("sound").onclick = () => {
  soundChanged = true;
  S.mute = !S.mute;
  speaker();
  sound("plant");
  save();
};
