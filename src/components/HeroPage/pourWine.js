// Red wine poured from the top of the window: it hits the bottom, fills the
// window, then drains away. onFull is called while nothing else can be seen,
// so that the page can change behind it.

const FALL = 0.42; // seconds: the pour reaches the bottom
const FILL = 1.35;
const HOLD = 0.2;
const DRAIN = 0.75;
const STEP = 1 / 120;
const COLUMN = 8; // the surface: one height every 8 pixels
const SPLASH = 90; // room above the window for the waves

const ease = (x) => (x < 0.5 ? 2 * x * x : 1 - ((2 - 2 * x) ** 2) / 2);
const progress = (time, start, length) => Math.min(1, Math.max(0, (time - start) / length));

const pourWine = (onFull) => {
  const canvas = document.createElement('canvas');
  canvas.className = 'hero-wine';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.append(canvas);

  const { width, height } = canvas.getBoundingClientRect();
  const scale = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);

  const context = canvas.getContext('2d');
  context.scale(scale, scale);

  const wine = context.createLinearGradient(0, 0, 0, height);
  wine.addColorStop(0, '#8c1833');
  wine.addColorStop(0.45, '#640d25');
  wine.addColorStop(1, '#2c040e');

  const center = width / 2;
  const thickness = Math.min(38, Math.max(18, width * 0.04));
  const pour = context.createLinearGradient(center - thickness / 2, 0, center + thickness / 2, 0);
  pour.addColorStop(0, '#45071a');
  pour.addColorStop(0.28, '#7d1230');
  pour.addColorStop(0.36, '#c4506c');
  pour.addColorStop(0.46, '#7d1230');
  pour.addColorStop(1, '#3a0514');

  const count = Math.ceil(width / COLUMN) + 2;
  const wave = new Float32Array(count);
  const speed = new Float32Array(count);
  const middle = Math.round(center / COLUMN);
  const reach = Math.max(2, Math.round(thickness / COLUMN));
  let drops = [];

  const splash = (amount, force, y) => {
    for (let index = 0; index < amount; index += 1) {
      const angle = (Math.random() - 0.5) * 2.2;
      const push = force * (0.35 + Math.random() * 0.65);
      drops.push({
        x: center + (Math.random() - 0.5) * thickness,
        y,
        dx: Math.sin(angle) * push,
        dy: -Math.cos(angle) * push,
        size: 1.5 + Math.random() ** 2 * thickness * 0.24,
      });
    }
  };

  // The surface is a row of springs, each one pulling on its neighbours
  const move = (time, pouring, surface) => {
    if (pouring) {
      for (let index = -reach; index <= reach; index += 1) {
        const strength = Math.cos((index / reach) * (Math.PI / 2));
        speed[middle + index] -= strength * (4200 + 3000 * Math.sin(time * 19) + 2200 * Math.random()) * STEP;
      }
    }

    for (let index = 0; index < count; index += 1) {
      const left = wave[Math.max(0, index - 1)];
      const right = wave[Math.min(count - 1, index + 1)];
      speed[index] += ((left + right - 2 * wave[index]) * 5200 - wave[index] * 26 - speed[index] * 1.6) * STEP;
    }

    for (let index = 0; index < count; index += 1) {
      wave[index] = Math.max(-SPLASH, Math.min(SPLASH, wave[index] + speed[index] * STEP));
    }

    drops.forEach((drop) => {
      drop.dy += 2300 * STEP;
      drop.x += drop.dx * STEP;
      drop.y += drop.dy * STEP;
    });
    drops = drops.filter((drop) => drop.dy < 0 || drop.y < surface);
  };

  // On top of the ripples, the whole surface swings from side to side, as in a
  // glass, calming down with time
  const heightAt = (index, time) => {
    const x = index / count;
    const swing = Math.min(1, Math.max(0, (time - FALL) * 3)) * Math.min(30, height * 0.032);
    return wave[index] + swing * (Math.sin(x * Math.PI * 2 - time * 6.5) * 0.7 + Math.cos(x * Math.PI + time * 5) * 0.6);
  };

  const drawSurface = (surface, time) => {
    context.beginPath();
    context.moveTo(-COLUMN, surface - heightAt(0, time));

    for (let index = 0; index < count - 1; index += 1) {
      const x = index * COLUMN;
      const here = heightAt(index, time);
      context.quadraticCurveTo(x, surface - here, x + COLUMN / 2, surface - (here + heightAt(index + 1, time)) / 2);
    }
  };

  const draw = (time, top, bottom, surface) => {
    context.clearRect(0, 0, width, height);

    if (bottom > top) {
      // Narrower as it falls, and never quite straight
      const edge = (y, side) => center
        + Math.sin(y * 0.006 - time * 9) * thickness * 0.16
        + side * (thickness / 2) * (1.1 - 0.45 * Math.sqrt(y / height) + 0.13 * Math.sin(y * 0.03 - time * 30 + side * 0.7));
      const tip = Math.min(bottom, height);

      context.beginPath();
      context.moveTo(edge(top, -1), top);
      for (let y = top; y < tip; y += 14) context.lineTo(edge(y, -1), y);
      context.quadraticCurveTo(edge(tip, -1), tip + thickness / 2, center, tip + thickness / 2);
      context.quadraticCurveTo(edge(tip, 1), tip + thickness / 2, edge(tip, 1), tip);
      for (let y = tip; y > top; y -= 14) context.lineTo(edge(y, 1), y);
      context.closePath();
      context.fillStyle = pour;
      context.fill();
    }

    context.fillStyle = '#7d1230';
    drops.forEach((drop) => {
      context.beginPath();
      context.arc(drop.x, drop.y, drop.size, 0, Math.PI * 2);
      context.fill();
    });

    if (surface < height + SPLASH) {
      drawSurface(surface, time);
      context.lineTo(width + COLUMN, height);
      context.lineTo(-COLUMN, height);
      context.closePath();
      context.fillStyle = wine;
      context.fill();

      drawSurface(surface + 1.5, time);
      context.strokeStyle = 'rgba(226, 120, 143, .55)';
      context.lineWidth = 3;
      context.stroke();
    }
  };

  const filled = FALL + FILL;
  const emptying = filled + HOLD;
  let time = 0;
  let previous = null;
  let hit = false;
  let changed = false;

  const frame = (now) => {
    // At most 50 ms at a time: after a hiccup it goes on from where it was
    const elapsed = previous === null ? 0 : Math.min(0.05, (now - previous) / 1000);
    previous = now;

    let top;
    let bottom;
    let surface;
    const until = time + elapsed;

    do {
      time = Math.min(until, time + STEP);

      const level = ease(progress(time, FALL, FILL)) - progress(time, emptying, DRAIN) ** 2;
      surface = height + SPLASH / 6 - level * (height + SPLASH * 1.6);
      // Down into the hollow it makes: the wine is drawn over it
      bottom = time < FALL ? height * progress(time, 0, FALL) ** 1.6 : surface + SPLASH;
      top = height * 1.1 * progress(time, FALL + FILL * 0.72, 0.4) ** 1.6;

      const pouring = time > FALL && top < surface;

      if (!hit && time >= FALL) {
        hit = true;
        splash(46, Math.min(1150, height * 1.25), height);
      } else if (pouring && Math.random() < 0.16) {
        splash(1, 520, surface);
      }

      move(time, pouring, surface);
    } while (time < until);

    if (time >= filled && time < emptying) {
      context.fillStyle = wine;
      context.fillRect(0, 0, width, height);
    } else {
      draw(time, top, bottom, surface);
    }

    if (!changed && time >= filled) {
      changed = true;
      onFull();
    }

    if (time < emptying + DRAIN) {
      requestAnimationFrame(frame);
    } else {
      canvas.remove();
    }
  };

  requestAnimationFrame(frame);
};

export default pourWine;
