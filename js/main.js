/* ==========================================================================
   Jade Bellows — Main Game Loop, Grid & Player Movement (Phase 1)
   ========================================================================== */

(function () {
  const { CONFIG, Input } = window.JadeBellows;
  const T = CONFIG.TILES;
  const C = CONFIG.COLORS;

  const canvas = document.getElementById("game-canvas");
  const ctx = canvas.getContext("2d");

  // Placeholder Phase 1 Imperial Terrace Garden (12 columns x 8 rows)
  const terraceGrid = [
    [T.WALL, T.WALL,  T.WALL,   T.WALL,  T.WALL,   T.WALL,      T.WALL,      T.WALL,   T.WALL,  T.WALL,   T.WALL,  T.WALL],
    [T.WALL, T.STONE, T.STONE,  T.STONE, T.WATER,  T.STONE,     T.STONE,     T.WATER,  T.STONE, T.STONE,  T.STONE, T.WALL],
    [T.WALL, T.STONE, T.PILLAR, T.STONE, T.BRIDGE, T.COURTYARD, T.COURTYARD, T.BRIDGE, T.STONE, T.PILLAR, T.STONE, T.WALL],
    [T.WALL, T.STONE, T.STONE,  T.STONE, T.WATER,  T.COURTYARD, T.COURTYARD, T.WATER,  T.STONE, T.STONE,  T.STONE, T.WALL],
    [T.WALL, T.STONE, T.STONE,  T.STONE, T.WATER,  T.COURTYARD, T.COURTYARD, T.WATER,  T.STONE, T.STONE,  T.STONE, T.WALL],
    [T.WALL, T.STONE, T.PILLAR, T.STONE, T.BRIDGE, T.COURTYARD, T.COURTYARD, T.BRIDGE, T.STONE, T.PILLAR, T.STONE, T.WALL],
    [T.WALL, T.STONE, T.STONE,  T.STONE, T.WATER,  T.STONE,     T.STONE,     T.WATER,  T.STONE, T.STONE,  T.STONE, T.WALL],
    [T.WALL, T.WALL,  T.WALL,   T.WALL,  T.WALL,   T.WALL,      T.WALL,      T.WALL,   T.WALL,  T.WALL,   T.WALL,  T.WALL],
  ];

  // Player state (starts centered in the courtyard)
  const player = {
    x: CONFIG.GRID_OFFSET_X + 6 * CONFIG.TILE_SIZE,
    y: CONFIG.GRID_OFFSET_Y + 4 * CONFIG.TILE_SIZE,
    facingX: 0,
    facingY: 1,
    walkTime: 0,
    isMoving: false,
  };

  let lastTimestamp = 0;
  let elapsedTime = 0;
  let dpr = 1;

  /**
   * Scales canvas backing store for sharp rendering on high-DPI displays
   * while preserving the 960x640 logical coordinate space.
   */
  function updateCanvasResolution() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = CONFIG.LOGICAL_WIDTH * dpr;
    canvas.height = CONFIG.LOGICAL_HEIGHT * dpr;
  }

  /**
   * Returns true if a tile blocks movement.
   */
  function isSolidTile(tileType) {
    return (
      tileType === T.WALL ||
      tileType === T.WATER ||
      tileType === T.PILLAR
    );
  }

  /**
   * Checks all four corners of the player's collision box against the grid.
   */
  function canMoveTo(nextX, nextY) {
    const half = CONFIG.PLAYER_HITBOX_HALF;
    const left = nextX - half;
    const right = nextX + half - 0.01;
    const top = nextY - half;
    const bottom = nextY + half - 0.01;

    const minCol = Math.floor((left - CONFIG.GRID_OFFSET_X) / CONFIG.TILE_SIZE);
    const maxCol = Math.floor((right - CONFIG.GRID_OFFSET_X) / CONFIG.TILE_SIZE);
    const minRow = Math.floor((top - CONFIG.GRID_OFFSET_Y) / CONFIG.TILE_SIZE);
    const maxRow = Math.floor((bottom - CONFIG.GRID_OFFSET_Y) / CONFIG.TILE_SIZE);

    for (let row = minRow; row <= maxRow; row++) {
      for (let col = minCol; col <= maxCol; col++) {
        if (
          row < 0 ||
          row >= CONFIG.GRID_ROWS ||
          col < 0 ||
          col >= CONFIG.GRID_COLS
        ) {
          return false;
        }
        if (isSolidTile(terraceGrid[row][col])) {
          return false;
        }
      }
    }
    return true;
  }

  /**
   * Updates game logic for one frame using delta time (seconds).
   */
  function update(dt) {
    elapsedTime += dt;

    const move = Input.getMoveVector();
    player.isMoving = move.x !== 0 || move.y !== 0;

    if (player.isMoving) {
      player.facingX = move.x;
      player.facingY = move.y;
      player.walkTime += dt * 10;

      const stepX = move.x * CONFIG.PLAYER_SPEED * dt;
      const stepY = move.y * CONFIG.PLAYER_SPEED * dt;

      // Resolve X and Y axes separately so the player slides smoothly along walls
      if (canMoveTo(player.x + stepX, player.y)) {
        player.x += stepX;
      }
      if (canMoveTo(player.x, player.y + stepY)) {
        player.y += stepY;
      }
    }
  }

  /**
   * Draws the outer imperial garden backdrop surrounding the 12x8 terrace.
   */
  function drawBackdrop() {
    const grad = ctx.createLinearGradient(0, 0, 0, CONFIG.LOGICAL_HEIGHT);
    grad.addColorStop(0, C.backdropTop);
    grad.addColorStop(1, C.backdropBottom);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, CONFIG.LOGICAL_WIDTH, CONFIG.LOGICAL_HEIGHT);

    // Subtle decorative garden frame around the 768x512 terrace
    const x = CONFIG.GRID_OFFSET_X - 10;
    const y = CONFIG.GRID_OFFSET_Y - 10;
    const w = CONFIG.GRID_COLS * CONFIG.TILE_SIZE + 20;
    const h = CONFIG.GRID_ROWS * CONFIG.TILE_SIZE + 20;

    ctx.fillStyle = C.terraceBorder;
    ctx.fillRect(x, y, w, h);

    ctx.strokeStyle = C.goldTrim;
    ctx.lineWidth = 2;
    ctx.strokeRect(x + 3, y + 3, w - 6, h - 6);

    // Simple corner bamboo/lantern accents outside the grid
    const corners = [
      [48, 48],
      [CONFIG.LOGICAL_WIDTH - 48, 48],
      [48, CONFIG.LOGICAL_HEIGHT - 48],
      [CONFIG.LOGICAL_WIDTH - 48, CONFIG.LOGICAL_HEIGHT - 48],
    ];
    corners.forEach(([cx, cy]) => {
      ctx.fillStyle = "rgba(229, 193, 108, 0.14)";
      ctx.beginPath();
      ctx.arc(cx, cy, 24, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = C.goldTrim;
      ctx.beginPath();
      ctx.arc(cx, cy, 6, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  /**
   * Draws a single terrace tile at (col, row).
   */
  function drawTile(col, row, tileType) {
    const size = CONFIG.TILE_SIZE;
    const x = CONFIG.GRID_OFFSET_X + col * size;
    const y = CONFIG.GRID_OFFSET_Y + row * size;
    const isChecker = (col + row) % 2 === 0;

    switch (tileType) {
      case T.STONE: {
        ctx.fillStyle = isChecker ? C.stoneLight : C.stoneDark;
        ctx.fillRect(x, y, size, size);
        ctx.strokeStyle = C.stoneSeam;
        ctx.lineWidth = 1;
        ctx.strokeRect(x + 0.5, y + 0.5, size - 1, size - 1);
        break;
      }

      case T.COURTYARD: {
        ctx.fillStyle = C.courtyardBase;
        ctx.fillRect(x, y, size, size);
        ctx.strokeStyle = C.courtyardInlay;
        ctx.lineWidth = 2;
        ctx.strokeRect(x + 6, y + 6, size - 12, size - 12);
        ctx.fillStyle = "rgba(72, 213, 151, 0.12)";
        ctx.fillRect(x + 18, y + 18, size - 36, size - 36);
        break;
      }

      case T.WALL: {
        ctx.fillStyle = C.wallBase;
        ctx.fillRect(x, y, size, size);
        ctx.fillStyle = C.wallTop;
        ctx.fillRect(x + 4, y + 4, size - 8, size - 10);
        ctx.strokeStyle = C.wallHighlight;
        ctx.lineWidth = 1.5;
        ctx.strokeRect(x + 4.5, y + 4.5, size - 9, size - 11);
        break;
      }

      case T.WATER: {
        ctx.fillStyle = C.waterBase;
        ctx.fillRect(x, y, size, size);

        // Gentle animated water ripples
        const waveOffset = Math.sin(elapsedTime * 2 + col + row) * 3;
        ctx.strokeStyle = C.waterRipple;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(x + 12, y + 22 + waveOffset);
        ctx.lineTo(x + 36, y + 22 + waveOffset);
        ctx.moveTo(x + 26, y + 44 - waveOffset);
        ctx.lineTo(x + 52, y + 44 - waveOffset);
        ctx.stroke();
        break;
      }

      case T.BRIDGE: {
        // Water beneath bridge edges
        ctx.fillStyle = C.waterBase;
        ctx.fillRect(x, y, size, size);

        // Wooden & jade-trimmed bridge planks
        ctx.fillStyle = C.bridgePlank;
        ctx.fillRect(x, y + 8, size, size - 16);

        ctx.fillStyle = C.bridgeTrim;
        ctx.fillRect(x, y + 6, size, 4);
        ctx.fillRect(x, y + size - 10, size, 4);

        ctx.strokeStyle = "rgba(0, 0, 0, 0.25)";
        ctx.lineWidth = 2;
        for (let px = 12; px < size; px += 16) {
          ctx.beginPath();
          ctx.moveTo(x + px, y + 10);
          ctx.lineTo(x + px, y + size - 10);
          ctx.stroke();
        }
        break;
      }

      case T.PILLAR: {
        // Stone floor under the pillar
        ctx.fillStyle = isChecker ? C.stoneLight : C.stoneDark;
        ctx.fillRect(x, y, size, size);

        // Drop shadow
        ctx.fillStyle = C.pillarShadow;
        ctx.beginPath();
        ctx.ellipse(x + size / 2 + 4, y + size / 2 + 6, 22, 18, 0, 0, Math.PI * 2);
        ctx.fill();

        // Carved octagonal-feel stone pillar
        ctx.fillStyle = C.pillarBase;
        ctx.beginPath();
        ctx.arc(x + size / 2, y + size / 2, 21, 0, Math.PI * 2);
        ctx.fill();

        // Jade inlay cap
        ctx.fillStyle = C.pillarCap;
        ctx.beginPath();
        ctx.arc(x + size / 2, y + size / 2 - 2, 12, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = C.goldTrim;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(x + size / 2, y + size / 2, 21, 0, Math.PI * 2);
        ctx.stroke();
        break;
      }
    }
  }

  /**
   * Draws the entire 12x8 grid.
   */
  function drawGrid() {
    for (let row = 0; row < CONFIG.GRID_ROWS; row++) {
      for (let col = 0; col < CONFIG.GRID_COLS; col++) {
        drawTile(col, row, terraceGrid[row][col]);
      }
    }
  }

  /**
   * Draws the Imperial Forge Keeper character with facing direction & walk bob.
   */
  function drawPlayer() {
    const bob = player.isMoving ? Math.sin(player.walkTime) * 2.5 : 0;
    const px = player.x;
    const py = player.y + bob;

    // Ground shadow
    ctx.fillStyle = "rgba(0, 0, 0, 0.35)";
    ctx.beginPath();
    ctx.ellipse(player.x, player.y + 15, 16, 8, 0, 0, Math.PI * 2);
    ctx.fill();

    // Jade robe body
    ctx.fillStyle = C.playerRobeDark;
    ctx.beginPath();
    ctx.arc(px, py + 2, 16, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = C.playerRobe;
    ctx.beginPath();
    ctx.arc(px, py, 14, 0, Math.PI * 2);
    ctx.fill();

    // Facing indicator (small jade lantern held in front)
    const lx = px + player.facingX * 15;
    const ly = py + player.facingY * 15;
    ctx.fillStyle = C.playerLantern;
    ctx.beginPath();
    ctx.arc(lx, ly, 4.5, 0, Math.PI * 2);
    ctx.fill();

    // Keeper's golden hat / headpiece
    ctx.fillStyle = C.playerHat;
    ctx.beginPath();
    ctx.arc(px, py - 2, 9, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#5c4618";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Top jade hairpin accent
    ctx.fillStyle = "#7ef3bf";
    ctx.beginPath();
    ctx.arc(px, py - 2, 3, 0, Math.PI * 2);
    ctx.fill();
  }

  /**
   * Draws subtle Phase 1 coordinates/status inside the bottom terrace margin.
   */
  function drawPhaseOverlay() {
    const col = Math.floor((player.x - CONFIG.GRID_OFFSET_X) / CONFIG.TILE_SIZE);
    const row = Math.floor((player.y - CONFIG.GRID_OFFSET_Y) / CONFIG.TILE_SIZE);

    ctx.fillStyle = "rgba(232, 243, 238, 0.72)";
    ctx.font = '600 13px "Segoe UI", system-ui, sans-serif';
    ctx.textAlign = "center";
    ctx.fillText(
      `Terrace Tile (${col}, ${row})  •  Walk across bridges and test pillar/wall collisions`,
      CONFIG.LOGICAL_WIDTH / 2,
      CONFIG.LOGICAL_HEIGHT - 22
    );
  }

  /**
   * Renders the full frame in logical 960x640 coordinates.
   */
  function render() {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, CONFIG.LOGICAL_WIDTH, CONFIG.LOGICAL_HEIGHT);

    drawBackdrop();
    drawGrid();
    drawPlayer();
    drawPhaseOverlay();
  }

  /**
   * Core requestAnimationFrame loop with clamped delta time.
   */
  function gameLoop(timestamp) {
    if (!lastTimestamp) {
      lastTimestamp = timestamp;
    }

    const rawDt = (timestamp - lastTimestamp) / 1000;
    const dt = Math.min(rawDt, 0.05); // Cap dt at 50ms to prevent jumps on tab switch
    lastTimestamp = timestamp;

    update(dt);
    render();

    window.requestAnimationFrame(gameLoop);
  }

  function init() {
    updateCanvasResolution();
    window.addEventListener("resize", updateCanvasResolution);
    Input.init();
    window.requestAnimationFrame(gameLoop);
  }

  init();
})();
