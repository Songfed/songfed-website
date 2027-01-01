const root = document.querySelector<HTMLElement>(".player")!;
const audio = root.querySelector("audio")!;
const button = root.querySelector<HTMLButtonElement>(".play")!;
const wave = root.querySelector<HTMLElement>(".wave")!;
const canvas = root.querySelector("canvas")!;
const now = root.querySelector<HTMLElement>(".now")!;
const comments = [...root.querySelectorAll<HTMLLIElement>(".comments li")];
const peaks = root.dataset.peaks!.split(",").map(Number);
const duration = Number(root.dataset.duration);
const BAR = 2;
const STEP = 3;

const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
let position = 0;
let pending: number | null = null;

function draw() {
  const width = wave.clientWidth;
  const height = wave.clientHeight;
  const scale = window.devicePixelRatio || 1;

  if (canvas.width !== Math.round(width * scale) || canvas.height !== Math.round(height * scale)) {
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
  }

  const ctx = canvas.getContext("2d")!;

  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  ctx.clearRect(0, 0, width, height);
  const bars = Math.floor(width / STEP);
  const base = Math.round(height * 0.7);
  const played = (position / duration) * width;

  for (let i = 0; i < bars; i++) {
    const from = Math.floor((i / bars) * peaks.length);
    const to = Math.max(from + 1, Math.floor(((i + 1) / bars) * peaks.length));
    const level = Math.max(...peaks.slice(from, to)) / 100;
    const x = i * STEP;

    ctx.fillStyle = x < played ? "#ff4a1c" : "#f4f2f0";
    ctx.globalAlpha = 1;
    const up = Math.max(2, Math.round(level * base));

    ctx.fillRect(x, base - up, BAR, up);
    ctx.globalAlpha = 0.4;
    ctx.fillRect(x, base + 1, BAR, Math.max(1, Math.round(level * (height - base - 1))));
  }

  ctx.globalAlpha = 1;
}

function render() {
  draw();
  now.textContent = clock(position);
  wave.setAttribute("aria-valuenow", String(Math.round(position)));
  wave.setAttribute("aria-valuetext", clock(position));
  const active =
    position > 0
      ? comments.findLast(
          (c) => Number(c.dataset.at) <= position && position < Number(c.dataset.at) + 4,
        )
      : undefined;

  for (const c of comments) {
    c.classList.toggle("active", c === active);
  }
}

function seek(to: number) {
  position = Math.min(duration, Math.max(0, to));

  if (audio.readyState > 0) {
    audio.currentTime = position;
  } else {
    pending = position;
  }

  render();
}

function tick() {
  if (audio.readyState > 0 && pending === null) {
    position = Math.min(duration, audio.currentTime);
  }

  render();

  if (!audio.paused) {
    requestAnimationFrame(tick);
  }
}

audio.addEventListener("loadedmetadata", () => {
  if (pending !== null) {
    audio.currentTime = pending;
    pending = null;
  }
});
audio.addEventListener("play", () => {
  root.classList.add("playing");
  button.setAttribute("aria-label", "Pause demo track");
  tick();
});
audio.addEventListener("pause", () => {
  root.classList.remove("playing");
  button.setAttribute("aria-label", "Play demo track");
});
audio.addEventListener("ended", () => seek(0));
button.addEventListener("click", () => {
  if (audio.paused) {
    void audio.play().catch(() => root.classList.remove("playing"));
  } else {
    audio.pause();
  }
});

const toTime = (e: PointerEvent) => {
  const box = wave.getBoundingClientRect();

  return ((e.clientX - box.left) / box.width) * duration;
};

wave.addEventListener("pointerdown", (e) => {
  wave.setPointerCapture(e.pointerId);
  seek(toTime(e));
});
wave.addEventListener("pointermove", (e) => {
  if (wave.hasPointerCapture(e.pointerId)) {
    seek(toTime(e));
  }
});
wave.addEventListener("keydown", (e) => {
  const to = {
    ArrowRight: position + 5,
    ArrowUp: position + 5,
    ArrowLeft: position - 5,
    ArrowDown: position - 5,
    Home: 0,
    End: duration,
  }[e.key];

  if (to !== undefined) {
    e.preventDefault();
    seek(to);
  }

  if (e.key === " " || e.key === "Enter") {
    e.preventDefault();
    button.click();
  }
});
new ResizeObserver(draw).observe(wave);
render();

// A time written elsewhere on the page plays the demo track from there.
for (const link of document.querySelectorAll<HTMLAnchorElement>("a[data-seek]")) {
  link.addEventListener("click", () => {
    seek(Number(link.dataset.seek));
    void audio.play().catch(() => root.classList.remove("playing"));
  });
}
