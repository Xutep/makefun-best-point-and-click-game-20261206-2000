// Inventory: the strip at the bottom of the screen. Items are plain
// objects {id, name, blurb, draw(ctx,x,y,size)} — each item paints
// its own little icon on the canvas, so no image files are needed.
import { INV_Y, INV_H, INV_SLOT, W } from './config.js';

export const ITEMS = {
  oil: {
    id: 'oil', name: 'Oil Can',
    blurb: 'Lamp oil, heavy and smelling faintly of the sea.',
    draw(ctx, x, y, s) {
      ctx.save();
      ctx.translate(x, y);
      ctx.fillStyle = '#3a3f4a';
      ctx.beginPath(); ctx.roundRect(-s * 0.32, -s * 0.1, s * 0.64, s * 0.42, s * 0.08); ctx.fill();
      ctx.fillStyle = '#565e6e';
      ctx.beginPath(); ctx.roundRect(-s * 0.32, -s * 0.28, s * 0.64, s * 0.2, s * 0.06); ctx.fill();
      ctx.strokeStyle = '#2a2e38'; ctx.lineWidth = s * 0.05;
      ctx.beginPath(); ctx.moveTo(s * 0.28, -s * 0.28); ctx.lineTo(s * 0.48, -s * 0.42); ctx.stroke();
      ctx.fillStyle = '#c9973f';
      ctx.beginPath(); ctx.arc(s * 0.5, -s * 0.42, s * 0.07, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#f2c96b';
      ctx.font = `bold ${Math.round(s * 0.22)}px Georgia, serif`;
      ctx.textAlign = 'center';
      ctx.fillText('OIL', 0, s * 0.2);
      ctx.restore();
    },
  },
  matches: {
    id: 'matches', name: 'Matches',
    blurb: 'A box of matches. Strike one and the dark steps back.',
    draw(ctx, x, y, s) {
      ctx.save();
      ctx.translate(x, y);
      ctx.fillStyle = '#7a3b2e';
      ctx.beginPath(); ctx.roundRect(-s * 0.36, -s * 0.24, s * 0.72, s * 0.48, s * 0.06); ctx.fill();
      ctx.fillStyle = '#e8d9b0';
      ctx.beginPath(); ctx.roundRect(-s * 0.3, -s * 0.18, s * 0.6, s * 0.36, s * 0.04); ctx.fill();
      ctx.fillStyle = '#c9973f';
      for (let i = -1; i <= 1; i++) {
        ctx.fillRect(i * s * 0.16 - s * 0.03, -s * 0.12, s * 0.06, s * 0.24);
        ctx.fillStyle = '#d84a2a';
        ctx.beginPath(); ctx.arc(i * s * 0.16, -s * 0.14, s * 0.045, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#c9973f';
      }
      ctx.restore();
    },
  },
  key: {
    id: 'key', name: 'Brass Key',
    blurb: 'A small brass key, warm from the drawer. It fits the chest.',
    draw(ctx, x, y, s) {
      ctx.save();
      ctx.translate(x, y);
      ctx.strokeStyle = '#f2c96b'; ctx.lineWidth = s * 0.09; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(-s * 0.22, 0, s * 0.16, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-s * 0.06, 0); ctx.lineTo(s * 0.38, 0); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(s * 0.26, 0); ctx.lineTo(s * 0.26, s * 0.14); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(s * 0.38, 0); ctx.lineTo(s * 0.38, s * 0.14); ctx.stroke();
      ctx.restore();
    },
  },
  wick: {
    id: 'wick', name: 'Spare Wick',
    blurb: 'A clean cotton wick, coiled like a sleeping snake.',
    draw(ctx, x, y, s) {
      ctx.save();
      ctx.translate(x, y);
      ctx.strokeStyle = '#efe3c2'; ctx.lineWidth = s * 0.09;
      ctx.beginPath(); ctx.arc(0, 0, s * 0.26, 0.4, Math.PI * 1.9); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 0, s * 0.14, 0.4, Math.PI * 1.9); ctx.stroke();
      ctx.restore();
    },
  },
};

export class Inventory {
  constructor() {
    this.items = []; // array of item ids, in pickup order
    this.selected = null; // id or null
  }

  has(id) { return this.items.includes(id); }
  add(id) { if (!this.has(id)) this.items.push(id); }
  remove(id) {
    this.items = this.items.filter((i) => i !== id);
    if (this.selected === id) this.selected = null;
  }

  // Slot rectangles for hit-testing, centred in the strip.
  slots() {
    const total = Math.max(this.items.length, 2);
    const startX = (W - total * (INV_SLOT + 12)) / 2;
    return this.items.map((id, i) => ({
      id,
      x: startX + i * (INV_SLOT + 12),
      y: INV_Y + 12,
      w: INV_SLOT,
      h: INV_SLOT,
    }));
  }

  draw(ctx, hoverId) {
    ctx.save();
    // Strip background.
    ctx.fillStyle = 'rgba(20, 14, 30, 0.92)';
    ctx.fillRect(0, INV_Y, W, INV_H);
    ctx.fillStyle = '#c9973f';
    ctx.fillRect(0, INV_Y, W, 3);
    ctx.fillStyle = '#f3e6c8';
    ctx.font = 'bold 15px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText('SATCHEL — Wren\u2019s pockets', 28, INV_Y + 24);
    ctx.font = '13px Georgia, serif';
    ctx.fillStyle = '#b8a888';
    ctx.textAlign = 'right';
    ctx.fillText('Click an item, then click where to use it  ·  Tab cycles hotspots', W - 28, INV_Y + 24);

    for (const slot of this.slots()) {
      const item = ITEMS[slot.id];
      const hovered = hoverId === slot.id;
      const sel = this.selected === slot.id;
      ctx.fillStyle = sel ? '#3a2c14' : (hovered ? '#2c2438' : '#241c30');
      ctx.strokeStyle = sel ? '#f2c96b' : (hovered ? '#c9973f' : '#5c4a2c');
      ctx.lineWidth = sel ? 3 : 1.5;
      ctx.beginPath(); ctx.roundRect(slot.x, slot.y, slot.w, slot.h, 10); ctx.fill(); ctx.stroke();
      item.draw(ctx, slot.x + slot.w / 2, slot.y + slot.h / 2 - 6, 44);
      ctx.fillStyle = '#f3e6c8';
      ctx.font = '12px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(item.name, slot.x + slot.w / 2, slot.y + slot.h - 8);
    }
    ctx.restore();
  }
}
