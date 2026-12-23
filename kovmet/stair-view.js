/* Local staircase viewer. All dimensions are in centimetres. */
(() => {
  'use strict';
  const TAU = Math.PI * 2;
  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
  const rgb = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
  const defaults = {
    model: 'double', frame: '#2c2d30', wood: '#bb8450', height: 290, width: 90, railing: true
  };

  // A tiled grain profile for the oak planks. Vary the starting point at each tread.
  function oakPattern() {
    const data = new Int8Array(512 * 256);
    let seed = 2307;
    function random() {
      seed = seed * 16807 % 2147483647;
      return seed / 2147483647;
    }
    const rings = Array.from({length: 256}, () => (random() - .5) * 20);
    for (let u = 0; u < 512; u++) {
      const phase = u * TAU / 512;
      for (let v = 0; v < 256; v++) {
        const ripple = v + 2.5 * Math.sin(phase + v * TAU / 128)
          + 3 * Math.sin(phase * 2 + Math.cos(v * TAU / 64)) + .6 * Math.sin(phase * 5);
        const ring = Math.floor(ripple);
        const tone = 4.2 * Math.cos(ripple * TAU / 25.6) + 2.5 * Math.sin(ripple * TAU / 64)
          + rings[ring & 255] * (1 - ripple + ring) + rings[(ring + 1) & 255] * (ripple - ring);
        data[(v << 9) | u] = tone + (random() - .5) * 10;
      }
    }
    return data;
  }
  let oak;

  // Each surface has four corners, a material, a normal, and local texture coordinates.
  function staircase(opts) {
    const faces = [];
    const steel = rgb(opts.frame);
    const wood = rgb(opts.wood);
    const dark = steel.map(c => c * .65);
    const plate = [90, 93, 96];
    const bolt = [155, 156, 154];
    const outside = opts.model === 'outdoor';
    const deck = opts.model === 'deck';
    const horizontal = outside || deck;
    const railingOnly = opts.model === 'rail';
    const mono = opts.model === 'mono';
    const height = clamp(Number(opts.height) || defaults.height, 100, 650);
    const count = railingOnly ? 5 : clamp(Math.round(height / 18), 6, 36);
    const rise = railingOnly ? 17.6 : height / count;
    const half = clamp(Number(opts.width) || defaults.width, 55, 230) / 2;
    const tread = 27, run = count * tread;
    const thick = outside ? 3.5 : 4.6;
    const riseRate = rise / tread;
    const railHeight = railingOnly ? 88 : 86;
    const railOffset = 4.6;
    const railY = x => rise + (x - railOffset) * riseRate + railHeight;
    const side = half - 4;
    let serial = 0;

    // A prism may slope along the run of the stairs (stringer, handrail, infill).
    function box(x, y, z, l, h, w, material, slope = 0, bottomSlope = slope) {
      const corners = [];
      for (let i = 0; i < 8; i++) {
        const edgeSlope = (i & 2) ? slope : bottomSlope;
        corners.push([
          x + (i & 1 ? l : 0), y + (i & 2 ? h : 0) + (i & 1 ? edgeSlope * l : 0), z + (i & 4 ? w : 0)
        ]);
      }
      const len = Math.sqrt(1 + slope * slope);
      const bottomLen = Math.sqrt(1 + bottomSlope * bottomSlope);
      function face(a, b, c, d, nx, ny, nz, u, v) {
        faces.push({pts: [corners[a], corners[b], corners[c], corners[d]], nx, ny, nz,
          u, v, material, grain: material === wood, grating: outside && material === plate && ny > 0, serial});
      }
      face(0, 4, 6, 2, -1, 0, 0, w, h);
      face(1, 5, 7, 3, 1, 0, 0, w, h);
      face(2, 6, 7, 3, -slope / len, 1 / len, 0, w, l * len);
      face(0, 4, 5, 1, bottomSlope / bottomLen, -1 / bottomLen, 0, w, l * bottomLen);
      face(0, 1, 3, 2, 0, 0, -1, l * len, h);
      face(4, 5, 7, 6, 0, 0, 1, l * len, h);
      serial++;
    }

    if (opts.model === 'canopy') {
      const length = clamp(Number(opts.length) || 550, 250, 950);
      const breadth = clamp(Number(opts.width) || 360, 250, 750);
      const clearance = clamp(Number(opts.height) || 260, 200, 400);
      const edge = breadth / 2, legs = [];
      const slope = .05;
      const base = x => clearance + x * slope;
      const roof = steel.map((v, i) => Math.min(210, 40 + 4 * i + v * .86));
      const seam = roof.map(v => v * 1.17);
      const spans = length > 630 ? 2 : 1;

      // Square columns, base plates and anchor heads are inset from the eaves.
      for (let i = 0; i <= spans; i++) {
        const x = 29 + (length - 58) * i / spans;
        for (const z of [edge - 24, 24 - edge]) {
          legs.push([x, z]);
          box(x - 13, 0, z - 13, 26, 1.4, 26, steel);
          for (const dx of [-10, 10]) {
            for (const dz of [-10, 10]) box(x + dx - 1, 1.4, z + dz - 1, 2, 1.8, 2, bolt);
          }
          box(x - 7, 1.4, z - 7, 14, base(x - 7) - 1.4, 14, steel, slope, 0);
          box(x - 8, base(x - 8) - 2, z - 8, 16, 2, 16, dark, slope);
        }
      }
      for (const z of [edge - 24, 24 - edge]) {
        box(0, clearance, z - 8, length, 18, 16, steel, slope);
      }
      const joists = Math.ceil((length - 58) / 116);
      for (let i = 0; i <= joists; i++) {
        const x = 23 + (length - 58) * i / joists;
        box(x, base(x) + 2, 32 - edge, 12, 16, breadth - 64, steel, slope);
      }
      // Perimeter beams, standing seams and narrow flashing lip.
      for (const x of [0, length - 11]) box(x, base(x), -edge, 11, 18, breadth, steel, slope);
      for (const z of [-edge, edge - 9]) box(11, base(11), z, length - 22, 18, 9, steel, slope);
      box(0, clearance + 18, -edge, length, 1.8, breadth, roof, slope);
      const panels = Math.ceil(breadth / 40);
      for (let i = 1; i < panels; i++) {
        box(0, clearance + 19.8, -edge + i * breadth / panels - .65, length, 2.8, 1.3, seam, slope);
      }
      for (const z of [-edge - 1, edge - 2]) box(-1, base(-1) + 17, z, length + 2, 5.4, 3, steel, slope);
      for (const x of [-1, length - 2]) box(x, base(x) + 17, -edge, 3, 5.4, breadth, steel, slope);
      return {faces, run: length, half: edge, height: base(length) + 23, canopy: true, legs};
    }

    const spineClearance = thick + 3;
    if (mono) {
      const beam = 21;
      const start = spineClearance / riseRate;
      const knee = (beam + spineClearance) / riseRate;
      box(0, 0, -14, knee + 3, 1.4, 28, steel);
      // The centre spine rises from its floor plate to the wall connection.
      box(start, 0, -9, knee - start, 0, 18, steel, riseRate, 0);
      box(knee, 0, -9, run - knee - 1, beam, 18, steel, riseRate);
      box(run - 1, count * rise - 30, -16, 1.2, 29.5, 32, steel);
    }

    for (let i = 0; i < count; i++) {
      const x = i * tread;
      const y = rise * (i + 1);
      const bottom = y - thick;
      box(x - 2, bottom, -half, tread + 1.6, thick, half * 2, outside ? plate : wood);
      if (mono) {
        const postY = Math.max(0, (x + 4) * riseRate - spineClearance);
        box(x + 4, postY, -7, 12, bottom - postY, 14, steel);
        box(x + .5, bottom - 1.3, -half * .79, 22, 1.3, 1.58 * half, steel);
      } else {
        for (const direction of [-1, 1]) {
          const z = direction * (half - 6.5) - 2.5;
          if (i === 0) box(x - 3, 0, z - 3, 16, .8, 11, steel);
          box(x, i ? bottom - rise : 0, z, 8, (i ? rise : bottom) - 8, 5, steel);
          box(x, bottom - 8, z, tread + (i < count - 1 ? 8 : 0), 8, 5, steel);
          if (i === count - 1) box(run, bottom - 16, z - 3, .8, 16, 11, steel);
        }
      }

      if (!opts.railing && !railingOnly) continue;
      for (const z of (horizontal ? [side, -side] : [side])) {
        const bar = mono || horizontal ? 3.3 : 2.1;
        if (!horizontal && !mono || i % 3 === 0 || i === count - 1) {
          const a = x + railOffset;
          box(a - 3, y, z - 3, 6, .65, 6, steel);
          box(a - bar / 2, y + .65, z - bar / 2, bar, railY(a) - y - .65, bar, steel);
          if (railingOnly) {
            for (const k of [-2.2, 2.2]) box(a + k - .32, y + .65, z + 1.8, .64, .18, .64, bolt);
          }
        }
        if (!horizontal && !mono && i < count - 1) {
          const a = x + railOffset + tread / 2;
          box(a - .85, y, z - .85, 1.7, railY(a) - y, 1.7, steel);
          box(a - 1.45, y, z - 1.45, 2.9, .55, 2.9, dark);
        }
      }
    }
    if (opts.railing || railingOnly) {
      for (const z of (horizontal ? [side, -side] : [side])) {
        const start = railOffset - 5;
        const len = run - tread + (deck ? 5 : 12);
        box(start, railY(start) - 1.2, z - 2.3, len, 4.5, 4.6, steel, riseRate);
        if (horizontal || mono) {
          const rails = horizontal ? 3 : 5;
          for (let i = 1; i <= rails; i++) {
            box(railOffset, railY(railOffset) - i * 73 / rails, z - .8, run - tread, 1.6, 1.6, steel, riseRate);
          }
        }
      }
    }
    const legs = [];
    if (deck) {
      // Two adjoining bays leave a cut-out for the stair flight along the open edge.
      const left = run - 162, right = run + 234, back = -half - 216, edge = -half - 5;
      const beamLevel = height - thick - 18;
      function column(x, z) {
        legs.push([x, z]);
        box(x - 13, 0, z - 13, 26, 1.8, 26, steel);
        box(x - 7, 1.8, z - 7, 14, beamLevel - 1.8, 14, steel);
        box(x - 9, beamLevel - 3, z - 9, 18, 3, 18, steel);
      }
      for (const x of [left + 9, right - 9]) column(x, back + 9);
      column(left + 9, edge - 9);
      for (const x of [run + 9, right - 9]) column(x, half - 9);
      box(left, beamLevel, back, right - left, 18, 18, steel);
      box(left, beamLevel, edge - 18, run - left, 18, 18, steel);
      box(run, beamLevel, half - 18, right - run, 18, 18, steel);
      box(left, beamLevel, back + 18, 18, 18, edge - back - 36, steel);
      for (const x of [run, right - 18]) box(x, beamLevel, back + 18, 18, 18, half - back - 36, steel);
      for (let x = left + 48; x < right - 18; x += 54) {
        if (x >= run - 10 && x <= run + 18) continue;
        box(x, beamLevel + 6, back + 18, 8, 12, (x < run ? edge : half) - back - 36, steel);
      }
      for (let x = left; x < right; x += 18) {
        box(x, height - thick, back, 17.82, thick, (x < run ? edge : half) - back, wood);
      }
      // Horizontal guard rails follow the perimeter and join the stair handrails.
      const guard = (x, z, endX, endZ) => {
        const dx = endX - x, dz = endZ - z;
        const spans = Math.ceil((dx + dz) / 100);
        for (let i = 0; i <= spans; i++) {
          const px = x + i * dx / spans, pz = z + i * dz / spans;
          box(px - 3.6, height, pz - 3.6, 7.2, .8, 7.2, steel);
          box(px - 2, height + .8, pz - 2, 4, railHeight - 2, 4, steel);
        }
        for (let i = 0; i <= 3; i++) {
          const size = i ? 1.6 : 4.6;
          box(x - size / 2, height + railHeight - (i ? i * 73 / 3 : 1.2), z - size / 2,
            dx + size, i ? size : 4.5, dz + size, steel);
        }
      };
      guard(left + 4, back + 4, right - 4, back + 4);
      guard(left + 4, back + 4, left + 4, edge - 4);
      guard(right - 4, back + 4, right - 4, side);
      guard(left + 4, edge - 4, run + 4, edge - 4);
      guard(run + 4, edge - 4, run + 4, -side);
      guard(run + 4, side, right - 4, side);
      if (opts.railing) {
        for (const z of [-side, side]) {
          for (let i = 0; i <= 3; i++) {
            const size = i ? 1.6 : 4.6;
            box(run - tread + railOffset, height + railHeight - (i ? i * 73 / 3 : 1.2),
              z - size / 2, tread - railOffset + 4, i ? size : 4.5, size, steel);
          }
        }
      }
    }
    return {faces, run, half, height: count * rise, mono, legs};
  }

  function render(target, buffer, model, angle, pitch, fast) {
    const {faces, run, half, height} = model;
    const bounds = target.getBoundingClientRect();
    if (bounds.width < 2 || bounds.height < 2) return;
    const ratio = Math.min(window.devicePixelRatio || 1, 2.5, 1700 / Math.max(bounds.width, bounds.height));
    const screenW = Math.round(bounds.width * ratio);
    const screenH = Math.round(bounds.height * ratio);
    const supersample = Math.min(fast ? .9 : 3, (fast ? 650 : 1900) / Math.max(bounds.width, bounds.height));
    const w = Math.round(bounds.width * supersample);
    const h = Math.round(bounds.height * supersample);
    if (target.width !== screenW) target.width = screenW;
    if (target.height !== screenH) target.height = screenH;

    if (model.canopy) {
      pitch = Math.max(.035, pitch - .157);
      angle += .17;
    }
    const ca = Math.cos(angle), sa = Math.sin(angle), cp = Math.cos(pitch), sp = Math.sin(pitch);
    const cameraDistance = model.canopy ? Math.max(half * 2, run) * 3.3
      : Math.max(480, (run + (model.legs.length ? 234 : 0)) * 3.9);
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    const project = point => {
      const x = point[0] - run / 2, y = point[1] - height / 2, z = point[2];
      const ahead = -sa * x + ca * z;
      const depth = ahead * cp + sp * y;
      const zoom = cameraDistance / (cameraDistance - depth);
      return [(ca * x + sa * z) * zoom, (ahead * sp - y * cp) * zoom, depth * zoom];
    };
    const visible = [];
    for (const f of faces) {
      const {nx, ny, nz} = f;
      const p = f.pts[0];
      const front = nx * (-sa * cp * cameraDistance - p[0] + run / 2) +
        ny * (sp * cameraDistance - p[1] + height / 2) + nz * (ca * cp * cameraDistance - p[2]);
      if (front <= 0) continue;
      const vertices = f.pts.map(project);
      for (const [x, y] of vertices) {
        x0 = Math.min(x0, x); x1 = Math.max(x1, x);
        y0 = Math.min(y0, y); y1 = Math.max(y1, y);
      }
      visible.push({f, vertices});
    }
    const scale = Math.min(w * .92 / (x1 - x0), h * .89 / (y1 - y0));
    const tx = w / 2 - (x1 + x0) * scale / 2;
    const ty = h * .487 - (y1 + y0) * scale / 2;
    if (buffer.width !== w) buffer.width = w;
    if (buffer.height !== h) buffer.height = h;
    const ctx = buffer.getContext('2d');
    const frame = ctx.createImageData(w, h);
    const pixels = frame.data;
    const zbuffer = new Float32Array(w * h);
    zbuffer.fill(-Infinity);
    const step = fast ? 0 : 1;

    function triangle(a, b, c, f, shade, shine) {
      const minX = Math.max(0, Math.floor(Math.min(a[0], b[0], c[0])));
      const maxX = Math.min(w - 1, Math.ceil(Math.max(a[0], b[0], c[0])));
      const minY = Math.max(0, Math.floor(Math.min(a[1], b[1], c[1])));
      const maxY = Math.min(h - 1, Math.ceil(Math.max(a[1], b[1], c[1])));
      const dx = b[0] - a[0], dy = b[1] - a[1], ex = c[0] - a[0], ey = c[1] - a[1];
      const area = dx * ey - dy * ex;
      if (Math.abs(area) < .0001) return;
      const du = ey / area, dv = -dy / area;
      const startU = (minX - a[0]) * du, startV = (minX - a[0]) * dv;
      const [r, g, blue] = f.material;
      const seedU = f.serial * 89, seedV = f.serial * 31;
      const d1 = b[2] - a[2], d2 = c[2] - a[2];
      const uv1 = b[3] - a[3], uv2 = c[3] - a[3], vt1 = b[4] - a[4], vt2 = c[4] - a[4];
      for (let y = minY; y <= maxY; y++) {
        let u = startU - (y - a[1]) * ex / area;
        let v = startV + (y - a[1]) * dx / area;
        let idx = y * w + minX;
        for (let x = minX; x <= maxX; x++, u += du, v += dv, idx++) {
          if (u < -.000001 || v < -.000001 || u + v > 1.000001) continue;
          const depth = a[2] + d1 * u + d2 * v;
          if (depth <= zbuffer[idx]) continue;
          zbuffer[idx] = depth;
          const s = a[3] + u * uv1 + v * uv2;
          const t = a[4] + u * vt1 + v * vt2;
          let extra = shine;
          let light = shade;
          if (f.grain) {
            extra += oak[(((s * 4 + seedU) & 511) | (((t * 6 + seedV) & 255) << 9))] * .92;
            if (f.ny > 0) light -= .24 * Math.max(0, 1 - (f.v - t) / 7);
          } else if (f.grating && step) {
            const hx = (s * .65) % 1, hy = (t * .58) % 1;
            extra += hx < .24 || hy < .24 ? 19 : -24;
          }
          if (step) {
            const edge = Math.min(t, f.v - t, s, f.u - s);
            extra += Math.max(0, 1 - edge / .21) * (f.grain ? 17 : 23);
          }
          const out = idx * 4;
          pixels[out] = r * light + extra;
          pixels[out + 1] = g * light + extra;
          pixels[out + 2] = blue * light + extra;
          pixels[out + 3] = 255;
        }
      }
    }
    for (const {f, vertices} of visible) {
      const {nx, ny, nz} = f;
      const diffuse = Math.max(0, -.45 * nx + .83 * ny + .27 * nz);
      const shade = (f.grain ? .57 : .48) + diffuse * .77 + .04 * nz;
      const reflectance = 1 - Math.abs(-sa * cp * nx + sp * ny + ca * cp * nz);
      const shine = f.grain ? .6 : 3 + diffuse * 5 + 10 * reflectance ** 3;
      const quad = vertices.map(([x, y, z], i) => [
        tx + scale * x, ty + scale * y, z, i === 1 || i === 2 ? f.u : 0, i > 1 ? f.v : 0
      ]);
      triangle(quad[0], quad[1], quad[2], f, shade, shine);
      triangle(quad[0], quad[2], quad[3], f, shade, shine);
    }

    ctx.putImageData(frame, 0, 0);
    const output = target.getContext('2d');
    output.clearRect(0, 0, screenW, screenH);
    output.save();
    output.scale(screenW / w, screenH / h);
    // Layer a diffuse, transparent shadow under the first flights and the foot plates.
    function shadowAt(x, z, length, width, alpha) {
      const point = project([x, 0, z]);
      const along = project([x + length, 0, z]);
      const across = project([x, 0, z + width]);
      output.save();
      output.transform((along[0] - point[0]) * scale, (along[1] - point[1]) * scale,
        (across[0] - point[0]) * scale, (across[1] - point[1]) * scale,
        tx + scale * point[0], ty + scale * point[1]);
      const shadow = output.createRadialGradient(0, 0, 0, 0, 0, 1);
      shadow.addColorStop(0, 'rgba(41,28,16,' + alpha + ')');
      shadow.addColorStop(1, 'rgba(41,28,16,0)');
      output.fillStyle = shadow;
      output.fillRect(-1, -1, 2, 2);
      output.restore();
    }
    if (model.canopy) {
      for (const x of [.25, .5, .75]) shadowAt(run * x, 0, run * .44, half * 1.35, .16);
    } else {
      for (let i = 0; i < 16; i++) {
        const t = i / 16;
        shadowAt(12 + t * run * .55, 0, 37 + t * 90, half * 1.65 + t * 40, .13 * (1 - t) ** 1.7);
      }
      if (model.mono) shadowAt(20, 0, 39, 24, .55);
      else for (const z of [half - 6, 6 - half]) shadowAt(5, z, 21, 14, .52);
      if (model.legs.length) shadowAt(run + 48, -108, 316, half + 210, .21);
    }
    for (const [x, z] of model.legs) shadowAt(x, z, 38, 38, .5);
    output.imageSmoothingQuality = fast ? 'low' : 'high';
    output.drawImage(buffer, 0, 0);
    output.restore();
  }

  window.createStairView = (canvas, options = {}) => {
    if (!oak) oak = oakPattern();
    const buffer = document.createElement('canvas');
    const opts = {...defaults, ...(options.model === 'canopy' ? {width: 360, height: 260, length: 550} : {}), ...options};
    const initialAngle = 38 * TAU / 360;
    const initialPitch = 17 * TAU / 360;
    let angle = initialAngle, pitch = initialPitch;
    let model = staircase(opts);
    let pointer = null, task = 0, disposed = false;
    const oldCursor = canvas.style.cursor;
    const oldTouch = canvas.style.touchAction;
    canvas.style.cursor = 'grab';
    canvas.style.touchAction = 'pan-y pinch-zoom';

    function redraw() {
      if (task || disposed) return;
      task = requestAnimationFrame(() => {
        task = 0;
        render(canvas, buffer, model, angle, pitch, !!pointer);
      });
    }
    function start(event) {
      if (pointer || event.button !== 0 || !event.isPrimary) return;
      canvas.setPointerCapture(event.pointerId);
      pointer = {id: event.pointerId, x: event.clientX, y: event.clientY, angle, pitch};
      canvas.style.cursor = 'grabbing';
    }
    function move(event) {
      if (!pointer || event.pointerId !== pointer.id) return;
      const factor = TAU / Math.max(340, canvas.clientWidth * 1.24);
      angle = pointer.angle + (event.clientX - pointer.x) * factor;
      if (event.pointerType === 'mouse') {
        pitch = clamp(pointer.pitch + (event.clientY - pointer.y) * .004, .10, 1.02);
      }
      redraw();
    }
    function release(event) {
      if (!pointer || event.pointerId !== pointer.id) return;
      pointer = null;
      canvas.style.cursor = 'grab';
      redraw();
    }
    const listeners = {pointerdown: start, pointermove: move, pointerup: release,
      pointercancel: release, lostpointercapture: release};
    for (const [name, handler] of Object.entries(listeners)) canvas.addEventListener(name, handler);
    const resize = new ResizeObserver(redraw);
    resize.observe(canvas);
    redraw();
    return {
      update(patch) {
        Object.assign(opts, patch);
        model = staircase(opts);
        redraw();
      },
      rotate(degrees) {
        angle += Number(degrees) * TAU / 360;
        redraw();
      },
      reset() {
        angle = initialAngle;
        pitch = initialPitch;
        redraw();
      },
      destroy() {
        disposed = true;
        cancelAnimationFrame(task);
        resize.disconnect();
        for (const [name, handler] of Object.entries(listeners)) canvas.removeEventListener(name, handler);
        canvas.style.cursor = oldCursor;
        canvas.style.touchAction = oldTouch;
      }
    };
  };
})();
