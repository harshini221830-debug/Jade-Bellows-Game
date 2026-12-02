
/* ==========================================================================
   JADE BELLOWS
   Dynamic Level Engine - Levels 1 and 2
   ========================================================================== */

(function () {
    "use strict";

    const {
        CONFIG,
        Input,
        AirBladder,
        BellowsNode,
        Hearth,
        LEVELS
    } = window.JadeBellows;

    const T = CONFIG.TILES;
    let C = CONFIG.COLORS;
    const LEVEL_THEMES = {
    1: {
        backdropTop: "#174b35",
        backdropBottom: "#071f18",
        terraceBorder: "#286344",
        goldTrim: "#e8c76a",
        stoneLight: "#47775b",
        stoneDark: "#31563f",
        stoneSeam: "#203d2b",
        courtyardBase: "#39754c",
        courtyardInlay: "#70a96b",
        wallBase: "#254b35",
        wallTop: "#477653",
        waterBase: "#145b66",
        waterRipple: "#52b9bd",
        pillarBase: "#365b43",
        bridgePlank: "#8b653d",
        bridgeTrim: "#d0a45d"
    },
    2: {
        backdropTop: "#123b65",
        backdropBottom: "#07172f",
        terraceBorder: "#20547b",
        goldTrim: "#8de5ef",
        stoneLight: "#416c89",
        stoneDark: "#294b69",
        stoneSeam: "#1b3551",
        courtyardBase: "#326b82",
        courtyardInlay: "#62b9c5",
        wallBase: "#203d5c",
        wallTop: "#3d6b8c",
        waterBase: "#075b91",
        waterRipple: "#65d9f0",
        pillarBase: "#315775",
        bridgePlank: "#8a7658",
        bridgeTrim: "#b9dce0"
    },
    3: {
        backdropTop: "#49345f",
        backdropBottom: "#171329",
        terraceBorder: "#624a79",
        goldTrim: "#f4c8e8",
        stoneLight: "#79628a",
        stoneDark: "#57476d",
        stoneSeam: "#392d4c",
        courtyardBase: "#665078",
        courtyardInlay: "#bd83b6",
        wallBase: "#40344f",
        wallTop: "#70577c",
        waterBase: "#245a70",
        waterRipple: "#83d9df",
        pillarBase: "#554568",
        bridgePlank: "#87634f",
        bridgeTrim: "#d5a7a0"
    },
    4: {
        backdropTop: "#76502d",
        backdropBottom: "#281b16",
        terraceBorder: "#8a6039",
        goldTrim: "#f5d18a",
        stoneLight: "#98734e",
        stoneDark: "#705237",
        stoneSeam: "#4b3828",
        courtyardBase: "#806044",
        courtyardInlay: "#c49a62",
        wallBase: "#4f392a",
        wallTop: "#856143",
        waterBase: "#24596a",
        waterRipple: "#80cbd1",
        pillarBase: "#654c35",
        bridgePlank: "#9d7042",
        bridgeTrim: "#e1bd7b"
    },
    5: {
        backdropTop: "#39264f",
        backdropBottom: "#100d20",
        terraceBorder: "#51365f",
        goldTrim: "#ffcc72",
        stoneLight: "#59466d",
        stoneDark: "#3d3152",
        stoneSeam: "#29223c",
        courtyardBase: "#4a3a61",
        courtyardInlay: "#9672a8",
        wallBase: "#29243c",
        wallTop: "#514267",
        waterBase: "#172f50",
        waterRipple: "#6a9de0",
        pillarBase: "#453858",
        bridgePlank: "#604735",
        bridgeTrim: "#c08b55"
    },
    6: {
        backdropTop: "#594638",
        backdropBottom: "#1c1714",
        terraceBorder: "#765d47",
        goldTrim: "#d9b58a",
        stoneLight: "#8b755f",
        stoneDark: "#5f5042",
        stoneSeam: "#42382f",
        courtyardBase: "#78624d",
        courtyardInlay: "#b39a72",
        wallBase: "#453a32",
        wallTop: "#786452",
        waterBase: "#354f50",
        waterRipple: "#8eb6a8",
        pillarBase: "#655747",
        bridgePlank: "#8b6746",
        bridgeTrim: "#c6a477"
    },
    7: {
        backdropTop: "#171b3e",
        backdropBottom: "#050711",
        terraceBorder: "#34345e",
        goldTrim: "#aaa4ed",
        stoneLight: "#42456e",
        stoneDark: "#292c50",
        stoneSeam: "#1a1c38",
        courtyardBase: "#34385e",
        courtyardInlay: "#7775b9",
        wallBase: "#202342",
        wallTop: "#45476e",
        waterBase: "#111f48",
        waterRipple: "#707ad8",
        pillarBase: "#34365b",
        bridgePlank: "#51435b",
        bridgeTrim: "#a49ac9"
    },
    8: {
        backdropTop: "#81501c",
        backdropBottom: "#25120a",
        terraceBorder: "#a36b25",
        goldTrim: "#ffe49a",
        stoneLight: "#a47a3f",
        stoneDark: "#765329",
        stoneSeam: "#4d351d",
        courtyardBase: "#94652c",
        courtyardInlay: "#e0b65c",
        wallBase: "#55351a",
        wallTop: "#98652e",
        waterBase: "#174c58",
        waterRipple: "#62c9d0",
        pillarBase: "#765027",
        bridgePlank: "#a36d35",
        bridgeTrim: "#f2cf83"
    }
};

    const canvas = document.getElementById("game-canvas");
    const ctx = canvas.getContext("2d");

    if (!LEVELS || LEVELS.length === 0) {
        console.error("No level data found!");
        return;
    }

    // --------------------------------------------------
    // GAME STATE
    // --------------------------------------------------

    let currentLevelIndex = 0;
    let currentLevel = null;

    let player = {
        x: 0,
        y: 0,
        facingX: 0,
        facingY: -1,
        walkTime: 0,
        isMoving: false
    };

    let bladders = [];
    let bellowsNodes = [];
    let hearths = [];

    let bellowsById = new Map();
    let hearthsById = new Map();

    let flowPulses = [];

    let lastTimestamp = 0;
    let elapsedTime = 0;
    let levelTime = 0;
    let stabilizeTimer = 0;
    let airPulseTimer = 0;

    let hasWon = false;
    let gameCompleted = false;
    let dpr = 1;

    // --------------------------------------------------
    // CANVAS
    // --------------------------------------------------

    function updateCanvasResolution() {
        dpr = Math.min(window.devicePixelRatio || 1, 2);

        canvas.width = CONFIG.LOGICAL_WIDTH * dpr;
        canvas.height = CONFIG.LOGICAL_HEIGHT * dpr;
    }

    // --------------------------------------------------
    // LEVEL LOADING
    // --------------------------------------------------

    function loadLevel(index) {
        if (index < 0 || index >= LEVELS.length) {
            gameCompleted = true;
            hasWon = true;
            return;
        }

        currentLevelIndex = index;
        currentLevel = LEVELS[index];

        C = LEVEL_THEMES[currentLevel.id] || CONFIG.COLORS;

        if (!currentLevel.grid ||
            currentLevel.grid.length !== currentLevel.rows) {
            console.error("Invalid grid for level:", currentLevel.id);
            return;
        }

        // Check every grid row has the expected number of columns.
        const validGrid = currentLevel.grid.every(
            row => row.length === currentLevel.cols
        );

        if (!validGrid) {
            console.error("Invalid grid dimensions:", currentLevel.id);
            return;
        }

        // Create player.
        player.x =
            CONFIG.GRID_OFFSET_X +
            currentLevel.spawn.col * CONFIG.TILE_SIZE;

        player.y =
            CONFIG.GRID_OFFSET_Y +
            currentLevel.spawn.row * CONFIG.TILE_SIZE;

        player.facingX = 0;
        player.facingY = -1;
        player.walkTime = 0;
        player.isMoving = false;

        // Create air bladders.
        bladders = currentLevel.bladders.map(data =>
            new AirBladder({
                id: data.id,
                label: data.label,
                col: data.col,
                row: data.row,
                targetBellowsIds: data.targets
            })
        );

        // Create bellows nodes.
        bellowsNodes = currentLevel.bellows.map(data =>
            new BellowsNode({
                id: data.id,
                label: data.label,
                col: data.col,
                row: data.row,
                targetHearthIds: data.targets
            })
        );

        // Create hearths.
        hearths = currentLevel.hearths.map(data =>
            new Hearth({
                id: data.id,
                label: data.label,
                col: data.col,
                row: data.row,
                linkedHearthIds: data.links,
                minTarget: currentLevel.targetMin,
                maxTarget: currentLevel.targetMax
            })
        );

        // Create lookup maps.
        bellowsById = new Map(
            bellowsNodes.map(node => [node.id, node])
        );

        hearthsById = new Map(
            hearths.map(hearth => [hearth.id, hearth])
        );

        flowPulses = [];

        levelTime = 0;
        stabilizeTimer = 0;
        airPulseTimer = 0;

        hasWon = false;
        gameCompleted = false;

        console.log("Loaded level:", currentLevel.name);
    }

    function resetLevel() {
        loadLevel(currentLevelIndex);
    }

    function nextLevel() {
        if (currentLevelIndex + 1 < LEVELS.length) {
            loadLevel(currentLevelIndex + 1);
        } else {
            gameCompleted = true;
            hasWon = true;
        }
    }

    // --------------------------------------------------
    // COLLISION
    // --------------------------------------------------

    function isSolidTile(tileType) {
        return (
            tileType === T.WALL ||
            tileType === T.WATER ||
            tileType === T.PILLAR
        );
    }

    function overlapsSolidEntity(nextX, nextY) {
        const playerHalf = CONFIG.PLAYER_HITBOX_HALF;
        const pedestalHalf = 20;

        const solidEntities = [
            ...bellowsNodes,
            ...hearths
        ];

        for (const entity of solidEntities) {
            const overlapX =
                Math.abs(nextX - entity.x) <
                playerHalf + pedestalHalf;

            const overlapY =
                Math.abs(nextY - entity.y) <
                playerHalf + pedestalHalf;

            if (overlapX && overlapY) {
                return true;
            }
        }

        return false;
    }

    function canMoveTo(nextX, nextY) {
        const half = CONFIG.PLAYER_HITBOX_HALF;

        const left = nextX - half;
        const right = nextX + half - 0.01;
        const top = nextY - half;
        const bottom = nextY + half - 0.01;

        const minCol = Math.floor(
            (left - CONFIG.GRID_OFFSET_X) /
            CONFIG.TILE_SIZE
        );

        const maxCol = Math.floor(
            (right - CONFIG.GRID_OFFSET_X) /
            CONFIG.TILE_SIZE
        );

        const minRow = Math.floor(
            (top - CONFIG.GRID_OFFSET_Y) /
            CONFIG.TILE_SIZE
        );

        const maxRow = Math.floor(
            (bottom - CONFIG.GRID_OFFSET_Y) /
            CONFIG.TILE_SIZE
        );

        for (let row = minRow; row <= maxRow; row++) {
            for (let col = minCol; col <= maxCol; col++) {

                if (
                    row < 0 ||
                    row >= currentLevel.rows ||
                    col < 0 ||
                    col >= currentLevel.cols
                ) {
                    return false;
                }

                if (
                    isSolidTile(
                        currentLevel.grid[row][col]
                    )
                ) {
                    return false;
                }
            }
        }

        return !overlapsSolidEntity(nextX, nextY);
    }

    // --------------------------------------------------
    // FLOW EFFECTS
    // --------------------------------------------------

    function spawnFlowPulse(from, to, color) {
        flowPulses.push({
            fromX: from.x,
            fromY: from.y,
            toX: to.x,
            toY: to.y,
            progress: 0,
            speed: 2.4,
            color: color
        });
    }

    function updateFlowPulses(dt) {
        for (let i = flowPulses.length - 1; i >= 0; i--) {
            flowPulses[i].progress +=
                flowPulses[i].speed * dt;

            if (flowPulses[i].progress >= 1) {
                flowPulses.splice(i, 1);
            }
        }
    }

    // --------------------------------------------------
    // BELLOWS INTERACTION
    // --------------------------------------------------

    function findClosestBellowsInRange() {
        let nearestNode = null;
        let nearestDist = Infinity;

        for (const node of bellowsNodes) {
            const dist = Math.hypot(
                player.x - node.x,
                player.y - node.y
            );

            if (
                dist <= CONFIG.BELLOWS.INTERACT_RADIUS &&
                dist < nearestDist
            ) {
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

        for (const hearthId of nearestNode.targetHearthIds) {
            const targetHearth = hearthsById.get(hearthId);

            if (!targetHearth) continue;

            targetHearth.applyHeat(
                CONFIG.BELLOWS.HEAT_PER_PUMP
            );

            spawnFlowPulse(
                nearestNode,
                targetHearth,
                "#ff9e44"
            );

            const sharedHeat =
                CONFIG.BELLOWS.HEAT_PER_PUMP *
                CONFIG.BELLOWS.LINKED_HEAT_SHARE;

            for (
                const linkedId of targetHearth.linkedHearthIds
            ) {
                const linkedHearth =
                    hearthsById.get(linkedId);

                if (linkedHearth) {
                    linkedHearth.applyHeat(sharedHeat);

                    spawnFlowPulse(
                        targetHearth,
                        linkedHearth,
                        "#ffd369"
                    );
                }
            }
        }
    }

    // --------------------------------------------------
    // GAME UPDATE
    // --------------------------------------------------

    function update(dt) {
        elapsedTime += dt;

        if (Input.consumeRestart()) {
            resetLevel();
            return;
        }

        // Victory screen interaction.
        if (hasWon) {
            updateFlowPulses(dt);

            if (
                !gameCompleted &&
                Input.consumeInteract()
            ) {
                nextLevel();
            }

            return;
        }

        levelTime += dt;

        // 1. PLAYER MOVEMENT

        const move = Input.getMoveVector();

        player.isMoving =
            move.x !== 0 || move.y !== 0;

        if (player.isMoving) {
            player.facingX = move.x;
            player.facingY = move.y;

            player.walkTime += dt * 10;

            const stepX =
                move.x * CONFIG.PLAYER_SPEED * dt;

            const stepY =
                move.y * CONFIG.PLAYER_SPEED * dt;

            if (canMoveTo(player.x + stepX, player.y)) {
                player.x += stepX;
            }

            if (canMoveTo(player.x, player.y + stepY)) {
                player.y += stepY;
            }
        }

        // 2. AIR BLADDERS

        airPulseTimer += dt;

        for (const bladder of bladders) {
            const delivered = bladder.update(
                dt,
                player,
                bellowsById
            );

            if (delivered > 0 && airPulseTimer >= 0.18) {
                for (const bellowsId of bladder.targetBellowsIds) {
                    const node = bellowsById.get(bellowsId);

                    if (node) {
                        spawnFlowPulse(
                            bladder,
                            node,
                            "#68f7c1"
                        );
                    }
                }
            }
        }

        if (airPulseTimer >= 0.18) {
            airPulseTimer = 0;
        }

        // 3. BELLOWS

        for (const node of bellowsNodes) {
            node.update(dt, player);
            node.isPlayerNear = false;
        }

        const activeBellows = findClosestBellowsInRange();

        if (activeBellows) {
            activeBellows.isPlayerNear = true;
        }

        if (Input.consumeInteract()) {
            handleBellowsInteract();
        }

        // 4. HEARTHS

        for (const hearth of hearths) {
            hearth.update(dt);
        }

        updateFlowPulses(dt);

        // 5. VICTORY CONDITION

        const allInTarget = hearths.every(
            hearth => hearth.isInTargetRange()
        );

        const requiredTime = currentLevel.stabilizeSeconds;

        if (allInTarget) {
            stabilizeTimer = Math.min(
                requiredTime,
                stabilizeTimer + dt
            );

            if (stabilizeTimer >= requiredTime) {
                hasWon = true;
            }
        } else {
            stabilizeTimer = Math.max(
                0,
                stabilizeTimer - dt * 1.5
            );
        }
    }

    // --------------------------------------------------
    // BACKGROUND
    // --------------------------------------------------

    function drawBackdrop() {
        const grad = ctx.createLinearGradient(
            0,
            0,
            0,
            CONFIG.LOGICAL_HEIGHT
        );

        grad.addColorStop(0, C.backdropTop);
        grad.addColorStop(1, C.backdropBottom);

        ctx.fillStyle = grad;

        ctx.fillRect(
            0,
            0,
            CONFIG.LOGICAL_WIDTH,
            CONFIG.LOGICAL_HEIGHT
        );

        const x = CONFIG.GRID_OFFSET_X - 10;
        const y = CONFIG.GRID_OFFSET_Y - 10;

        const w =
            currentLevel.cols * CONFIG.TILE_SIZE + 20;

        const h =
            currentLevel.rows * CONFIG.TILE_SIZE + 20;

        ctx.fillStyle = C.terraceBorder;
        ctx.fillRect(x, y, w, h);

        ctx.strokeStyle = C.goldTrim;
        ctx.lineWidth = 2;

        ctx.strokeRect(
            x + 3,
            y + 3,
            w - 6,
            h - 6
        );
    }

    // --------------------------------------------------
    // TILE DRAWING
    // --------------------------------------------------

    function drawTile(col, row, tileType) {
        const size = CONFIG.TILE_SIZE;

        const x =
            CONFIG.GRID_OFFSET_X + col * size;

        const y =
            CONFIG.GRID_OFFSET_Y + row * size;

        const checker = (col + row) % 2 === 0;

        switch (tileType) {

            case T.STONE:
                ctx.fillStyle = checker
                    ? C.stoneLight
                    : C.stoneDark;

                ctx.fillRect(x, y, size, size);

                ctx.strokeStyle = C.stoneSeam;
                ctx.lineWidth = 1;

                ctx.strokeRect(
                    x + 0.5,
                    y + 0.5,
                    size - 1,
                    size - 1
                );
                break;

            case T.COURTYARD:
                ctx.fillStyle = C.courtyardBase;
                ctx.fillRect(x, y, size, size);

                ctx.strokeStyle = C.courtyardInlay;
                ctx.lineWidth = 2;

                ctx.strokeRect(
                    x + 6,
                    y + 6,
                    size - 12,
                    size - 12
                );

                break;

            case T.WALL:
                ctx.fillStyle = C.wallBase;
                ctx.fillRect(x, y, size, size);

                ctx.fillStyle = C.wallTop;

                ctx.fillRect(
                    x + 4,
                    y + 4,
                    size - 8,
                    size - 10
                );
                break;

            case T.WATER:
                ctx.fillStyle = C.waterBase;
                ctx.fillRect(x, y, size, size);

                const wave =
                    Math.sin(elapsedTime * 2 + col + row) * 3;

                ctx.strokeStyle = C.waterRipple;
                ctx.lineWidth = 2;

                ctx.beginPath();

                ctx.moveTo(x + 12, y + 22 + wave);
                ctx.lineTo(x + 36, y + 22 + wave);

                ctx.moveTo(x + 26, y + 44 - wave);
                ctx.lineTo(x + 52, y + 44 - wave);

                ctx.stroke();
                break;

            case T.BRIDGE:
                ctx.fillStyle = C.waterBase;
                ctx.fillRect(x, y, size, size);

                ctx.fillStyle = C.bridgePlank;

                ctx.fillRect(
                    x,
                    y + 8,
                    size,
                    size - 16
                );

                ctx.fillStyle = C.bridgeTrim;

                ctx.fillRect(x, y + 6, size, 4);

                ctx.fillRect(
                    x,
                    y + size - 10,
                    size,
                    4
                );
                break;

            case T.PILLAR:
                ctx.fillStyle = C.pillarBase;

                ctx.beginPath();

                ctx.arc(
                    x + size / 2,
                    y + size / 2,
                    21,
                    0,
                    Math.PI * 2
                );

                ctx.fill();
                break;
        }
    }

    function drawGrid() {
        for (let row = 0; row < currentLevel.rows; row++) {
            for (let col = 0; col < currentLevel.cols; col++) {
                drawTile(
                    col,
                    row,
                    currentLevel.grid[row][col]
                );
            }
        }
    }

    // --------------------------------------------------
    // CONDUITS
    // --------------------------------------------------

    function drawConduits() {
        ctx.save();

        ctx.lineCap = "round";

        // Bladder to bellows.
        for (const bladder of bladders) {
            for (const bellowsId of bladder.targetBellowsIds) {
                const node = bellowsById.get(bellowsId);

                if (!node) continue;

                ctx.strokeStyle = bladder.isSupplying
                    ? "rgba(104,247,193,0.75)"
                    : "rgba(90,175,145,0.38)";

                ctx.lineWidth = 4;

                ctx.beginPath();
                ctx.moveTo(bladder.x, bladder.y);
                ctx.lineTo(node.x, node.y);
                ctx.stroke();
            }
        }

        // Bellows to hearth.
        for (const node of bellowsNodes) {
            for (const hearthId of node.targetHearthIds) {
                const hearth = hearthsById.get(hearthId);

                if (!hearth) continue;

                ctx.strokeStyle = "rgba(245,165,66,0.45)";
                ctx.lineWidth = 4;

                ctx.beginPath();
                ctx.moveTo(node.x, node.y);
                ctx.lineTo(hearth.x, hearth.y);
                ctx.stroke();
            }
        }

        // Linked hearths.
        const drawnPairs = new Set();

        for (const hearth of hearths) {
            for (const linkedId of hearth.linkedHearthIds) {
                const pair = [hearth.id, linkedId]
                    .sort()
                    .join("|");

                if (drawnPairs.has(pair)) continue;

                drawnPairs.add(pair);

                const other = hearthsById.get(linkedId);

                if (!other) continue;

                ctx.setLineDash([8, 6]);

                ctx.strokeStyle = "rgba(255,211,105,0.7)";
                ctx.lineWidth = 3;

                ctx.beginPath();
                ctx.moveTo(hearth.x, hearth.y);
                ctx.lineTo(other.x, other.y);
                ctx.stroke();

                ctx.setLineDash([]);
            }
        }

        // Moving pulse dots.
        for (const pulse of flowPulses) {
            const px =
                pulse.fromX +
                (pulse.toX - pulse.fromX) * pulse.progress;

            const py =
                pulse.fromY +
                (pulse.toY - pulse.fromY) * pulse.progress;

            ctx.fillStyle = pulse.color;

            ctx.beginPath();
            ctx.arc(px, py, 5, 0, Math.PI * 2);
            ctx.fill();
        }

        ctx.restore();
    }

    // --------------------------------------------------
    // PLAYER DRAWING
    // --------------------------------------------------

    function drawPlayer() {
        const bob = player.isMoving
            ? Math.sin(player.walkTime) * 2.5
            : 0;

        const px = player.x;
        const py = player.y + bob;

        ctx.fillStyle = "rgba(0,0,0,0.35)";

        ctx.beginPath();

        ctx.ellipse(
            player.x,
            player.y + 15,
            16,
            8,
            0,
            0,
            Math.PI * 2
        );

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

        ctx.fillStyle = "#7ef3bf";

        ctx.beginPath();
        ctx.arc(px, py - 2, 3, 0, Math.PI * 2);
        ctx.fill();
    }

    // --------------------------------------------------
    // TIMER
    // --------------------------------------------------

    function formatTime(seconds) {
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        const tenths = Math.floor((seconds % 1) * 10);

        return (
            String(mins).padStart(2, "0") +
            ":" +
            String(secs).padStart(2, "0") +
            "." +
            tenths
        );
    }

    // --------------------------------------------------
    // HUD
    // --------------------------------------------------

    function drawHud() {
        ctx.fillStyle = C.goldTrim;

        ctx.font = '700 14px "Segoe UI", sans-serif';
        ctx.textAlign = "left";

        ctx.fillText(
            "Level " + currentLevel.id + ": " + currentLevel.name,
            CONFIG.GRID_OFFSET_X,
            34
        );

        const requiredTime = currentLevel.stabilizeSeconds;

        const ratio = requiredTime > 0
            ? stabilizeTimer / requiredTime
            : 0;

        const barW = 190;
        const barH = 12;

        const barX =
            CONFIG.LOGICAL_WIDTH / 2 - barW / 2;

        const barY = 23;

        ctx.fillStyle = "#e8f3ee";
        ctx.font = '600 12px "Segoe UI", sans-serif';
        ctx.textAlign = "center";

        ctx.fillText(
            "Stabilize all hearths: " +
            stabilizeTimer.toFixed(1) +
            " / " +
            requiredTime.toFixed(1) +
            "s",
            barX + barW / 2,
            17
        );

        ctx.fillStyle = "#0e1d19";
        ctx.fillRect(barX, barY, barW, barH);

        ctx.fillStyle = "#5af0b4";

        ctx.fillRect(
            barX + 1,
            barY + 1,
            (barW - 2) * ratio,
            barH - 2
        );

        ctx.strokeStyle = "#488573";
        ctx.strokeRect(barX, barY, barW, barH);

        ctx.fillStyle = "#e8f3ee";
        ctx.font = '700 14px "Segoe UI", sans-serif';
        ctx.textAlign = "right";

        ctx.fillText(
            "Time: " + formatTime(levelTime),
            CONFIG.GRID_OFFSET_X +
            currentLevel.cols * CONFIG.TILE_SIZE,
            34
        );

        // Instructions.
        let hint =
            "Stand on air bladders, then approach bellows and press SPACE / E.";

        if (hearths.every(h => h.isInTargetRange())) {
            hint = "All hearths are balanced! Keep them stable!";
        } else if (bellowsNodes.some(n => n.canPump())) {
            hint = "Bellows ready! Approach a node and press SPACE / E.";
        }

        ctx.fillStyle = "rgba(232,243,238,0.9)";
        ctx.font = '600 13px "Segoe UI", sans-serif';
        ctx.textAlign = "center";

        ctx.fillText(
            hint,
            CONFIG.LOGICAL_WIDTH / 2,
            CONFIG.LOGICAL_HEIGHT - 22
        );
    }

    // --------------------------------------------------
    // VICTORY SCREEN
    // --------------------------------------------------

    function drawVictoryOverlay() {
        ctx.fillStyle = "rgba(7,16,14,0.78)";

        ctx.fillRect(
            0,
            0,
            CONFIG.LOGICAL_WIDTH,
            CONFIG.LOGICAL_HEIGHT
        );

        const boxW = 460;
        const boxH = 220;

        const boxX =
            (CONFIG.LOGICAL_WIDTH - boxW) / 2;

        const boxY =
            (CONFIG.LOGICAL_HEIGHT - boxH) / 2;

        ctx.fillStyle = "#10241f";

        ctx.beginPath();

        ctx.roundRect(
            boxX,
            boxY,
            boxW,
            boxH,
            14
        );

        ctx.fill();

        ctx.strokeStyle = C.goldTrim;
        ctx.lineWidth = 2.5;
        ctx.stroke();

        ctx.textAlign = "center";

        ctx.fillStyle = "#68f7c1";
        ctx.font = '800 27px "Segoe UI", sans-serif';

        if (gameCompleted) {
            ctx.fillText(
                "Imperial Forge Restored!",
                CONFIG.LOGICAL_WIDTH / 2,
                boxY + 58
            );
        } else {
            ctx.fillText(
                "Level " + currentLevel.id + " Complete!",
                CONFIG.LOGICAL_WIDTH / 2,
                boxY + 58
            );
        }

        ctx.fillStyle = "#e8f3ee";
        ctx.font = '600 15px "Segoe UI", sans-serif';

        ctx.fillText(
            "All sacred hearths have been stabilized.",
            CONFIG.LOGICAL_WIDTH / 2,
            boxY + 100
        );

        ctx.fillStyle = C.goldTrim;
        ctx.font = '700 15px "Segoe UI", sans-serif';

        if (gameCompleted) {
            ctx.fillText(
                "You completed all available levels!",
                CONFIG.LOGICAL_WIDTH / 2,
                boxY + 145
            );

            ctx.fillText(
                "Press R to play again",
                CONFIG.LOGICAL_WIDTH / 2,
                boxY + 185
            );
        } else {
            ctx.fillText(
                "Press SPACE / E for Next Level",
                CONFIG.LOGICAL_WIDTH / 2,
                boxY + 145
            );

            ctx.fillText(
                "Press R to replay this level",
                CONFIG.LOGICAL_WIDTH / 2,
                boxY + 185
            );
        }
    }

    // --------------------------------------------------
    // RENDER
    // --------------------------------------------------

    function render() {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        ctx.clearRect(
            0,
            0,
            CONFIG.LOGICAL_WIDTH,
            CONFIG.LOGICAL_HEIGHT
        );

        drawBackdrop();
        drawGrid();
        drawConduits();

        for (const bladder of bladders) {
            bladder.draw(ctx);
        }

        for (const node of bellowsNodes) {
            node.draw(ctx);
        }

        for (const hearth of hearths) {
            hearth.draw(ctx);
        }

        drawPlayer();
        drawHud();

        if (hasWon) {
            drawVictoryOverlay();
        }
    }

    // --------------------------------------------------
    // GAME LOOP
    // --------------------------------------------------

    function gameLoop(timestamp) {
        if (!lastTimestamp) {
            lastTimestamp = timestamp;
        }

        const rawDt =
            (timestamp - lastTimestamp) / 1000;

        const dt = Math.min(rawDt, 0.05);

        lastTimestamp = timestamp;

        update(dt);
        render();

        window.requestAnimationFrame(gameLoop);
    }

    // --------------------------------------------------
    // INITIALIZATION
    // --------------------------------------------------

    function init() {
        updateCanvasResolution();

        window.addEventListener(
            "resize",
            updateCanvasResolution
        );

        Input.init();

        loadLevel(0);

        window.requestAnimationFrame(gameLoop);
    }

    init();

})();

