import { dial, plan, register } from './engraving.js';
import { constrainedRendering, printDensity } from '../core/render-budget.js';
import { printGrain, getPaperGrain } from './paper.js';

// Two ink passes let the broad shapes settle before the fine engraving appears.
const towerPrint = (() => {
  const ink = '#292622',
    red = '#a21812',
    paper = '#eee9df';
  const facade = document.querySelector('.tower img');
  const landscape = document.querySelector('.sky img');
  const masses = document.querySelector('.print-masses');
  const spear = document.querySelector('.print-blade canvas');
  const band = document.querySelector('.print-band');
  const overprint = document.querySelector('.print-overprint');
  const orbits = document.querySelector('.print-orbits');
  const meridians = document.querySelector('.print-meridians');
  const dots = document.querySelector('.print-dots');
  const rings = document.querySelectorAll('.print-ring');
  let grain;
  const photoCache = new WeakMap();

  function prepare(canvas, width, height, density) {
    canvas.width = Math.round(width * density);
    canvas.height = Math.round(height * density);
    const ctx = canvas.getContext('2d');
    ctx.setTransform(((canvas.width / width) * height) / 900, 0, 0, canvas.height / 900, 0, 0);
    return ctx;
  }

  function prepareBand(width, height, portrait) {
    // The band only paints this narrow strip. A full-viewport transparent
    // backing store wastes memory and does not contribute to the artwork.
    const top = portrait ? 715 : 409;
    const stripHeight = portrait ? 68 : 106;
    const screenHeight = (stripHeight * height) / 900;
    const density = printDensity(width, screenHeight, false);
    band.width = Math.max(1, Math.round(width * density));
    band.height = Math.max(1, Math.round(screenHeight * density));
    band.style.cssText = `top:${top / 9}%;height:${stripHeight / 9}%`;
    const ctx = band.getContext('2d');
    ctx.setTransform(band.width / ((900 * width) / height), 0, 0, band.height / stripHeight, 0, 0);
    ctx.translate(0, -top);
    return ctx;
  }

  function photo(ctx, image, x, y, w, h, alpha) {
    if (!image.complete || !image.naturalWidth) return;
    let plate = photoCache.get(image);
    if (!plate) {
      plate = document.createElement('canvas');
      const scale = Math.min(
        1,
        (constrainedRendering ? 800 : 1600) / Math.max(image.naturalWidth, image.naturalHeight),
      );
      plate.width = Math.round(image.naturalWidth * scale);
      plate.height = Math.round(image.naturalHeight * scale);
      const ink = plate.getContext('2d');
      ink.filter = 'grayscale(1)';
      ink.drawImage(image, 0, 0, plate.width, plate.height);
      photoCache.set(image, plate);
    }
    ctx.save();
    ctx.globalAlpha = alpha;
    // Match the opening scene's cover layout: crop the photograph, never
    // change its aspect ratio when the print reflows to another viewport.
    const cover = Math.max(w / plate.width, h / plate.height);
    const sourceWidth = w / cover,
      sourceHeight = h / cover;
    ctx.drawImage(
      plate,
      (plate.width - sourceWidth) / 2,
      (plate.height - sourceHeight) / 2,
      sourceWidth,
      sourceHeight,
      x,
      y,
      w,
      h,
    );
    ctx.restore();
  }

  function disc(ctx, x, y, radius, color) {
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
  }

  function bladePoints(w, cx, cy, r) {
    // Four cardinal tips and four concave corners share one rotated axis.
    // All lengths use the same units so the star retains its geometry on phones.
    const portrait = w < 720;
    const longAxis = portrait ? w * 0.92 : Math.min(w * 0.65, 990);
    const shortAxis = portrait ? w * 0.78 : 650;
    const waist = portrait ? w * 0.078 : r * 0.17;
    const points = [
      [longAxis, 0],
      [waist, waist],
      [0, shortAxis],
      [-waist, waist],
      [-longAxis, 0],
      [-waist, -waist],
      [0, -shortAxis],
      [waist, -waist],
    ];
    const angle = -Math.PI / 7;
    return points.map(([x, y]) => [
      cx + x * Math.cos(angle) - y * Math.sin(angle),
      cy + x * Math.sin(angle) + y * Math.cos(angle),
    ]);
  }

  function broadPass(ctx, w, portrait) {
    ctx.fillStyle = paper;
    ctx.fillRect(0, 0, w, 900);
    photo(ctx, landscape, 0, 0, w, 900, 0.048);
    ctx.fillStyle = ctx.createPattern(grain, 'repeat');
    ctx.fillRect(0, 0, w, 900);
    const inset = Math.min(48, w * 0.066);
    const span = w - 2 * inset;
    ctx.lineWidth = 0.72;
    ctx.strokeStyle = '#59432d48';
    ctx.beginPath();
    for (const y of [52, 270, 630, 848]) {
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
    }
    for (const x of [inset, w * 0.5, w - inset]) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 900);
    }
    ctx.stroke();
    for (const y of [52, 848]) {
      for (const x of [inset, w - inset]) register(ctx, x, y, 11, ink);
      const count = portrait ? 40 : 120;
      for (let i = 2; i < count - 1; i++) {
        if (Math.abs(i / count - 0.5) < 0.11) continue;
        const length = i % 5 ? 3 : 9;
        ctx.fillStyle = i % 10 ? '#30271fb0' : red;
        ctx.fillRect(inset + (span * i) / count, y - length / 2, i % 5 ? 0.96 : 2, length);
      }
    }
  }

  function spearPass(w, height, cx, cy, r) {
    const points = bladePoints(w, cx, cy, r);
    const left = Math.floor(Math.min(...points.map(([x]) => x))) - 2;
    const top = Math.floor(Math.min(...points.map(([, y]) => y))) - 2;
    const right = Math.ceil(Math.max(...points.map(([x]) => x))) + 2;
    const bottom = Math.ceil(Math.max(...points.map(([, y]) => y))) + 2;
    const plateWidth = right - left,
      plateHeight = bottom - top;
    const density = printDensity((plateWidth * height) / 900, (plateHeight * height) / 900, false);
    spear.width = Math.ceil(((plateWidth * height) / 900) * density);
    spear.height = Math.ceil(((plateHeight * height) / 900) * density);
    spear.style.cssText = `left:${(left / w) * 100}%;top:${top / 9}%;width:${(plateWidth / w) * 100}%;height:${plateHeight / 9}%`;
    const ctx = spear.getContext('2d');
    ctx.scale(spear.width / plateWidth, spear.height / plateHeight);
    ctx.translate(-left, -top);
    ctx.beginPath();
    points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.closePath();
    ctx.clip();
    ctx.fillStyle = red;
    ctx.fillRect(left, top, plateWidth, plateHeight);
    ctx.globalCompositeOperation = 'multiply';
    photo(ctx, landscape, 0, -30, w, 950, 0.55);
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = ctx.createPattern(grain, 'repeat');
    ctx.fillRect(left, top, plateWidth, plateHeight);
  }

  // Give the rings their complete image bounds. The portion originally outside
  // the viewport becomes visible as the camera passes it.
  function ringLayout(w, portrait) {
    const radius = portrait ? Math.min(77, w * 0.16) : Math.min(w * 0.113, 142);
    const centers = portrait
      ? [
          [0.14, 140],
          [0.93, 634],
        ]
      : [
          [0.156, 209],
          [0.844, 691],
        ];
    return centers.map(([x, y]) => ({ x, y, radius }));
  }

  function paintRing(ring, { x, y, radius }, w, height) {
    const diameter = 2 * radius;
    const pixels = Math.ceil(
      ((diameter * height) / 900) *
        printDensity((diameter * height) / 900, (diameter * height) / 900, false),
    );
    ring.width = ring.height = Math.min(1800, pixels);
    ring.style.cssText = `left:${(x - radius / w) * 100}%;top:${(y - radius) / 9}%;width:${(diameter / w) * 100}%;height:${diameter / 9}%`;
    const ctx = ring.getContext('2d');
    ctx.scale(ring.width / diameter, ring.height / diameter);
    if (x < 0.5) {
      plan(ctx, radius, radius, radius * 0.99);
    } else {
      // A partially eclipsed elevation opposite the plan.
      ctx.translate(radius, radius);
      dial(ctx, 0, 0, radius * 0.95, ink, 90, 1.5);
      disc(ctx, 0, 0, radius * 0.82, ink);
      ctx.globalCompositeOperation = 'source-atop';
      photo(ctx, facade, -radius * 0.8, -radius, radius * 1.6, radius * 2, 0.7);
      ctx.globalCompositeOperation = 'destination-out';
      disc(ctx, -radius * 0.18, -radius * 0.14, radius * 0.6, ink);
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = red;
      ctx.fillRect(-radius, -0.65, radius * 2, 1.3);
      register(ctx, 0, 0, radius * 0.24, red);
    }
  }

  function bandPass(ctx, w, portrait) {
    const top = portrait ? 715 : 409,
      height = portrait ? 68 : 106;
    ctx.fillStyle = ink;
    ctx.fillRect(0, top, w, height);
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, top, w, height);
    ctx.clip();
    photo(ctx, facade, -w * 0.14, top - 358, w * 0.58, 630, 0.27);
    photo(ctx, facade, w * 0.64, top - 267, w * 0.48, 518, 0.33);
    ctx.restore();
    ctx.fillStyle = red;
    ctx.fillRect(0, top, w * 0.016, height);
    ctx.fillRect(w * 0.984, top, w * 0.016, height);
    printGrain(ctx, 0, top, w, height);
  }

  function finePass(ctx, w, cx, cy, r, portrait) {
    const tau = Math.PI * 2;
    const radius = r * 1.04;
    disc(ctx, cx, cy, radius, red);
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, tau);
    ctx.clip();
    ctx.globalCompositeOperation = 'multiply';
    photo(ctx, landscape, cx - r * 1.1, cy - r * 1.1, r * 2.2, r * 2.2, 0.36);
    ctx.globalCompositeOperation = 'source-over';
    printGrain(ctx, cx - radius, cy - radius, radius * 2, radius * 2);
    ctx.fillStyle = '#250a0960';
    for (let n = -radius; n < radius; n += 3.3) ctx.fillRect(cx - radius, cy + n, radius * 2, 0.56);
    ctx.restore();
    for (const [scale, width, color] of [
      [1.16, 0.65, red],
      [1.12, 1.45, ink],
      [0.91, 0.8, '#f0ddc3a6'],
    ]) {
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.beginPath();
      ctx.arc(cx, cy, r * scale, 0, tau);
      ctx.stroke();
    }
    dial(ctx, cx, cy, r * 1.115, ink, portrait ? 120 : 180);
    for (let i = 0; i < 8; i++) {
      const a = ((i + 0.5) * tau) / 8;
      register(ctx, cx + Math.cos(a) * r * 0.91, cy + Math.sin(a) * r * 0.91, r * 0.044, paper);
    }
  }

  function placeGeometry(w, cx, cy, r, portrait) {
    for (const layer of [meridians, dots]) layer.replaceChildren();
    function shape(layer, className, x, y, width, height) {
      const element = document.createElement('i');
      element.className = className;
      element.style.cssText = `left:${(x / w) * 100}%;top:${y / 9}%;width:${(width / w) * 100}%;height:${height / 9}%`;
      layer.append(element);
    }
    const half = portrait ? 1 : 2;
    for (let i = -half; i <= half; i++) {
      const offset = i / half;
      const rx = w * (0.038 + 0.142 * offset * offset);
      shape(meridians, 'print-meridian', cx + offset * w * 0.385 - rx, 4, rx * 2, 892);
    }
    for (let i = 0; i < 12; i++) {
      const angle = ((i + 0.5) * Math.PI * 2) / 12;
      const radius = r * 0.012;
      shape(
        dots,
        'print-dot',
        cx + Math.cos(angle) * r * 1.16 - radius,
        cy + Math.sin(angle) * r * 1.16 - radius,
        radius * 2,
        radius * 2,
      );
    }
  }

  function bakeEndcap(w, portrait) {
    // Bake the endcap at band height, with the same ink and grain as its source.
    const stripHeight = portrait ? 68 : 106;
    overprint.width = band.width;
    overprint.height = band.height;
    const cap = overprint.getContext('2d');
    cap.scale(overprint.width / w, overprint.height / stripHeight);
    cap.fillStyle = red;
    cap.fillRect(0, 0, w, stripHeight);
    printGrain(cap, 0, 0, w, stripHeight);
  }

  function geometryLayout(width, height) {
    const w = (900 * width) / height,
      cx = w / 2,
      cy = width / height <= 0.8 ? 420 : 456;
    const portrait = width / height <= 0.8;
    return { w, cx, cy, portrait, r: Math.min(277, w * 0.392) };
  }

  let geometryWidth = 0,
    geometryHeight = 0;
  function place(width, height) {
    if (!width || !height || (width === geometryWidth && height === geometryHeight)) return;
    geometryWidth = width;
    geometryHeight = height;
    const { w, cx, cy, r, portrait } = geometryLayout(width, height);
    placeGeometry(w, cx, cy, r, portrait);
  }

  function* stages(width, height) {
    if (!width || !height) return;
    grain ||= getPaperGrain();
    const { w, cx, cy, r, portrait } = geometryLayout(width, height);
    broadPass(prepare(masses, width, height, printDensity(width, height, false)), w, portrait);
    yield;
    // One ring per slice: either ring is a large canvas of its own.
    const layout = ringLayout(w, portrait);
    for (let i = 0; i < rings.length; i++) {
      paintRing(rings[i], layout[i], w, height);
      yield;
    }
    spearPass(w, height, cx, cy, r);
    yield;
    bandPass(prepareBand(width, height, portrait), w, portrait);
    yield;
    bakeEndcap(w, portrait);
    yield;
    finePass(prepare(orbits, width, height, printDensity(width, height)), w, cx, cy, r, portrait);
  }

  function draw(width, height) {
    place(width, height);
    const bake = stages(width, height);
    while (!bake.next().done);
  }

  return { draw, stages, place };
})();

// drawTowerPrint stays the one-shot entry point; stageTowerPrint exposes the
// same bake as resumable slices for the idle prewarm.
export const drawTowerPrint = towerPrint.draw;
export const stageTowerPrint = towerPrint.stages;
export const placeTowerGeometry = towerPrint.place;
