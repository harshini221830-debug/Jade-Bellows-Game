/* ==========================================================================
   Jade Bellows — Main Game Loop, Grid, Player & Level 1 Mechanics (Phase 2)
   ========================================================================== */

(function () {
  const { CONFIG, Input, AirBladder, BellowsNode, Hearth } = window.JadeBellows;
  const T = CONFIG.TILES;
  const C = CONFIG.COLORS;

  const canvas = document.getElementById("game-canvas");
  const ctx = canvas.getContext("2d");

  // Level 1 Imperial Terrace Courtyard (12 columns x 8 rows)
  const level1Grid = [
    [T.WALL, T.WALL,  T.WALL,  T.WALL,   T.WALL,      T.WALL,      T.WALL,      T.WALL,      T.WALL,   T.WALL,  T.WALL,  T.WALL],
    [T.WALL, T.STONE, T.STONE, T.WATER,  T.STONE,     T.STONE,     T.STONE,     T.STONE,     T.WATER,  T.STONE, T.STONE, T.WALL],
    [T.WALL, T.STONE, T.STONE, T.BRIDGE, T.COURTYARD, T.COURTYARD, T.COURTYARD, T.COURTYARD, T.BRIDGE, T.STONE, T.STONE, T.WALL],
    [T.WALL, T.STONE, T.STONE, T.WATER,  T.COURTYARD, T.COURTYARD, T.COURTYARD, T.COURTYARD, T.WATER,  T.STONE, T.STONE, T.WALL],
    [T.WALL, T.STONE, T.STONE, T.WATER,  T.COURTYARD, T.COURTYARD, T.COURTYARD, T.COURTYARD, T.WATER,  T.STONE, T.STONE, T.WALL],
    [T.WALL, T.STONE, T.STONE, T.BRIDGE, T.COURTYARD, T.COURTYARD, T.COURTYARD, T.COURTYARD, T.BRIDGE, T.STONE, T.STONE, T.WALL],
    [T.WALL, T.STONE, T.STONE, T.WATER,  T.STONE,     T.STONE,     T.STONE,     T.STONE,     T.WATER,  T.STONE, T.STONE, T.WALL],
    [T.WALL, T.WALL,  T.WALL,  T.WALL,   T.WALL,      T.WALL,      T.WALL,      T.WALL,      T.WALL,   T.WALL,  T.WALL,  T.WALL],
  ];

  const PLAYER_SPAWN = {
    x: CONFIG.GRID_OFFSET_X + 6 * CONFIG.TILE_SIZE,
    y: CONFIG.GRID_OFFSET_Y + 5.5 * CONFIG.TILE_SIZE,
  };

  // Player state (movement & collision preserved from Phase 1)
  const player = {
    x: PLAYER_SPAWN.x,
    y: PLAYER_SPAWN.y,
    facingX: 0,
    facingY: -1,
    walkTime: 0,
    isMoving: false,
  };

  // Level 1 Entities: 2 Air Bladders -> 2-Node Jade Bellows -> 2 Linked Hearths
  const bladders = [
    new AirBladder({
      id: "bladder-a",
      label: "Air A",
      col: 1,
      row: 3,
      targetBellowsIds: ["bellows-a"],
    }),
    new AirBladder({
      id: "bladder-b",
      label: "Air B",
      col: 10,
      row: 3,
      targetBellowsIds: ["bellows-b"],
    }),
  ];

  const bellowsNodes = [
    new BellowsNode({
      id: "bellows-a",
      label: "Node A",
      col: 5,
      row: 4,
      targetHearthIds: ["hearth-1"],
    }),
    new BellowsNode({
      id: "bellows-b",
      label: "Node B",
      col: 6,
      row: 4,
      targetHearthIds: ["hearth-2"],
    }),
  ];

  const hearths = [
    new Hearth({
      id: "hearth-1",
      label: "H1",
      col: 4,
      row: 1,
      linkedHearthIds: ["hearth-2"],
    }),
    new Hearth({
      id: "hearth-2",
      label: "H2",
      col: 7,
      row: 1,
      linkedHearthIds: ["hearth-1"],
    }),
  ];

  const bellowsById = new Map(bellowsNodes.map((node) => [node.id, node]));
  const hearthsById = new Map(hearths.map((hearth) => [hearth.id, hearth]));

  // Active conduit pulse dots showing air/heat travel between connected nodes
  const flowPulses = [];

  let lastTimestamp = 0;
  let elapsedTime = 0;
  let levelTime = 0;
  let stabilizeTimer = 0;
  let hasWon = false;
  let airPulseTimer = 0;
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
   * Resets Level 1 back to initial starting conditions.
   */
  function resetLevel() {
    player.x = PLAYER_SPAWN.x;
    player.y = PLAYER_SPAWN.y;
    player.facingX = 0;
    player.facingY = -1;
    player.walkTime = 0;
    player.isMoving = false;

    bladders.forEach((bladder) => bladder.reset());
    bellowsNodes.forEach((node) => node.reset(0));
    hearths.forEach((hearth) => hearth.reset());
    flowPulses.length = 0;

    levelTime = 0;
    stabilizeTimer = 0;
    hasWon = false;
    airPulseTimer = 0;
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
   * Checks whether the player's hitbox overlaps solid pedestal entities (bellows or hearths).
   */
  function overlapsSolidEntity(nextX, nextY) {
    const playerHalf = CONFIG.PLAYER_HITBOX_HALF;
    const pedestalHalf = 20;

    const solidEntities = [...bellowsNodes, ...hearths];
    for (const entity of solidEntities) {
      const overlapX = Math.abs(nextX - entity.x) < playerHalf + pedestalHalf;
      const overlapY = Math.abs(nextY - entity.y) < playerHalf + pedestalHalf;
      if (overlapX && overlapY) {
        return true;
      }
    }
    return false;
  }

  /**
   * Checks all four corners of the player's collision box against the grid and solid pedestals.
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
        if (isSolidTile(level1Grid[row][col])) {
          return false;
        }
      }
    }

    if (overlapsSolidEntity(nextX, nextY)) {
      return false;
    }

    return true;
  }

  function spawnFlowPulse(from, to, color) {
    flowPulses.push({
      fromX: from.x,
      fromY: from.y,
      toX: to.x,
      toY: to.y,
      progress: 0,
      speed: 2.4,
      color,
    });
  }

  function findClosestBellowsInRange() {
    let nearestNode = null;
    let nearestDist = Infinity;

    for (const node of bellowsNodes) {
      const dist = Math.hypot(player.x - node.x, player.y - node.y);
      if (dist <= CONFIG.BELLOWS.INTERACT_RADIUS && dist < nearestDist) {
        nearestDist = dist;
        nearestNode = node;
      }
    }

    return nearestNode;
  }

  function handleBellowsInteract() {
    const nearestNode = findClosestBellowsInRange();

    if (!nearestNode || !nearestNode.pump()) {
      return;
    }

    // Pump direct heat to connected hearth(s) and partial heat to linked hearths
    nearestNode.targetHearthIds.forEach((hearthId) => {
      const targetHearth = hearthsById.get(hearthId);
      if (!targetHearth) {
        return;
      }

      targetHearth.applyHeat(CONFIG.BELLOWS.HEAT_PER_PUMP);
      spawnFlowPulse(nearestNode, targetHearth, "#ff9e44");

      const sharedHeat = CONFIG.BELLOWS.HEAT_PER_PUMP * CONFIG.BELLOWS.LINKED_HEAT_SHARE;
      targetHearth.linkedHearthIds.forEach((linkedId) => {
        const linkedHearth = hearthsById.get(linkedId);
        if (linkedHearth) {
          linkedHearth.applyHeat(sharedHeat);
          spawnFlowPulse(targetHearth, linkedHearth, "#ffd369");
        }
      });
    });
  }

  function updateFlowPulses(dt) {
    for (let i = flowPulses.length - 1; i >= 0; i--) {
      flowPulses[i].progress += flowPulses[i].speed * dt;
      if (flowPulses[i].progress >= 1) {
        flowPulses.splice(i, 1);
      }
    }
  }

  /**
   * Updates game logic for one frame using delta time (seconds).
   */
  function update(dt) {
    elapsedTime += dt;

    if (Input.consumeRestart()) {
      resetLevel();
      return;
    }

    if (hasWon) {
      updateFlowPulses(dt);
      return;
    }

    levelTime += dt;

    // 1. Player movement (preserved Phase 1 axis-resolved sliding)
    const move = Input.getMoveVector();
    player.isMoving = move.x !== 0 || move.y !== 0;

    if (player.isMoving) {
      player.facingX = move.x;
      player.facingY = move.y;
      player.walkTime += dt * 10;

      const stepX = move.x * CONFIG.PLAYER_SPEED * dt;
      const stepY = move.y * CONFIG.PLAYER_SPEED * dt;

      if (canMoveTo(player.x + stepX, player.y)) {
        player.x += stepX;
      }
      if (canMoveTo(player.x, player.y + stepY)) {
        player.y += stepY;
      }
    }

    // 2. Update Air Bladders (compress when stood upon, supply air to bellows)
    airPulseTimer += dt;
    bladders.forEach((bladder) => {
      const delivered = bladder.update(dt, player, bellowsById);
      if (delivered > 0 && airPulseTimer >= 0.18) {
        bladder.targetBellowsIds.forEach((bellowsId) => {
          const node = bellowsById.get(bellowsId);
          if (node) {
            spawnFlowPulse(bladder, node, "#68f7c1");
          }
        });
      }
    });
    if (airPulseTimer >= 0.18) {
      airPulseTimer = 0;
    }

    // 3. Update Bellows & handle Space / E pump input
    bellowsNodes.forEach((node) => {
      node.update(dt, player);
      node.isPlayerNear = false;
    });
    const activeBellows = findClosestBellowsInRange();
    if (activeBellows) {
      activeBellows.isPlayerNear = true;
    }

    if (Input.consumeInteract()) {
      handleBellowsInteract();
    }

    // 4. Update Hearths (gradual cooling) & check simultaneous target stabilization
    hearths.forEach((hearth) => hearth.update(dt));
    updateFlowPulses(dt);

    const allInTarget = hearths.every((hearth) => hearth.isInTargetRange());
    if (allInTarget) {
      stabilizeTimer = Math.min(
        CONFIG.LEVEL1_STABILIZE_SECONDS,
        stabilizeTimer + dt
      );
      if (stabilizeTimer >= CONFIG.LEVEL1_STABILIZE_SECONDS) {
        hasWon = true;
      }
    } else {
      stabilizeTimer = Math.max(0, stabilizeTimer - dt * 1.5);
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

    const x = CONFIG.GRID_OFFSET_X - 10;
    const y = CONFIG.GRID_OFFSET_Y - 10;
    const w = CONFIG.GRID_COLS * CONFIG.TILE_SIZE + 20;
    const h = CONFIG.GRID_ROWS * CONFIG.TILE_SIZE + 20;

    ctx.fillStyle = C.terraceBorder;
    ctx.fillRect(x, y, w, h);

    ctx.strokeStyle = C.goldTrim;
    ctx.lineWidth = 2;
    ctx.strokeRect(x + 3, y + 3, w - 6, h - 6);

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
        ctx.fillStyle = C.waterBase;
        ctx.fillRect(x, y, size, size);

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
        ctx.fillStyle = isChecker ? C.stoneLight : C.stoneDark;
        ctx.fillRect(x, y, size, size);

        ctx.fillStyle = C.pillarShadow;
        ctx.beginPath();
        ctx.ellipse(x + size / 2 + 4, y + size / 2 + 6, 22, 18, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = C.pillarBase;
        ctx.beginPath();
        ctx.arc(x + size / 2, y + size / 2, 21, 0, Math.PI * 2);
        ctx.fill();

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

  function drawGrid() {
    for (let row = 0; row < CONFIG.GRID_ROWS; row++) {
      for (let col = 0; col < CONFIG.GRID_COLS; col++) {
        drawTile(col, row, level1Grid[row][col]);
      }
    }
  }

  /**
   * Draws clean conduit lines showing Bladder -> Bellows -> Hearth -> Linked Hearth connections.
   */
  function drawConduits() {
    ctx.save();
    ctx.lineCap = "round";

    // Bladder -> Bellows air pipes
    bladders.forEach((bladder) => {
      bladder.targetBellowsIds.forEach((bellowsId) => {
        const node = bellowsById.get(bellowsId);
        if (!node) return;
        ctx.strokeStyle = bladder.isSupplying
          ? "rgba(104, 247, 193, 0.75)"
          : "rgba(90, 175, 145, 0.38)";
        ctx.lineWidth = bladder.isSupplying ? 5 : 4;
        ctx.beginPath();
        ctx.moveTo(bladder.x, bladder.y);
        ctx.lineTo(node.x, node.y);
        ctx.stroke();
      });
    });

    // Twin-node bellows manifold bridge
    if (bellowsNodes.length >= 2) {
      ctx.strokeStyle = "rgba(104, 247, 193, 0.45)";
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(bellowsNodes[0].x, bellowsNodes[0].y);
      ctx.lineTo(bellowsNodes[1].x, bellowsNodes[1].y);
      ctx.stroke();
    }

    // Bellows -> Hearth heat pipes
    bellowsNodes.forEach((node) => {
      node.targetHearthIds.forEach((hearthId) => {
        const hearth = hearthsById.get(hearthId);
        if (!hearth) return;
        ctx.strokeStyle = "rgba(245, 165, 66, 0.45)";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(node.x, node.y);
        ctx.lineTo(hearth.x, hearth.y);
        ctx.stroke();
      });
    });

    // Hearth <-> Hearth thermal link
    const drawnPairs = new Set();
    hearths.forEach((hearth) => {
      hearth.linkedHearthIds.forEach((otherId) => {
        const pairKey = [hearth.id, otherId].sort().join("|");
        if (drawnPairs.has(pairKey)) return;
        drawnPairs.add(pairKey);

        const other = hearthsById.get(otherId);
        if (!other) return;

        ctx.setLineDash([8, 6]);
        ctx.strokeStyle = "rgba(255, 211, 105, 0.7)";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(hearth.x, hearth.y);
        ctx.lineTo(other.x, other.y);
        ctx.stroke();
        ctx.setLineDash([]);
      });
    });

    // Traveling air & heat pulse dots
    flowPulses.forEach((pulse) => {
      const px = pulse.fromX + (pulse.toX - pulse.fromX) * pulse.progress;
      const py = pulse.fromY + (pulse.toY - pulse.fromY) * pulse.progress;
      ctx.fillStyle = pulse.color;
      ctx.beginPath();
      ctx.arc(px, py, 5, 0, Math.PI * 2);
      ctx.fill();
    });

    ctx.restore();
  }

  /**
   * Draws the Imperial Forge Keeper character with facing direction & walk bob.
   */
  function drawPlayer() {
    const bob = player.isMoving ? Math.sin(player.walkTime) * 2.5 : 0;
    const px = player.x;
    const py = player.y + bob;

    ctx.fillStyle = "rgba(0, 0, 0, 0.35)";
    ctx.beginPath();
    ctx.ellipse(player.x, player.y + 15, 16, 8, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = C.playerRobeDark;
    ctx.beginPath();
    ctx.arc(px, py + 2, 16, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = C.playerRobe;
    ctx.beginPath();
    ctx.arc(px, py, 14, 0, Math.PI * 2);
    ctx.fill();

    const lx = px + player.facingX * 15;
    const ly = py + player.facingY * 15;
    ctx.fillStyle = C.playerLantern;
    ctx.beginPath();
    ctx.arc(lx, ly, 4.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = C.playerHat;
    ctx.beginPath();
    ctx.arc(px, py - 2, 9, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#5c4618";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = "#7ef3bf";
    ctx.beginPath();
    ctx.arc(px, py - 2, 3, 0, Math.PI * 2);
    ctx.fill();
  }

  function formatTime(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    const tenths = Math.floor((seconds % 1) * 10);
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}.${tenths}`;
  }

  /**
   * Draws top HUD (level title, hold timer bar, elapsed clock) and bottom helper text.
   */
  function drawHud() {
    // Top bar inside upper terrace margin
    ctx.fillStyle = C.goldTrim;
    ctx.font = '700 14px "Segoe UI", system-ui, sans-serif';
    ctx.textAlign = "left";
    ctx.fillText("Level 1: Courtyard of First Breath", CONFIG.GRID_OFFSET_X, 34);

    // Stabilization Hold Progress Bar
    const holdRatio = stabilizeTimer / CONFIG.LEVEL1_STABILIZE_SECONDS;
    const barW = 190;
    const barH = 12;
    const barX = CONFIG.LOGICAL_WIDTH / 2 - barW / 2 + 24;
    const barY = 23;

    ctx.fillStyle = "#e8f3ee";
    ctx.font = '600 12px "Segoe UI", system-ui, sans-serif';
    ctx.textAlign = "center";
    ctx.fillText(
      `Stabilize Both Hearths (65°–85°): ${stabilizeTimer.toFixed(1)} / ${CONFIG.LEVEL1_STABILIZE_SECONDS.toFixed(1)}s`,
      barX + barW / 2,
      17
    );

    ctx.fillStyle = "#0e1d19";
    ctx.fillRect(barX, barY, barW, barH);
    ctx.fillStyle = holdRatio > 0 ? "#5af0b4" : "#2f574b";
    ctx.fillRect(barX + 1, barY + 1, (barW - 2) * holdRatio, barH - 2);
    ctx.strokeStyle = "#488573";
    ctx.lineWidth = 1;
    ctx.strokeRect(barX, barY, barW, barH);

    // Elapsed Level Timer (top right)
    ctx.fillStyle = "#e8f3ee";
    ctx.font = '700 14px "Segoe UI", system-ui, sans-serif';
    ctx.textAlign = "right";
    ctx.fillText(
      `Time: ${formatTime(levelTime)}`,
      CONFIG.GRID_OFFSET_X + CONFIG.GRID_COLS * CONFIG.TILE_SIZE,
      34
    );

    // Dynamic contextual guide in bottom margin
    let hintText =
      "Step on Air A / Air B to charge the two-node bellows, then press SPACE or E near Node A / Node B.";
    const bothCharged = bellowsNodes.some((n) => n.canPump());
    if (hearths.every((h) => h.isInTargetRange())) {
      hintText = "Both hearths are in target range (65°–85°) — hold steady!";
    } else if (bothCharged) {
      hintText = "Bellows pressurized! Stand next to Node A or Node B and press SPACE / E to pump heat.";
    }

    ctx.fillStyle = "rgba(232, 243, 238, 0.8)";
    ctx.font = '600 13px "Segoe UI", system-ui, sans-serif';
    ctx.textAlign = "center";
    ctx.fillText(hintText, CONFIG.LOGICAL_WIDTH / 2, CONFIG.LOGICAL_HEIGHT - 22);
  }

  /**
   * Draws clean Victory overlay when both linked hearths hold target temperature for 2.5s.
   */
  function drawVictoryOverlay() {
    ctx.fillStyle = "rgba(7, 16, 14, 0.72)";
    ctx.fillRect(0, 0, CONFIG.LOGICAL_WIDTH, CONFIG.LOGICAL_HEIGHT);

    const boxW = 420;
    const boxH = 190;
    const boxX = (CONFIG.LOGICAL_WIDTH - boxW) / 2;
    const boxY = (CONFIG.LOGICAL_HEIGHT - boxH) / 2;

    ctx.fillStyle = "#10241f";
    ctx.beginPath();
    ctx.roundRect(boxX, boxY, boxW, boxH, 14);
    ctx.fill();

    ctx.strokeStyle = C.goldTrim;
    ctx.lineWidth = 2.5;
    ctx.stroke();

    ctx.fillStyle = "#68f7c1";
    ctx.font = '800 26px "Segoe UI", system-ui, sans-serif';
    ctx.textAlign = "center";
    ctx.fillText("Level 1 Complete!", CONFIG.LOGICAL_WIDTH / 2, boxY + 56);

    ctx.fillStyle = "#e8f3ee";
    ctx.font = '600 15px "Segoe UI", system-ui, sans-serif';
    ctx.fillText(
      `Both linked hearths stabilized in ${formatTime(levelTime)}`,
      CONFIG.LOGICAL_WIDTH / 2,
      boxY + 96
    );

    ctx.fillStyle = C.goldTrim;
    ctx.font = '600 14px "Segoe UI", system-ui, sans-serif';
    ctx.fillText(
      "Press R (or tap Reset) to play again",
      CONFIG.LOGICAL_WIDTH / 2,
      boxY + 142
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
    drawConduits();
    bladders.forEach((bladder) => bladder.draw(ctx));
    bellowsNodes.forEach((node) => node.draw(ctx));
    hearths.forEach((hearth) => hearth.draw(ctx));
    drawPlayer();
    drawHud();

    if (hasWon) {
      drawVictoryOverlay();
    }
  }

  /**
   * Core requestAnimationFrame loop with clamped delta time.
   */
  function gameLoop(timestamp) {
    if (!lastTimestamp) {
      lastTimestamp = timestamp;
    }

    const rawDt = (timestamp - lastTimestamp) / 1000;
    const dt = Math.min(rawDt, 0.05);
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
