// Dialogue: a small typewriter queue. Lines are {speaker, text}.
// The cat NPC remembers what the player has done: talk lines are
// chosen from game flags, so Barnacle answers differently as the
// story moves on.
export class Dialogue {
  constructor() {
    this.queue = [];
    this.current = null; // {speaker, text, shown}
    this.charTimer = 0;
    this.done = true;
  }

  say(speaker, text) {
    this.queue.push({ speaker, text });
    if (this.done) this.next();
  }

  sayMany(lines) {
    for (const [speaker, text] of lines) this.queue.push({ speaker, text });
    if (this.done) this.next();
  }

  next() {
    const line = this.queue.shift();
    if (!line) {
      this.current = null;
      this.done = true;
      return;
    }
    this.current = { speaker: line.speaker, text: line.text, shown: 0 };
    this.done = false;
    this.charTimer = 0;
  }

  // Advance: finish the line instantly if still typing, else next line.
  advance() {
    if (!this.current) return false;
    if (this.current.shown < this.current.text.length) {
      this.current.shown = this.current.text.length;
      return true;
    }
    this.next();
    return true;
  }

  update(dt) {
    if (!this.current) return;
    if (this.current.shown >= this.current.text.length) return;
    this.charTimer += dt;
    const chars = Math.floor(this.charTimer / 0.018);
    if (chars > 0) {
      this.current.shown = Math.min(this.current.text.length, this.current.shown + chars);
      this.charTimer = 0;
    }
  }

  get active() { return this.current !== null; }
  get text() { return this.current ? this.current.text.slice(0, this.current.shown) : ''; }
  get speaker() { return this.current ? this.current.speaker : ''; }
  get typing() { return this.current !== null && this.current.shown < this.current.text.length; }
}

// Barnacle the cat: lines that change with the story flags.
export function catLines(flags) {
  if (flags.lampLit) {
    return [
      ['Barnacle', 'Mrrp. The light is back. The boats will find the rocks now — the safe way around them.'],
      ['Barnacle', 'You did it, Wren. I shall supervise from this rug. It is a very important rug.'],
    ];
  }
  if (flags.oilIn && flags.wickIn) {
    return [
      ['Barnacle', 'Mrrp. The lamp is full and wicked. You only need a spark, keeper.'],
      ['Barnacle', 'The matches are on the mantel. I watched you put them there. I watch everything.'],
    ];
  }
  if (flags.talkedCat >= 2) {
    return [
      ['Barnacle', 'Mrrp. Oil for the lamp, a wick for the flame, a match for the spark.'],
      ['Barnacle', 'The chest by the stairs keeps the spare wicks. The drawer keeps the key. I keep the rug.'],
    ];
  }
  return [
    ['Barnacle', 'Mrrp. The lamp is dark and the fleet is coming home, Wren.'],
    ['Barnacle', 'Oil for the lamp. A wick for the flame. A match for the spark. The cottage keeps all three.'],
  ];
}
