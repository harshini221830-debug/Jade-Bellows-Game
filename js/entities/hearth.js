/* ==========================================================================
   Jade Bellows — Linked Forge Hearth Entity (Phase 2)
   Gradually cools over time, receives heat pulses, and displays target band.
   ========================================================================== */

window.JadeBellows = window.JadeBellows || {};

window.JadeBellows.Hearth = (function () {
  const CONFIG = window.JadeBellows.CONFIG;

  class Hearth {
    /**
     * @param {Object} opts
     * @param {string} opts.id - Unique identifier (e.g. "hearth-1")
     * @param {string} opts.label - Short label (e.g. "H1")
     * @param {number} opts.col - Grid column
     * @param {number} opts.row - Grid row
     * @param {number} [opts.initialTemp] - Starting temperature (0..100)
     * @param {number} [opts.minTarget] - Minimum target temperature
     * @param {number} [opts.maxTarget] - Maximum target temperature
     * @param {number} [opts.coolingRate] - Degrees lost per second
     * @param {string[]} [opts.linkedHearthIds] - Connected hearths that share heat
     */
    constructor(opts) {
      this.id = opts.id;
      this.label = opts.label || "Hearth";
      this.col = opts.col;
      this.row = opts.row;
      this.initialTemp = opts.initialTemp ?? CONFIG.HEARTH.START_TEMP;
      this.minTarget = opts.minTarget ?? CONFIG.HEARTH.TARGET_MIN;
      this.maxTarget = opts.maxTarget ?? CONFIG.HEARTH.TARGET_MAX;
      this.coolingRate = opts.coolingRate ?? CONFIG.HEARTH.COOLING_RATE;
      this.linkedHearthIds = opts.linkedHearthIds || [];

      this.x = CONFIG.GRID_OFFSET_X + (this.col + 0.5) * CONFIG.TILE_SIZE;
      this.y = CONFIG.GRID_OFFSET_Y + (this.row + 0.5) * CONFIG.TILE_SIZE;

      this.temperature = this.initialTemp;
      this.pulseFlash = 0;
    }

    reset() {
      this.temperature = this.initialTemp;
      this.pulseFlash = 0;
    }

    isInTargetRange() {
      return (
        this.temperature >= this.minTarget &&
        this.temperature <= this.maxTarget
      );
    }

    /**
     * Adds heat directly to this hearth (clamped to MAX_TEMP).
     */
    applyHeat(amount) {
      this.temperature = Math.min(
        CONFIG.HEARTH.MAX_TEMP,
        this.temperature + amount
      );
      this.pulseFlash = 1;
    }

    update(dt) {
      this.temperature = Math.max(0, this.temperature - this.coolingRate * dt);
      if (this.pulseFlash > 0) {
        this.pulseFlash = Math.max(0, this.pulseFlash - dt * 2.5);
      }
    }

    draw(ctx) {
      const x = this.x;
      const y = this.y;
      const inRange = this.isInTargetRange();
      const isTooHot = this.temperature > this.maxTarget;
      const tempRatio = this.temperature / CONFIG.HEARTH.MAX_TEMP;

      // Outer stone forge basin
      ctx.fillStyle = "rgba(0, 0, 0, 0.35)";
      ctx.beginPath();
      ctx.arc(x + 2, y + 4, 24, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#263330";
      ctx.beginPath();
      ctx.arc(x, y, 24, 0, Math.PI * 2);
      ctx.fill();

      // Rim turns bright jade-gold when inside target range
      ctx.strokeStyle = inRange
        ? "#5af0b4"
        : isTooHot
          ? "#ff7b54"
          : "#8f7a4b";
      ctx.lineWidth = inRange ? 3 : 2;
      ctx.stroke();

      // Inner fire glow scaled by current temperature
      const glowRadius = 9 + tempRatio * 9 + this.pulseFlash * 3;
      const coreColor = inRange
        ? "#78f5be"
        : isTooHot
          ? "#ff6b42"
          : this.temperature > 10
            ? "#f59d42"
            : "#5c4d44";

      ctx.fillStyle = coreColor;
      ctx.beginPath();
      ctx.arc(x, y, glowRadius, 0, Math.PI * 2);
      ctx.fill();

      // Inner bright center
      if (this.temperature > 5) {
        ctx.fillStyle = inRange ? "#e8fff5" : "#ffe6a3";
        ctx.beginPath();
        ctx.arc(x, y, Math.max(4, glowRadius * 0.45), 0, Math.PI * 2);
        ctx.fill();
      }

      // Label + temperature readout above hearth
      ctx.fillStyle = "rgba(9, 19, 17, 0.86)";
      ctx.beginPath();
      ctx.roundRect(x - 30, y - 45, 60, 18, 5);
      ctx.fill();
      ctx.strokeStyle = inRange ? "#5af0b4" : "#3a6659";
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.fillStyle = inRange ? "#9effd9" : isTooHot ? "#ffad94" : "#e8f3ee";
      ctx.font = '700 11px "Segoe UI", system-ui, sans-serif';
      ctx.textAlign = "center";
      ctx.fillText(`${this.label}: ${Math.round(this.temperature)}°`, x, y - 32);

      // Temperature gauge with target range band below hearth
      const barW = 52;
      const barH = 7;
      const bx = x - barW / 2;
      const by = y + 26;

      ctx.fillStyle = "#0a1613";
      ctx.fillRect(bx, by, barW, barH);

      // Target range band (65°..85°)
      const minX = bx + (this.minTarget / CONFIG.HEARTH.MAX_TEMP) * barW;
      const maxX = bx + (this.maxTarget / CONFIG.HEARTH.MAX_TEMP) * barW;
      ctx.fillStyle = "rgba(90, 240, 180, 0.35)";
      ctx.fillRect(minX, by, maxX - minX, barH);

      // Current temperature fill
      ctx.fillStyle = inRange ? "#5af0b4" : isTooHot ? "#ff6b42" : "#f5a542";
      ctx.fillRect(bx, by + 1, barW * tempRatio, barH - 2);

      // Target markers
      ctx.strokeStyle = "#9effd9";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(minX, by - 1);
      ctx.lineTo(minX, by + barH + 1);
      ctx.moveTo(maxX, by - 1);
      ctx.lineTo(maxX, by + barH + 1);
      ctx.stroke();
    }
  }

  return Hearth;
})();
