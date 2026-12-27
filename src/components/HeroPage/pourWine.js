// The way into the site: a ribbon of wine drops from the top of the window,
// spreads at the bottom, fills the window in soft waves, then goes down again.
// Flat colours, one shape in three tones that follow each other.
// onFull is called while nothing else can be seen, so that the page can change
// behind it.

const TONES = ['#c2475c', '#9f2032', '#6b1226']; // from the first to arrive to the last
const LAG = 0.12; // seconds between two tones
const FALL = 0.55;
const FILL = 1.6;
const LEAVE = 1.15;

const progress = (time, length) => Math.min(1, Math.max(0, time / length));
const inOut = (x) => x * x * (3 - 2 * x);
const out = (x) => 1 - (1 - x) ** 3;

const pourWine = (onFull) => {
  const canvas = document.createElement('canvas');
  canvas.className = 'hero-wine';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.append(canvas);

  const { width, height } = canvas.getBoundingClientRect();
  const sharp = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(width * sharp);
  canvas.height = Math.round(height * sharp);
  const context = canvas.getContext('2d');
  context.scale(sharp, sharp);

  const swell = Math.min(44, height * 0.042);
  const ribbon = Math.min(150, Math.max(46, width * 0.11)); // half its width
  const beyond = swell * 1.6; // out of the window, waves included

  const wave = (x, time) => swell * (
    Math.sin((x / width) * 4.6 - time * 4.8) + 0.4 * Math.sin((x / width) * 8.3 + time * 3.6)
  );

  const fill = (points, tone) => {
    context.beginPath();
    points.forEach(([x, y]) => context.lineTo(x, y));
    context.closePath();
    context.fillStyle = tone;
    context.fill();
  };

  // The ribbon, then the ribbon and the wine it stands in
  const pour = (time, tone) => {
    if (time <= 0) return;

    const falling = progress(time, FALL) ** 1.8;
    const since = time - FALL;
    // It gathers speed, and is still moving when the window is full
    const level = height + swell - progress(since, FILL) ** 1.5 * (height + swell + beyond);
    const spread = out(progress(since, 0.75));
    const reach = spread * width * 0.62; // how far the foot of the ribbon goes
    const foot = spread * Math.min(height * 0.34, width * 0.5);
    const tip = falling * (height + ribbon);
    const end = since > 0 ? level : tip;
    const sides = [];

    for (let step = 0; step <= 160; step += 1) {
      // more points towards the end, where it is round
      const y = -beyond + (end + beyond) * out(step / 160);
      const above = end - y;
      const low = Math.max(0, y / height);
      const sway = Math.sin(low * 4.4 - time * 5) * ribbon * (0.16 + 0.42 * low);
      let half = ribbon * (1.15 - 0.34 * low + 0.12 * Math.sin(low * 7 - time * 9) + 0.5 * progress(since, FILL));
      let down = 0;

      if (since <= 0) {
        half *= Math.sqrt(1 - (1 - Math.min(1, above / (ribbon * 1.6))) ** 2);
      } else if (above < foot) {
        const near = 1 - above / foot;
        half += reach * (1 - Math.sqrt(1 - near ** 2.6));
        down = near ** 2 * spread;
      }

      sides.push([width / 2 + sway * (1 - down), y, half, down]);
    }

    const edge = (side) => sides.map(([middle, y, half, down]) => {
      const x = middle + side * half;
      return [x, y + wave(x, time) * down];
    });
    const left = edge(-1);
    const right = edge(1).reverse();

    // Below the surface, everything is wine
    fill(since > 0 ? [...left, [-width, height + beyond], [2 * width, height + beyond], ...right] : [...left, ...right], tone);
  };

  const leave = (time, tone) => {
    const level = -beyond + inOut(progress(time, LEAVE)) * (height + 2 * beyond);
    const surface = [];

    for (let x = 0; x <= width + 8; x += 8) surface.push([x, level + wave(x, time + 1)]);
    fill([...surface, [width + 8, height + 3 * beyond], [0, height + 3 * beyond]], tone);
  };

  const last = LAG * (TONES.length - 1);
  const full = FALL + FILL + last;
  const total = full + LEAVE + last;
  let time = 0;
  let previous = null;
  let changed = false;

  const frame = (now) => {
    // At most 50 ms at a time: after a hiccup it goes on from where it was
    time += previous === null ? 0 : Math.min(0.05, (now - previous) / 1000);
    previous = now;
    context.clearRect(0, 0, width, height);

    if (time < full) {
      TONES.forEach((tone, index) => pour(time - index * LAG, tone));
    } else {
      // The darkest one, in front, leaves first
      TONES.forEach((tone, index) => leave(time - full - (TONES.length - 1 - index) * LAG, tone));
    }

    document.documentElement.classList.toggle('wine-full', time > FALL + 0.15 && time < full + 0.2);

    if (time >= full && !changed) {
      changed = true;
      onFull();
    }

    if (time < total) {
      requestAnimationFrame(frame);
    } else {
      canvas.remove();
    }
  };

  requestAnimationFrame(frame);
};

export default pourWine;
