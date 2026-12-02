/* ==========================================================================
   Jade Bellows — Keyboard & Touch Input Handler (Phase 1)
   ========================================================================== */

window.JadeBellows = window.JadeBellows || {};

window.JadeBellows.Input = (function () {
  const activeKeys = new Set();
  const touchDirs = {
    up: false,
    down: false,
    left: false,
    right: false,
  };
  let interactQueued = false;
  let restartQueued = false;

  const PREVENT_SCROLL_KEYS = new Set([
    "ArrowUp",
    "ArrowDown",
    "ArrowLeft",
    "ArrowRight",
    "Space",
  ]);

  function onKeyDown(event) {
    if (PREVENT_SCROLL_KEYS.has(event.code)) {
      event.preventDefault();
    }
    if (!event.repeat) {
      if (event.code === "Space" || event.code === "KeyE") {
        interactQueued = true;
      } else if (event.code === "KeyR") {
        restartQueued = true;
      }
    }
    activeKeys.add(event.code);
  }

  function onKeyUp(event) {
    activeKeys.delete(event.code);
  }

  function clearAll() {
    activeKeys.clear();
    touchDirs.up = false;
    touchDirs.down = false;
    touchDirs.left = false;
    touchDirs.right = false;
    document.querySelectorAll(".dpad-btn.active").forEach((btn) => {
      btn.classList.remove("active");
    });
  }

  function bindTouchButtons() {
    const buttons = document.querySelectorAll(".dpad-btn[data-dir]");
    buttons.forEach((btn) => {
      const dir = btn.dataset.dir;

      const press = (event) => {
        event.preventDefault();
        touchDirs[dir] = true;
        btn.classList.add("active");
      };

      const release = (event) => {
        event.preventDefault();
        touchDirs[dir] = false;
        btn.classList.remove("active");
      };

      btn.addEventListener("pointerdown", press);
      btn.addEventListener("pointerup", release);
      btn.addEventListener("pointercancel", release);
      btn.addEventListener("pointerleave", release);
    });

    const interactBtn = document.getElementById("btn-interact");
    if (interactBtn) {
      interactBtn.addEventListener("pointerdown", (event) => {
        event.preventDefault();
        interactQueued = true;
      });
    }

    const restartBtn = document.getElementById("btn-restart");
    if (restartBtn) {
      restartBtn.addEventListener("pointerdown", (event) => {
        event.preventDefault();
        restartQueued = true;
      });
    }
  }

  function init() {
    window.addEventListener("keydown", onKeyDown, { passive: false });
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("blur", clearAll);
    bindTouchButtons();
  }

  /**
   * Returns a normalized 2D movement vector { x, y } based on WASD, Arrow keys, or touch D-pad.
   */
  function getMoveVector() {
    let x = 0;
    let y = 0;

    if (activeKeys.has("KeyW") || activeKeys.has("ArrowUp") || touchDirs.up) {
      y -= 1;
    }
    if (activeKeys.has("KeyS") || activeKeys.has("ArrowDown") || touchDirs.down) {
      y += 1;
    }
    if (activeKeys.has("KeyA") || activeKeys.has("ArrowLeft") || touchDirs.left) {
      x -= 1;
    }
    if (activeKeys.has("KeyD") || activeKeys.has("ArrowRight") || touchDirs.right) {
      x += 1;
    }

    // Normalize diagonal movement so speed stays consistent in all 8 directions
    const length = Math.hypot(x, y);
    if (length > 0) {
      x /= length;
      y /= length;
    }

    return { x, y };
  }

  function consumeInteract() {
    if (!interactQueued) {
      return false;
    }
    interactQueued = false;
    return true;
  }

  function consumeRestart() {
    if (!restartQueued) {
      return false;
    }
    restartQueued = false;
    return true;
  }

  return {
    init,
    getMoveVector,
    consumeInteract,
    consumeRestart,
  };
})();
