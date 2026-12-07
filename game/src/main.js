// Main loop: boot, state, rendering, dialogue bar, hotspot markers,
// tooltip, and the inventory strip. The game is Wren, apprentice
// keeper of Gullrock Lighthouse: light the great lamp before dusk.
import { W, H, DLG_Y, DLG_H, INV_Y, DUSK_SECONDS } from './config.js';
import { Dialogue } from './dialogue.js';
import { Inventory, ITEMS } from './inventory.js';
import { freshFlags, hotspotsFor } from './scenes.js';
import { paintCottage, paintLanternRoom, paintTitle, paintWin } from './paint.js';
import { Input } from './input.js';
import { applyShot } from './shots.js';
import { sfx, toggleMute, isMuted, startAmbience } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

class Game {
  constructor() {
    this.flags = freshFlags();
    this.dialogue = new Dialogue();
    this.inv = new Inventory();
    this.input = new Input(canvas, this);
    this.time = 0;
    this.shotMode = false;
    this.lastStatus = '';
  }

  activeHotspots() {
    return hotspotsFor(this.flags.scene).filter((h) => h.when(this.flags));
  }

  say(speaker, text) { this.dialogue.say(speaker, text); }
  sayMany(lines) { this.dialogue.sayMany(lines); }

  startGame() {
    this.flags.title = false;
    sfx.click();
    startAmbience();
    this.sayMany([
      ['Wren', 'Dusk is coming, and the great lamp is dark. The fleet is out there, waiting for our light.'],
      ['Wren', 'Oil, a wick, a spark — the cottage keeps all three. Barnacle knows where.'],
    ]);
  }

  reset() {
    this.flags = freshFlags();
    this.flags.title = false;
    this.dialogue = new Dialogue();
    this.inv = new Inventory();
    this.say('Wren', 'Another evening, another lamp. The fleet is counting on us.');
  }

  selectItem(id) {
    this.inv.selected = this.inv.selected === id ? null : id;
    sfx.click();
    const item = ITEMS[id];
    if (item) this.say('Wren', `${item.name}. ${item.blurb}`);
  }

  activateHotspot(h) {
    // A selected inventory item is offered to the hotspot first: the
    // hotspot's own logic decides whether it fits.
    if (this.inv.selected) {
      const sel = this.inv.selected;
      this.inv.selected = null;
      if ((h.id === 'lamp' && sel === 'wick') ||
          (h.id === 'lamp' && sel === 'oil') ||
          (h.id === 'lamp' && sel === 'matches') ||
          (h.id === 'chest' && sel === 'key')) {
        h.act(this);
        return;
      }
      this.say('Wren', `The ${ITEMS[sel].name.toLowerCase()} does not belong there.`);
      sfx.fail();
      return;
    }
    h.act(this);
  }

  toggleMute() {
    const m = toggleMute();
    this.say('Wren', m ? 'The sea goes quiet.' : 'The sea comes back.');
  }

  update(dt) {
    this.time += dt;
    if (!this.flags.title && !this.flags.won) {
      this.flags.dusk += dt;
    }
    this.dialogue.update(dt);
    // Screen-reader status line.
    const status = this.dialogue.active
      ? `${this.dialogue.speaker}: ${this.dialogue.text}`
      : `Scene: ${this.flags.scene}. Inventory: ${this.inv.items.map((i) => ITEMS[i].name).join(', ') || 'empty'}.`;
    if (status !== this.lastStatus) {
      statusEl.textContent = status;
      this.lastStatus = status;
    }
  }

  draw() {
    ctx.clearRect(0, 0, W, H);
    if (this.flags.scene === 'cottage') paintCottage(ctx, this.flags, this.time);
    else paintLanternRoom(ctx, this.flags, this.time);

    if (!this.flags.title && !this.flags.won) this.drawHotspotMarkers();
    this.drawDialogue();
    this.inv.draw(ctx, this.input.hoverItem);
    if (this.flags.title) paintTitle(ctx, this.time);
    if (this.flags.won) paintWin(ctx, this.flags);
    this.drawTooltip();
    this.drawMuteHint();
  }

  drawHotspotMarkers() {
    const t = this.time;
    for (const h of this.activeHotspots()) {
      // A soft pulsing sparkle says "this can be used".
      const pulse = 0.5 + Math.sin(t * 2.6 + h.x) * 0.25;
      const hovered = this.input.hoverHotspot === h;
      ctx.save();
      ctx.globalAlpha = hovered ? 0.95 : pulse;
      ctx.fillStyle = '#ffd98a';
      ctx.strokeStyle = '#f2c96b';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(h.x, h.y - h.r * 0.55, hovered ? 7 : 5, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = hovered ? 0.5 : 0.25;
      ctx.beginPath(); ctx.arc(h.x, h.y - h.r * 0.55, hovered ? 16 : 12, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
      if (hovered) {
        // Highlight ring around the hotspot.
        ctx.save();
        ctx.strokeStyle = 'rgba(242, 201, 107, 0.9)';
        ctx.lineWidth = 3;
        ctx.setLineDash([10, 8]);
        ctx.beginPath(); ctx.arc(h.x, h.y, h.r, 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
      }
    }
    // Keyboard focus ring.
    const hs = this.activeHotspots();
    const fi = this.input.focusIndex;
    if (fi >= 0 && fi < hs.length && this.input.hoverHotspot == null) {
      const h = hs[fi];
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 217, 138, 0.9)';
      ctx.lineWidth = 3;
      ctx.setLineDash([6, 6]);
      ctx.beginPath(); ctx.arc(h.x, h.y, h.r + 4, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
    }
  }

  drawDialogue() {
    if (!this.dialogue.active) return;
    ctx.save();
    ctx.fillStyle = 'rgba(16, 10, 28, 0.92)';
    ctx.beginPath(); ctx.roundRect(40, DLG_Y, W - 80, DLG_H, 12); ctx.fill();
    ctx.strokeStyle = '#c9973f';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(40, DLG_Y, W - 80, DLG_H, 12); ctx.stroke();
    ctx.fillStyle = '#f2c96b';
    ctx.font = 'bold 16px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText(this.dialogue.speaker, 64, DLG_Y + 30);
    ctx.fillStyle = '#f3e6c8';
    ctx.font = '19px Georgia, serif';
    wrapText(ctx, this.dialogue.text, 64, DLG_Y + 58, W - 128, 26);
    if (!this.dialogue.typing) {
      ctx.fillStyle = '#b8a888';
      ctx.font = '13px Georgia, serif';
      ctx.textAlign = 'right';
      ctx.fillText('click / Enter ▸', W - 64, DLG_Y + DLG_H - 14);
    }
    ctx.restore();
  }

  drawTooltip() {
    const h = this.input.hoverHotspot;
    if (!h || this.flags.title || this.flags.won) return;
    const { x, y } = this.input.mouse;
    ctx.save();
    ctx.font = 'bold 15px Georgia, serif';
    const tw = ctx.measureText(h.label).width + 24;
    let bx = Math.min(Math.max(x + 16, 8), W - tw - 8);
    let by = Math.max(y - 40, 8);
    ctx.fillStyle = 'rgba(16, 10, 28, 0.92)';
    ctx.beginPath(); ctx.roundRect(bx, by, tw, 30, 8); ctx.fill();
    ctx.strokeStyle = '#c9973f';
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.roundRect(bx, by, tw, 30, 8); ctx.stroke();
    ctx.fillStyle = '#ffd98a';
    ctx.textAlign = 'left';
    ctx.fillText(h.label, bx + 12, by + 20);
    ctx.restore();
  }

  drawMuteHint() {
    ctx.save();
    ctx.fillStyle = 'rgba(20, 14, 30, 0.75)';
    ctx.beginPath(); ctx.roundRect(W - 124, 24, 100, 26, 8); ctx.fill();
    ctx.fillStyle = '#b8a888';
    ctx.font = '12px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(isMuted() ? 'muted (M)' : '♪ sound (M)', W - 74, 41);
    ctx.restore();
  }
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  let yy = y;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, yy);
      line = word;
      yy += lineHeight;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, x, yy);
}

// ---- boot ----

const game = new Game();
const params = new URLSearchParams(window.location.search);
game.shotMode = applyShot(game, params);
if (game.shotMode) {
  // Screenshot mode: freeze the dusk meter and the clock so the
  // render is identical on every capture.
  game.time = 1.25;
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!game.shotMode) game.update(dt);
  else game.dialogue.update(0);
  game.draw();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Keep the game honest about its own size for the dossier, and give
// automated play-tests a handle on the live game (read-only state).
window.__gullrock = { duskSeconds: DUSK_SECONDS, game };
