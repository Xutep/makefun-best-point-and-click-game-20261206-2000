// Screenshot states: ?shot=<name>&seed=1 puts the game into a fixed,
// deterministic moment so screenshots are real renders of the game
// in a browser, at a chosen point of the story.
//   start  — title screen over the cottage
//   mid    — cottage, oil + matches in the satchel, cat talking
//   puzzle — lantern room, wick + oil in, lamp about to be lit
//   end    — the beam is lit, win banner
export function applyShot(game, params) {
  const shot = params.get('shot');
  if (!shot) return false;
  game.flags.title = false;
  if (shot === 'start') {
    game.flags.title = true;
    return true;
  }
  if (shot === 'mid') {
    game.inv.add('oil');
    game.inv.add('matches');
    game.dialogue.sayMany([
      ['Barnacle', 'Mrrp. Oil for the lamp, a wick for the flame, a match for the spark.'],
      ['Wren', 'The cottage keeps all three. The chest keeps the wicks — and the drawer keeps the key.'],
    ]);
    // Freeze the typewriter mid-line so the dialogue reads in the shot.
    game.dialogue.current.shown = game.dialogue.current.text.length;
    return true;
  }
  if (shot === 'puzzle') {
    game.flags.scene = 'lantern';
    game.flags.wickIn = true;
    game.flags.oilIn = true;
    game.inv.add('matches');
    game.dialogue.say('Wren', 'Wick in, oil in — one strike and the great lamp wakes.');
    game.dialogue.current.shown = game.dialogue.current.text.length;
    return true;
  }
  if (shot === 'end') {
    game.flags.scene = 'lantern';
    game.flags.wickIn = true;
    game.flags.oilIn = true;
    game.flags.lampLit = true;
    game.flags.crankWound = true;
    game.flags.won = true;
    game.flags.dusk = 187; // 3m 07s played: "lit with time to spare"
    return true;
  }
  return false;
}

export const SHOTS = [
  { name: '1-cover.jpg', query: '?shot=mid&seed=1' },
  { name: '2-title.jpg', query: '?shot=start&seed=1' },
  { name: '3-lantern.jpg', query: '?shot=puzzle&seed=1' },
  { name: '4-lit.jpg', query: '?shot=end&seed=1' },
];
