/* ==========================================================================
   Jade Bellows — Global Configuration & Constants (Phase 1)
   ========================================================================== */

window.JadeBellows = window.JadeBellows || {};

window.JadeBellows.CONFIG = {
  // Logical Canvas dimensions (all game math uses this fixed coordinate system)
  LOGICAL_WIDTH: 960,
  LOGICAL_HEIGHT: 640,

  // Terrace grid layout: 12 cols x 8 rows at 64px per tile = 768x512 centered inside 960x640
  GRID_COLS: 12,
  GRID_ROWS: 8,
  TILE_SIZE: 64,
  GRID_OFFSET_X: 96,
  GRID_OFFSET_Y: 64,

  // Player tuning
  PLAYER_SPEED: 225,      // Pixels per second
  PLAYER_HITBOX_HALF: 16, // 32x32 collision box inside a 64x64 tile for smooth doorway movement

  // Tile type IDs used in level grids
  TILES: {
    STONE: 0,      // Walkable imperial terrace flagstone
    WALL: 1,       // Solid stone balustrade / garden wall
    WATER: 2,      // Solid koi pond / garden canal
    PILLAR: 3,     // Solid carved jade/stone pillar obstacle
    BRIDGE: 4,     // Walkable timber-and-jade bridge over water
    COURTYARD: 5,  // Walkable inlaid mosaic floor tile
  },

  // Visual color palette
  COLORS: {
    backdropTop: "#0f221d",
    backdropBottom: "#091411",
    terraceBorder: "#1e3d34",
    goldTrim: "#d9b765",

    stoneLight: "#335249",
    stoneDark: "#2a453e",
    stoneSeam: "#1f352f",

    courtyardBase: "#2d4f44",
    courtyardInlay: "#3e7663",

    wallBase: "#1c2d29",
    wallTop: "#36544c",
    wallHighlight: "#4e7a6e",

    waterBase: "#123b45",
    waterRipple: "#256675",

    pillarShadow: "rgba(0, 0, 0, 0.32)",
    pillarBase: "#2a3e39",
    pillarCap: "#4bc292",

    bridgePlank: "#7a5838",
    bridgeTrim: "#b58b58",

    playerRobe: "#3cd090",
    playerRobeDark: "#1d7a53",
    playerHat: "#e5c16c",
    playerLantern: "#ffd97d",
  },
};
