// Painting: every background is drawn on the canvas with gradients
// and shapes — a painted look, no image files. Each scene paints
// its own room; hotspots and the character are drawn on top.
import { W, H, PALETTE as P } from './config.js';
import { mulberry32 } from './random.js';

// ---- shared helpers ----

function skyGradient(ctx, top, mid, low) {
  const g = ctx.createLinearGradient(0, 0, 0, H * 0.62);
  g.addColorStop(0, top);
  g.addColorStop(0.55, mid);
  g.addColorStop(1, low);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H * 0.62);
}

function stars(ctx, rng, n, yMax) {
  ctx.save();
  for (let i = 0; i < n; i++) {
    const x = rng() * W;
    const y = rng() * yMax;
    const r = 0.6 + rng() * 1.4;
    ctx.globalAlpha = 0.35 + rng() * 0.6;
    ctx.fillStyle = '#ffe9b0';
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

function sea(ctx, y, glow) {
  const g = ctx.createLinearGradient(0, y, 0, H);
  g.addColorStop(0, P.seaLight);
  g.addColorStop(1, P.seaDeep);
  ctx.fillStyle = g;
  ctx.fillRect(0, y, W, H - y);
  // Moon-path shimmer on the water.
  const rng = mulberry32(77);
  ctx.save();
  ctx.globalAlpha = 0.35;
  ctx.fillStyle = '#ffd98a';
  for (let i = 0; i < 26; i++) {
    const w = 30 + rng() * 90;
    const x = W / 2 - w / 2 + (rng() - 0.5) * 130;
    const yy = y + 8 + rng() * (H - y - 20);
    ctx.fillRect(x, yy, w, 2.5);
  }
  ctx.restore();
  if (glow) {
    const g2 = ctx.createRadialGradient(W / 2, y + 30, 10, W / 2, y + 30, 260);
    g2.addColorStop(0, 'rgba(255, 217, 138, 0.35)');
    g2.addColorStop(1, 'rgba(255, 217, 138, 0)');
    ctx.fillStyle = g2;
    ctx.fillRect(0, y, W, H - y);
  }
}

function vignette(ctx, strength = 0.32) {
  const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, H * 0.95);
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(1, `rgba(10, 6, 18, ${strength})`);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
}

// Film grain: deterministic dots, same every frame.
function grain(ctx) {
  const rng = mulberry32(20261206);
  ctx.save();
  ctx.globalAlpha = 0.05;
  ctx.fillStyle = '#000';
  for (let i = 0; i < 500; i++) {
    ctx.fillRect(rng() * W, rng() * H, 1.6, 1.6);
  }
  ctx.globalAlpha = 0.04;
  ctx.fillStyle = '#fff';
  for (let i = 0; i < 300; i++) {
    ctx.fillRect(rng() * W, rng() * H, 1.4, 1.4);
  }
  ctx.restore();
}

// Wren, the apprentice keeper: reads by silhouette — teal coat,
// russet scarf, hair bun, a small lantern in hand.
export function drawWren(ctx, x, y, s, opts = {}) {
  const { facing = 1, lanternLit = false } = opts;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(facing * s, s);
  // Coat.
  ctx.fillStyle = '#2e6b6b';
  ctx.beginPath();
  ctx.moveTo(-16, 0); ctx.lineTo(-20, -58); ctx.quadraticCurveTo(0, -66, 20, -58);
  ctx.lineTo(16, 0); ctx.quadraticCurveTo(0, 6, -16, 0);
  ctx.fill();
  // Apron.
  ctx.fillStyle = '#e8d9b0';
  ctx.beginPath(); ctx.moveTo(-10, -52); ctx.lineTo(10, -52); ctx.lineTo(8, -8); ctx.lineTo(-8, -8); ctx.closePath(); ctx.fill();
  // Head + bun.
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath(); ctx.arc(0, -74, 13, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#4a2c18';
  ctx.beginPath(); ctx.arc(0, -78, 13, Math.PI, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(-4, -90, 6, 0, Math.PI * 2); ctx.fill();
  // Scarf.
  ctx.fillStyle = '#a34a2a';
  ctx.fillRect(-14, -64, 28, 7);
  ctx.fillRect(8, -64, 6, 18);
  // Arm + lantern.
  ctx.strokeStyle = '#2e6b6b';
  ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(14, -48); ctx.lineTo(26, -30); ctx.stroke();
  ctx.fillStyle = '#3a3f4a';
  ctx.beginPath(); ctx.roundRect(20, -30, 14, 18, 3); ctx.fill();
  ctx.fillStyle = lanternLit ? '#ffd98a' : '#8a8172';
  ctx.beginPath(); ctx.roundRect(22, -27, 10, 12, 2); ctx.fill();
  if (lanternLit) {
    const g = ctx.createRadialGradient(27, -21, 2, 27, -21, 34);
    g.addColorStop(0, 'rgba(255, 217, 138, 0.55)');
    g.addColorStop(1, 'rgba(255, 217, 138, 0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(27, -21, 34, 0, Math.PI * 2); ctx.fill();
  }
  // Boots.
  ctx.fillStyle = '#2c2118';
  ctx.fillRect(-14, -2, 11, 6);
  ctx.fillRect(3, -2, 11, 6);
  ctx.restore();
}

// Barnacle the cat, curled on a rug.
export function drawCat(ctx, x, y, s, sleeping = true) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = '#3b3230';
  ctx.beginPath(); ctx.ellipse(0, 0, 34, 16, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(-26, -8, 13, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-36, -18); ctx.lineTo(-32, -28); ctx.lineTo(-28, -17); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-24, -20); ctx.lineTo(-20, -29); ctx.lineTo(-16, -18); ctx.fill();
  ctx.strokeStyle = '#3b3230'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(30, -2, 14, -0.6, 1.4); ctx.stroke();
  if (sleeping) {
    ctx.strokeStyle = '#e8d9b0'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(-30, -10); ctx.lineTo(-25, -10); ctx.stroke();
  } else {
    ctx.fillStyle = '#ffd98a';
    ctx.beginPath(); ctx.arc(-30, -10, 2.4, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

// ---- the cottage ----

export function paintCottage(ctx, flags, time) {
  // Walls and floor.
  ctx.fillStyle = '#5a3d26';
  ctx.fillRect(0, 0, W, 612);
  const wg = ctx.createLinearGradient(0, 0, 0, 612);
  wg.addColorStop(0, '#6b4a2c');
  wg.addColorStop(1, '#4a3220');
  ctx.fillStyle = wg;
  ctx.fillRect(0, 0, W, 612);
  // Wood planks.
  ctx.strokeStyle = 'rgba(0,0,0,0.18)';
  ctx.lineWidth = 2;
  for (let y = 40; y < 612; y += 56) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
  }
  // Floor.
  ctx.fillStyle = '#3d2817';
  ctx.fillRect(0, 470, W, 142);
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  for (let x = 0; x < W; x += 90) {
    ctx.beginPath(); ctx.moveTo(x, 470); ctx.lineTo(x - 20, 612); ctx.stroke();
  }
  // Round window with the dusk sea.
  ctx.save();
  ctx.beginPath(); ctx.arc(640, 190, 118, 0, Math.PI * 2); ctx.clip();
  skyGradient(ctx, P.duskSkyTop, P.duskSkyMid, P.duskSkyLow);
  ctx.fillStyle = '#f2c96b';
  ctx.beginPath(); ctx.arc(640, 150, 26, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = P.seaDeep;
  ctx.fillRect(522, 260, 236, 100);
  ctx.fillStyle = 'rgba(255,217,138,0.5)';
  ctx.fillRect(620, 265, 40, 3);
  ctx.fillRect(610, 285, 60, 3);
  ctx.restore();
  ctx.strokeStyle = '#2c2118';
  ctx.lineWidth = 10;
  ctx.beginPath(); ctx.arc(640, 190, 118, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(640, 72); ctx.lineTo(640, 308); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(522, 190); ctx.lineTo(758, 190); ctx.stroke();

  // Fireplace, left.
  ctx.fillStyle = P.stone;
  ctx.fillRect(170, 250, 210, 220);
  ctx.fillStyle = P.stoneLight;
  ctx.fillRect(170, 250, 210, 18);
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = i % 2 ? '#6a6255' : '#524b3f';
    ctx.fillRect(176 + i * 50, 280, 44, 34);
    ctx.fillRect(176 + i * 50, 330, 44, 34);
  }
  // Firebox with a living fire.
  ctx.fillStyle = '#1c1210';
  ctx.beginPath(); ctx.roundRect(220, 380, 110, 90, 8); ctx.fill();
  const flick = 0.75 + Math.sin(time * 5) * 0.12 + Math.sin(time * 9.3) * 0.08;
  const fg = ctx.createRadialGradient(275, 440, 4, 275, 440, 70 * flick);
  fg.addColorStop(0, 'rgba(255, 190, 80, 0.95)');
  fg.addColorStop(0.5, 'rgba(230, 110, 40, 0.55)');
  fg.addColorStop(1, 'rgba(230, 110, 40, 0)');
  ctx.fillStyle = fg;
  ctx.beginPath(); ctx.arc(275, 440, 70 * flick, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e08a4e';
  ctx.beginPath();
  ctx.moveTo(250, 468); ctx.quadraticCurveTo(260, 420, 275, 412);
  ctx.quadraticCurveTo(290, 420, 300, 468); ctx.closePath(); ctx.fill();
  // Mantel: matches box.
  ctx.fillStyle = '#7a3b2e';
  ctx.beginPath(); ctx.roundRect(260, 232, 58, 20, 3); ctx.fill();
  ctx.fillStyle = '#e8d9b0';
  ctx.fillRect(266, 236, 46, 12);
  // Warm glow from the fire across the room.
  const glow = ctx.createRadialGradient(275, 430, 20, 275, 430, 420);
  glow.addColorStop(0, 'rgba(255, 170, 80, 0.20)');
  glow.addColorStop(1, 'rgba(255, 170, 80, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, 612);

  // Table with the oil can, centre-right.
  ctx.fillStyle = P.woodDark;
  ctx.fillRect(880, 420, 260, 16);
  ctx.fillRect(900, 436, 14, 60);
  ctx.fillRect(1106, 436, 14, 60);
  ctx.fillStyle = P.woodLight;
  ctx.fillRect(880, 420, 260, 6);
  // Oil can on the table.
  ctx.fillStyle = '#3a3f4a';
  ctx.beginPath(); ctx.roundRect(960, 372, 64, 48, 8); ctx.fill();
  ctx.fillStyle = '#565e6e';
  ctx.beginPath(); ctx.roundRect(960, 352, 64, 20, 6); ctx.fill();
  ctx.strokeStyle = '#2a2e38'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(1024, 352); ctx.lineTo(1048, 334); ctx.stroke();
  ctx.fillStyle = '#c9973f';
  ctx.font = 'bold 13px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('OIL', 992, 402);

  // Chest by the table, right.
  ctx.fillStyle = '#4a3220';
  ctx.beginPath(); ctx.roundRect(1150, 420, 110, 70, 8); ctx.fill();
  ctx.fillStyle = '#5c4028';
  ctx.beginPath(); ctx.roundRect(1150, 420, 110, 26, 8); ctx.fill();
  ctx.strokeStyle = '#c9973f'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(1205, 420); ctx.lineTo(1205, 446); ctx.stroke();
  ctx.fillStyle = '#f2c96b';
  ctx.beginPath(); ctx.arc(1205, 450, 7, 0, Math.PI * 2); ctx.fill();

  // Drawer (key) under the window.
  ctx.fillStyle = P.wood;
  ctx.beginPath(); ctx.roundRect(560, 420, 150, 76, 6); ctx.fill();
  ctx.strokeStyle = '#2c2118'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.roundRect(572, 432, 126, 52, 4); ctx.stroke();
  ctx.fillStyle = '#c9973f';
  ctx.beginPath(); ctx.arc(635, 458, 7, 0, Math.PI * 2); ctx.fill();

  // Rug + cat.
  ctx.fillStyle = '#7a3b2e';
  ctx.beginPath(); ctx.ellipse(420, 470, 150, 22, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#a34a2a';
  ctx.beginPath(); ctx.ellipse(420, 470, 118, 15, 0, 0, Math.PI * 2); ctx.fill();
  drawCat(ctx, 420, 462, 1, !flags.lampLit);

  // Door to the lighthouse, far left — tall, arched.
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(20, 470); ctx.lineTo(20, 250); ctx.quadraticCurveTo(75, 190, 130, 250);
  ctx.lineTo(130, 470); ctx.closePath();
  ctx.fillStyle = '#3d2817';
  ctx.fill();
  ctx.clip();
  ctx.fillStyle = '#241a12';
  ctx.fillRect(20, 180, 110, 290);
  ctx.strokeStyle = 'rgba(255,217,138,0.25)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(75, 190); ctx.lineTo(75, 470); ctx.stroke();
  ctx.restore();
  ctx.strokeStyle = '#2c2118'; ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(20, 470); ctx.lineTo(20, 250); ctx.quadraticCurveTo(75, 190, 130, 250);
  ctx.lineTo(130, 470);
  ctx.stroke();
  ctx.fillStyle = '#f2c96b';
  ctx.beginPath(); ctx.arc(112, 380, 6, 0, Math.PI * 2); ctx.fill();

  // Wren stands by the table.
  drawWren(ctx, 860, 484, 1.15, { facing: -1, lanternLit: false });

  // Dusk meter: a little sun sinking over the mantel.
  drawDuskMeter(ctx, flags);

  vignette(ctx);
  grain(ctx);
}

function drawDuskMeter(ctx, flags) {
  const frac = Math.min(1, flags.dusk / 600);
  ctx.save();
  ctx.fillStyle = 'rgba(20, 14, 30, 0.85)';
  ctx.beginPath(); ctx.roundRect(24, 24, 250, 46, 10); ctx.fill();
  ctx.fillStyle = '#f3e6c8';
  ctx.font = 'bold 13px Georgia, serif'; ctx.textAlign = 'left';
  ctx.fillText('DUSK', 38, 44);
  ctx.fillStyle = '#3a2c4a';
  ctx.beginPath(); ctx.roundRect(88, 32, 160, 12, 6); ctx.fill();
  const g = ctx.createLinearGradient(88, 0, 248, 0);
  g.addColorStop(0, '#f2c96b');
  g.addColorStop(1, '#a34a2a');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.roundRect(88, 32, 160 * (1 - frac), 12, 6); ctx.fill();
  ctx.fillStyle = '#b8a888';
  ctx.font = '12px Georgia, serif';
  ctx.fillText(flags.lampLit ? 'The light is lit!' : 'Light the lamp before dark', 38, 62);
  ctx.restore();
}

// ---- the lantern room ----

export function paintLanternRoom(ctx, flags, time) {
  // Big windows all around: dusk sky and sea.
  skyGradient(ctx, P.duskSkyTop, P.duskSkyMid, P.duskSkyLow);
  stars(ctx, mulberry32(41), 60, 200);
  ctx.fillStyle = '#f2c96b';
  ctx.beginPath(); ctx.arc(1080, 110, 30, 0, Math.PI * 2); ctx.fill();
  sea(ctx, 330, flags.lampLit);
  // Distant fishing boats, coming home.
  ctx.fillStyle = '#1c1210';
  for (const [bx, by, s] of [[240, 360, 1], [520, 395, 0.8], [880, 375, 1.1]]) {
    ctx.save();
    ctx.translate(bx, by); ctx.scale(s, s);
    ctx.beginPath(); ctx.moveTo(-34, 0); ctx.lineTo(34, 0); ctx.lineTo(22, 12); ctx.lineTo(-22, 12); ctx.closePath(); ctx.fill();
    ctx.fillRect(-3, -26, 5, 26);
    ctx.beginPath(); ctx.moveTo(2, -26); ctx.lineTo(2, -4); ctx.lineTo(24, -4); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffd98a';
    ctx.beginPath(); ctx.arc(0, -2, 3, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#1c1210';
    ctx.restore();
  }

  // Room: circular wall band + floor.
  ctx.fillStyle = '#3d2b1c';
  ctx.fillRect(0, 470, W, 142);
  ctx.fillStyle = '#2c2118';
  ctx.fillRect(0, 462, W, 10);
  // Window frames.
  ctx.strokeStyle = '#2c2118';
  ctx.lineWidth = 12;
  for (const cx of [180, 640, 1100]) {
    ctx.strokeRect(cx - 130, 40, 260, 300);
    ctx.beginPath(); ctx.moveTo(cx, 40); ctx.lineTo(cx, 340); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx - 130, 190); ctx.lineTo(cx + 130, 190); ctx.stroke();
  }

  // The great lamp: brass pedestal + glass + flame.
  const lx = 640, ly = 470;
  ctx.fillStyle = '#6b4a2c';
  ctx.beginPath(); ctx.roundRect(lx - 90, ly - 12, 180, 24, 6); ctx.fill();
  ctx.fillStyle = '#8a6238';
  ctx.fillRect(lx - 14, ly - 120, 28, 110);
  // Glass housing.
  ctx.fillStyle = 'rgba(200, 220, 235, 0.28)';
  ctx.beginPath(); ctx.roundRect(lx - 74, ly - 250, 148, 132, 16); ctx.fill();
  ctx.strokeStyle = P.brass; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.roundRect(lx - 74, ly - 250, 148, 132, 16); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(lx - 74, ly - 184); ctx.lineTo(lx + 74, ly - 184); ctx.stroke();
  // The flame / beam.
  if (flags.lampLit) {
    const flick = 0.9 + Math.sin(time * 6) * 0.08;
    const fg = ctx.createRadialGradient(lx, ly - 184, 6, lx, ly - 184, 120 * flick);
    fg.addColorStop(0, 'rgba(255, 240, 180, 0.98)');
    fg.addColorStop(0.4, 'rgba(255, 200, 100, 0.75)');
    fg.addColorStop(1, 'rgba(255, 180, 60, 0)');
    ctx.fillStyle = fg;
    ctx.beginPath(); ctx.arc(lx, ly - 184, 120 * flick, 0, Math.PI * 2); ctx.fill();
    // The beam, sweeping out to sea.
    ctx.save();
    ctx.globalAlpha = 0.7;
    const beam = ctx.createLinearGradient(lx, ly - 184, 120, ly - 260);
    beam.addColorStop(0, 'rgba(255, 230, 150, 0.9)');
    beam.addColorStop(1, 'rgba(255, 230, 150, 0)');
    ctx.fillStyle = beam;
    const sweep = Math.sin(time * 0.4) * 0.25;
    ctx.beginPath();
    ctx.moveTo(lx, ly - 184);
    ctx.lineTo(110, ly - 330 + sweep * 220);
    ctx.lineTo(110, ly - 60 + sweep * 220);
    ctx.closePath(); ctx.fill();
    ctx.restore();
    // Whole-room glow.
    const rg = ctx.createRadialGradient(lx, ly - 184, 10, lx, ly - 184, 520);
    rg.addColorStop(0, 'rgba(255, 210, 120, 0.28)');
    rg.addColorStop(1, 'rgba(255, 210, 120, 0)');
    ctx.fillStyle = rg;
    ctx.fillRect(0, 0, W, 612);
  } else {
    // Cold wick stub.
    ctx.fillStyle = '#efe3c2';
    ctx.fillRect(lx - 4, ly - 196, 8, 16);
  }

  // Crank wheel, right of the lamp.
  ctx.save();
  ctx.translate(940, 380);
  ctx.strokeStyle = P.brass; ctx.lineWidth = 10;
  ctx.beginPath(); ctx.arc(0, 0, 52, 0, Math.PI * 2); ctx.stroke();
  ctx.lineWidth = 7;
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + (flags.crankWound ? time * 0.4 : 0.5);
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * 52, Math.sin(a) * 52); ctx.stroke();
  }
  ctx.fillStyle = P.brassLight;
  ctx.beginPath(); ctx.arc(0, 0, 12, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  ctx.fillStyle = '#3d2b1c';
  ctx.fillRect(928, 432, 24, 40);

  // Telescope, left.
  ctx.save();
  ctx.translate(300, 430);
  ctx.rotate(-0.5);
  ctx.fillStyle = P.brass;
  ctx.beginPath(); ctx.roundRect(-70, -14, 150, 28, 10); ctx.fill();
  ctx.fillStyle = P.brassLight;
  ctx.beginPath(); ctx.roundRect(70, -10, 30, 20, 6); ctx.fill();
  ctx.restore();
  ctx.fillStyle = '#2c2118';
  ctx.beginPath(); ctx.moveTo(300, 444); ctx.lineTo(280, 470); ctx.lineTo(320, 470); ctx.closePath(); ctx.fill();

  // Stairs down, far left.
  ctx.fillStyle = '#241a12';
  ctx.beginPath(); ctx.roundRect(30, 380, 110, 90, 8); ctx.fill();
  ctx.fillStyle = '#f3e6c8';
  ctx.font = 'bold 14px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('▼  stairs down', 85, 430);

  drawWren(ctx, 470, 500, 1.1, { facing: 1, lanternLit: flags.lampLit });
  drawDuskMeter(ctx, flags);

  vignette(ctx);
  grain(ctx);
}

// ---- title + win overlays ----

export function paintTitle(ctx, time) {
  ctx.save();
  ctx.fillStyle = 'rgba(16, 10, 28, 0.72)';
  ctx.fillRect(0, 0, W, 612);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#f2c96b';
  ctx.font = 'bold 64px Georgia, serif';
  ctx.fillText('The Last Light', W / 2, 210);
  ctx.fillText('of Gullrock', W / 2, 282);
  ctx.fillStyle = '#f3e6c8';
  ctx.font = 'italic 24px Georgia, serif';
  ctx.fillText('A point-and-click tale of one lamp, one keeper, and the fleet coming home.', W / 2, 340);
  const pulse = 0.65 + Math.sin(time * 2.4) * 0.35;
  ctx.globalAlpha = pulse;
  ctx.fillStyle = '#ffd98a';
  ctx.font = 'bold 22px Georgia, serif';
  ctx.fillText('Click anywhere to begin', W / 2, 430);
  ctx.globalAlpha = 1;
  ctx.font = '15px Georgia, serif';
  ctx.fillStyle = '#b8a888';
  ctx.fillText('Mouse to look · Click to use · Tab cycles hotspots · M mutes the sea', W / 2, 480);
  ctx.restore();
}

export function paintWin(ctx, flags) {
  ctx.save();
  ctx.fillStyle = 'rgba(16, 10, 28, 0.6)';
  ctx.fillRect(0, 0, W, 612);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd98a';
  ctx.font = 'bold 56px Georgia, serif';
  ctx.fillText('The light is lit!', W / 2, 220);
  ctx.fillStyle = '#f3e6c8';
  ctx.font = 'italic 23px Georgia, serif';
  ctx.fillText('The beam sweeps out over the water, and the boats turn for home.', W / 2, 275);
  ctx.font = '20px Georgia, serif';
  const spare = Math.max(0, Math.round(600 - flags.dusk));
  const mins = Math.floor(spare / 60);
  const secs = spare % 60;
  ctx.fillText(
    flags.dusk <= 600
      ? `Lit with ${mins}m ${String(secs).padStart(2, '0')}s of dusk to spare — Barnacle approves.`
      : 'Lit just as the last light faded — Barnacle approves anyway.',
    W / 2, 320,
  );
  ctx.fillStyle = '#f2c96b';
  ctx.font = 'bold 20px Georgia, serif';
  ctx.fillText('Click to play again', W / 2, 400);
  ctx.restore();
}
