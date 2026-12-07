// Scenes and hotspots: what the player can click, and what happens.
// A hotspot is {id, label, x, y, r, when(flags), act(game)}.
// The story: light the great lamp before dusk. The chain is
// drawer key -> chest wick -> lamp wick -> oil -> match -> crank.
import { sfx } from './audio.js';
import { catLines } from './dialogue.js';

export function freshFlags() {
  return {
    scene: 'cottage',
    title: true,
    won: false,
    dusk: 0, // seconds of play elapsed
    talkedCat: 0,
    drawerOpen: false,
    chestOpen: false,
    wickIn: false,
    oilIn: false,
    lampLit: false,
    crankWound: false,
    lookedScope: false,
  };
}

// ---- hotspot definitions ----

function cottageHotspots() {
  return [
    {
      id: 'oilcan', label: 'Oil Can', x: 992, y: 385, r: 52,
      when: (f) => !f.title,
      act(g) {
        if (g.inv.has('oil')) return g.say('Wren', 'The oil can is already in my satchel.');
        g.inv.add('oil');
        sfx.pickup();
        g.sayMany([
          ['Wren', 'Oil can — heavy, and it sloshes. One part of the lamp sorted.'],
          ['Wren', 'Now: a wick, and a spark.'],
        ]);
      },
    },
    {
      id: 'matches', label: 'Matches', x: 289, y: 240, r: 44,
      when: (f) => !f.title,
      act(g) {
        if (g.inv.has('matches')) return g.say('Wren', 'Matches, already pocketed. Careful with them near the cat.');
        g.inv.add('matches');
        sfx.pickup();
        g.say('Wren', 'Matches from the mantel. One strike and the dark steps back.');
      },
    },
    {
      id: 'drawer', label: 'Drawer', x: 635, y: 458, r: 56,
      when: (f) => !f.title,
      act(g) {
        if (g.inv.has('key')) return g.say('Wren', 'The drawer is empty now — just dust and one bent nail.');
        if (!g.flags.drawerOpen) {
          g.flags.drawerOpen = true;
          sfx.unlock();
          g.say('Wren', 'The drawer sticks… there. A small brass key, warm from the wood.');
          return;
        }
        g.inv.add('key');
        sfx.pickup();
        g.say('Wren', 'Brass key, pocketed. It looks like it fits the chest by the stairs.');
      },
    },
    {
      id: 'chest', label: 'Supply Chest', x: 1205, y: 455, r: 54,
      when: (f) => !f.title,
      act(g) {
        if (g.inv.has('wick') || g.flags.chestOpen) {
          if (!g.inv.has('wick')) {
            g.inv.add('wick');
            sfx.pickup();
            g.say('Wren', 'A clean cotton wick, coiled like a sleeping snake. The lamp needs this first.');
          } else {
            g.say('Wren', 'The chest holds only spare rope and a very old biscuit. The wick is already mine.');
          }
          return;
        }
        if (!g.inv.has('key')) {
          sfx.fail();
          g.say('Wren', 'Locked. The key must be somewhere in this cottage — the drawer, perhaps?');
          return;
        }
        g.flags.chestOpen = true;
        g.inv.remove('key');
        sfx.unlock();
        g.sayMany([
          ['Wren', 'The key turns. Inside: spare wicks, coiled neat as rope.'],
          ['Wren', 'One wick, please. The lamp will want it.'],
        ]);
      },
    },
    {
      id: 'cat', label: 'Barnacle the Cat', x: 420, y: 462, r: 58,
      when: (f) => !f.title,
      act(g) {
        g.flags.talkedCat += 1;
        sfx.meow();
        g.dialogue.sayMany(catLines(g.flags));
      },
    },
    {
      id: 'fireplace', label: 'Fireplace', x: 275, y: 420, r: 62,
      when: (f) => !f.title,
      act(g) {
        g.say('Wren', 'The fire is warm and the kettle is on. The lamp, though, is what the fleet needs.');
      },
    },
    {
      id: 'door', label: 'Door to the Lighthouse', x: 75, y: 330, r: 66,
      when: (f) => !f.title,
      act(g) {
        sfx.click();
        g.flags.scene = 'lantern';
        g.say('Wren', 'Up the winding stair, ninety-nine steps, and the great lamp waits at the top.');
      },
    },
  ];
}

function lanternHotspots() {
  return [
    {
      id: 'lamp', label: 'The Great Lamp', x: 640, y: 300, r: 110,
      when: (f) => !f.title,
      act(g) {
        const f = g.flags;
        if (f.lampLit) return g.say('Wren', 'Burning bright and steady. The fleet can see us now.');
        if (!f.wickIn) {
          if (g.inv.has('wick')) {
            f.wickIn = true;
            g.inv.remove('wick');
            sfx.click();
            g.say('Wren', 'Wick seated, trimmed neat. The lamp is ready for oil.');
          } else {
            sfx.fail();
            g.say('Wren', 'The lamp is dark and wickless. The supply chest downstairs keeps spare wicks.');
          }
          return;
        }
        if (!f.oilIn) {
          if (g.inv.has('oil')) {
            f.oilIn = true;
            g.inv.remove('oil');
            sfx.pour();
            g.say('Wren', 'Oil glugs in, slow and golden. Now it only wants a spark.');
          } else {
            sfx.fail();
            g.say('Wren', 'Wick in, but the lamp is dry as bone. I need the oil can from the cottage table.');
          }
          return;
        }
        if (g.inv.has('matches')) {
          f.lampLit = true;
          g.inv.remove('matches');
          sfx.strike();
          sfx.light();
          g.sayMany([
            ['Wren', 'Strike — and there it is. The flame catches, small and brave.'],
            ['Wren', 'Now the crank, to turn the lens. The light must sweep, not sit still.'],
          ]);
        } else {
          sfx.fail();
          g.say('Wren', 'Full of oil, wicked and waiting — but I have no spark. Matches, on the mantel.');
        }
      },
    },
    {
      id: 'crank', label: 'Lens Crank', x: 940, y: 380, r: 64,
      when: (f) => !f.title,
      act(g) {
        const f = g.flags;
        if (f.crankWound) return g.say('Wren', 'The lens turns on its own now, slow and sure.');
        if (!f.lampLit) {
          sfx.fail();
          g.say('Wren', 'No use winding the lens while the lamp is dark. Light it first.');
          return;
        }
        f.crankWound = true;
        f.won = true;
        sfx.crank();
        sfx.win();
        g.say('Wren', 'The beam sweeps out over the water — and there, the first boat turns for home!');
      },
    },
    {
      id: 'scope', label: 'Telescope', x: 300, y: 420, r: 56,
      when: (f) => !f.title,
      act(g) {
        g.flags.lookedScope = true;
        if (g.flags.lampLit) {
          g.say('Wren', 'Through the glass: three boats, sails lit gold by our own beam. They are coming home.');
        } else {
          g.say('Wren', 'Through the glass: the fleet, far out, lamps of their own. They are watching for our light.');
        }
      },
    },
    {
      id: 'window', label: 'Sea Window', x: 1100, y: 190, r: 80,
      when: (f) => !f.title,
      act(g) {
        g.say('Wren', 'The sea is turning the colour of bruised plums. Dusk will not wait for a slow keeper.');
      },
    },
    {
      id: 'stairs', label: 'Stairs Down', x: 85, y: 425, r: 56,
      when: (f) => !f.title,
      act(g) {
        sfx.click();
        g.flags.scene = 'cottage';
        g.say('Wren', 'Down the ninety-nine steps. The cottage smells of fire and supper.');
      },
    },
  ];
}

export function hotspotsFor(scene) {
  return scene === 'cottage' ? cottageHotspots() : lanternHotspots();
}
