// Elevation and plan share a 200-unit compass. All fine work is printed once
// at the destination density. Path repetition avoids raster ornaments.
const tau = Math.PI * 2;
const ink = '#211c19',
  red = '#aa1711',
  ivory = '#f3ecde';

export function register(g, x, y, r, color) {
  g.save();
  g.translate(x, y);
  g.strokeStyle = color;
  g.lineWidth = Math.max(0.6, r / 12);
  g.beginPath();
  g.arc(0, 0, r * 0.6, 0, tau);
  g.moveTo(-r, 0);
  g.lineTo(r, 0);
  g.moveTo(0, -r);
  g.lineTo(0, r);
  g.stroke();
  g.restore();
}

export function dial(g, x, y, radius, color, divisions, thickness = 1) {
  g.save();
  g.translate(x, y);
  g.fillStyle = color;
  const hair = Math.max(0.6, radius * 0.004) * thickness;
  for (let i = 0; i < divisions; i++) {
    const size = i % 5 ? 1 : 2.3;
    g.fillRect((-hair * size) / 2, -radius, hair * size, radius * (i % 5 ? 0.032 : 0.06));
    g.rotate(tau / divisions);
  }
  g.restore();
}

export function plan(g, x, y, radius, inverse = false) {
  g.save();
  g.translate(x, y);
  g.scale(radius / 100, radius / 100);
  const dark = inverse ? ivory : ink;
  const light = inverse ? ink : ivory;
  function circle(r, color, weight, from = 0, to = tau) {
    g.beginPath();
    g.arc(0, 0, r, from, to);
    g.strokeStyle = color;
    g.lineWidth = weight;
    g.stroke();
  }
  circle(95, dark, 0.46);
  circle(85, red, 0.7);
  circle(83, dark, 0.42);
  circle(78, dark, 1.6);
  circle(78, red, 2.1, 3.7, 5.6);
  circle(76, dark, 0.5);
  circle(64, dark, 1.5);
  circle(57, dark, 0.5);
  circle(54, dark, 1.4);
  circle(39, red, 1);
  circle(36, dark, 0.4);
  circle(22, dark, 0.8);
  circle(10, red, 17);
  dial(g, 0, 0, 94, dark, 120, 0.62);
  for (let i = 0; i < 40; i++) {
    const face = i % 10 === 0 ? red : dark;
    g.fillStyle = face;
    g.fillRect(-3.8, -76, 7.6, 12);
    g.fillRect(-5, -65.3, 10, 2.4);
    g.fillRect(-1.8, -54, 3.6, 10);
    g.fillRect(-3.5, -54, 7, 2);
    g.fillStyle = light;
    g.beginPath();
    g.arc(0, -69, 2.45, Math.PI, tau);
    g.lineTo(2.45, -65.5);
    g.lineTo(-2.45, -65.5);
    g.fill();
    g.fillStyle = red;
    g.fillRect(-0.8, -34, 1.6, 9);
    if (i % 5 === 0) {
      g.strokeStyle = dark;
      g.lineWidth = 0.58;
      g.strokeRect(-3.8, -88, 7.6, 6.8);
      g.fillStyle = face;
      g.fillRect(-0.45, -100, 0.9, 20);
    }
    g.rotate(tau / 40);
  }
  register(g, 0, 0, 9, light);
  g.restore();
}

// Four supplementary plates for the exhibition. Use the same vocabulary
// at close range: a cutaway colonnade, an eclipse, a plan and a spiral ramp.
export function vignette(g, index) {
  g.save();
  const colors = [ivory, ink, red, ivory];
  g.fillStyle = colors[index];
  g.fillRect(0, 0, 512, 512);
  if (index === 0) {
    plan(g, 256, 256, 278);
  } else if (index === 1) {
    g.fillStyle = red;
    g.beginPath();
    g.arc(256, 256, 195, 0, tau);
    g.fill();
    dial(g, 256, 256, 217, ivory, 120, 1.6);
    g.fillStyle = ink;
    g.beginPath();
    g.arc(210, 221, 156, 0, tau);
    g.fill();
    register(g, 256, 256, 42, ivory);
    g.fillStyle = ivory;
    g.fillRect(0, 254, 512, 2);
  } else if (index === 2) {
    g.translate(256, 256);
    g.rotate(-0.36);
    for (let y = -300; y < 400; y += 154) {
      g.fillStyle = ivory;
      g.fillRect(-390, y, 780, 6);
      g.fillRect(-390, y + 14, 780, 2);
      for (let x = -366; x < 400; x += 90) {
        g.beginPath();
        g.arc(x, y + 64, 34, Math.PI, tau);
        g.lineTo(x + 34, y + 145);
        g.lineTo(x - 34, y + 145);
        g.fillStyle = ink;
        g.fill();
        g.fillStyle = ivory;
        g.fillRect(x - 50, y + 60, 31, 5);
      }
    }
  } else {
    g.translate(256, 256);
    for (let i = 0; i < 86; i++) {
      const radius = 21 + i * 3.78;
      g.fillStyle = i > 57 ? red : ink;
      g.fillRect(0, -radius, radius * 0.085, 34 + i * 0.43);
      g.fillRect(0, -radius - 10, 1.5, radius * 0.53);
      g.rotate(0.157);
    }
  }
  g.restore();
}
