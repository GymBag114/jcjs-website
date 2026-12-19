import { register } from '../artwork/engraving.js';

export function printFrame(ctx, index, x, y, w, h) {
  const r = Math.max(4, Math.min(10, w * 0.029));
  const gap = r * 1.8;
  for (const cx of [x - gap, x + w + gap]) {
    for (const cy of [y - gap, y + h + gap]) register(ctx, cx, cy, r, '#3d3028');
  }
  const center = x + w / 2;
  ctx.fillStyle = '#a11811';
  for (let i = 0; i < 3; i++) {
    const active = i === index;
    const stroke = active ? r * 2.8 : r * 0.5;
    ctx.fillRect(center + (i - 1) * r * 3.2 - stroke / 2, y + h + gap, stroke, r * 0.45);
  }
}
