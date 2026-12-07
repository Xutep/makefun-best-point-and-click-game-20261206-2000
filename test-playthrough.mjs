// Headless playthrough test: drives the real game in Chrome over CDP
// (Node 24 built-in WebSocket, no dependencies) and walks the whole
// puzzle chain, asserting the flags at each step. Not shipped in the
// entry's game/ folder; lives beside the repo for local testing only.
import { execFile } from 'node:child_process';
import { appendFileSync } from 'node:fs';
const log = (m) => { appendFileSync('/tmp/playthrough.log', m + '\n'); console.log(m); };

const CHROME = `${process.env.HOME}/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome`;
const PORT = 9344;

const chrome = execFile(CHROME, [
  '--headless=new', '--no-sandbox', '--disable-gpu',
  `--remote-debugging-port=${PORT}`, '--window-size=1280,720',
  'about:blank',
], () => {});
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function getWsUrl() {
  for (let i = 0; i < 40; i++) {
    try {
      const res = await fetch(`http://127.0.0.1:${PORT}/json/version`);
      const j = await res.json();
      return j.webSocketDebuggerUrl;
    } catch { await sleep(250); }
  }
  throw new Error('chrome devtools did not come up');
}

async function main() {
  const wsUrl = await getWsUrl();
  log('ws url ok');
  const browserWs = new WebSocket(wsUrl);
  await new Promise((r, rej) => { browserWs.onopen = r; browserWs.onerror = (e) => rej(new Error('ws error ' + e.message)); setTimeout(() => rej(new Error('ws open timeout')), 15000); });
  log('ws open');
  let id = 0;
  const pending = new Map();
  const handlers = new Set();
  browserWs.onmessage = (ev) => {
    const msg = JSON.parse(ev.data);
    if (msg.id && pending.has(msg.id)) { pending.get(msg.id)(msg); pending.delete(msg.id); }
    for (const h of [...handlers]) h(msg);
  };
  const send = (method, params = {}) => new Promise((resolve) => {
    const mid = ++id;
    pending.set(mid, resolve);
    browserWs.send(JSON.stringify({ id: mid, method, params }));
  });
  const target = await send('Target.createTarget', { url: 'http://localhost:8080/' });
  const session = await send('Target.attachToTarget', { targetId: target.result.targetId, flatten: true });
  const sid = session.result.sessionId;
  // Flat mode: the message itself carries sessionId at top level.
  const call = (method, params = {}) => new Promise((resolve, reject) => {
    const mid = ++id;
    const handler = (msg) => {
      if (msg.sessionId !== sid || msg.id !== mid) return;
      handlers.delete(handler);
      if (msg.error) reject(new Error(JSON.stringify(msg.error)));
      else resolve(msg);
    };
    handlers.add(handler);
    browserWs.send(JSON.stringify({ id: mid, method, params, sessionId: sid }));
  });
  const evalJs = async (expr) => {
    const r = await call('Runtime.evaluate', { expression: expr, returnByValue: true });
    if (r.result?.exceptionDetails) throw new Error(JSON.stringify(r.result.exceptionDetails));
    return r.result?.result?.value;
  };
  await sleep(1500);
  // Click at GAME coordinates (1280x720 space): scale through the
  // canvas's actual on-screen rect, which headless Chrome may size
  // differently from the window.
  const click = async (x, y) => {
    await evalJs(`(() => { const c = document.getElementById('game'); const r = c.getBoundingClientRect(); const cx = r.left + (${x} / 1280) * r.width; const cy = r.top + (${y} / 720) * r.height; const opts = { bubbles: true, clientX: cx, clientY: cy }; c.dispatchEvent(new MouseEvent('mousemove', opts)); c.dispatchEvent(new MouseEvent('click', opts)); return true; })()`);
    await sleep(100);
  };
  const flags = () => evalJs(`JSON.stringify(window.__gullrock.game.flags)`);
  const inv = () => evalJs(`JSON.stringify(window.__gullrock.game.inv.items)`);
  const dlgActive = () => evalJs(`window.__gullrock.game.dialogue.active`);
  const dlg = () => evalJs(`window.__gullrock.game.dialogue.active ? window.__gullrock.game.dialogue.speaker + ': ' + window.__gullrock.game.dialogue.text : '(no dialogue)'`);
  // Clicks while dialogue is up only advance it, so clear it at a
  // neutral spot (inside the dialogue bar, over no hotspot) first.
  const clearDlg = async () => {
    for (let i = 0; i < 12; i++) {
      if (!(await dlgActive())) return;
      await click(640, 550);
    }
    throw new Error('dialogue would not clear');
  };
  const act = async (x, y) => { await clearDlg(); await click(x, y); await sleep(150); };
  const assert = (cond, label) => { log(cond ? `PASS ${label}` : `FAIL ${label}`); if (!cond) process.exitCode = 1; };

  assert((await evalJs(`!!window.__gullrock.game`)), 'game boots');
  await click(640, 360); // title screen: click to begin
  assert((await flags()).includes('"title":false'), 'title dismissed');
  await act(992, 385); // oil can
  assert((await inv()).includes('oil'), 'oil can picked up');
  await act(289, 240); // matches
  assert((await inv()).includes('matches'), 'matches picked up');
  await act(635, 458); // drawer: open
  await act(635, 458); // drawer: take key
  assert((await inv()).includes('key'), 'brass key picked up');
  await act(1205, 455); // chest: unlock with key
  assert(!(await inv()).includes('key'), 'key consumed by chest');
  await act(1205, 455); // chest: take wick
  assert((await inv()).includes('wick'), 'wick picked up');
  await act(420, 462); // talk to the cat
  log('cat says: ' + (await dlg()));
  await act(75, 330); // door to the lighthouse
  assert((await flags()).includes('"scene":"lantern"'), 'moved to lantern room');
  await act(640, 300); // lamp: seat wick
  assert((await flags()).includes('"wickIn":true'), 'wick seated in lamp');
  await act(640, 300); // lamp: pour oil
  assert((await flags()).includes('"oilIn":true'), 'oil poured into lamp');
  await act(640, 300); // lamp: strike a match
  assert((await flags()).includes('"lampLit":true'), 'lamp lit with matches');
  await act(940, 380); // crank
  const f = await flags();
  assert(f.includes('"crankWound":true') && f.includes('"won":true'), 'crank wound, game won');
  log('final flags: ' + f);
  log('final inventory: ' + (await inv()));
  await click(640, 360); // play again
  assert((await flags()).includes('"won":false'), 'play again resets');
  log('PLAYTHROUGH DONE');
  chrome.kill();
  process.exit(process.exitCode ?? 0);
}

main().catch((e) => { log('TEST ERROR ' + (e && e.stack || e)); chrome.kill(); process.exit(1); });
