// Three square printing plates share the tower’s paper, pigments and engraving.
const paper = '#eae2d2';
const ink = '#252321';
const red = '#a33125';

export function drawSloganPrint(g, label, tower) {
  g.fillStyle = paper;
  g.fillRect(0, 0, 512, 512);
  g.textAlign = 'center';
  g.textBaseline = 'middle';

  function block(x, y, w, h, color) {
    g.fillStyle = color;
    g.fillRect(x, y, w, h);
  }
  function letter(text, x, y, size, color) {
    g.fillStyle = color;
    g.font = '600 ' + size + 'px "Songti SC", "Noto Serif CJK SC", SimSun, serif';
    g.fillText(text, x, y);
  }
  function plate(sx, sy, sw, sh, x, y, w, h) {
    g.save();
    g.globalCompositeOperation = 'multiply';
    g.drawImage(tower, sx, sy, sw, sh, x, y, w, h);
    g.restore();
  }

  if (label === '团结') {
    // Two chamfered links. At one crossing the paper link passes over the iron.
    block(0, 0, 512, 512, red);
    g.save();
    g.translate(256, 256);
    g.rotate(-Math.PI / 5);
    const link = new Path2D(
      'M-146 -57 L-96 -104 H96 L146 -57 V57 L96 104 H-96 L-146 57 Z ' +
      'M-91 -32 L-69 -55 H69 L91 -32 V32 L69 55 H-69 L-91 32 Z',
    );
    function printLink(center, color, engraved) {
      g.save();
      g.translate(center, 0);
      g.clip(link, 'evenodd');
      block(-146, -104, 292, 208, color);
      if (engraved) plate(146, 470, 455, 325, -146, -104, 292, 208);
      g.restore();
    }
    printLink(-96, paper, true);
    printLink(96, ink, false);
    g.save();
    g.beginPath();
    g.rect(-54, 0, 108, 110);
    g.clip();
    printLink(-96, paper, true);
    g.restore();
    // Keep the characters upright inside the angled apertures.
    for (const [i, center] of [-107, 107].entries()) {
      g.save();
      g.translate(center, 0);
      g.rotate(Math.PI / 5);
      letter(label[i], 0, -2, 90, paper);
      g.restore();
    }
    g.restore();
  } else if (label === '平等') {
    // Two equal spans cut across a vermilion disc. The reversed type and
    // architectural sections exchange ends about the centre of the sheet.
    g.fillStyle = red;
    g.beginPath();
    g.arc(256, 256, 206, 0, Math.PI * 2);
    g.fill();
    for (let i = 0; i < 2; i++) {
      const y = 106 + 174 * i;
      block(20, y, 472, 126, ink);
      g.save();
      g.translate(i ? 20 : 184, y);
      if (i) {
        g.translate(308, 0);
        g.scale(-1, 1);
      }
      block(0, 0, 308, 126, '#c2b8a5');
      plate(116, 660, 515, 211, 0, 0, 308, 126);
      g.restore();
      letter(label[i], i ? 410 : 102, y + 58, 107, paper);
    }
  } else {
    // The same bay repeats on a three-column building grid.
    const bay = 150;
    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < 3; col++) {
        const x = 23 + col * 158,
          y = 23 + row * 158;
        if (col === row) {
          block(x, y, bay, bay, row === 1 ? red : ink);
          if (row !== 1) letter(row === 0 ? '秩' : '序', x + 75, y + 76, 121, paper);
        } else {
          block(x, y, bay, bay, '#c7bcab');
          plate(175 + col * 105, 420 + row * 135, 176, 176, x, y, bay, bay);
        }
      }
    }
  }
}
