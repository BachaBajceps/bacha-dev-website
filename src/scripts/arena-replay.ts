type Unit = [id: number, side: 1 | 2, x: number, y: number, hp: number];
type Frame = [tick: number, flagOwners: (0 | 1 | 2)[], units: Unit[]];
type Replay = {
  step: number;
  transform: { left: number; top: number; cell: number; cellY: number };
  flags: [x: number, y: number][];
  frames: Frame[];
};

const palette = ['#86c5ad', '#a6f5b1', '#f9b866'];
const ticksPerSecond = 20;

async function initReplay(figure: HTMLElement) {
  const picture = figure.querySelector('.arena-picture');
  const canvas = picture?.querySelector('canvas');
  const ctx = canvas?.getContext('2d');
  const button = figure.querySelector<HTMLButtonElement>('[data-replay-toggle]');
  const tickLabel = figure.querySelector('[data-replay-tick]');
  const { replayUrl, terrainUrl } = figure.dataset;
  if (!picture || !canvas || !ctx || !button || !tickLabel || !replayUrl || !terrainUrl) return;

  const terrain = new Image();
  terrain.src = terrainUrl;
  const [replay] = await Promise.all([
    fetch(replayUrl).then(async response => {
      if (!response.ok) throw new Error('Replay unavailable');
      return await response.json() as Replay;
    }),
    terrain.decode(),
  ]);
  if (!replay.frames.length || replay.step <= 0) return;
  const { left, top, cell, cellY } = replay.transform;
  const xAt = (x: number) => Math.round(left + (x + .5) * cell);
  const yAt = (y: number) => Math.round(top + (y + .5) * cellY);
  const hasReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let playing = !hasReducedMotion.matches;
  let inView = false;
  let current = 0;
  let timer: number | undefined;

  const drawFrame = () => {
    const context = ctx;
    const [tick, flagOwners, units] = replay.frames[current];
    context.drawImage(terrain, 0, 0);
    for (let sample = Math.max(0, current - 8); sample < current; sample += 2) {
      context.globalAlpha = .14 + .035 * (8 - (current - sample));
      for (const [, side, x, y] of replay.frames[sample][2]) {
        context.fillStyle = palette[side];
        context.fillRect(xAt(x) - 1, yAt(y) - 1, 2, 2);
      }
    }
    context.globalAlpha = 1;
    replay.flags.forEach(([x, y], i) => {
      const u = xAt(x), v = yAt(y), owner = flagOwners[i];
      context.strokeStyle = context.fillStyle = palette[owner];
      context.globalAlpha = .52;
      context.strokeRect(u - 8.5, v - 8.5, 17, 17);
      context.globalAlpha = .9;
      context.beginPath();
      context.moveTo(u, v - 5);
      context.lineTo(u + 6, v);
      context.lineTo(u, v + 5);
      context.lineTo(u - 6, v);
      context.closePath();
      if (owner) context.fill();
      else context.stroke();
    });
    context.globalAlpha = 1;
    for (const [, side, x, y, hp] of units) {
      const u = xAt(x), v = yAt(y);
      context.fillStyle = '#08181a';
      context.fillRect(u - 3, v - 3, 7, 7);
      context.strokeStyle = context.fillStyle = palette[side];
      context.strokeRect(u - 3.5, v - 3.5, 7, 7);
      context.fillRect(u, v, 2, 2);
      if (hp > 100 && hp < 800) context.fillRect(u - 2, v + 5, 4, 1);
    }
    tickLabel.textContent = String(tick);
    canvas.hidden = false;
  };

  function syncTimer() {
    if (!playing || !inView || document.hidden) {
      window.clearInterval(timer);
      timer = undefined;
      return;
    }
    if (timer !== undefined) return;
    drawFrame();
    timer = window.setInterval(() => {
      current = (current + 1) % replay.frames.length;
      drawFrame();
    }, 1000 * replay.step / ticksPerSecond);
  }

  const syncButton = () => {
    button.textContent = playing ? 'Pause' : 'Play';
    button.setAttribute('aria-label', playing ? 'Pause replay' : 'Play replay');
    syncTimer();
  };

  button.hidden = false;
  button.addEventListener('click', () => {
    playing = !playing;
    syncButton();
  });
  hasReducedMotion.addEventListener('change', event => {
    if (!event.matches) return;
    playing = false;
    syncButton();
  });
  document.addEventListener('visibilitychange', syncTimer);
  new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    syncTimer();
  }, { threshold: .12 }).observe(picture);
  syncButton();
}

const figure = document.querySelector<HTMLElement>('[data-arena-replay]');
if (figure) {
  // The poster stays visible if either asset fails to load.
  initReplay(figure).catch(() => {});
}
