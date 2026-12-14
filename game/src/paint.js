// Painters for Twin Lanterns: backdrop washes and one small drawing routine per
// object kind. Everything is flat vector shapes with a soft outline, drawn in
// panel space (560x560) so both panels share identical geometry.

function rr(g, x, y, w, h, r) {
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
}
function circle(g, x, y, r, fill) {
  g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { g.fillStyle = fill; g.fill(); }
}
function tri(g, x1, y1, x2, y2, x3, y3, fill) {
  g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.lineTo(x3, y3); g.closePath();
  g.fillStyle = fill; g.fill();
}
function shade(hex, f) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.min(255, Math.max(0, Math.round(((n >> 16) & 255) * f)));
  const gg = Math.min(255, Math.max(0, Math.round(((n >> 8) & 255) * f)));
  const b = Math.min(255, Math.max(0, Math.round((n & 255) * f)));
  return `rgb(${r},${gg},${b})`;
}

function baseWash(g, scene) {
  const grad = g.createLinearGradient(0, 0, 0, 560);
  grad.addColorStop(0, scene.sky[0]);
  grad.addColorStop(0.72, scene.sky[1]);
  grad.addColorStop(0.72, scene.ground);
  grad.addColorStop(1, shade(scene.ground.startsWith('#') ? scene.ground : '#333333', 0.8));
  g.fillStyle = grad;
  g.fillRect(0, 0, 560, 560);

  g.save();
  if (scene.back === 'harbor') {
    g.fillStyle = 'rgba(20,40,70,0.55)';
    g.beginPath(); g.moveTo(0, 404);
    for (let x = 0; x <= 560; x += 40) g.lineTo(x, 404 + Math.sin(x / 55) * 7);
    g.lineTo(560, 560); g.lineTo(0, 560); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(255,220,170,0.35)'; g.lineWidth = 3;
    for (let i = 0; i < 5; i++) {
      g.beginPath();
      g.moveTo(60 + i * 105, 446 + (i % 2) * 34);
      g.lineTo(120 + i * 105, 446 + (i % 2) * 34);
      g.stroke();
    }
    g.fillStyle = '#3a2c22'; g.fillRect(0, 486, 250, 14);
    for (let x = 18; x < 250; x += 46) g.fillRect(x, 486, 8, 42);
  } else if (scene.back === 'market') {
    g.fillStyle = 'rgba(16,10,28,0.7)';
    g.fillRect(0, 250, 70, 310); g.fillRect(492, 230, 68, 330);
    g.fillStyle = 'rgba(255,200,120,0.85)';
    [[22, 300], [40, 360], [516, 290], [534, 350]].forEach(([x, y]) => g.fillRect(x, y, 12, 16));
    g.strokeStyle = 'rgba(255,214,140,0.5)'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(0, 196); g.quadraticCurveTo(280, 236, 560, 196); g.stroke();
  } else if (scene.back === 'garden') {
    g.fillStyle = 'rgba(255,255,255,0.35)';
    g.beginPath(); g.ellipse(282, 430, 300, 60, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#7a5a3a';
    g.beginPath(); g.moveTo(250, 560); g.lineTo(282, 448); g.lineTo(314, 560); g.closePath(); g.fill();
    g.fillStyle = 'rgba(90,140,70,0.8)';
    for (let i = 0; i < 26; i++) {
      const x = (i * 97) % 560, y = 470 + ((i * 53) % 80);
      g.fillRect(x, y, 3, 9);
    }
  } else if (scene.back === 'bakery') {
    g.fillStyle = 'rgba(120,70,40,0.35)';
    g.fillRect(0, 300, 66, 260); g.fillRect(496, 286, 64, 274);
    g.fillStyle = 'rgba(255,240,210,0.9)';
    [[18, 340], [18, 400], [514, 330], [514, 396]].forEach(([x, y]) => g.fillRect(x, y, 14, 20));
    g.fillStyle = 'rgba(90,55,30,0.5)'; g.fillRect(0, 492, 560, 8);
  } else if (scene.back === 'observatory') {
    g.fillStyle = 'rgba(255,255,255,0.8)';
    for (let i = 0; i < 60; i++) {
      const x = (i * 137) % 560, y = (i * 89) % 300;
      g.fillRect(x, y, 2, 2);
    }
    g.fillStyle = '#1b1836';
    g.beginPath(); g.ellipse(282, 560, 360, 130, 0, Math.PI, Math.PI * 2); g.fill();
  } else if (scene.back === 'train') {
    g.fillStyle = 'rgba(255,255,255,0.75)';
    for (let i = 0; i < 44; i++) g.fillRect((i * 151) % 560, (i * 71) % 240, 2, 2);
    g.fillStyle = '#3a3a3a'; g.fillRect(0, 478, 560, 7); g.fillRect(0, 496, 560, 7);
    g.fillStyle = '#5a4632';
    for (let x = 8; x < 560; x += 36) g.fillRect(x, 476, 14, 30);
  }
  g.restore();
}

const PAINTERS = {
  sun(g, o) {
    g.strokeStyle = o.c; g.lineWidth = 5; g.lineCap = 'round';
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      g.beginPath();
      g.moveTo(o.x + Math.cos(a) * o.s * 1.15, o.y + Math.sin(a) * o.s * 1.15);
      g.lineTo(o.x + Math.cos(a) * o.s * 1.5, o.y + Math.sin(a) * o.s * 1.5);
      g.stroke();
    }
    circle(g, o.x, o.y, o.s, o.c);
    circle(g, o.x, o.y, o.s * 0.72, shade(o.c, 1.12));
  },
  moon(g, o) {
    circle(g, o.x, o.y, o.s, o.c);
    g.globalCompositeOperation = 'destination-out';
    circle(g, o.x + (o.flip ? -o.s * 0.55 : o.s * 0.55), o.y - o.s * 0.25, o.s * 0.85, '#000');
    g.globalCompositeOperation = 'source-over';
  },
  cloud(g, o) {
    g.fillStyle = o.c;
    [[0, 0, 1], [-0.9, 0.25, 0.7], [0.9, 0.25, 0.75], [0.2, -0.35, 0.7]].forEach(([dx, dy, k]) => {
      g.beginPath(); g.arc(o.x + dx * o.s, o.y + dy * o.s, o.s * k, 0, Math.PI * 2); g.fill();
    });
    g.fillRect(o.x - o.s * 1.5, o.y, o.s * 3, o.s * 0.55);
  },
  star(g, o) {
    g.fillStyle = o.c; g.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i / 10) * Math.PI * 2;
      const r = i % 2 ? o.s * 0.45 : o.s;
      const x = o.x + Math.cos(a) * r, y = o.y + Math.sin(a) * r;
      if (i === 0) g.moveTo(x, y); else g.lineTo(x, y);
    }
    g.closePath(); g.fill();
  },
  bird(g, o) {
    g.strokeStyle = o.c; g.lineWidth = Math.max(2.5, o.s * 0.28); g.lineCap = 'round';
    g.beginPath();
    g.arc(o.x - o.s * 0.55, o.y, o.s * 0.6, Math.PI * 1.15, Math.PI * 1.95);
    g.arc(o.x + o.s * 0.55, o.y, o.s * 0.6, Math.PI * 1.05, Math.PI * 1.85);
    g.stroke();
  },
  lighthouse(g, o) {
    const w = o.s * 0.52, top = o.y - o.s, bot = o.y + o.s;
    for (let i = 0; i < 4; i++) {
      g.fillStyle = i % 2 ? '#f2e6cf' : o.c;
      const y1 = top + (i * o.s * 2) / 4, y2 = top + ((i + 1) * o.s * 2) / 4;
      const w1 = w * (0.72 + i * 0.1), w2 = w * (0.72 + (i + 1) * 0.1);
      g.beginPath();
      g.moveTo(o.x - w1 / 2, y1); g.lineTo(o.x + w1 / 2, y1);
      g.lineTo(o.x + w2 / 2, y2); g.lineTo(o.x - w2 / 2, y2);
      g.closePath(); g.fill();
    }
    g.fillStyle = '#2b2b3a'; g.fillRect(o.x - w * 0.42, top - o.s * 0.34, w * 0.84, o.s * 0.36);
    circle(g, o.x, top - o.s * 0.16, o.s * 0.13, '#ffe9a0');
    tri(g, o.x - w * 0.55, top - o.s * 0.34, o.x + w * 0.55, top - o.s * 0.34, o.x, top - o.s * 0.62, '#2b2b3a');
    g.fillStyle = '#2b2b3a'; rr(g, o.x - o.s * 0.11, bot - o.s * 0.42, o.s * 0.22, o.s * 0.42, 6); g.fill();
  },
  boat(g, o) {
    g.fillStyle = o.c;
    g.beginPath();
    g.moveTo(o.x - o.s, o.y); g.lineTo(o.x + o.s, o.y);
    g.lineTo(o.x + o.s * 0.62, o.y + o.s * 0.5); g.lineTo(o.x - o.s * 0.62, o.y + o.s * 0.5);
    g.closePath(); g.fill();
    g.strokeStyle = '#5a3a22'; g.lineWidth = 4;
    g.beginPath(); g.moveTo(o.x, o.y); g.lineTo(o.x, o.y - o.s * 1.5); g.stroke();
    tri(g, o.x + 3, o.y - o.s * 1.45, o.x + 3, o.y - 4, o.x + o.s * 0.78, o.y - 4, o.sail || '#f2e6cf');
    tri(g, o.x - 3, o.y - o.s * 1.3, o.x - 3, o.y - 4, o.x - o.s * 0.6, o.y - 4, shade(o.sail || '#f2e6cf', 0.88));
  },
  lantern(g, o) {
    g.strokeStyle = 'rgba(40,30,20,0.8)'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(o.x, o.y - o.s * 1.7); g.lineTo(o.x, o.y - o.s * 0.8); g.stroke();
    const glow = g.createRadialGradient(o.x, o.y, 2, o.x, o.y, o.s * 2.1);
    glow.addColorStop(0, 'rgba(255,200,110,0.5)');
    glow.addColorStop(1, 'rgba(255,200,110,0)');
    g.fillStyle = glow; g.beginPath(); g.arc(o.x, o.y, o.s * 2.1, 0, Math.PI * 2); g.fill();
    g.fillStyle = o.c;
    g.beginPath(); g.ellipse(o.x, o.y, o.s * 0.78, o.s, 0, 0, Math.PI * 2); g.fill();
    g.strokeStyle = shade(o.c, 0.7); g.lineWidth = 1.6;
    [-0.4, 0, 0.4].forEach((k) => {
      g.beginPath(); g.ellipse(o.x, o.y, Math.abs(o.s * k) + 1, o.s, 0, 0, Math.PI * 2); g.stroke();
    });
    g.fillStyle = '#5a3a22';
    g.fillRect(o.x - o.s * 0.34, o.y - o.s * 1.12, o.s * 0.68, o.s * 0.22);
    g.fillRect(o.x - o.s * 0.34, o.y + o.s * 0.92, o.s * 0.68, o.s * 0.22);
  },
  crate(g, o) {
    const n = o.count || 1;
    for (let i = 0; i < n; i++) {
      const x = o.x + (i - (n - 1) / 2) * o.s * 1.15, y = o.y - (i === 1 && n === 3 ? o.s * 0.9 : 0);
      g.fillStyle = i % 2 ? shade(o.c, 0.85) : o.c;
      g.fillRect(x - o.s / 2, y - o.s / 2, o.s, o.s);
      g.strokeStyle = shade(o.c, 0.6); g.lineWidth = 2.5;
      g.strokeRect(x - o.s / 2, y - o.s / 2, o.s, o.s);
      g.beginPath();
      g.moveTo(x - o.s / 2, y - o.s / 2); g.lineTo(x + o.s / 2, y + o.s / 2);
      g.moveTo(x + o.s / 2, y - o.s / 2); g.lineTo(x - o.s / 2, y + o.s / 2);
      g.stroke();
    }
  },
  barrel(g, o) {
    g.fillStyle = o.c;
    g.beginPath(); g.ellipse(o.x, o.y, o.s * 0.72, o.s, 0, 0, Math.PI * 2); g.fill();
    g.strokeStyle = shade(o.c, 0.55); g.lineWidth = 3;
    [-0.55, 0, 0.55].forEach((k) => {
      g.beginPath(); g.moveTo(o.x - o.s * 0.7, o.y + o.s * k); g.lineTo(o.x + o.s * 0.7, o.y + o.s * k); g.stroke();
    });
  },
  cat(g, o) {
    const d = o.flip ? -1 : 1;
    g.fillStyle = o.c;
    g.beginPath(); g.ellipse(o.x, o.y + o.s * 0.25, o.s * 0.95, o.s * 0.62, 0, 0, Math.PI * 2); g.fill();
    circle(g, o.x + d * o.s * 0.72, o.y - o.s * 0.3, o.s * 0.52, o.c);
    tri(g, o.x + d * o.s * 0.38, o.y - o.s * 0.62, o.x + d * o.s * 0.62, o.y - o.s * 1.05, o.x + d * o.s * 0.8, o.y - o.s * 0.55, o.c);
    tri(g, o.x + d * o.s * 0.85, o.y - o.s * 0.6, o.x + d * o.s * 1.12, o.y - o.s * 0.95, o.x + d * o.s * 1.18, o.y - o.s * 0.4, o.c);
    g.strokeStyle = o.c; g.lineWidth = o.s * 0.3; g.lineCap = 'round';
    g.beginPath();
    g.moveTo(o.x - d * o.s * 0.85, o.y + o.s * 0.3);
    g.quadraticCurveTo(o.x - d * o.s * 1.5, o.y - o.s * 0.2, o.x - d * o.s * 1.25, o.y - o.s * 0.95);
    g.stroke();
    circle(g, o.x + d * o.s * 0.88, o.y - o.s * 0.36, o.s * 0.09, '#ffd166');
  },
  flag(g, o) {
    const d = o.flip ? -1 : 1;
    g.strokeStyle = '#4a3626'; g.lineWidth = 3.5;
    g.beginPath(); g.moveTo(o.x, o.y + o.s); g.lineTo(o.x, o.y - o.s); g.stroke();
    g.fillStyle = o.c;
    g.beginPath();
    g.moveTo(o.x, o.y - o.s);
    g.quadraticCurveTo(o.x + d * o.s * 0.8, o.y - o.s * 0.85, o.x + d * o.s * 1.5, o.y - o.s * 0.55);
    g.quadraticCurveTo(o.x + d * o.s * 0.8, o.y - o.s * 0.3, o.x, o.y - o.s * 0.18);
    g.closePath(); g.fill();
  },
  wave(g, o) {
    g.strokeStyle = o.c; g.lineWidth = 4; g.lineCap = 'round';
    g.beginPath();
    g.arc(o.x - o.s * 0.5, o.y, o.s * 0.5, Math.PI, Math.PI * 2);
    g.arc(o.x + o.s * 0.5, o.y, o.s * 0.5, Math.PI, Math.PI * 2);
    g.stroke();
  },
  stall(g, o) {
    g.fillStyle = '#6a4630';
    g.fillRect(o.x - o.s * 0.8, o.y, o.s * 1.6, o.s * 0.95);
    g.fillStyle = shade(o.c, 0.75);
    g.fillRect(o.x - o.s * 0.8, o.y, o.s * 1.6, o.s * 0.2);
    for (let i = 0; i < 5; i++) {
      g.fillStyle = i % 2 ? o.awning : o.c;
      const x = o.x - o.s + (i * o.s * 2) / 5;
      g.beginPath();
      g.moveTo(x, o.y - o.s * 0.28); g.lineTo(x + (o.s * 2) / 5, o.y - o.s * 0.28);
      g.lineTo(x + (o.s * 2) / 5 - o.s * 0.08, o.y - o.s * 0.78); g.lineTo(x + o.s * 0.08, o.y - o.s * 0.78);
      g.closePath(); g.fill();
      circle(g, x + o.s * 0.2, o.y - o.s * 0.28, o.s * 0.11, i % 2 ? o.awning : o.c);
    }
    g.fillStyle = '#ffd166';
    for (let i = 0; i < 4; i++) circle(g, o.x - o.s * 0.55 + i * o.s * 0.36, o.y + o.s * 0.42, o.s * 0.13, ['#e4572e', '#ffd166', '#7bc950', '#ff6b6b'][i]);
  },
  jar(g, o) {
    const n = o.count || 1;
    for (let i = 0; i < n; i++) {
      const x = o.x + i * o.s * 1.5;
      g.fillStyle = i ? shade(o.c, 0.8) : o.c;
      g.beginPath(); g.ellipse(x, o.y + o.s * 0.25, o.s * 0.72, o.s * 0.85, 0, 0, Math.PI * 2); g.fill();
      g.fillRect(x - o.s * 0.34, o.y - o.s * 0.85, o.s * 0.68, o.s * 0.4);
      g.fillStyle = shade(o.c, 0.6);
      g.fillRect(x - o.s * 0.42, o.y - o.s * 0.95, o.s * 0.84, o.s * 0.18);
    }
  },
  basket(g, o) {
    g.fillStyle = o.c;
    g.beginPath();
    g.moveTo(o.x - o.s, o.y - o.s * 0.2); g.lineTo(o.x + o.s, o.y - o.s * 0.2);
    g.lineTo(o.x + o.s * 0.72, o.y + o.s * 0.8); g.lineTo(o.x - o.s * 0.72, o.y + o.s * 0.8);
    g.closePath(); g.fill();
    g.strokeStyle = shade(o.c, 0.65); g.lineWidth = 2.5;
    [-0.1, 0.25, 0.55].forEach((k) => {
      g.beginPath(); g.moveTo(o.x - o.s * (1 - k * 0.3), o.y + o.s * k); g.lineTo(o.x + o.s * (1 - k * 0.3), o.y + o.s * k); g.stroke();
    });
    for (let i = 0; i < 5; i++) {
      circle(g, o.x - o.s * 0.6 + i * o.s * 0.3, o.y - o.s * 0.34 - (i % 2) * o.s * 0.16, o.s * 0.24, o.fruit);
    }
  },
  sign(g, o) {
    g.fillStyle = '#5a3a22'; g.fillRect(o.x - 3, o.y, 6, o.s * 1.5);
    g.fillStyle = o.c; rr(g, o.x - o.s, o.y - o.s * 0.62, o.s * 2, o.s * 1.05, 8); g.fill();
    g.strokeStyle = shade(o.c, 0.6); g.lineWidth = 3;
    rr(g, o.x - o.s, o.y - o.s * 0.62, o.s * 2, o.s * 1.05, 8); g.stroke();
    g.fillStyle = shade(o.c, 0.45);
    g.fillRect(o.x - o.s * 0.62, o.y - o.s * 0.34, o.s * 1.24, o.s * 0.16);
    g.fillRect(o.x - o.s * 0.42, o.y - o.s * 0.02, o.s * 0.84, o.s * 0.16);
  },
  tree(g, o) {
    const n = o.count || 1;
    for (let i = 0; i < n; i++) {
      const x = o.x + i * o.s * 0.85;
      g.fillStyle = '#6a4630';
      g.fillRect(x - o.s * 0.09, o.y, o.s * 0.18, o.s * 0.95);
      [[0, -0.55, 0.62], [-0.42, -0.2, 0.46], [0.42, -0.2, 0.46], [0, -0.05, 0.55]].forEach(([dx, dy, k]) => {
        circle(g, x + dx * o.s, o.y + dy * o.s, o.s * k, o.c);
      });
      [[-0.3, -0.5], [0.25, -0.75], [0.4, -0.15], [-0.45, -0.1], [0.05, -0.3]].forEach(([dx, dy]) => {
        circle(g, x + dx * o.s, o.y + dy * o.s, o.s * 0.09, o.fruit || '#e4572e');
      });
    }
  },
  pine(g, o) {
    const n = o.count || 1;
    for (let i = 0; i < n; i++) {
      const x = o.x + i * o.s * 0.8;
      g.fillStyle = '#4a3626'; g.fillRect(x - o.s * 0.07, o.y + o.s * 0.5, o.s * 0.14, o.s * 0.5);
      for (let t = 0; t < 3; t++) {
        const w = o.s * (0.85 - t * 0.22), y = o.y + o.s * 0.55 - t * o.s * 0.5;
        tri(g, x - w / 2, y, x + w / 2, y, x, y - o.s * 0.62, t % 2 ? shade(o.c, 1.18) : o.c);
      }
    }
  },
  house(g, o) {
    g.fillStyle = o.c; g.fillRect(o.x - o.s * 0.8, o.y - o.s * 0.2, o.s * 1.6, o.s * 1.1);
    tri(g, o.x - o.s * 0.98, o.y - o.s * 0.2, o.x + o.s * 0.98, o.y - o.s * 0.2, o.x, o.y - o.s * 1.05, o.roof);
    g.fillStyle = '#6a4630'; rr(g, o.x - o.s * 0.2, o.y + o.s * 0.3, o.s * 0.4, o.s * 0.6, 6); g.fill();
    circle(g, o.x + o.s * 0.1, o.y + o.s * 0.62, 3.5, '#ffd166');
    g.fillStyle = '#ffe9a0';
    g.fillRect(o.x - o.s * 0.62, o.y + o.s * 0.08, o.s * 0.3, o.s * 0.3);
    g.fillRect(o.x + o.s * 0.32, o.y + o.s * 0.08, o.s * 0.3, o.s * 0.3);
    g.fillStyle = shade(o.roof, 0.8); g.fillRect(o.x + o.s * 0.42, o.y - o.s * 0.95, o.s * 0.2, o.s * 0.45);
  },
  shop(g, o) {
    g.fillStyle = o.c; g.fillRect(o.x - o.s * 0.85, o.y - o.s * 0.55, o.s * 1.7, o.s * 1.35);
    g.fillStyle = shade(o.c, 0.82); g.fillRect(o.x - o.s * 0.85, o.y - o.s * 0.55, o.s * 1.7, o.s * 0.22);
    for (let i = 0; i < 7; i++) {
      g.fillStyle = i % 2 ? '#f2e6cf' : o.awning;
      const x = o.x - o.s * 0.9 + (i * o.s * 1.8) / 7;
      g.fillRect(x, o.y - o.s * 0.12, (o.s * 1.8) / 7, o.s * 0.3);
      circle(g, x + (o.s * 0.9) / 7, o.y + o.s * 0.18, o.s * 0.09, i % 2 ? '#f2e6cf' : o.awning);
    }
    g.fillStyle = '#bfe3ea'; g.fillRect(o.x - o.s * 0.68, o.y + o.s * 0.3, o.s * 0.85, o.s * 0.42);
    g.fillStyle = '#6a4630'; rr(g, o.x + o.s * 0.34, o.y + o.s * 0.26, o.s * 0.36, o.s * 0.54, 5); g.fill();
    g.fillStyle = '#ffe9a0';
    g.fillRect(o.x - o.s * 0.55, o.y - o.s * 0.42, o.s * 0.26, o.s * 0.2);
    g.fillRect(o.x + o.s * 0.3, o.y - o.s * 0.42, o.s * 0.26, o.s * 0.2);
  },
  flower(g, o) {
    g.strokeStyle = '#3f7a3a'; g.lineWidth = 3.5;
    g.beginPath(); g.moveTo(o.x, o.y + o.s * 1.3); g.quadraticCurveTo(o.x + 4, o.y + o.s * 0.6, o.x, o.y); g.stroke();
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      circle(g, o.x + Math.cos(a) * o.s * 0.62, o.y + Math.sin(a) * o.s * 0.62, o.s * 0.5, o.c);
    }
    circle(g, o.x, o.y, o.s * 0.42, '#ffd166');
  },
  mushroom(g, o) {
    const n = o.count || 1;
    for (let i = 0; i < n; i++) {
      const x = o.x + (i - (n - 1) / 2) * o.s * 1.5, k = i === 1 ? 0.7 : 1;
      g.fillStyle = '#f2e6cf';
      g.beginPath(); g.ellipse(x, o.y + o.s * 0.5 * k, o.s * 0.34 * k, o.s * 0.55 * k, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = o.c;
      g.beginPath(); g.arc(x, o.y + o.s * 0.1 * k, o.s * 0.95 * k, Math.PI, Math.PI * 2); g.closePath(); g.fill();
      circle(g, x - o.s * 0.35 * k, o.y - o.s * 0.35 * k, o.s * 0.14 * k, '#ffffff');
      circle(g, x + o.s * 0.3 * k, o.y - o.s * 0.5 * k, o.s * 0.11 * k, '#ffffff');
      circle(g, x + o.s * 0.05 * k, o.y - o.s * 0.15 * k, o.s * 0.09 * k, '#ffffff');
    }
  },
  butterfly(g, o) {
    const d = o.flip ? -1 : 1;
    g.fillStyle = o.c;
    [[-0.55, -0.4], [0.55, -0.4], [-0.45, 0.4], [0.45, 0.4]].forEach(([dx, dy]) => {
      g.beginPath();
      g.ellipse(o.x + d * dx * o.s, o.y + dy * o.s, o.s * 0.55, o.s * 0.4, d * dx * 0.7, 0, Math.PI * 2);
      g.fill();
    });
    g.fillStyle = '#2b2b3a';
    g.beginPath(); g.ellipse(o.x, o.y, o.s * 0.16, o.s * 0.7, 0, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#2b2b3a'; g.lineWidth = 2;
    g.beginPath();
    g.moveTo(o.x, o.y - o.s * 0.6); g.lineTo(o.x - o.s * 0.4, o.y - o.s * 1.05);
    g.moveTo(o.x, o.y - o.s * 0.6); g.lineTo(o.x + o.s * 0.4, o.y - o.s * 1.05);
    g.stroke();
  },
  bee(g, o) {
    g.fillStyle = 'rgba(255,255,255,0.75)';
    g.beginPath(); g.ellipse(o.x - o.s * 0.2, o.y - o.s * 0.75, o.s * 0.55, o.s * 0.32, -0.5, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.ellipse(o.x + o.s * 0.35, o.y - o.s * 0.7, o.s * 0.5, o.s * 0.3, 0.5, 0, Math.PI * 2); g.fill();
    g.fillStyle = o.c;
    g.beginPath(); g.ellipse(o.x, o.y, o.s * 0.95, o.s * 0.72, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#2b2b3a';
    [-0.35, 0.05, 0.45].forEach((k) => g.fillRect(o.x + o.s * k - o.s * 0.11, o.y - o.s * 0.66, o.s * 0.22, o.s * 1.32));
    circle(g, o.x - o.s * 0.72, o.y - o.s * 0.15, o.s * 0.13, '#2b2b3a');
  },
  fence(g, o) {
    g.fillStyle = o.c;
    for (let i = 0; i < 9; i++) {
      const x = o.x - o.s + i * (o.s * 2) / 8;
      g.beginPath();
      g.moveTo(x - 7, o.y + o.s * 0.32); g.lineTo(x - 7, o.y - o.s * 0.22);
      g.lineTo(x, o.y - o.s * 0.38); g.lineTo(x + 7, o.y - o.s * 0.22);
      g.lineTo(x + 7, o.y + o.s * 0.32); g.closePath(); g.fill();
    }
    g.fillStyle = shade(o.c, 0.8);
    g.fillRect(o.x - o.s - 6, o.y - o.s * 0.08, o.s * 2 + 12, 7);
    g.fillRect(o.x - o.s - 6, o.y + o.s * 0.16, o.s * 2 + 12, 7);
  },
  bread(g, o) {
    const n = o.count || 1;
    for (let i = 0; i < n; i++) {
      const x = o.x + (i - (n - 1) / 2) * o.s * 1.7;
      g.fillStyle = i % 2 ? shade(o.c, 0.88) : o.c;
      g.beginPath(); g.ellipse(x, o.y, o.s * 1.05, o.s * 0.68, 0, 0, Math.PI * 2); g.fill();
      g.strokeStyle = shade(o.c, 0.7); g.lineWidth = 3; g.lineCap = 'round';
      [-0.45, 0, 0.45].forEach((k) => {
        g.beginPath();
        g.moveTo(x + o.s * k - o.s * 0.16, o.y - o.s * 0.34);
        g.lineTo(x + o.s * k + o.s * 0.16, o.y - o.s * 0.05);
        g.stroke();
      });
    }
  },
  cake(g, o) {
    g.fillStyle = '#e8e0d0';
    g.beginPath(); g.ellipse(o.x, o.y + o.s * 0.72, o.s * 1.25, o.s * 0.3, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = o.c; g.fillRect(o.x - o.s, o.y - o.s * 0.1, o.s * 2, o.s * 0.8);
    g.fillStyle = shade(o.c, 0.9); g.fillRect(o.x - o.s * 0.78, o.y - o.s * 0.72, o.s * 1.56, o.s * 0.62);
    g.fillStyle = o.top;
    for (let i = 0; i < 6; i++) circle(g, o.x - o.s * 0.85 + i * o.s * 0.34, o.y - o.s * 0.1, o.s * 0.17, o.top);
    for (let i = 0; i < 3; i++) {
      circle(g, o.x - o.s * 0.45 + i * o.s * 0.45, o.y - o.s * 0.88, o.s * 0.17, '#c94f4f');
      g.strokeStyle = '#3f7a3a'; g.lineWidth = 2.5;
      g.beginPath(); g.moveTo(o.x - o.s * 0.45 + i * o.s * 0.45, o.y - o.s * 1.0);
      g.lineTo(o.x - o.s * 0.38 + i * o.s * 0.45, o.y - o.s * 1.18); g.stroke();
    }
  },
  bicycle(g, o) {
    const d = o.flip ? -1 : 1;
    g.strokeStyle = '#2b2b3a'; g.lineWidth = 4;
    [-0.75, 0.75].forEach((k) => {
      g.beginPath(); g.arc(o.x + d * o.s * k, o.y + o.s * 0.35, o.s * 0.42, 0, Math.PI * 2); g.stroke();
    });
    g.strokeStyle = o.c; g.lineWidth = 5; g.lineCap = 'round';
    g.beginPath();
    g.moveTo(o.x - d * o.s * 0.75, o.y + o.s * 0.35);
    g.lineTo(o.x - d * o.s * 0.15, o.y - o.s * 0.35);
    g.lineTo(o.x + d * o.s * 0.55, o.y - o.s * 0.3);
    g.lineTo(o.x + d * o.s * 0.75, o.y + o.s * 0.35);
    g.moveTo(o.x - d * o.s * 0.15, o.y - o.s * 0.35);
    g.lineTo(o.x + d * o.s * 0.1, o.y + o.s * 0.35);
    g.lineTo(o.x + d * o.s * 0.55, o.y - o.s * 0.3);
    g.stroke();
    g.strokeStyle = '#2b2b3a'; g.lineWidth = 4;
    g.beginPath();
    g.moveTo(o.x - d * o.s * 0.32, o.y - o.s * 0.48); g.lineTo(o.x + d * o.s * 0.02, o.y - o.s * 0.48);
    g.moveTo(o.x + d * o.s * 0.55, o.y - o.s * 0.3); g.lineTo(o.x + d * o.s * 0.62, o.y - o.s * 0.58);
    g.stroke();
  },
  dome(g, o) {
    g.fillStyle = shade(o.c, 0.82);
    g.fillRect(o.x - o.s * 0.85, o.y, o.s * 1.7, o.s * 0.95);
    g.fillStyle = o.c;
    g.beginPath(); g.arc(o.x, o.y, o.s * 0.85, Math.PI, Math.PI * 2); g.closePath(); g.fill();
    g.fillStyle = o.band; g.fillRect(o.x - o.s * 0.85, o.y - o.s * 0.14, o.s * 1.7, o.s * 0.16);
    g.save();
    g.translate(o.x, o.y); g.rotate(-0.6);
    g.fillStyle = shade(o.c, 0.7); g.fillRect(-o.s * 0.13, -o.s * 0.88, o.s * 0.26, o.s * 0.6);
    g.restore();
    g.fillStyle = '#ffe9a0';
    g.fillRect(o.x - o.s * 0.55, o.y + o.s * 0.3, o.s * 0.24, o.s * 0.3);
    g.fillRect(o.x + o.s * 0.3, o.y + o.s * 0.3, o.s * 0.24, o.s * 0.3);
    g.fillStyle = '#4a3626'; rr(g, o.x - o.s * 0.16, o.y + o.s * 0.42, o.s * 0.32, o.s * 0.53, 6); g.fill();
  },
  telescope(g, o) {
    g.save(); g.translate(o.x, o.y); g.rotate(-0.55);
    g.fillStyle = o.c; rr(g, -o.s * 0.16, -o.s, o.s * 0.32, o.s * 1.5, 7); g.fill();
    g.fillStyle = shade(o.c, 0.7); g.fillRect(-o.s * 0.2, -o.s * 1.08, o.s * 0.4, o.s * 0.2);
    circle(g, 0, -o.s * 1.0, o.s * 0.11, '#a8e6ff');
    g.restore();
    g.strokeStyle = '#4a4a5e'; g.lineWidth = 5; g.lineCap = 'round';
    g.beginPath();
    g.moveTo(o.x, o.y + o.s * 0.35); g.lineTo(o.x - o.s * 0.55, o.y + o.s * 1.25);
    g.moveTo(o.x, o.y + o.s * 0.35); g.lineTo(o.x + o.s * 0.55, o.y + o.s * 1.25);
    g.moveTo(o.x, o.y + o.s * 0.35); g.lineTo(o.x, o.y + o.s * 1.25);
    g.stroke();
  },
  owl(g, o) {
    g.fillStyle = o.c;
    g.beginPath(); g.ellipse(o.x, o.y, o.s * 0.78, o.s, 0, 0, Math.PI * 2); g.fill();
    tri(g, o.x - o.s * 0.7, o.y - o.s * 0.6, o.x - o.s * 0.45, o.y - o.s * 1.15, o.x - o.s * 0.15, o.y - o.s * 0.75, o.c);
    tri(g, o.x + o.s * 0.7, o.y - o.s * 0.6, o.x + o.s * 0.45, o.y - o.s * 1.15, o.x + o.s * 0.15, o.y - o.s * 0.75, o.c);
    circle(g, o.x - o.s * 0.32, o.y - o.s * 0.35, o.s * 0.3, '#f6e7c1');
    circle(g, o.x + o.s * 0.32, o.y - o.s * 0.35, o.s * 0.3, '#f6e7c1');
    circle(g, o.x - o.s * 0.32, o.y - o.s * 0.35, o.s * 0.14, '#2b2b3a');
    circle(g, o.x + o.s * 0.32, o.y - o.s * 0.35, o.s * 0.14, '#2b2b3a');
    tri(g, o.x - o.s * 0.14, o.y - o.s * 0.08, o.x + o.s * 0.14, o.y - o.s * 0.08, o.x, o.y + o.s * 0.14, '#e88c3a');
    g.fillStyle = shade(o.c, 1.2);
    g.beginPath(); g.ellipse(o.x, o.y + o.s * 0.45, o.s * 0.45, o.s * 0.5, 0, 0, Math.PI * 2); g.fill();
  },
  comet(g, o) {
    const grad = g.createLinearGradient(o.x, o.y, o.x - o.s * 3.4, o.y + o.s * 1.8);
    grad.addColorStop(0, 'rgba(200,240,255,0.95)');
    grad.addColorStop(1, 'rgba(200,240,255,0)');
    g.fillStyle = grad;
    g.beginPath();
    g.moveTo(o.x, o.y - o.s * 0.4);
    g.lineTo(o.x - o.s * 3.4, o.y + o.s * 1.5);
    g.lineTo(o.x - o.s * 2.6, o.y + o.s * 2.1);
    g.lineTo(o.x, o.y + o.s * 0.4);
    g.closePath(); g.fill();
    circle(g, o.x, o.y, o.s * 0.42, '#eaf9ff');
  },
  loco(g, o) {
    g.fillStyle = o.c; rr(g, o.x - o.s * 0.95, o.y - o.s * 0.35, o.s * 1.15, o.s * 0.62, 10); g.fill();
    g.fillStyle = o.cab; rr(g, o.x + o.s * 0.12, o.y - o.s * 0.95, o.s * 0.72, o.s * 1.22, 8); g.fill();
    g.fillStyle = '#ffe9a0'; g.fillRect(o.x + o.s * 0.3, o.y - o.s * 0.8, o.s * 0.36, o.s * 0.36);
    g.fillStyle = '#2b2b3a';
    g.fillRect(o.x - o.s * 0.82, o.y - o.s * 0.78, o.s * 0.24, o.s * 0.46);
    g.fillRect(o.x - o.s * 0.9, o.y - o.s * 0.9, o.s * 0.4, o.s * 0.16);
    circle(g, o.x - o.s * 0.98, o.y - o.s * 0.05, o.s * 0.14, '#ffd166');
    tri(g, o.x - o.s * 1.05, o.y + o.s * 0.42, o.x - o.s * 0.62, o.y + o.s * 0.42, o.x - o.s * 0.95, o.y + o.s * 0.05, shade(o.c, 0.7));
    [-0.55, 0.05, 0.55].forEach((k, i) => {
      circle(g, o.x + o.s * k, o.y + o.s * 0.42, o.s * (i === 2 ? 0.3 : 0.24), '#2b2b3a');
      circle(g, o.x + o.s * k, o.y + o.s * 0.42, o.s * 0.1, '#8a94b8');
    });
  },
  wagon(g, o) {
    g.fillStyle = o.c; rr(g, o.x - o.s * 0.9, o.y - o.s * 0.55, o.s * 1.8, o.s * 0.95, 8); g.fill();
    g.fillStyle = shade(o.c, 0.75); g.fillRect(o.x - o.s * 0.9, o.y - o.s * 0.55, o.s * 1.8, o.s * 0.18);
    for (let i = 0; i < 4; i++) {
      circle(g, o.x - o.s * 0.55 + i * o.s * 0.37, o.y - o.s * 0.68, o.s * 0.2, o.load);
    }
    [-0.5, 0.5].forEach((k) => {
      circle(g, o.x + o.s * k, o.y + o.s * 0.48, o.s * 0.22, '#2b2b3a');
      circle(g, o.x + o.s * k, o.y + o.s * 0.48, o.s * 0.09, '#8a94b8');
    });
  },
  smoke(g, o) {
    g.fillStyle = o.c;
    [[0, 0, 1], [-0.7, 0.3, 0.72], [0.7, 0.3, 0.78], [0.15, -0.45, 0.66]].forEach(([dx, dy, k]) => {
      g.globalAlpha = 0.88;
      g.beginPath(); g.arc(o.x + dx * o.s, o.y + dy * o.s, o.s * k, 0, Math.PI * 2); g.fill();
    });
    g.globalAlpha = 1;
  },
};

export function paintObject(g, obj) {
  const fn = PAINTERS[obj.kind];
  if (fn) fn(g, obj);
}

// Extra painters and backdrops for scenes 7-12, registered onto the same tables.
Object.assign(PAINTERS, {
  fish(g, o) {
    const d = o.flip ? -1 : 1;
    g.fillStyle = o.c;
    g.beginPath(); g.ellipse(o.x, o.y, o.s, o.s * 0.55, 0, 0, Math.PI * 2); g.fill();
    tri(g, o.x - d * o.s * 0.85, o.y, o.x - d * o.s * 1.55, o.y - o.s * 0.6, o.x - d * o.s * 1.55, o.y + o.s * 0.6, shade(o.c, 0.8));
    g.fillStyle = shade(o.c, 0.85);
    g.beginPath(); g.ellipse(o.x - d * o.s * 0.1, o.y - o.s * 0.5, o.s * 0.4, o.s * 0.28, d * -0.4, 0, Math.PI * 2); g.fill();
    circle(g, o.x + d * o.s * 0.55, o.y - o.s * 0.12, o.s * 0.13, '#ffffff');
    circle(g, o.x + d * o.s * 0.58, o.y - o.s * 0.12, o.s * 0.07, '#14202e');
    g.strokeStyle = shade(o.c, 0.65); g.lineWidth = 2.5;
    g.beginPath(); g.arc(o.x + d * o.s * 0.25, o.y, o.s * 0.42, Math.PI * 0.6, Math.PI * 1.4, d < 0); g.stroke();
  },
  turtle(g, o) {
    const d = o.flip ? -1 : 1;
    g.fillStyle = shade(o.c, 0.8);
    [[-0.7, 0.45], [0.55, 0.5], [-0.55, -0.4], [0.6, -0.35]].forEach(([dx, dy]) => {
      g.beginPath(); g.ellipse(o.x + d * dx * o.s, o.y + dy * o.s, o.s * 0.34, o.s * 0.2, d * dx, 0, Math.PI * 2); g.fill();
    });
    g.fillStyle = o.c;
    g.beginPath(); g.ellipse(o.x, o.y, o.s, o.s * 0.68, 0, 0, Math.PI * 2); g.fill();
    g.strokeStyle = shade(o.c, 0.6); g.lineWidth = 3;
    g.beginPath(); g.ellipse(o.x, o.y, o.s * 0.62, o.s * 0.42, 0, 0, Math.PI * 2); g.stroke();
    g.beginPath(); g.moveTo(o.x - o.s * 0.62, o.y); g.lineTo(o.x + o.s * 0.62, o.y); g.stroke();
    circle(g, o.x + d * o.s * 1.12, o.y - o.s * 0.1, o.s * 0.3, shade(o.c, 1.15));
    circle(g, o.x + d * o.s * 1.2, o.y - o.s * 0.18, o.s * 0.07, '#14202e');
  },
  octopus(g, o) {
    const n = o.count || 1;
    for (let i = 0; i < n; i++) {
      const x = o.x + i * o.s * 2.1, k = i ? 0.72 : 1;
      g.strokeStyle = o.c; g.lineWidth = o.s * 0.3 * k; g.lineCap = 'round';
      for (let t = 0; t < 5; t++) {
        const dx = (t - 2) * o.s * 0.42 * k;
        g.beginPath();
        g.moveTo(x + dx, o.y + o.s * 0.5 * k);
        g.quadraticCurveTo(x + dx * 1.5, o.y + o.s * 1.05 * k, x + dx + (t % 2 ? 10 : -10) * k, o.y + o.s * 1.3 * k);
        g.stroke();
      }
      g.fillStyle = o.c;
      g.beginPath(); g.arc(x, o.y, o.s * k, Math.PI, Math.PI * 2); g.closePath(); g.fill();
      g.fillRect(x - o.s * k, o.y - 2, o.s * 2 * k, o.s * 0.55 * k);
      circle(g, x - o.s * 0.36 * k, o.y + o.s * 0.12 * k, o.s * 0.16 * k, '#ffffff');
      circle(g, x + o.s * 0.36 * k, o.y + o.s * 0.12 * k, o.s * 0.16 * k, '#ffffff');
      circle(g, x - o.s * 0.36 * k, o.y + o.s * 0.14 * k, o.s * 0.08 * k, '#2b1428');
      circle(g, x + o.s * 0.36 * k, o.y + o.s * 0.14 * k, o.s * 0.08 * k, '#2b1428');
      circle(g, x - o.s * 0.62 * k, o.y - o.s * 0.5 * k, o.s * 0.11 * k, shade(o.c, 1.25));
      circle(g, x + o.s * 0.45 * k, o.y - o.s * 0.68 * k, o.s * 0.09 * k, shade(o.c, 1.25));
    }
  },
  jelly(g, o) {
    g.strokeStyle = o.c; g.lineWidth = 3.5; g.lineCap = 'round';
    for (let t = 0; t < 5; t++) {
      const dx = (t - 2) * o.s * 0.36;
      g.beginPath();
      g.moveTo(o.x + dx, o.y + o.s * 0.3);
      g.quadraticCurveTo(o.x + dx + 8, o.y + o.s * 0.9, o.x + dx - 6, o.y + o.s * 1.5);
      g.stroke();
    }
    g.globalAlpha = 0.85;
    g.fillStyle = o.c;
    g.beginPath(); g.arc(o.x, o.y + o.s * 0.3, o.s, Math.PI, Math.PI * 2); g.closePath(); g.fill();
    g.globalAlpha = 1;
    circle(g, o.x - o.s * 0.35, o.y - o.s * 0.3, o.s * 0.14, 'rgba(255,255,255,0.7)');
  },
  coral(g, o) {
    g.strokeStyle = o.c; g.lineWidth = o.s * 0.3; g.lineCap = 'round';
    const branch = (x, y, len, ang, w, depth) => {
      if (depth === 0 || len < 6) { circle(g, x, y, w * 0.7, shade(o.c, 1.2)); return; }
      const x2 = x + Math.cos(ang) * len, y2 = y + Math.sin(ang) * len;
      g.lineWidth = w;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x2, y2); g.stroke();
      branch(x2, y2, len * 0.72, ang - 0.5, w * 0.72, depth - 1);
      branch(x2, y2, len * 0.72, ang + 0.45, w * 0.72, depth - 1);
    };
    branch(o.x, o.y + o.s * 0.6, o.s * 0.85, -Math.PI / 2, o.s * 0.3, 3);
  },
  shell(g, o) {
    g.fillStyle = o.c;
    g.beginPath(); g.arc(o.x, o.y + o.s * 0.5, o.s, Math.PI, Math.PI * 2); g.closePath(); g.fill();
    g.strokeStyle = shade(o.c, 0.72); g.lineWidth = 2.5;
    for (let i = 0; i < 5; i++) {
      const a = Math.PI + (i / 4) * Math.PI;
      g.beginPath();
      g.moveTo(o.x, o.y + o.s * 0.5);
      g.lineTo(o.x + Math.cos(a) * o.s, o.y + o.s * 0.5 + Math.sin(a) * o.s);
      g.stroke();
    }
    g.beginPath(); g.arc(o.x, o.y + o.s * 0.5, o.s * 0.6, Math.PI, Math.PI * 2); g.stroke();
  },
  starfish(g, o) {
    const d = o.flip ? -1 : 1;
    g.fillStyle = o.c; g.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + d * (i / 10) * Math.PI * 2 + (o.flip ? 0.5 : 0);
      const r = i % 2 ? o.s * 0.52 : o.s;
      const x = o.x + Math.cos(a) * r, y = o.y + Math.sin(a) * r;
      if (i === 0) g.moveTo(x, y); else g.lineTo(x, y);
    }
    g.closePath(); g.fill();
    circle(g, o.x, o.y, o.s * 0.16, shade(o.c, 0.75));
  },
  bubble(g, o) {
    const n = o.count || 1;
    for (let i = 0; i < n; i++) {
      const x = o.x + (i - (n - 1) / 2) * o.s * 1.7, y = o.y - (i % 2) * o.s * 1.2;
      g.strokeStyle = 'rgba(220,245,255,0.9)'; g.lineWidth = 2.5;
      g.beginPath(); g.arc(x, y, o.s * (i === 1 ? 0.75 : 1), 0, Math.PI * 2); g.stroke();
      circle(g, x - o.s * 0.35, y - o.s * 0.35, o.s * 0.2, 'rgba(255,255,255,0.85)');
    }
  },
  seaweed(g, o) {
    g.strokeStyle = o.c; g.lineWidth = 9; g.lineCap = 'round';
    [-0.4, 0, 0.4].forEach((k, i) => {
      g.beginPath();
      g.moveTo(o.x + k * o.s, o.y + o.s * 0.7);
      g.quadraticCurveTo(o.x + k * o.s + (i % 2 ? 16 : -16), o.y, o.x + k * o.s, o.y - o.s * 0.8);
      g.stroke();
    });
  },
  crab(g, o) {
    g.strokeStyle = shade(o.c, 0.8); g.lineWidth = 4; g.lineCap = 'round';
    [-1, 1].forEach((d) => {
      for (let i = 0; i < 3; i++) {
        g.beginPath();
        g.moveTo(o.x + d * o.s * 0.7, o.y + o.s * 0.25);
        g.lineTo(o.x + d * o.s * (1.25 + i * 0.12), o.y + o.s * (0.55 + i * 0.2));
        g.stroke();
      }
      circle(g, o.x + d * o.s * 1.15, o.y - o.s * 0.45, o.s * 0.42, o.c);
      g.fillStyle = shade(o.c, 0.75);
      g.beginPath();
      g.moveTo(o.x + d * o.s * 1.15, o.y - o.s * 0.45);
      g.lineTo(o.x + d * o.s * 1.55, o.y - o.s * 0.85);
      g.lineTo(o.x + d * o.s * 1.3, o.y - o.s * 0.3);
      g.closePath(); g.fill();
    });
    g.fillStyle = o.c;
    g.beginPath(); g.ellipse(o.x, o.y, o.s, o.s * 0.66, 0, 0, Math.PI * 2); g.fill();
    circle(g, o.x - o.s * 0.3, o.y - o.s * 0.62, o.s * 0.14, '#ffffff');
    circle(g, o.x + o.s * 0.3, o.y - o.s * 0.62, o.s * 0.14, '#ffffff');
    circle(g, o.x - o.s * 0.3, o.y - o.s * 0.62, o.s * 0.07, '#2b1428');
    circle(g, o.x + o.s * 0.3, o.y - o.s * 0.62, o.s * 0.07, '#2b1428');
  },
  tent(g, o) {
    g.fillStyle = o.stripe;
    g.beginPath();
    g.moveTo(o.x - o.s * 0.95, o.y + o.s * 0.85);
    g.lineTo(o.x, o.y - o.s * 0.95);
    g.lineTo(o.x + o.s * 0.95, o.y + o.s * 0.85);
    g.closePath(); g.fill();
    g.save();
    g.beginPath();
    g.moveTo(o.x - o.s * 0.95, o.y + o.s * 0.85);
    g.lineTo(o.x, o.y - o.s * 0.95);
    g.lineTo(o.x + o.s * 0.95, o.y + o.s * 0.85);
    g.closePath(); g.clip();
    g.fillStyle = o.c;
    for (let i = -3; i <= 3; i += 2) {
      g.beginPath();
      g.moveTo(o.x + i * o.s * 0.16, o.y - o.s);
      g.lineTo(o.x + (i + 1) * o.s * 0.16, o.y - o.s);
      g.lineTo(o.x + (i + 1) * o.s * 0.34, o.y + o.s * 0.9);
      g.lineTo(o.x + i * o.s * 0.34, o.y + o.s * 0.9);
      g.closePath(); g.fill();
    }
    g.restore();
    g.fillStyle = '#2b1a2e';
    g.beginPath();
    g.moveTo(o.x - o.s * 0.2, o.y + o.s * 0.85);
    g.lineTo(o.x, o.y + o.s * 0.25);
    g.lineTo(o.x + o.s * 0.2, o.y + o.s * 0.85);
    g.closePath(); g.fill();
  },
  balloon(g, o) {
    g.strokeStyle = 'rgba(240,230,220,0.8)'; g.lineWidth = 2;
    g.beginPath();
    g.moveTo(o.x, o.y + o.s * 1.05);
    g.quadraticCurveTo(o.x + 8, o.y + o.s * 1.7, o.x - 4, o.y + o.s * 2.3);
    g.stroke();
    g.fillStyle = o.c;
    g.beginPath(); g.ellipse(o.x, o.y, o.s * 0.82, o.s, 0, 0, Math.PI * 2); g.fill();
    tri(g, o.x - o.s * 0.14, o.y + o.s * 0.98, o.x + o.s * 0.14, o.y + o.s * 0.98, o.x, o.y + o.s * 1.2, shade(o.c, 0.75));
    g.beginPath(); g.ellipse(o.x - o.s * 0.3, o.y - o.s * 0.35, o.s * 0.22, o.s * 0.38, -0.4, 0, Math.PI * 2);
    g.fillStyle = 'rgba(255,255,255,0.45)'; g.fill();
  },
  elephant(g, o) {
    const d = o.flip ? -1 : 1;
    g.fillStyle = shade(o.c, 0.88);
    [-0.55, 0.45].forEach((k) => g.fillRect(o.x + d * o.s * k - o.s * 0.14, o.y + o.s * 0.35, o.s * 0.28, o.s * 0.62));
    g.fillStyle = o.c;
    g.beginPath(); g.ellipse(o.x, o.y, o.s, o.s * 0.72, 0, 0, Math.PI * 2); g.fill();
    circle(g, o.x + d * o.s * 0.95, o.y - o.s * 0.25, o.s * 0.52, o.c);
    g.beginPath(); g.ellipse(o.x + d * o.s * 0.68, o.y - o.s * 0.3, o.s * 0.34, o.s * 0.48, d * 0.3, 0, Math.PI * 2);
    g.fillStyle = shade(o.c, 0.82); g.fill();
    g.strokeStyle = o.c; g.lineWidth = o.s * 0.3; g.lineCap = 'round';
    g.beginPath();
    g.moveTo(o.x + d * o.s * 1.35, o.y - o.s * 0.1);
    g.quadraticCurveTo(o.x + d * o.s * 1.7, o.y + o.s * 0.45, o.x + d * o.s * 1.45, o.y + o.s * 0.85);
    g.stroke();
    circle(g, o.x + d * o.s * 1.08, o.y - o.s * 0.38, o.s * 0.08, '#1c2030');
    g.strokeStyle = shade(o.c, 0.85); g.lineWidth = o.s * 0.14;
    g.beginPath();
    g.moveTo(o.x - d * o.s * 0.98, o.y - o.s * 0.2);
    g.quadraticCurveTo(o.x - d * o.s * 1.25, o.y + o.s * 0.3, o.x - d * o.s * 1.1, o.y + o.s * 0.7);
    g.stroke();
    g.fillStyle = '#c94f6d';
    g.beginPath(); g.ellipse(o.x - d * o.s * 0.1, o.y - o.s * 0.62, o.s * 0.5, o.s * 0.24, 0, 0, Math.PI * 2); g.fill();
  },
  lion(g, o) {
    const d = o.flip ? -1 : 1;
    g.fillStyle = shade(o.c, 0.85);
    [-0.5, 0.45].forEach((k) => g.fillRect(o.x + d * o.s * k - o.s * 0.13, o.y + o.s * 0.3, o.s * 0.26, o.s * 0.6));
    g.fillStyle = o.c;
    g.beginPath(); g.ellipse(o.x, o.y, o.s * 0.95, o.s * 0.6, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#a85a1e';
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      circle(g, o.x + d * o.s * 0.95 + Math.cos(a) * o.s * 0.5, o.y - o.s * 0.3 + Math.sin(a) * o.s * 0.5, o.s * 0.3, '#a85a1e');
    }
    circle(g, o.x + d * o.s * 0.95, o.y - o.s * 0.3, o.s * 0.5, shade(o.c, 1.1));
    circle(g, o.x + d * o.s * 0.82, o.y - o.s * 0.4, o.s * 0.07, '#2b1a10');
    circle(g, o.x + d * o.s * 1.1, o.y - o.s * 0.4, o.s * 0.07, '#2b1a10');
    tri(g, o.x + d * o.s * 0.88, o.y - o.s * 0.18, o.x + d * o.s * 1.04, o.y - o.s * 0.18, o.x + d * o.s * 0.96, o.y - o.s * 0.05, '#8a3a2a');
    g.strokeStyle = o.c; g.lineWidth = o.s * 0.18; g.lineCap = 'round';
    g.beginPath();
    g.moveTo(o.x - d * o.s * 0.9, o.y - o.s * 0.15);
    g.quadraticCurveTo(o.x - d * o.s * 1.45, o.y - o.s * 0.5, o.x - d * o.s * 1.3, o.y - o.s * 1.0);
    g.stroke();
    circle(g, o.x - d * o.s * 1.3, o.y - o.s * 1.05, o.s * 0.18, '#a85a1e');
  },
  clown(g, o) {
    g.fillStyle = '#4361ee';
    g.fillRect(o.x - o.s * 0.5, o.y + o.s * 0.55, o.s * 0.38, o.s * 0.75);
    g.fillRect(o.x + o.s * 0.12, o.y + o.s * 0.55, o.s * 0.38, o.s * 0.75);
    g.fillStyle = '#ffd166';
    g.beginPath(); g.ellipse(o.x - o.s * 0.32, o.y + o.s * 1.38, o.s * 0.34, o.s * 0.16, 0, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.ellipse(o.x + o.s * 0.32, o.y + o.s * 1.38, o.s * 0.34, o.s * 0.16, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = o.c;
    g.beginPath(); g.ellipse(o.x, o.y + o.s * 0.25, o.s * 0.72, o.s * 0.62, 0, 0, Math.PI * 2); g.fill();
    circle(g, o.x, o.y + o.s * 0.05, o.s * 0.13, '#ff6b6b');
    circle(g, o.x, o.y + o.s * 0.42, o.s * 0.13, '#4361ee');
    circle(g, o.x, o.y - o.s * 0.72, o.s * 0.58, '#ffe8d8');
    circle(g, o.x - o.s * 0.58, o.y - o.s * 0.85, o.s * 0.26, '#ff9f43');
    circle(g, o.x + o.s * 0.58, o.y - o.s * 0.85, o.s * 0.26, '#ff9f43');
    circle(g, o.x, o.y - o.s * 0.62, o.s * 0.17, '#ff3b3b');
    circle(g, o.x - o.s * 0.24, o.y - o.s * 0.88, o.s * 0.08, '#2b2b3a');
    circle(g, o.x + o.s * 0.24, o.y - o.s * 0.88, o.s * 0.08, '#2b2b3a');
    g.strokeStyle = '#c94f4f'; g.lineWidth = 3.5; g.lineCap = 'round';
    g.beginPath(); g.arc(o.x, o.y - o.s * 0.52, o.s * 0.3, Math.PI * 0.15, Math.PI * 0.85); g.stroke();
    tri(g, o.x - o.s * 0.42, o.y - o.s * 1.18, o.x + o.s * 0.42, o.y - o.s * 1.18, o.x, o.y - o.s * 1.95, o.hat);
    circle(g, o.x, o.y - o.s * 1.98, o.s * 0.16, '#ffd166');
  },
  snowman(g, o) {
    circle(g, o.x, o.y + o.s * 0.55, o.s * 0.85, o.c);
    circle(g, o.x, o.y - o.s * 0.45, o.s * 0.58, o.c);
    g.strokeStyle = 'rgba(120,160,200,0.5)'; g.lineWidth = 2.5;
    g.beginPath(); g.arc(o.x, o.y + o.s * 0.55, o.s * 0.85, 0, Math.PI * 2); g.stroke();
    g.beginPath(); g.arc(o.x, o.y - o.s * 0.45, o.s * 0.58, 0, Math.PI * 2); g.stroke();
    g.strokeStyle = '#6a4630'; g.lineWidth = 4.5; g.lineCap = 'round';
    g.beginPath();
    g.moveTo(o.x - o.s * 0.55, o.y + o.s * 0.25); g.lineTo(o.x - o.s * 1.3, o.y - o.s * 0.35);
    g.moveTo(o.x - o.s * 1.05, o.y - o.s * 0.18); g.lineTo(o.x - o.s * 1.35, o.y - o.s * 0.55);
    g.moveTo(o.x + o.s * 0.55, o.y + o.s * 0.25); g.lineTo(o.x + o.s * 1.3, o.y - o.s * 0.5);
    g.moveTo(o.x + o.s * 1.05, o.y - o.s * 0.32); g.lineTo(o.x + o.s * 1.4, o.y - o.s * 0.62);
    g.stroke();
    circle(g, o.x - o.s * 0.2, o.y - o.s * 0.58, o.s * 0.07, '#2b2b3a');
    circle(g, o.x + o.s * 0.2, o.y - o.s * 0.58, o.s * 0.07, '#2b2b3a');
    tri(g, o.x, o.y - o.s * 0.48, o.x, o.y - o.s * 0.32, o.x + o.s * 0.55, o.y - o.s * 0.4, '#e88c3a');
    g.fillStyle = o.scarf;
    g.fillRect(o.x - o.s * 0.52, o.y - o.s * 0.08, o.s * 1.04, o.s * 0.26);
    g.fillRect(o.x + o.s * 0.28, o.y + o.s * 0.12, o.s * 0.26, o.s * 0.62);
    circle(g, o.x, o.y + o.s * 0.5, o.s * 0.09, '#2b2b3a');
    circle(g, o.x, o.y + o.s * 0.85, o.s * 0.09, '#2b2b3a');
    g.fillStyle = '#2b2b3a';
    g.fillRect(o.x - o.s * 0.55, o.y - o.s * 1.12, o.s * 1.1, o.s * 0.14);
    g.fillRect(o.x - o.s * 0.34, o.y - o.s * 1.62, o.s * 0.68, o.s * 0.52);
  },
  sled(g, o) {
    const d = o.flip ? -1 : 1;
    g.strokeStyle = '#8a5a30'; g.lineWidth = 5; g.lineCap = 'round';
    g.beginPath();
    g.moveTo(o.x - d * o.s, o.y + o.s * 0.55);
    g.lineTo(o.x + d * o.s * 0.8, o.y + o.s * 0.55);
    g.quadraticCurveTo(o.x + d * o.s * 1.25, o.y + o.s * 0.5, o.x + d * o.s * 1.2, o.y + o.s * 0.05);
    g.stroke();
    g.fillStyle = o.c;
    for (let i = 0; i < 4; i++) {
      g.fillRect(o.x - d * o.s * 0.85 + d * i * o.s * 0.44 - o.s * 0.17, o.y + o.s * 0.12, o.s * 0.34, o.s * 0.16);
    }
    g.strokeStyle = shade(o.c, 0.75); g.lineWidth = 4;
    g.beginPath();
    g.moveTo(o.x - d * o.s * 0.6, o.y + o.s * 0.28); g.lineTo(o.x - d * o.s * 0.6, o.y + o.s * 0.55);
    g.moveTo(o.x + d * o.s * 0.5, o.y + o.s * 0.28); g.lineTo(o.x + d * o.s * 0.5, o.y + o.s * 0.55);
    g.stroke();
    g.fillStyle = '#2a9d8f'; rr(g, o.x - d * o.s * 0.45, o.y - o.s * 0.42, o.s * 0.72, o.s * 0.55, 6); g.fill();
    g.strokeStyle = '#ffd166'; g.lineWidth = 3;
    g.beginPath();
    g.moveTo(o.x - d * o.s * 0.09, o.y - o.s * 0.42); g.lineTo(o.x - d * o.s * 0.09, o.y + o.s * 0.13);
    g.stroke();
  },
  camel(g, o) {
    const d = o.flip ? -1 : 1;
    g.fillStyle = shade(o.c, 0.88);
    [-0.62, -0.3, 0.42, 0.72].forEach((k) => {
      g.fillRect(o.x + d * o.s * k - o.s * 0.09, o.y + o.s * 0.3, o.s * 0.18, o.s * 0.85);
    });
    g.fillStyle = o.c;
    g.beginPath(); g.ellipse(o.x, o.y, o.s, o.s * 0.58, 0, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.ellipse(o.x - d * o.s * 0.32, o.y - o.s * 0.55, o.s * 0.4, o.s * 0.42, 0, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.ellipse(o.x + d * o.s * 0.38, o.y - o.s * 0.55, o.s * 0.4, o.s * 0.42, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = o.blanket;
    g.beginPath(); g.ellipse(o.x + d * o.s * 0.03, o.y - o.s * 0.62, o.s * 0.52, o.s * 0.3, 0, 0, Math.PI * 2); g.fill();
    g.strokeStyle = o.c; g.lineWidth = o.s * 0.34; g.lineCap = 'round';
    g.beginPath();
    g.moveTo(o.x + d * o.s * 0.85, o.y - o.s * 0.25);
    g.quadraticCurveTo(o.x + d * o.s * 1.3, o.y - o.s * 0.9, o.x + d * o.s * 1.35, o.y - o.s * 1.35);
    g.stroke();
    g.fillStyle = o.c;
    g.beginPath(); g.ellipse(o.x + d * o.s * 1.48, o.y - o.s * 1.42, o.s * 0.34, o.s * 0.24, d * 0.2, 0, Math.PI * 2); g.fill();
    circle(g, o.x + d * o.s * 1.42, o.y - o.s * 1.52, o.s * 0.07, '#2b1a10');
    tri(g, o.x + d * o.s * 1.22, o.y - o.s * 1.58, o.x + d * o.s * 1.34, o.y - o.s * 1.85, o.x + d * o.s * 1.44, o.y - o.s * 1.56, o.c);
    g.strokeStyle = shade(o.c, 0.8); g.lineWidth = o.s * 0.13;
    g.beginPath();
    g.moveTo(o.x - d * o.s * 0.95, o.y - o.s * 0.15);
    g.quadraticCurveTo(o.x - d * o.s * 1.2, o.y + o.s * 0.4, o.x - d * o.s * 1.05, o.y + o.s * 0.8);
    g.stroke();
  },
  palm(g, o) {
    const n = o.count || 1;
    for (let i = 0; i < n; i++) {
      const x = o.x + i * o.s * 1.1, k = i ? 0.78 : 1;
      g.strokeStyle = '#8a6a42'; g.lineWidth = o.s * 0.16 * k; g.lineCap = 'round';
      g.beginPath();
      g.moveTo(x, o.y + o.s * 0.95 * k);
      g.quadraticCurveTo(x + o.s * 0.22 * k, o.y, x + o.s * 0.42 * k, o.y - o.s * 0.85 * k);
      g.stroke();
      const tx = x + o.s * 0.42 * k, ty = o.y - o.s * 0.85 * k;
      g.strokeStyle = o.c; g.lineWidth = o.s * 0.13 * k;
      for (let f = 0; f < 6; f++) {
        const a = Math.PI * (0.05 + f * 0.18);
        g.beginPath();
        g.moveTo(tx, ty);
        g.quadraticCurveTo(
          tx + Math.cos(a) * o.s * 0.75 * k, ty - Math.sin(a) * o.s * 0.55 * k,
          tx + Math.cos(a) * o.s * 1.05 * k, ty - Math.sin(a) * o.s * 0.25 * k + o.s * 0.3 * k);
        g.stroke();
      }
      circle(g, tx - o.s * 0.14 * k, ty + o.s * 0.16 * k, o.s * 0.13 * k, '#8a5a30');
      circle(g, tx + o.s * 0.16 * k, ty + o.s * 0.18 * k, o.s * 0.13 * k, '#8a5a30');
    }
  },
  shelf(g, o) {
    g.fillStyle = o.c;
    g.fillRect(o.x - o.s * 0.72, o.y - o.s, o.s * 1.44, o.s * 2);
    const cols = ['#c94f6d', '#2a9d8f', '#ffd166', '#4361ee', '#e4572e', '#7a5ea8', '#7bc950'];
    for (let row = 0; row < 4; row++) {
      const y = o.y - o.s + row * o.s * 0.5;
      g.fillStyle = shade(o.c, 0.65);
      g.fillRect(o.x - o.s * 0.72, y + o.s * 0.42, o.s * 1.44, o.s * 0.08);
      let x = o.x - o.s * 0.64;
      let seed = row * 7 + Math.round(o.x);
      while (x < o.x + o.s * 0.55) {
        seed = (seed * 37 + 11) % 97;
        const w = o.s * (0.09 + (seed % 5) * 0.016);
        const h = o.s * (0.3 + (seed % 4) * 0.035);
        g.fillStyle = cols[seed % cols.length];
        g.fillRect(x, y + o.s * 0.42 - h, w, h);
        x += w + o.s * 0.025;
      }
    }
  },
  lamp(g, o) {
    const glow = g.createRadialGradient(o.x, o.y - o.s * 0.4, 4, o.x, o.y - o.s * 0.4, o.s * 2.6);
    glow.addColorStop(0, 'rgba(255,210,130,0.55)');
    glow.addColorStop(1, 'rgba(255,210,130,0)');
    g.fillStyle = glow; g.beginPath(); g.arc(o.x, o.y - o.s * 0.4, o.s * 2.6, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#4a3626'; g.lineWidth = 5; g.lineCap = 'round';
    g.beginPath(); g.moveTo(o.x, o.y + o.s * 0.9); g.lineTo(o.x, o.y - o.s * 0.1); g.stroke();
    g.fillStyle = '#4a3626';
    g.beginPath(); g.ellipse(o.x, o.y + o.s * 0.95, o.s * 0.55, o.s * 0.16, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = o.c;
    g.beginPath();
    g.moveTo(o.x - o.s * 0.72, o.y - o.s * 0.05);
    g.lineTo(o.x - o.s * 0.42, o.y - o.s * 0.95);
    g.lineTo(o.x + o.s * 0.42, o.y - o.s * 0.95);
    g.lineTo(o.x + o.s * 0.72, o.y - o.s * 0.05);
    g.closePath(); g.fill();
    g.fillStyle = shade(o.c, 0.8);
    g.fillRect(o.x - o.s * 0.72, o.y - o.s * 0.14, o.s * 1.44, o.s * 0.12);
  },
  globe(g, o) {
    g.strokeStyle = '#8a6a42'; g.lineWidth = 5; g.lineCap = 'round';
    g.beginPath(); g.moveTo(o.x, o.y + o.s * 0.75); g.lineTo(o.x, o.y + o.s * 1.15); g.stroke();
    g.fillStyle = '#6a4630';
    g.beginPath(); g.ellipse(o.x, o.y + o.s * 1.2, o.s * 0.6, o.s * 0.18, 0, 0, Math.PI * 2); g.fill();
    circle(g, o.x, o.y, o.s, o.c);
    g.save();
    g.beginPath(); g.arc(o.x, o.y, o.s, 0, Math.PI * 2); g.clip();
    g.fillStyle = '#7bc950';
    [[-0.4, -0.35, 0.45], [0.35, -0.1, 0.38], [-0.1, 0.45, 0.34], [0.55, 0.5, 0.26]].forEach(([dx, dy, k]) => {
      g.beginPath(); g.ellipse(o.x + dx * o.s, o.y + dy * o.s, o.s * k, o.s * k * 0.72, dx, 0, Math.PI * 2); g.fill();
    });
    g.restore();
    g.strokeStyle = 'rgba(255,255,255,0.55)'; g.lineWidth = 2.5;
    g.beginPath(); g.ellipse(o.x, o.y, o.s * 0.45, o.s, 0, 0, Math.PI * 2); g.stroke();
    g.beginPath(); g.moveTo(o.x - o.s, o.y); g.lineTo(o.x + o.s, o.y); g.stroke();
  },
  books(g, o) {
    const n = o.count || 1;
    const cols = [o.c, '#4361ee', '#ffd166', '#7a5ea8'];
    for (let i = 0; i < n; i++) {
      const y = o.y - i * o.s * 0.42;
      g.fillStyle = cols[i % cols.length];
      rr(g, o.x - o.s * (1 - i * 0.12), y - o.s * 0.2, o.s * 2 * (1 - i * 0.12), o.s * 0.4, 4); g.fill();
      g.fillStyle = 'rgba(255,244,220,0.9)';
      g.fillRect(o.x - o.s * (1 - i * 0.12) + 5, y - o.s * 0.12, o.s * 0.24, o.s * 0.24);
    }
  },
  candle(g, o) {
    const glow = g.createRadialGradient(o.x, o.y - o.s * 0.9, 2, o.x, o.y - o.s * 0.9, o.s * 2.2);
    glow.addColorStop(0, 'rgba(255,205,120,0.6)');
    glow.addColorStop(1, 'rgba(255,205,120,0)');
    g.fillStyle = glow; g.beginPath(); g.arc(o.x, o.y - o.s * 0.9, o.s * 2.2, 0, Math.PI * 2); g.fill();
    g.fillStyle = o.c;
    rr(g, o.x - o.s * 0.42, o.y - o.s * 0.55, o.s * 0.84, o.s * 1.5, 5); g.fill();
    g.fillStyle = shade(o.c, 0.88);
    g.beginPath(); g.ellipse(o.x, o.y - o.s * 0.55, o.s * 0.42, o.s * 0.16, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#ffb347';
    g.beginPath(); g.ellipse(o.x, o.y - o.s * 0.95, o.s * 0.2, o.s * 0.42, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#fff0c0';
    g.beginPath(); g.ellipse(o.x, o.y - o.s * 0.85, o.s * 0.1, o.s * 0.24, 0, 0, Math.PI * 2); g.fill();
  },
  clock(g, o) {
    circle(g, o.x, o.y, o.s, '#6a4630');
    circle(g, o.x, o.y, o.s * 0.86, o.c);
    g.fillStyle = '#4a3626';
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      circle(g, o.x + Math.cos(a) * o.s * 0.7, o.y + Math.sin(a) * o.s * 0.7, i % 3 === 0 ? 4 : 2.4, '#4a3626');
    }
    g.strokeStyle = '#2b2b3a'; g.lineCap = 'round';
    g.lineWidth = 6;
    g.beginPath(); g.moveTo(o.x, o.y); g.lineTo(o.x + o.s * 0.34, o.y - o.s * 0.42); g.stroke();
    g.lineWidth = 4;
    g.beginPath(); g.moveTo(o.x, o.y); g.lineTo(o.x - o.s * 0.18, o.y - o.s * 0.66); g.stroke();
    circle(g, o.x, o.y, 5, '#c94f4f');
  },
  plant(g, o) {
    g.fillStyle = '#b5651d';
    g.beginPath();
    g.moveTo(o.x - o.s * 0.62, o.y + o.s * 0.25);
    g.lineTo(o.x + o.s * 0.62, o.y + o.s * 0.25);
    g.lineTo(o.x + o.s * 0.45, o.y + o.s * 1.05);
    g.lineTo(o.x - o.s * 0.45, o.y + o.s * 1.05);
    g.closePath(); g.fill();
    g.fillStyle = shade('#b5651d', 0.8);
    g.fillRect(o.x - o.s * 0.68, o.y + o.s * 0.12, o.s * 1.36, o.s * 0.2);
    g.strokeStyle = o.c; g.lineWidth = 6; g.lineCap = 'round';
    for (let i = 0; i < 6; i++) {
      const a = Math.PI * (0.12 + i * 0.15);
      g.beginPath();
      g.moveTo(o.x, o.y + o.s * 0.15);
      g.quadraticCurveTo(
        o.x + Math.cos(a) * o.s * 0.7, o.y - Math.sin(a) * o.s * 0.75,
        o.x + Math.cos(a) * o.s * 1.05, o.y - Math.sin(a) * o.s * 0.95 + o.s * 0.25);
      g.stroke();
    }
  },
  firework(g, o) {
    g.strokeStyle = o.c; g.lineCap = 'round';
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2;
      const r1 = o.s * 0.35, r2 = o.s * (i % 2 ? 0.85 : 1.1);
      g.lineWidth = i % 2 ? 3 : 4.5;
      g.beginPath();
      g.moveTo(o.x + Math.cos(a) * r1, o.y + Math.sin(a) * r1);
      g.lineTo(o.x + Math.cos(a) * r2, o.y + Math.sin(a) * r2);
      g.stroke();
      circle(g, o.x + Math.cos(a) * r2, o.y + Math.sin(a) * r2, 3.4, o.c);
    }
    circle(g, o.x, o.y, o.s * 0.16, '#ffffff');
  },
});

// Backdrop extras for the new scenes, drawn after the base wash.
export function paintBackdrop(g, scene) {
  baseWash(g, scene);
  g.save();
  if (scene.back === 'aquarium') {
    g.fillStyle = 'rgba(180,235,255,0.10)';
    for (let i = 0; i < 4; i++) {
      g.beginPath();
      g.moveTo(70 + i * 140, 0); g.lineTo(140 + i * 140, 0);
      g.lineTo(90 + i * 140, 560); g.lineTo(-10 + i * 140, 560);
      g.closePath(); g.fill();
    }
    g.fillStyle = 'rgba(240,220,180,0.85)';
    g.beginPath(); g.ellipse(282, 575, 340, 55, 0, Math.PI, Math.PI * 2); g.fill();
  } else if (scene.back === 'circus') {
    g.strokeStyle = 'rgba(255,214,140,0.55)'; g.lineWidth = 2.5;
    g.beginPath(); g.moveTo(0, 120); g.quadraticCurveTo(282, 190, 560, 110); g.stroke();
    for (let i = 0; i < 9; i++) {
      const x = 30 + i * 62, y = 128 + Math.sin(i / 8 * Math.PI) * 34;
      tri(g, x - 11, y, x + 11, y, x, y + 24, ['#ff6b6b', '#ffd166', '#7bc950', '#4361ee'][i % 4]);
    }
  } else if (scene.back === 'winter') {
    g.fillStyle = 'rgba(255,255,255,0.9)';
    for (let i = 0; i < 70; i++) circle(g, (i * 149) % 560, (i * 97) % 520, 2.6, 'rgba(255,255,255,0.9)');
    g.fillStyle = 'rgba(200,225,245,0.8)';
    g.beginPath(); g.ellipse(120, 560, 220, 60, 0, Math.PI, Math.PI * 2); g.fill();
    g.beginPath(); g.ellipse(470, 565, 200, 52, 0, Math.PI, Math.PI * 2); g.fill();
  } else if (scene.back === 'desert') {
    g.fillStyle = 'rgba(240,190,120,0.9)';
    g.beginPath(); g.ellipse(90, 560, 300, 90, 0, Math.PI, Math.PI * 2); g.fill();
    g.fillStyle = 'rgba(225,170,100,0.9)';
    g.beginPath(); g.ellipse(480, 575, 300, 80, 0, Math.PI, Math.PI * 2); g.fill();
  } else if (scene.back === 'library') {
    g.fillStyle = 'rgba(255,210,140,0.07)';
    g.beginPath(); g.ellipse(282, 300, 320, 260, 0, 0, Math.PI * 2); g.fill();
  } else if (scene.back === 'festival') {
    g.strokeStyle = 'rgba(255,214,140,0.5)'; g.lineWidth = 2.5;
    g.beginPath(); g.moveTo(0, 130); g.quadraticCurveTo(282, 200, 560, 120); g.stroke();
    g.fillStyle = 'rgba(30,60,110,0.65)';
    g.fillRect(0, 478, 560, 82);
    g.strokeStyle = 'rgba(255,220,170,0.4)'; g.lineWidth = 3;
    for (let i = 0; i < 5; i++) {
      g.beginPath(); g.moveTo(50 + i * 110, 512 + (i % 2) * 22); g.lineTo(105 + i * 110, 512 + (i % 2) * 22); g.stroke();
    }
  }
  g.restore();
};
