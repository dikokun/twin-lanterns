// Scene definitions for Twin Lanterns: six hand-authored dioramas, each a list of
// drawn objects. A difference is one object whose variant changes between panels:
// missing, recolored, moved, resized, flipped, or swapped for another object.
// Coordinates live in a 560x560 panel space; the renderer scales to the canvas.

export const PANEL = 560;

function o(kind, x, y, s, c, extra) {
  return Object.assign({ kind, x, y, s, c }, extra || {});
}

// Each scene: sky gradient pair, ground color, backdrop painter key, objects,
// and diffs: { i: object index, type, to } applied to the right panel only.
export const SCENES = [
  {
    id: 'harbor', name: 'Lantern Harbor', diffs: 7, time: 150,
    sky: ['#1d2b53', '#f7a072'], ground: '#274156', back: 'harbor',
    objects: [
      o('sun', 452, 96, 34, '#ffd98a'),
      o('cloud', 110, 78, 30, '#f4e3d0'),
      o('cloud', 330, 56, 22, '#f4e3d0'),
      o('bird', 210, 120, 12, '#2b2b3a'),
      o('bird', 258, 98, 9, '#2b2b3a'),
      o('lighthouse', 492, 300, 86, '#e4572e'),
      o('boat', 150, 402, 62, '#8a4b2a', { sail: '#f2e6cf' }),
      o('boat', 368, 442, 44, '#5b7a99', { sail: '#ffd98a' }),
      o('lantern', 66, 318, 16, '#ffb347'),
      o('lantern', 282, 330, 14, '#ffb347'),
      o('crate', 96, 500, 30, '#a9713f'),
      o('crate', 140, 512, 22, '#8a5a30'),
      o('barrel', 470, 506, 24, '#7a4a26'),
      o('cat', 226, 512, 20, '#3a3a4a'),
      o('flag', 492, 196, 18, '#e4572e'),
      o('wave', 90, 452, 26, '#7fb3c8'),
      o('wave', 300, 492, 30, '#7fb3c8'),
      o('star', 60, 150, 7, '#ffe9b0'),
    ],
    changes: [
      { i: 3, type: 'missing' },
      { i: 5, type: 'color', to: '#2a9d8f' },
      { i: 6, type: 'color', to: '#c94f6d', key: 'sail' },
      { i: 8, type: 'missing' },
      { i: 13, type: 'flip' },
      { i: 14, type: 'color', to: '#ffd166' },
      { i: 10, type: 'count', to: 3 },
    ],
  },
  {
    id: 'market', name: 'Night Market', diffs: 8, time: 150,
    sky: ['#241a3f', '#7a3b5e'], ground: '#3a2a44', back: 'market',
    objects: [
      o('moon', 84, 84, 30, '#f6e7c1'),
      o('star', 200, 60, 7, '#ffe9b0'),
      o('star', 420, 90, 6, '#ffe9b0'),
      o('star', 500, 52, 8, '#ffe9b0'),
      o('stall', 120, 360, 92, '#c94f6d', { awning: '#f2e6cf' }),
      o('stall', 330, 360, 92, '#2a9d8f', { awning: '#ffd166' }),
      o('stall', 492, 380, 66, '#e4572e', { awning: '#f2e6cf' }),
      o('lantern', 66, 210, 15, '#ff6b6b'),
      o('lantern', 196, 196, 13, '#ffb347'),
      o('lantern', 326, 210, 15, '#ffd166'),
      o('lantern', 456, 196, 13, '#ff6b6b'),
      o('jar', 96, 486, 22, '#b5651d'),
      o('jar', 150, 496, 18, '#8a4b2a'),
      o('basket', 300, 492, 26, '#a9713f', { fruit: '#e4572e' }),
      o('basket', 420, 500, 22, '#a9713f', { fruit: '#ffd166' }),
      o('cat', 232, 506, 19, '#e8e0d0'),
      o('sign', 330, 268, 30, '#ffd166'),
      o('bird', 452, 140, 10, '#1c1428'),
    ],
    changes: [
      { i: 0, type: 'flip' },
      { i: 4, type: 'color', to: '#4361ee', key: 'awning' },
      { i: 8, type: 'missing' },
      { i: 13, type: 'color', to: '#7bc950', key: 'fruit' },
      { i: 15, type: 'move', dx: 34, dy: 0 },
      { i: 16, type: 'color', to: '#ff6b6b' },
      { i: 2, type: 'missing' },
      { i: 11, type: 'count', to: 2 },
    ],
  },
  {
    id: 'garden', name: 'Clockwork Garden', diffs: 9, time: 140,
    sky: ['#7ec8c3', '#eaf6d8'], ground: '#5d8a4a', back: 'garden',
    objects: [
      o('sun', 86, 84, 32, '#ffd166'),
      o('cloud', 300, 70, 28, '#ffffff'),
      o('cloud', 470, 110, 20, '#ffffff'),
      o('tree', 96, 330, 104, '#3f7a3a', { fruit: '#e4572e' }),
      o('tree', 470, 320, 92, '#4a8a44', { fruit: '#ffd166' }),
      o('house', 282, 352, 96, '#f2e6cf', { roof: '#c94f6d' }),
      o('flower', 70, 496, 16, '#ff6b6b'),
      o('flower', 130, 516, 13, '#ffd166'),
      o('flower', 420, 506, 15, '#c94f6d'),
      o('flower', 486, 520, 12, '#ffffff'),
      o('mushroom', 196, 500, 22, '#e4572e'),
      o('mushroom', 360, 516, 17, '#e4572e'),
      o('butterfly', 200, 190, 15, '#7a5ea8'),
      o('butterfly', 402, 160, 12, '#e88ca0'),
      o('bee', 150, 260, 11, '#ffd166'),
      o('fence', 282, 478, 120, '#a9713f'),
      o('cat', 282, 520, 18, '#e88c3a'),
      o('bird', 356, 96, 10, '#2b2b3a'),
    ],
    changes: [
      { i: 3, type: 'color', to: '#ffd166', key: 'fruit' },
      { i: 5, type: 'color', to: '#4361ee', key: 'roof' },
      { i: 6, type: 'missing' },
      { i: 10, type: 'count', to: 3 },
      { i: 12, type: 'color', to: '#2a9d8f' },
      { i: 14, type: 'move', dx: 0, dy: -36 },
      { i: 16, type: 'flip' },
      { i: 1, type: 'size', to: 1.45 },
      { i: 8, type: 'color', to: '#4361ee' },
    ],
  },
  {
    id: 'bakery', name: 'The Corner Bakery', diffs: 10, time: 140,
    sky: ['#f7d9b0', '#f2a65a'], ground: '#8a5a3a', back: 'bakery',
    objects: [
      o('sun', 492, 80, 28, '#ffdf8a'),
      o('cloud', 140, 66, 24, '#fff4e0'),
      o('shop', 282, 330, 190, '#f2e6cf', { awning: '#c94f6d' }),
      o('sign', 282, 196, 44, '#8a4b2a'),
      o('bread', 170, 420, 26, '#d99a4e'),
      o('bread', 228, 432, 22, '#c9853c'),
      o('cake', 340, 424, 30, '#f2c6d8', { top: '#c94f6d' }),
      o('jar', 416, 436, 20, '#b5651d'),
      o('lantern', 84, 250, 14, '#ffb347'),
      o('lantern', 480, 250, 14, '#ffb347'),
      o('bicycle', 110, 506, 46, '#4361ee'),
      o('cat', 452, 512, 19, '#3a3a4a'),
      o('flower', 196, 522, 13, '#ff6b6b'),
      o('flower', 368, 522, 13, '#ffd166'),
      o('bird', 380, 120, 10, '#5a3a2a'),
      o('bird', 424, 98, 8, '#5a3a2a'),
      o('crate', 282, 512, 26, '#a9713f'),
      o('flag', 84, 150, 16, '#2a9d8f'),
    ],
    changes: [
      { i: 2, type: 'color', to: '#2a9d8f', key: 'awning' },
      { i: 3, type: 'missing' },
      { i: 4, type: 'count', to: 3 },
      { i: 6, type: 'color', to: '#7a5ea8', key: 'top' },
      { i: 8, type: 'color', to: '#ff6b6b' },
      { i: 10, type: 'flip' },
      { i: 11, type: 'move', dx: -40, dy: 0 },
      { i: 14, type: 'missing' },
      { i: 16, type: 'size', to: 1.5 },
      { i: 17, type: 'color', to: '#e4572e' },
    ],
  },
  {
    id: 'observatory', name: 'Hilltop Observatory', diffs: 11, time: 130,
    sky: ['#10142e', '#3a2a5e'], ground: '#232040', back: 'observatory',
    objects: [
      o('moon', 462, 92, 34, '#f6e7c1'),
      o('star', 70, 70, 7, '#ffe9b0'),
      o('star', 160, 130, 6, '#ffffff'),
      o('star', 250, 64, 8, '#ffe9b0'),
      o('star', 340, 120, 6, '#ffffff'),
      o('star', 120, 200, 5, '#ffe9b0'),
      o('dome', 282, 330, 130, '#c9d4e8', { band: '#e4572e' }),
      o('telescope', 398, 300, 52, '#8a94b8'),
      o('pine', 84, 420, 92, '#1e4a3a'),
      o('pine', 488, 430, 80, '#1e4a3a'),
      o('pine', 160, 462, 62, '#265a46'),
      o('lantern', 216, 492, 14, '#ffb347'),
      o('lantern', 352, 492, 14, '#ffb347'),
      o('cat', 282, 516, 18, '#e8e0d0'),
      o('owl', 84, 352, 16, '#8a6a4a'),
      o('comet', 190, 96, 20, '#a8e6ff'),
      o('flag', 282, 216, 16, '#ffd166'),
      o('crate', 430, 510, 24, '#5a4a6a'),
    ],
    changes: [
      { i: 0, type: 'flip' },
      { i: 3, type: 'missing' },
      { i: 6, type: 'color', to: '#2a9d8f', key: 'band' },
      { i: 7, type: 'move', dx: 0, dy: -30 },
      { i: 8, type: 'size', to: 1.3 },
      { i: 11, type: 'missing' },
      { i: 13, type: 'flip' },
      { i: 14, type: 'color', to: '#c9a86a' },
      { i: 15, type: 'missing' },
      { i: 16, type: 'color', to: '#ff6b6b' },
      { i: 5, type: 'count', to: 3 },
    ],
  },
  {
    id: 'train', name: 'The Little Night Train', diffs: 12, time: 130,
    sky: ['#1a2340', '#c96f4a'], ground: '#2e3a2e', back: 'train',
    objects: [
      o('moon', 82, 80, 28, '#f6e7c1'),
      o('star', 210, 58, 6, '#ffe9b0'),
      o('star', 360, 84, 7, '#ffffff'),
      o('star', 486, 56, 6, '#ffe9b0'),
      o('pine', 60, 380, 96, '#1e4a3a'),
      o('pine', 516, 370, 88, '#1e4a3a'),
      o('loco', 196, 428, 118, '#c94f4f', { cab: '#7a2a2a' }),
      o('wagon', 368, 438, 92, '#4361ee', { load: '#ffd166' }),
      o('wagon', 492, 448, 62, '#2a9d8f', { load: '#f2e6cf' }),
      o('smoke', 150, 330, 22, '#d8d8e8'),
      o('smoke', 128, 292, 16, '#c8c8dc'),
      o('lantern', 96, 470, 14, '#ffb347'),
      o('sign', 282, 520, 30, '#ffd166'),
      o('cat', 368, 392, 16, '#e88c3a'),
      o('bird', 300, 140, 10, '#141428'),
      o('flower', 150, 522, 12, '#ff6b6b'),
      o('flower', 440, 522, 12, '#ffffff'),
      o('flag', 196, 352, 15, '#ffd166'),
    ],
    changes: [
      { i: 6, type: 'color', to: '#2a9d8f', key: 'cab' },
      { i: 7, type: 'color', to: '#ff6b6b', key: 'load' },
      { i: 9, type: 'missing' },
      { i: 10, type: 'size', to: 1.6 },
      { i: 13, type: 'flip' },
      { i: 14, type: 'missing' },
      { i: 17, type: 'color', to: '#4361ee' },
      { i: 4, type: 'count', to: 2 },
      { i: 11, type: 'color', to: '#ff6b6b' },
      { i: 12, type: 'move', dx: 44, dy: 0 },
      { i: 2, type: 'missing' },
      { i: 8, type: 'size', to: 1.25 },
    ],
  },
];

// Apply one change to a copy of an object; returns null when it vanishes.
export function changedObject(obj, change) {
  if (!change) return obj;
  if (change.type === 'missing') return null;
  const c = Object.assign({}, obj);
  if (change.type === 'color') c[change.key || 'c'] = change.to;
  if (change.type === 'move') { c.x += change.dx || 0; c.y += change.dy || 0; }
  if (change.type === 'size') c.s = obj.s * change.to;
  if (change.type === 'flip') c.flip = !obj.flip;
  if (change.type === 'count') c.count = change.to;
  return c;
}

// Click targets for a scene: one per change, centered on the changed object
// (for a missing object, where it used to be; for a move, the midpoint).
export function diffTargets(scene) {
  return scene.changes.map((ch) => {
    const obj = scene.objects[ch.i];
    const after = changedObject(obj, ch);
    const x = after ? (obj.x + after.x) / 2 : obj.x;
    const y = after ? (obj.y + after.y) / 2 : obj.y;
    return { x, y, r: Math.min(64, Math.max(34, obj.s * 0.85)), kind: obj.kind, type: ch.type };
  });
}
