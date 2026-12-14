// Twin Lanterns — a spot-the-difference hunt across six hand-drawn dioramas.
// Click either panel to mark a difference. Wrong clicks cost time and a heart.
// Hints circle one unfound difference; the timer bar drains in the frame.

import { SCENES, PANEL, changedObject, diffTargets } from './scenes.js';
import { paintBackdrop, paintObject } from './paint.js';
import { sfx } from './audio.js';

const W = 1280, H = 720;
const LEFT = { x: 36, y: 118, s: 560 };
const RIGHT = { x: 684, y: 118, s: 560 };

const canvas = document.getElementById('game');
const g = canvas.getContext('2d');

const G = {
  screen: 'title', // title | play | clear | over | win
  level: 0,
  found: new Set(),
  hearts: 3,
  score: 0,
  combo: 0,
  timeLeft: 0,
  hints: 3,
  hintAt: -1,
  hintUntil: 0,
  marks: [], // {x,y,t,kind} transient feedback in panel space
  shake: 0,
  message: '',
  messageUntil: 0,
  lastTick: 0,
  stars: 0,
  totalFound: 0,
  totalWrong: 0,
};

function scene() { return SCENES[G.level]; }
function targets() { return diffTargets(scene()); }

function startLevel(i, keepScore) {
  G.level = i;
  G.found = new Set();
  G.hearts = 3;
  G.combo = 0;
  G.timeLeft = scene().time;
  G.hints = 3;
  G.hintAt = -1;
  G.marks = [];
  if (!keepScore) { G.score = 0; G.totalFound = 0; G.totalWrong = 0; }
  G.screen = 'play';
  say(`${scene().name} — find ${scene().diffs} differences`, 2600);
}

function say(text, ms) {
  G.message = text;
  G.messageUntil = performance.now() + (ms || 2000);
}

function panelObjects(right) {
  const sc = scene();
  const byIndex = new Map(sc.changes.map((c) => [c.i, c]));
  const out = [];
  sc.objects.forEach((obj, i) => {
    if (!right) { out.push(obj); return; }
    const after = changedObject(obj, byIndex.get(i));
    if (after) out.push(after);
  });
  return out;
}

function drawPanel(box, right) {
  g.save();
  g.beginPath();
  g.roundRect(box.x, box.y, box.s, box.s, 18);
  g.clip();
  g.translate(box.x, box.y);
  paintBackdrop(g, scene());
  for (const obj of panelObjects(right)) paintObject(g, obj);
  // Found markers ring both panels.
  const ts = targets();
  ts.forEach((t, i) => {
    if (!G.found.has(i)) return;
    g.strokeStyle = '#37e08b';
    g.lineWidth = 5;
    g.beginPath(); g.arc(t.x, t.y, t.r * 0.92, 0, Math.PI * 2); g.stroke();
    g.strokeStyle = 'rgba(255,255,255,0.85)';
    g.lineWidth = 2;
    g.beginPath(); g.arc(t.x, t.y, t.r * 0.92 + 5, 0, Math.PI * 2); g.stroke();
  });
  if (G.hintAt >= 0 && performance.now() < G.hintUntil) {
    const t = ts[G.hintAt];
    const pulse = 1 + Math.sin(performance.now() / 140) * 0.14;
    g.strokeStyle = '#ffd166';
    g.lineWidth = 5;
    g.setLineDash([12, 9]);
    g.beginPath(); g.arc(t.x, t.y, t.r * 1.25 * pulse, 0, Math.PI * 2); g.stroke();
    g.setLineDash([]);
  }
  for (const m of G.marks) {
    const age = (performance.now() - m.t) / 650;
    if (age > 1) continue;
    if (m.kind === 'good') {
      g.strokeStyle = `rgba(55,224,139,${1 - age})`;
      g.lineWidth = 6;
      g.beginPath(); g.arc(m.x, m.y, 18 + age * 52, 0, Math.PI * 2); g.stroke();
    } else {
      g.strokeStyle = `rgba(255,92,92,${1 - age})`;
      g.lineWidth = 6; g.lineCap = 'round';
      const r = 16 + age * 8;
      g.beginPath();
      g.moveTo(m.x - r, m.y - r); g.lineTo(m.x + r, m.y + r);
      g.moveTo(m.x + r, m.y - r); g.lineTo(m.x - r, m.y + r);
      g.stroke();
    }
  }
  g.restore();
  g.strokeStyle = 'rgba(255,255,255,0.28)';
  g.lineWidth = 3;
  g.beginPath(); g.roundRect(box.x, box.y, box.s, box.s, 18); g.stroke();
}

function text(str, x, y, size, color, align, weight) {
  g.fillStyle = color;
  g.font = `${weight || 700} ${size}px "Trebuchet MS", Verdana, sans-serif`;
  g.textAlign = align || 'left';
  g.textBaseline = 'middle';
  g.fillText(str, x, y);
}

function drawHud() {
  const sc = scene();
  const remain = sc.diffs - G.found.size;
  text('TWIN LANTERNS', 36, 34, 30, '#ffd98a', 'left', 900);
  text(`Scene ${G.level + 1} of ${SCENES.length} · ${sc.name}`, 36, 70, 19, '#cfd8ff', 'left', 600);

  // Remaining counter: lantern pips that go dark as differences are found.
  const pipX = 470;
  text(`${remain} left`, pipX, 34, 26, remain <= 2 ? '#ffd166' : '#ffffff', 'left', 900);
  for (let i = 0; i < sc.diffs; i++) {
    const x = pipX + 96 + i * 30;
    g.fillStyle = i < G.found.size ? '#37e08b' : 'rgba(255,255,255,0.22)';
    g.beginPath(); g.ellipse(x, 34, 9, 12, 0, 0, Math.PI * 2); g.fill();
  }

  // Timer bar.
  const frac = Math.max(0, G.timeLeft / sc.time);
  g.fillStyle = 'rgba(255,255,255,0.16)';
  g.beginPath(); g.roundRect(36, 92, 1208, 12, 6); g.fill();
  g.fillStyle = frac < 0.22 ? '#ff5c5c' : frac < 0.45 ? '#ffd166' : '#37e08b';
  if (frac > 0) { g.beginPath(); g.roundRect(36, 92, 1208 * frac, 12, 6); g.fill(); }
  text(`${Math.ceil(G.timeLeft)}s`, 1244, 70, 20, frac < 0.22 ? '#ff8a8a' : '#cfd8ff', 'right', 800);

  // Hearts, score, combo, hint button.
  for (let i = 0; i < 3; i++) {
    text(i < G.hearts ? '♥' : '♡', 880 + i * 34, 34, 28, i < G.hearts ? '#ff6b8a' : 'rgba(255,255,255,0.3)', 'center', 900);
  }
  text(`Score ${G.score}`, 1010, 34, 22, '#ffffff', 'left', 800);
  if (G.combo >= 2) text(`Combo x${G.combo}`, 1010, 66, 18, '#ffd166', 'left', 800);

  const hb = hintButton();
  g.fillStyle = G.hints > 0 ? '#ffd166' : 'rgba(255,255,255,0.18)';
  g.beginPath(); g.roundRect(hb.x, hb.y, hb.w, hb.h, 12); g.fill();
  text(`Hint (${G.hints})`, hb.x + hb.w / 2, hb.y + hb.h / 2 + 1, 19, G.hints > 0 ? '#3a2a10' : '#8a94b8', 'center', 900);

  if (performance.now() < G.messageUntil) {
    text(G.message, 640, 700, 21, '#ffe9b0', 'center', 800);
  } else {
    text('Click a difference in either picture · H for hint · wrong clicks cost 8s and a heart', 640, 700, 17, 'rgba(207,216,255,0.75)', 'center', 600);
  }
}

function hintButton() { return { x: 1136, y: 16, w: 108, h: 40 }; }

function drawTitle() {
  const grad = g.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, '#1d2b53'); grad.addColorStop(1, '#3a2a5e');
  g.fillStyle = grad; g.fillRect(0, 0, W, H);
  // Mini twin panels as the cover art: the harbor scene, live.
  const keep = G.level;
  G.level = 0;
  const savedFound = G.found;
  G.found = new Set([1, 4, 5]);
  g.save();
  g.translate(190, 150); g.scale(0.72, 0.72);
  drawPanel({ x: 0, y: 0, s: PANEL }, false);
  g.restore();
  g.save();
  g.translate(686, 150); g.scale(0.72, 0.72);
  drawPanel({ x: 0, y: 0, s: PANEL }, true);
  g.restore();
  G.found = savedFound;
  G.level = keep;
  text('TWIN LANTERNS', 640, 72, 58, '#ffd98a', 'center', 900);
  text('Six dioramas. Every pair hides a lie. Find them all before the light runs out.', 640, 116, 21, '#cfd8ff', 'center', 600);
  text('Click anywhere to start · 7 to 12 differences a scene · hints circle one lie', 640, 640, 20, '#ffe9b0', 'center', 800);
  text('Wrong clicks cost 8 seconds and a heart. Three hearts a scene.', 640, 674, 17, 'rgba(207,216,255,0.8)', 'center', 600);
}

function drawEnd(win) {
  g.fillStyle = 'rgba(10,12,30,0.72)';
  g.fillRect(0, 0, W, H);
  if (win) {
    text('ALL LANTERNS LIT', 640, 250, 54, '#ffd98a', 'center', 900);
    text(`Final score ${G.score} · ${G.totalFound} differences found · ${G.totalWrong} wrong clicks`, 640, 320, 23, '#ffffff', 'center', 700);
    text('★'.repeat(G.stars) + '☆'.repeat(3 - G.stars), 640, 380, 52, '#ffd166', 'center', 900);
    text('Click to play again', 640, 460, 21, '#ffe9b0', 'center', 800);
  } else if (G.screen === 'clear') {
    text('SCENE CLEAR', 640, 260, 50, '#37e08b', 'center', 900);
    text(`${scene().name} solved · time bonus ${G.lastBonus} · score ${G.score}`, 640, 330, 23, '#ffffff', 'center', 700);
    text(G.level + 1 < SCENES.length ? 'Click for the next scene' : 'Click to finish', 640, 420, 21, '#ffe9b0', 'center', 800);
  } else {
    text('THE LIGHT WENT OUT', 640, 260, 50, '#ff8a8a', 'center', 900);
    text(`${scene().diffs - G.found.size} differences stayed hidden in ${scene().name} · score ${G.score}`, 640, 330, 23, '#ffffff', 'center', 700);
    text('Click to retry this scene', 640, 420, 21, '#ffe9b0', 'center', 800);
  }
}

function draw() {
  g.save();
  if (G.shake > 0) {
    const s = G.shake * 7;
    g.translate((Math.random() - 0.5) * s, (Math.random() - 0.5) * s);
  }
  const grad = g.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, '#141a38'); grad.addColorStop(1, '#241a44');
  g.fillStyle = grad; g.fillRect(-12, -12, W + 24, H + 24);

  if (G.screen === 'title') { drawTitle(); g.restore(); return; }
  drawPanel(LEFT, false);
  drawPanel(RIGHT, true);
  drawHud();
  if (G.screen !== 'play') drawEnd(G.screen === 'win');
  g.restore();
}

function tick(now) {
  const dt = Math.min(0.05, (now - G.lastTick) / 1000 || 0);
  G.lastTick = now;
  if (G.screen === 'play') {
    G.timeLeft -= dt;
    if (G.timeLeft <= 0) {
      G.timeLeft = 0;
      G.screen = 'over';
      sfx.over();
    }
  }
  if (G.shake > 0) G.shake = Math.max(0, G.shake - dt * 3.2);
  G.marks = G.marks.filter((m) => now - m.t < 700);
  draw();
  requestAnimationFrame(tick);
}

function useHint() {
  if (G.screen !== 'play' || G.hints <= 0) return;
  const ts = targets();
  const open = ts.map((t, i) => i).filter((i) => !G.found.has(i));
  if (!open.length) return;
  G.hints -= 1;
  G.hintAt = open[Math.floor(Math.random() * open.length)];
  G.hintUntil = performance.now() + 2600;
  G.score = Math.max(0, G.score - 40);
  sfx.hint();
  say('One lie, circled in gold', 1800);
}

function clickPanel(px, py) {
  const ts = targets();
  let best = -1, bestD = Infinity;
  ts.forEach((t, i) => {
    if (G.found.has(i)) return;
    const d = Math.hypot(px - t.x, py - t.y);
    if (d < t.r && d < bestD) { best = i; bestD = d; }
  });
  if (best >= 0) {
    G.found.add(best);
    G.combo += 1;
    G.totalFound += 1;
    const gain = 100 + (G.combo - 1) * 25;
    G.score += gain;
    G.marks.push({ x: ts[best].x, y: ts[best].y, t: performance.now(), kind: 'good' });
    if (G.hintAt === best) G.hintAt = -1;
    sfx.found(G.combo);
    const remain = scene().diffs - G.found.size;
    say(remain === 0 ? 'That was the last one' : `Found it · +${gain} · ${remain} left`, 1600);
    if (remain === 0) {
      G.lastBonus = Math.round(G.timeLeft) * 5 + G.hearts * 150;
      G.score += G.lastBonus;
      if (G.level + 1 >= SCENES.length) {
        G.stars = G.totalWrong <= 4 ? 3 : G.totalWrong <= 10 ? 2 : 1;
        G.screen = 'win';
        sfx.win();
      } else {
        G.screen = 'clear';
        sfx.clear();
      }
    }
  } else {
    G.combo = 0;
    G.hearts -= 1;
    G.totalWrong += 1;
    G.timeLeft = Math.max(0, G.timeLeft - 8);
    G.shake = 1;
    G.marks.push({ x: px, y: py, t: performance.now(), kind: 'bad' });
    sfx.wrong();
    say(G.hearts > 0 ? `Not a difference · -8s · ${G.hearts} hearts left` : 'No hearts left', 1800);
    if (G.hearts <= 0) {
      G.screen = 'over';
      sfx.over();
    }
  }
}

function toCanvas(evt) {
  const r = canvas.getBoundingClientRect();
  return {
    x: ((evt.clientX - r.left) / r.width) * W,
    y: ((evt.clientY - r.top) / r.height) * H,
  };
}

canvas.addEventListener('pointerdown', (evt) => {
  sfx.unlock();
  const p = toCanvas(evt);
  if (G.screen === 'title') { startLevel(0, false); return; }
  if (G.screen === 'clear') { startLevel(G.level + 1, true); return; }
  if (G.screen === 'over') { startLevel(G.level, true); return; }
  if (G.screen === 'win') { startLevel(0, false); return; }
  const hb = hintButton();
  if (p.x >= hb.x && p.x <= hb.x + hb.w && p.y >= hb.y && p.y <= hb.y + hb.h) { useHint(); return; }
  for (const box of [LEFT, RIGHT]) {
    if (p.x >= box.x && p.x <= box.x + box.s && p.y >= box.y && p.y <= box.y + box.s) {
      clickPanel(p.x - box.x, p.y - box.y);
      return;
    }
  }
});

window.addEventListener('keydown', (evt) => {
  sfx.unlock();
  if (evt.key === 'h' || evt.key === 'H') useHint();
  if (evt.key === ' ' || evt.key === 'Enter') {
    if (G.screen === 'title') startLevel(0, false);
    else if (G.screen === 'clear') startLevel(G.level + 1, true);
    else if (G.screen === 'over') startLevel(G.level, true);
    else if (G.screen === 'win') startLevel(0, false);
  }
});

// Shot staging for screenshots: ?shot=cover|hunt|hint|clear
const shot = new URLSearchParams(location.search).get('shot');
if (shot === 'cover') {
  G.screen = 'title';
} else if (shot === 'hunt' || shot === 'hint' || shot === 'clear') {
  startLevel(shot === 'hunt' ? 0 : shot === 'hint' ? 3 : 5, false);
  const n = shot === 'clear' ? scene().diffs : Math.floor(scene().diffs / 2);
  for (let i = 0; i < n; i++) G.found.add(i);
  G.score = n * 125;
  G.combo = 3;
  G.timeLeft = scene().time * (shot === 'clear' ? 0.42 : 0.68);
  G.hearts = shot === 'hint' ? 2 : 3;
  if (shot === 'hint') {
    G.hints = 2;
    G.hintAt = scene().diffs - 1;
    G.hintUntil = performance.now() + 60000;
  }
  if (shot === 'clear') {
    G.lastBonus = Math.round(G.timeLeft) * 5 + 450;
    G.score += G.lastBonus;
    G.screen = 'clear';
  }
  G.message = '';
  G.messageUntil = 0;
}

window.__twin = { G, startLevel, clickPanel, useHint, targets };
requestAnimationFrame(tick);
