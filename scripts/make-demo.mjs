// Composes the short demo track on the home page, then writes the MP3 and its waveform.
// Run with: npm run demo   (needs ffmpeg)
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const rate = 44100;
const bpm = 104;
const beat = 60 / bpm;
const bars = 20;
const length = bars * 4 * beat + 2;
const n = Math.floor(length * rate);
const L = new Float32Array(n);
const R = new Float32Array(n);
const hz = (m) => 440 * 2 ** ((m - 69) / 12);
let seed = 7;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1;

function add(at, dur, pan, fn) {
  const s = Math.floor(at * rate);
  const e = Math.min(n, s + Math.floor(dur * rate));
  for (let i = s; i < e; i++) {
    const v = fn((i - s) / rate);
    L[i] += v * (1 - pan);
    R[i] += v * (1 + pan);
  }
}
const chords = [
  [45, 60, 64, 67],
  [41, 57, 60, 64],
  [48, 55, 64, 67],
  [43, 59, 62, 69],
];
for (let b = 0; b < bars; b++) {
  const t = b * 4 * beat;
  const c = chords[b % 4];
  const out = b >= 18;
  const drums = b >= 4 && !out && b !== 11;
  const full = b >= 8 && !out;
  for (const [k, m] of c.slice(1).entries()) {
    const f = hz(m);
    const gain = full ? 0.055 : 0.04;
    const d = 4 * beat + 0.5;
    add(
      t,
      d,
      (k - 1) * 0.5,
      (x) =>
        gain *
        Math.min(1, x * 3) *
        Math.min(1, (d - x) * 2) *
        (Math.sin(6.283 * f * x) +
          0.5 * Math.sin(6.283 * f * 1.004 * x) +
          0.25 * Math.sin(6.283 * f * 2 * x)),
    );
  }
  if (b >= 2 && !out)
    for (let s = 0; s < 8; s++) {
      const f = hz(c[1 + ((s * 2 + b) % 3)] + 12);
      add(
        t + (s * beat) / 2,
        0.5,
        s % 2 ? 0.4 : -0.4,
        (x) => 0.11 * Math.exp(-x * 9) * (Math.sin(6.283 * f * x) + 0.3 * Math.sin(12.566 * f * x)),
      );
    }
  if (full)
    for (const s of [0, 1.5, 2.5, 3]) {
      const f = hz(c[0]);
      add(
        t + s * beat,
        0.45,
        0,
        (x) =>
          0.24 * Math.min(1, x * 200) * Math.exp(-x * 4) * Math.tanh(2 * Math.sin(6.283 * f * x)),
      );
    }
  if (drums)
    for (let s = 0; s < 4; s++) {
      add(
        t + s * beat,
        0.3,
        0,
        (x) => 0.5 * Math.exp(-x * 13) * Math.sin(6.283 * (48 * x + 5 * (1 - Math.exp(-x * 30)))),
      );
      add(t + (s + 0.5) * beat, 0.06, 0.2, (x) => 0.07 * Math.exp(-x * 70) * rnd());
      if (s % 2) add(t + s * beat, 0.2, -0.1, (x) => 0.16 * Math.exp(-x * 22) * rnd());
    }
}
let max = 0;
for (let i = 0; i < n; i++) max = Math.max(max, Math.abs(L[i]), Math.abs(R[i]));
const wav = Buffer.alloc(44 + n * 4);
wav.write("RIFF", 0);
wav.writeUInt32LE(36 + n * 4, 4);
wav.write("WAVEfmt ", 8);
wav.writeUInt32LE(16, 16);
wav.writeUInt16LE(1, 20);
wav.writeUInt16LE(2, 22);
wav.writeUInt32LE(rate, 24);
wav.writeUInt32LE(rate * 4, 28);
wav.writeUInt16LE(4, 32);
wav.writeUInt16LE(16, 34);
wav.write("data", 36);
wav.writeUInt32LE(n * 4, 40);
for (let i = 0; i < n; i++) {
  wav.writeInt16LE(Math.round((L[i] / max) * 29000), 44 + i * 4);
  wav.writeInt16LE(Math.round((R[i] / max) * 29000), 46 + i * 4);
}
const count = 480;
const step = Math.floor(n / count);
const peaks = [];
for (let p = 0; p < count; p++) {
  let sum = 0;
  let top = 0;
  for (let i = p * step; i < (p + 1) * step; i++) {
    const v = Math.abs(L[i] + R[i]) / 2 / max;
    sum += v * v;
    top = Math.max(top, v);
  }
  peaks.push(0.6 * top + 0.4 * Math.sqrt(sum / step) * 1.6);
}
const top = Math.max(...peaks);
const dir = mkdtempSync(join(tmpdir(), "demo-"));
writeFileSync(join(dir, "demo.wav"), wav);
execFileSync("ffmpeg", [
  "-y",
  "-loglevel",
  "error",
  "-i",
  join(dir, "demo.wav"),
  "-b:a",
  "96k",
  "-map_metadata",
  "-1",
  "public/demo.mp3",
]);
rmSync(dir, { recursive: true });
writeFileSync(
  "src/lib/demo.json",
  JSON.stringify({
    duration: Math.round(length * 10) / 10,
    peaks: peaks.map((p) => Math.round((p / top) * 100)),
  }),
);
console.log(`demo.mp3 is ${length.toFixed(1)} s`);
