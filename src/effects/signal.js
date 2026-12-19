// Two impressions from the same negative. Kept at source size, never sampled
// from the composited viewport. The sloping screen belongs to the red plate.
let plates;
export function towerPlates(image) {
  if (plates) return plates;
  if (!image.complete || !image.naturalWidth) return;
  const black = document.createElement('canvas');
  black.width = image.naturalWidth;
  black.height = image.naturalHeight;
  const g = black.getContext('2d');
  g.filter = 'grayscale(1) contrast(1.22)';
  g.drawImage(image, 0, 0);
  const red = black.cloneNode();
  const ink = red.getContext('2d');
  ink.drawImage(black, 0, 0);
  ink.globalCompositeOperation = 'multiply';
  ink.fillStyle = '#eb2019';
  ink.fillRect(0, 0, red.width, red.height);
  ink.strokeStyle = '#15090759';
  ink.lineWidth = 1.1;
  ink.beginPath();
  for (let y = 0; y < red.height + red.width; y += 4) {
    ink.moveTo(0, y);
    ink.lineTo(red.width, y - red.width * 0.46);
  }
  ink.stroke();
  ink.globalCompositeOperation = 'destination-in';
  ink.drawImage(image, 0, 0);
  return (plates = { black, red });
}

// A cluster has one displaced ribbon, a torn edge, and a few hairline losses.
// The source and destination share normalized coordinates, including under zoom.
export function slip(g, source, x, y, w, h, strength, seed, { red, focus, count = 5 } = {}) {
  if (strength < 0.035) return;
  let state = Math.imul(seed + 117, 2654435761);
  function rand() {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  }
  const sw = source.naturalWidth || source.width;
  const sh = source.naturalHeight || source.height;
  g.save();
  g.translate(x, y);
  const opacity = g.globalAlpha * Math.min(1, strength * 3.4);
  const hair = Math.max(0.6, h / 760);
  for (let i = 0; i < count; i++) {
    const row =
      focus === undefined ? (i + 0.18 + rand() * 0.64) / count : focus + (rand() - 0.5) * 0.16;
    const shift = (rand() < 0.5 ? -1 : 1) * (0.024 + rand() ** 2 * 0.155) * strength;
    const band = 0.004 + rand() ** 2 * 0.028;
    for (let j = 0; j < 5; j++) {
      const top = j ? row + (rand() - 0.48) * 0.057 : row;
      const size = j ? (hair / h) * (1 + rand() * 2.4) : band;
      const dx = j ? shift * (rand() * 2.6 - 0.8) : shift;
      const start = rand() * 0.31;
      const span = 1 - start - rand() * 0.31;
      if (top < 0 || top + size > 1) continue;
      const copy = (plate, offset) =>
        g.drawImage(
          plate,
          start * sw,
          top * sh,
          span * sw,
          size * sh,
          (start + offset) * w,
          top * h,
          span * w,
          size * h,
        );
      g.globalAlpha = opacity;
      if (red && !j) copy(red, dx * 1.35 + 0.006);
      copy(j === 2 && red ? red : source, dx);
      if (j === 0 || j === 3) {
        const edge = dx > 0 ? 0.54 : -0.05;
        g.globalAlpha = opacity * 0.8;
        g.fillStyle = j ? '#eee5d6' : rand() > 0.4 ? '#210f0d' : '#a8140f';
        g.fillRect((edge + rand() * 0.12) * w, top * h, w * (0.14 + rand() * 0.33), hair);
        for (let k = 0; k < 6; k++) {
          g.fillRect(
            (edge + rand() * 0.45) * w,
            top * h + hair * (rand() * 9 - 4),
            w * (0.002 + rand() * 0.04),
            hair * rand() * 2,
          );
        }
      }
    }
  }
  g.restore();
}
