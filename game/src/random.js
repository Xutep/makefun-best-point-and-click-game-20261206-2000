// Deterministic seeded random numbers, so a painted scene (grain,
// stars, waves) looks the same on every run and in every screenshot.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// A small helper: pick from an array with a seeded rng.
export function pick(rng, arr) {
  return arr[Math.floor(rng() * arr.length)];
}
