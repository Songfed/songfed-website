// Converts the track of the home page player and draws its waveform.
// Run with: npm run music -- path/to/original.mp3   (needs ffmpeg)
// The track, its artist and its license are named in src/components/Player.astro.
import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";

const [source] = process.argv.slice(2);

if (!source) {
  throw new Error("Usage: npm run music -- path/to/original.mp3");
}

const ffmpeg = (...args) =>
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", source, "-map", "0:a:0", ...args], {
    maxBuffer: 1024 ** 3,
  });

// The tags stay in the file: they name the artist and the license.
ffmpeg("-b:a", "128k", "public/music.mp3");

const rate = 11025;
const raw = ffmpeg("-ac", "1", "-ar", String(rate), "-f", "f32le", "-");
const samples = new Float32Array(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length));
const count = 480;
const step = Math.floor(samples.length / count);
const levels = Array.from({ length: count }, (_, i) => {
  const part = samples.subarray(i * step, (i + 1) * step);

  return Math.sqrt(part.reduce((sum, v) => sum + v * v, 0) / step);
});
const top = Math.max(...levels);

writeFileSync(
  "src/lib/music.json",
  JSON.stringify({
    duration: Math.round((samples.length / rate) * 10) / 10,
    peaks: levels.map((level) => Math.round((level / top) * 100)),
  }),
);
