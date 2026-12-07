// Game-wide constants for The Last Light of Gullrock.
// Canvas is fixed at 1280x720 and scaled to the window; all scene
// coordinates live in that space so screenshots are deterministic.
export const W = 1280;
export const H = 720;

// Inventory strip at the bottom of the screen.
export const INV_Y = 612;
export const INV_H = 108;
export const INV_SLOT = 84;

// Dialogue bar sits just above the inventory strip.
export const DLG_Y = 492;
export const DLG_H = 108;

// Dusk timer: seconds of play before the light is "just in time".
export const DUSK_SECONDS = 600;

// Palette: warm dusk, painted with soft gradients.
export const PALETTE = {
  duskSkyTop: '#2b2350',
  duskSkyMid: '#7a4a6e',
  duskSkyLow: '#e08a4e',
  seaDeep: '#1d3a52',
  seaLight: '#3f6d84',
  woodDark: '#4a3220',
  wood: '#6b4a2c',
  woodLight: '#8a6238',
  stone: '#5c5648',
  stoneLight: '#8a8172',
  brass: '#c9973f',
  brassLight: '#f2c96b',
  lampGlow: '#ffd98a',
  cream: '#f3e6c8',
  ink: '#241a12',
};
