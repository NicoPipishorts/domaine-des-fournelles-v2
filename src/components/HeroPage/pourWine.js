// Red wine poured from the top of the window: it splashes at the bottom, rises
// until the window is full, then drains away. onFull is called while nothing
// else can be seen, so that the page can change behind it.

import { createFluid, PER_CELL, ROW } from './fluid';

// Heights are in windows: the same pour on a phone and on a computer
const FILL = 3; // seconds of pouring
const SPEED = 1.2; // of the wine as it comes in, per second
const GRAVITY = 3;
const FALL = 1.5; // the gravity when it drains
const CLOSE = 0.4; // seconds: the last gaps at the top close
const HOLD = 0.12;
const DRAIN = 1.8;
const LONGEST = 8; // seconds, for a device that can't keep up

const STEP = 1 / 120;
const MARGIN = 2.5; // cells hidden on each side, where the walls are
const ABOVE = 7; // and over the window, where the wine comes in

const SPOTS = `#version 300 es
in vec4 spot; // position, light, size
uniform vec2 cells;
uniform float dot;
out float light;
void main() {
  gl_Position = vec4(spot.xy / cells * 2. - 1., 0., 1.);
  gl_PointSize = dot * spot.w;
  light = spot.z;
}`;

const SPOT = `#version 300 es
precision mediump float;
in float light;
out vec4 color;
void main() {
  vec2 from = gl_PointCoord * 2. - 1.;
  float near = max(0., 1. - dot(from, from));
  color = vec4(near * near, near * near * light, 0., 1.);
}`;

const WINDOW = `#version 300 es
in vec2 corner;
out vec2 place;
void main() {
  place = corner * .5 + .5;
  gl_Position = vec4(corner, 0., 1.);
}`;

// The spots add up: where there is enough of them there is wine, and the slope
// of the sum tells how the light falls on it
const WINE = `#version 300 es
precision highp float;
in vec2 place;
uniform sampler2D spots;
uniform vec2 cells;
uniform vec2 shown;
uniform float full;
out vec4 color;

float thick(vec2 at) { return 1. - exp(-.4 * (texture(spots, at).r + full)); }

void main() {
  vec2 at = (vec2(${MARGIN}) + place * shown) / cells;
  vec2 near = .45 / cells;
  vec2 sum = texture(spots, at).rg;
  float wine = sum.r + full;
  float edge = fwidth(wine) + .02;
  float cover = smoothstep(.75 - edge, .75 + edge, wine);
  if (cover <= 0.) { color = vec4(0.); return; }

  float deep = thick(at);
  vec2 slope = vec2(
    thick(at + vec2(near.x, 0.)) - thick(at - vec2(near.x, 0.)),
    thick(at + vec2(0., near.y)) - thick(at - vec2(0., near.y)));
  vec3 facing = normalize(vec3(-slope * 2.4, 1.));
  float light = sum.g / max(wine, .001);

  vec3 body = mix(vec3(.12, .008, .03), vec3(.36, .035, .1), smoothstep(0., 1., place.y));
  vec3 thin = vec3(.55, .03, .12);
  vec3 tint = mix(thin, body, smoothstep(.2, .8, deep));
  tint += vec3(.3, .03, .08) * (light - .3);
  tint *= .82 + .3 * dot(facing, normalize(vec3(-.4, .7, .8)));

  float shine = pow(max(0., dot(facing, normalize(vec3(-.45, .75, 1.1)))), 42.);
  float flatShine = pow(normalize(vec3(-.45, .75, 1.1)).z, 42.);
  tint += vec3(1., .7, .72) * max(0., shine - flatShine) * .5;

  color = vec4(tint, 1.) * cover;
}`;

const program = (gl, vertex, fragment) => {
  const made = gl.createProgram();

  [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]].forEach(([type, source]) => {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(made, shader);
  });
  gl.bindAttribLocation(made, 0, vertex === SPOTS ? 'spot' : 'corner');
  gl.linkProgram(made);

  return gl.getProgramParameter(made, gl.LINK_STATUS) ? made : null;
};

const pourWine = (onFull) => {
  const canvas = document.createElement('canvas');
  const gl = canvas.getContext('webgl2', { antialias: false });
  const drawn = gl && (gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float'));
  const spotsProgram = drawn && program(gl, SPOTS, SPOT);
  const wineProgram = drawn && program(gl, WINDOW, WINE);

  // An old device: the page changes without the wine
  if (!spotsProgram || !wineProgram) {
    onFull();
    return;
  }

  canvas.className = 'hero-wine';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.append(canvas);

  const { width, height } = canvas.getBoundingClientRect();
  const sharp = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(width * sharp);
  canvas.height = Math.round(height * sharp);

  // More particles on a large window, within what a phone can move
  const wanted = Math.min(11000, 5000 + (width * height) / 170);
  const cell = Math.sqrt((width * height * PER_CELL) / wanted);
  const shown = [width / cell, height / cell];
  const columns = Math.ceil(shown[0] + 2 * MARGIN);
  const rows = Math.ceil(shown[1] + MARGIN + ABOVE);
  const tall = shown[1];
  const most = Math.round((columns - 2) * (tall + MARGIN) * PER_CELL);
  const fluid = createFluid(columns, rows, most);

  // The sum of the spots, in a picture of its own
  const fine = Math.min(1, 9 / cell) * cell;
  const picture = [Math.round(columns * fine), Math.round(rows * fine)];
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, ...picture, 0, gl.RGBA, gl.HALF_FLOAT, null);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  const target = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, target);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);

  const corners = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, corners);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const spots = new Float32Array(most * 4);
  const veins = new Float32Array(most);
  const sizes = Float32Array.from({ length: most }, () => 0.8 + Math.random() * 0.4);
  const spotsBuffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, spotsBuffer);
  gl.bufferData(gl.ARRAY_BUFFER, spots.byteLength, gl.DYNAMIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.blendFunc(gl.ONE, gl.ONE);

  gl.useProgram(spotsProgram);
  gl.uniform2f(gl.getUniformLocation(spotsProgram, 'cells'), columns, rows);
  gl.uniform1f(gl.getUniformLocation(spotsProgram, 'dot'), 3 * fine);
  gl.useProgram(wineProgram);
  gl.uniform2f(gl.getUniformLocation(wineProgram, 'cells'), columns, rows);
  gl.uniform2f(gl.getUniformLocation(wineProgram, 'shown'), ...shown);
  const fullPlace = gl.getUniformLocation(wineProgram, 'full');

  const draw = (full) => {
    for (let n = 0; n < fluid.count; n += 1) {
      spots[n * 4] = fluid.x[n];
      spots[n * 4 + 1] = fluid.y[n];
      // Lighter where it runs fast, with veins that follow the wine
      spots[n * 4 + 2] = 0.45 * Math.min(1, Math.hypot(fluid.vx[n], fluid.vy[n]) / (tall * 2.5)) + 0.55 * veins[n];
      spots[n * 4 + 3] = sizes[n];
    }

    gl.bindFramebuffer(gl.FRAMEBUFFER, target);
    gl.viewport(0, 0, ...picture);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.enable(gl.BLEND);
    gl.useProgram(spotsProgram);
    gl.bindBuffer(gl.ARRAY_BUFFER, spotsBuffer);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, spots, 0, fluid.count * 4);
    gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0);
    gl.drawArrays(gl.POINTS, 0, fluid.count);

    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.disable(gl.BLEND);
    gl.useProgram(wineProgram);
    gl.uniform1f(fullPlace, full);
    gl.bindBuffer(gl.ARRAY_BUFFER, corners);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  // As much wine as it takes to fill the window in the time given
  const stream = (columns - 2) / (FILL * SPEED);
  let ahead = 0;
  let odd = false;

  const pour = (time) => {
    const flow = Math.min(1, 0.45 + time * 1.4);
    const wide = stream * flow * (1 + 0.12 * Math.sin(time * 6.5) + 0.07 * Math.sin(time * 17));
    const middle = columns / 2 + Math.sin(time * 2.3) * stream * 0.22;
    const down = -SPEED * tall;

    for (ahead += SPEED * tall * STEP; ahead > ROW; ahead -= ROW) {
      odd = !odd;
      for (let from = odd ? 0 : 0.3; from < wide; from += 0.6) {
        const side = from / wide - 0.5;
        veins[fluid.count] = 0.5 + 0.5 * Math.sin(side * 15 + 3 * Math.sin(time * 3.1) + 2 * Math.sin(side * 5 - time * 7));
        fluid.add(
          middle + side * wide + (Math.random() - 0.5) * 0.4,
          rows - 1.4 - ahead + (Math.random() - 0.5) * 0.3,
          Math.cos(time * 2.3) * stream * 0.4 - side * tall * 0.12,
          down * (1 - side * side * 0.5),
        );
      }
    }
  };

  // The whole window, ready to fall: some parts leave before others
  const refill = () => {
    fluid.count = 0;
    for (let j = 0; fluid.count < most; j += 1) {
      for (let atX = j % 2 ? 1.3 : 1.6; atX < columns - 1.3; atX += 0.6) {
        const part = atX / columns;
        const early = 0.5 + 0.24 * Math.sin(part * 5.3 + 0.6) + 0.16 * Math.sin(part * 13.7 + 2) + 0.1 * Math.sin(part * 31 + 1);
        veins[fluid.count] = 0.5 + 0.5 * Math.sin(part * 19 + 2 * Math.sin(j * 0.12 + part * 4));
        fluid.add(atX, 1.3 + j * ROW, 0, -tall * (0.1 + 0.55 * early + 0.05 * Math.random()));
      }
    }
  };

  let time = 0;
  let left = 0;
  let previous = null;
  let started = null;
  let poured = null; // when the pouring ended
  let changed = false;

  // A second tap, for people in a hurry
  canvas.addEventListener('click', () => {
    if (time > 0.6 && poured === null) poured = time;
  });

  const frame = (now) => {
    // At most 50 ms at a time: after a hiccup it goes on from where it was
    left += previous === null ? 0 : Math.min(0.05, (now - previous) / 1000);
    previous = now;
    if (started === null) started = now;

    for (; left >= STEP; left -= STEP) {
      time += STEP;

      if (poured === null) {
        pour(time);
        if (fluid.count === most || now - started > LONGEST * 1000) poured = time;
      }

      if (!changed) {
        fluid.step(STEP, GRAVITY * tall);
      } else if (time > poured + CLOSE + HOLD) {
        fluid.step(STEP, FALL * tall, true);
      }
    }

    const closed = poured === null ? 0 : Math.min(1, (time - poured) / CLOSE);

    if (closed === 1 && !changed) {
      changed = true;
      refill();
      draw(9);
      onFull();
    } else {
      draw(changed ? 0 : closed ** 3 * 9);
    }

    if (!changed || (fluid.count > 0 && time < poured + CLOSE + HOLD + DRAIN)) {
      requestAnimationFrame(frame);
    } else {
      canvas.remove();
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    }
  };

  requestAnimationFrame(frame);
};

export default pourWine;
