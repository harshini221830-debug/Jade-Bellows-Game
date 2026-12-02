/* ==========================================================================
   Jade Bellows — Jade-Tablet Bellows Entity (Phase 2)
   Receives compressed air from bladders and pumps heat pulses into hearths.
   ========================================================================== */

window.JadeBellows = window.JadeBellows || {};

window.JadeBellows.BellowsNode = (function () {
  const CONFIG = window.JadeBellows.CONFIG;

  class BellowsNode {
    /**
     * @param {Object} opts
     * @param {string} opts.id - Unique ID (e.g. "bellows-a")
     * @param {string} opts.label - Display label (e.g. "Node A")
     * @param {number} opts.col - Grid column
     * @param {number} opts.row - Grid row
     * @param {string[]} opts.targetHearthIds - Hearths heated when pumped
     */
    constructor(opts) {
      this.id = opts.id;
      this.label = opts.label || "Bellows";
      this.col = opts.col;
      this.row = opts.row;
      this.targetHearthIds = opts.targetHearthIds || [];

      this.x = CONFIG.GRID_OFFSET_X + (this.col + 0.5) * CONFIG.TILE_SIZE;
      this.y = CONFIG.GRID_OFFSET_Y + (this.row + 0.5) * CONFIG.TILE_SIZE;

      this.pressure = opts.initialPressure ?? 0;
      this.maxPressure = CONFIG.BELLOWS.MAX_PRESSURE;
      this.cooldownTimer = 0;
      this.pumpAnim = 0; // Visual flash/compression timer after pumping
      this.isPlayerNear = false;
    }

    reset(initialPressure = 0) {
      this.pressure = initialPressure;
      this.cooldownTimer = 0;
      this.pumpAnim = 0;
      this.isPlayerNear = false;
    }

    /**
     * Accepts air pressure from a connected AirBladder.
     * @param {number} amount
     * @returns {number} Actual amount absorbed
     */
    receiveAir(amount) {
      const space = this.maxPressure - this.pressure;
      const absorbed = Math.min(space, amount);
      this.pressure += absorbed;
      return absorbed;
    }

    canPump() {
      return (
        this.pressure >= CONFIG.BELLOWS.PUMP_COST &&
        this.cooldownTimer <= 0
      );
    }

    update(dt, player) {
      if (this.cooldownTimer > 0) {
        this.cooldownTimer = Math.max(0, this.cooldownTimer - dt);
      }
      if (this.pumpAnim > 0) {
        this.pumpAnim = Math.max(0, this.pumpAnim - dt * 3.5);
      }

      const dist = Math.hypot(player.x - this.x, player.y - this.y);
      this.isPlayerNear = dist <= CONFIG.BELLOWS.INTERACT_RADIUS;
    }

    /**
     * Attempts to pump stored pressure into connected hearths.
     * @returns {boolean} True if pump succeeded
     */
    pump() {
      if (!this.canPump()) {
        return false;
      }

      this.pressure = Math.max(0, this.pressure - CONFIG.BELLOWS.PUMP_COST);
      this.cooldownTimer = CONFIG.BELLOWS.PUMP_COOLDOWN;
      this.pumpAnim = 1;
      return true;
    }

    draw(ctx) {
      const x = this.x;
      const y = this.y;
      const ratio = this.pressure / this.maxPressure;
      const ready = this.pressure >= CONFIG.BELLOWS.PUMP_COST;
      const scale = 1 - this.pumpAnim * 0.1;

      ctx.save();
      ctx.translate(x, y);
      ctx.scale(scale, scale);

      // Pedestal shadow
      ctx.fillStyle = "rgba(0, 0, 0, 0.35)";
      ctx.beginPath();
      ctx.roundRect(-22, -19, 46, 46, 8);
      ctx.fill();

      // Jade-tablet bellows housing
      ctx.fillStyle = "#1c3831";
      ctx.beginPath();
      ctx.roundRect(-23, -23, 46, 46, 8);
      ctx.fill();

      ctx.strokeStyle = this.isPlayerNear
        ? "#ffe082"
        : ready
          ? "#5af0b4"
          : "#416c5f";
      ctx.lineWidth = this.isPlayerNear ? 2.5 : 2;
      ctx.stroke();

      // Inner jade tablet face
      ctx.fillStyle = ready ? "#286e56" : "#213f36";
      ctx.beginPath();
      ctx.roundRect(-16, -18, 32, 24, 5);
      ctx.fill();

      // Pressure bar inside tablet
      const barW = 26;
      const barH = 7;
      ctx.fillStyle = "#0b1714";
      ctx.fillRect(-barW / 2, 10, barW, barH);

      ctx.fillStyle = ready ? "#68f7c1" : "#c5984b";
      ctx.fillRect(-barW / 2, 10, barW * ratio, barH);

      ctx.strokeStyle = "rgba(255, 255, 255, 0.25)";
      ctx.lineWidth = 1;
      ctx.strokeRect(-barW / 2, 10, barW, barH);

      // Node label & pressure percent
      ctx.fillStyle = "#eef9f4";
      ctx.font = '700 10px "Segoe UI", system-ui, sans-serif';
      ctx.textAlign = "center";
      ctx.fillText(this.label, 0, -6);

      ctx.fillStyle = ready ? "#b7ffe3" : "#b8cbc3";
      ctx.font = '600 10px "Segoe UI", system-ui, sans-serif';
      ctx.fillText(`${Math.round(this.pressure)}%`, 0, 4);

      ctx.restore();

      // Interaction prompt above bellows when player is close
      if (this.isPlayerNear) {
        const promptText = ready ? "SPACE / E: Pump" : "Needs Air";
        ctx.fillStyle = "rgba(9, 19, 17, 0.88)";
        ctx.beginPath();
        ctx.roundRect(x - 44, y - 44, 88, 17, 5);
        ctx.fill();

        ctx.strokeStyle = ready ? "#5af0b4" : "#d98f4e";
        ctx.lineWidth = 1;
        ctx.stroke();

        ctx.fillStyle = ready ? "#9effd9" : "#ffd29d";
        ctx.font = '600 10px "Segoe UI", system-ui, sans-serif';
        ctx.textAlign = "center";
        ctx.fillText(promptText, x, y - 32);
      }
    }
  }

  return BellowsNode;
})();
