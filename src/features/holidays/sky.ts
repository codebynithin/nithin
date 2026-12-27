interface Flake {
  x: number;
  y: number;
  radius: number;
  speed: number;
  phase: number;
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  age: number;
  life: number;
  color: string;
}

const SNOW_COLOR = { light: '#7f9cc7', dark: '#dbeafe' } as const;
const SPARK_COLORS = {
  light: ['#d97706', '#0284c7', '#7c3aed', '#dc2626'],
  dark: ['#fbbf24', '#38bdf8', '#a78bfa', '#f87171'],
} as const;

/** One flake per this many square pixels, so phones draw far fewer than desktops. */
const AREA_PER_FLAKE = 14_000;
const MAX_FLAKES = 110;
const SPARKS_PER_BURST = 42;
const BURST_INTERVAL_SECONDS = 2.2;

const between = (min: number, max: number) => min + Math.random() * (max - min);

function createFlake(width: number, height: number): Flake {
  const radius = between(1, 3);
  return {
    x: between(0, width),
    y: between(0, height),
    radius,
    speed: 14 + radius * 12,
    phase: between(0, Math.PI * 2),
  };
}

function createBurst(width: number, height: number, colors: readonly string[]): Spark[] {
  const x = between(width * 0.1, width * 0.9);
  const y = between(height * 0.15, height * 0.55);
  const color = colors[Math.floor(Math.random() * colors.length)] ?? '#fbbf24';
  const size = between(70, 130);
  return Array.from({ length: SPARKS_PER_BURST }, (_, index) => {
    const angle = (index / SPARKS_PER_BURST) * Math.PI * 2;
    const speed = size * between(0.55, 1);
    return {
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      age: 0,
      life: between(1.2, 2),
      color,
    };
  });
}

/**
 * Animates falling snow, and optionally fireworks, on the canvas. Animation frames stop on
 * their own while the tab is hidden. Returns a function that stops it and clears the canvas.
 */
export function startSky(canvas: HTMLCanvasElement, fireworks: boolean): () => void {
  const context = canvas.getContext('2d');
  if (!context) return () => undefined;

  let width = 0;
  let height = 0;
  let flakes: Flake[] = [];
  let sparks: Spark[] = [];
  let untilBurst = 0.6;
  let previous: number | undefined;
  let frame = 0;

  const resize = () => {
    const ratio = Math.min(window.devicePixelRatio, 2);
    const nextWidth = canvas.clientWidth;
    const nextHeight = canvas.clientHeight;
    canvas.width = Math.round(nextWidth * ratio);
    canvas.height = Math.round(nextHeight * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    // Phones resize the viewport whenever the address bar moves, so keep existing flakes.
    const count = Math.min(MAX_FLAKES, Math.round((nextWidth * nextHeight) / AREA_PER_FLAKE));
    flakes = Array.from(
      { length: count },
      (_, index) => flakes[index] ?? createFlake(nextWidth, nextHeight),
    );
    width = nextWidth;
    height = nextHeight;
  };

  const drawSnow = (seconds: number, color: string) => {
    context.fillStyle = color;
    for (const flake of flakes) {
      flake.y += flake.speed * seconds;
      flake.phase += seconds * 0.8;
      if (flake.y - flake.radius > height) {
        flake.y = -flake.radius;
        flake.x = between(0, width);
      }
      context.globalAlpha = 0.25 + flake.radius * 0.18;
      context.beginPath();
      context.arc(flake.x + Math.sin(flake.phase) * 12, flake.y, flake.radius, 0, Math.PI * 2);
      context.fill();
    }
  };

  const drawFireworks = (seconds: number, colors: readonly string[]) => {
    untilBurst -= seconds;
    if (untilBurst <= 0) {
      sparks.push(...createBurst(width, height, colors));
      untilBurst = BURST_INTERVAL_SECONDS * between(0.7, 1.3);
    }
    const drag = Math.exp(-1.6 * seconds);
    context.lineWidth = 2;
    context.lineCap = 'round';
    for (const spark of sparks) {
      spark.age += seconds;
      spark.vx *= drag;
      spark.vy = spark.vy * drag + 28 * seconds;
      spark.x += spark.vx * seconds;
      spark.y += spark.vy * seconds;
      context.globalAlpha = Math.max(0, 1 - spark.age / spark.life) * 0.8;
      context.strokeStyle = spark.color;
      context.beginPath();
      context.moveTo(spark.x - spark.vx * 0.12, spark.y - spark.vy * 0.12);
      context.lineTo(spark.x, spark.y);
      context.stroke();
    }
    sparks = sparks.filter((spark) => spark.age < spark.life);
  };

  const draw = (now: number) => {
    // Cap the step so nothing jumps after the tab has been in the background.
    const seconds = Math.min((now - (previous ?? now)) / 1000, 0.05);
    previous = now;
    const theme = document.documentElement.classList.contains('dark') ? 'dark' : 'light';
    context.clearRect(0, 0, width, height);
    drawSnow(seconds, SNOW_COLOR[theme]);
    if (fireworks) drawFireworks(seconds, SPARK_COLORS[theme]);
    context.globalAlpha = 1;
    frame = requestAnimationFrame(draw);
  };

  resize();
  window.addEventListener('resize', resize);
  frame = requestAnimationFrame(draw);

  return () => {
    cancelAnimationFrame(frame);
    window.removeEventListener('resize', resize);
    context.clearRect(0, 0, width, height);
  };
}
