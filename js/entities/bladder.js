/* ==========================================================================
   Jade Bellows — Air Bladder Entity (Phase 2)
   Walkable floor pad that compresses under the player to feed connected bellows.
   ========================================================================== */

window.JadeBellows = window.JadeBellows || {};

window.JadeBellows.AirBladder = (function () {
  const CONFIG = window.JadeBellows.CONFIG;

  class AirBladder {
    /**
     * @param {Object} opts
     * @param {string} opts.id - Unique identifier (e.g. "bladder-a")
     * @param {string} opts.label - Display label (e.g. "A")
     * @param {number} opts.col - Grid column
     * @param {number} opts.row - Grid row
     * @param {string[]} opts.targetBellowsIds - IDs of bellows nodes this bladder feeds
     */
    constructor(opts) {
      this.id = opts.id;
      this.label = opts.label || "";
      this.col = opts.col;
      this.row = opts.row;
      this.targetBellowsIds = opts.targetBellowsIds || [];

      this.x = CONFIG.GRID_OFFSET_X + (this.col + 0.5) * CONFIG.TILE_SIZE;
      this.y = CONFIG.GRID_OFFSET_Y + (this.row + 0.5) * CONFIG.TILE_SIZE;

      this.airVolume = CONFIG.BLADDER.MAX_AIR; // Remaining compressible air (0..100)
      this.compression = 0;                   // Visual squish amount (0 = full, 1 = flat)
      this.isPlayerStanding = false;
      this.isSupplying = false;
    }

    reset() {
      this.airVolume = CONFIG.BLADDER.MAX_AIR;
      this.compression = 0;
      this.isPlayerStanding = false;
      this.isSupplying = false;
    }

    /**
     * Checks if the player is standing on this bladder tile and transfers air
     * to connected bellows nodes, or reinflates once the player steps off.
     *
     * @param {number} dt - Delta time in seconds
     * @param {Object} player - Player position { x, y }
     * @param {Map<string, Object>} bellowsById - Lookup map of bellows nodes
     * @returns {number} Amount of air delivered this frame
     */
    update(dt, player, bellowsById) {
      const dist = Math.hypot(player.x - this.x, player.y - this.y);
      this.isPlayerStanding = dist <= CONFIG.BLADDER.TRIGGER_RADIUS;

      let deliveredTotal = 0;
      this.isSupplying = false;

      if (this.isPlayerStanding) {
        // Visually compress the bladder pad while stood upon
        this.compression = Math.min(1, this.compression + dt * CONFIG.BLADDER.COMPRESS_ANIM_SPEED);

        if (this.airVolume > 0) {
          const transfer = Math.min(this.airVolume, CONFIG.BLADDER.SUPPLY_RATE * dt);
          let accepted = 0;

          this.targetBellowsIds.forEach((bellowsId) => {
            const node = bellowsById.get(bellowsId);
            if (node) {
              accepted += node.receiveAir(transfer);
            }
          });

          if (accepted > 0) {
            this.airVolume = Math.max(0, this.airVolume - transfer);
            this.isSupplying = true;
            deliveredTotal = accepted;
          }
        }
      } else {
        // Restore air reserve and puff back up after the player steps away
        this.compression = Math.max(0, this.compression - dt * CONFIG.BLADDER.RESTORE_ANIM_SPEED);
        this.airVolume = Math.min(
          CONFIG.BLADDER.MAX_AIR,
          this.airVolume + CONFIG.BLADDER.REINFLATE_RATE * dt
        );
      }

      return deliveredTotal;
    }

    draw(ctx) {
      const x = this.x;
      const y = this.y;
      const airRatio = this.airVolume / CONFIG.BLADDER.MAX_AIR;
      const squish = this.compression;

      // Stone socket beneath the bladder
      ctx.fillStyle = "#1c332d";
      ctx.beginPath();
      ctx.roundRect(x - 24, y - 24, 48, 48, 10);
      ctx.fill();
      ctx.strokeStyle = this.isSupplying ? "#64f5b8" : "#3a6e5f";
      ctx.lineWidth = this.isSupplying ? 2.5 : 1.5;
      ctx.stroke();

      // Bladder cushion shrinks vertically and widens slightly as it compresses
      const radiusX = 18 + squish * 3;
      const radiusY = (16 - squish * 6) * (0.65 + 0.35 * airRatio);

      // Shadow
      ctx.fillStyle = "rgba(0, 0, 0, 0.3)";
      ctx.beginPath();
      ctx.ellipse(x, y + 4, radiusX + 1, Math.max(6, radiusY), 0, 0, Math.PI * 2);
      ctx.fill();

      // Main air bladder body
      ctx.fillStyle = this.isSupplying
        ? "#58e6ad"
        : airRatio > 0.2
          ? "#349f7d"
          : "#2b594b";
      ctx.beginPath();
      ctx.ellipse(x, y - (1 - squish) * 2, radiusX, Math.max(6, radiusY), 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = "#d9b765";
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Small reserve bar below the bladder pad
      const barW = 36;
      const barH = 5;
      const bx = x - barW / 2;
      const by = y + 17;
      ctx.fillStyle = "#0e1d19";
      ctx.fillRect(bx, by, barW, barH);
      ctx.fillStyle = airRatio > 0.25 ? "#67f0be" : "#e2a24f";
      ctx.fillRect(bx, by, barW * airRatio, barH);

      // Label badge
      ctx.fillStyle = "#eef9f4";
      ctx.font = '700 11px "Segoe UI", system-ui, sans-serif';
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(this.label, x, y - (1 - squish) * 2);
      ctx.textBaseline = "alphabetic";
    }
  }

  return AirBladder;
})();
