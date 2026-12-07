// Input: mouse + keyboard. Hovering a hotspot shows a pointer cursor
// and a label tooltip; Tab cycles hotspots; Enter/Space activates the
// focused one; clicking an inventory item selects it, then clicking a
// hotspot tries to use it there. Clicking during dialogue advances it.
import { INV_Y } from './config.js';

export class Input {
  constructor(canvas, game) {
    this.canvas = canvas;
    this.game = game;
    this.mouse = { x: -1, y: -1 };
    this.hoverHotspot = null;
    this.hoverItem = null;
    this.focusIndex = -1; // keyboard-focused hotspot index
    canvas.addEventListener('mousemove', (e) => this.onMove(e));
    canvas.addEventListener('click', (e) => this.onClick(e));
    window.addEventListener('keydown', (e) => this.onKey(e));
  }

  toGame(e) {
    const rect = this.canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * this.canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * this.canvas.height,
    };
  }

  onMove(e) {
    this.mouse = this.toGame(e);
    this.updateHover();
  }

  updateHover() {
    const g = this.game;
    this.hoverHotspot = null;
    this.hoverItem = null;
    if (this.mouse.y >= INV_Y) {
      for (const slot of g.inv.slots()) {
        if (this.mouse.x >= slot.x && this.mouse.x <= slot.x + slot.w &&
            this.mouse.y >= slot.y && this.mouse.y <= slot.y + slot.h) {
          this.hoverItem = slot.id;
        }
      }
      this.canvas.style.cursor = this.hoverItem ? 'pointer' : 'default';
      return;
    }
    for (const h of g.activeHotspots()) {
      const dx = this.mouse.x - h.x;
      const dy = this.mouse.y - h.y;
      if (dx * dx + dy * dy <= h.r * h.r) {
        this.hoverHotspot = h;
        break;
      }
    }
    this.canvas.style.cursor = this.hoverHotspot ? 'pointer' : 'default';
  }

  onClick(e) {
    const g = this.game;
    const p = this.toGame(e);
    this.mouse = p;
    if (g.flags.title) {
      g.startGame();
      return;
    }
    if (g.flags.won) {
      g.reset();
      return;
    }
    // Inventory strip.
    if (p.y >= INV_Y) {
      for (const slot of g.inv.slots()) {
        if (p.x >= slot.x && p.x <= slot.x + slot.w && p.y >= slot.y && p.y <= slot.y + slot.h) {
          g.selectItem(slot.id);
          return;
        }
      }
      return;
    }
    // Dialogue advances on click anywhere in the scene.
    if (g.dialogue.active) {
      g.dialogue.advance();
      return;
    }
    // Hotspots.
    for (const h of g.activeHotspots()) {
      const dx = p.x - h.x;
      const dy = p.y - h.y;
      if (dx * dx + dy * dy <= h.r * h.r) {
        g.activateHotspot(h);
        return;
      }
    }
  }

  onKey(e) {
    const g = this.game;
    if (e.key === 'm' || e.key === 'M') {
      g.toggleMute();
      return;
    }
    if (g.flags.title) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); g.startGame(); }
      return;
    }
    if (g.flags.won) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); g.reset(); }
      return;
    }
    if (e.key === 'Escape') {
      g.inv.selected = null;
      g.dialogue.advance();
      return;
    }
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      if (g.dialogue.active) { g.dialogue.advance(); return; }
      const hs = g.activeHotspots();
      if (hs.length === 0) return;
      if (this.focusIndex < 0 || this.focusIndex >= hs.length) this.focusIndex = 0;
      g.activateHotspot(hs[this.focusIndex]);
      return;
    }
    if (e.key === 'Tab') {
      e.preventDefault();
      const hs = g.activeHotspots();
      if (hs.length === 0) return;
      this.focusIndex = (this.focusIndex + (e.shiftKey ? hs.length - 1 : 1)) % hs.length;
      const h = hs[this.focusIndex];
      this.mouse = { x: h.x, y: h.y };
      this.hoverHotspot = h;
      this.canvas.style.cursor = 'pointer';
    }
    if (e.key >= '1' && e.key <= '9') {
      const slots = g.inv.slots();
      const i = Number(e.key) - 1;
      if (slots[i]) g.selectItem(slots[i].id);
    }
  }
}
