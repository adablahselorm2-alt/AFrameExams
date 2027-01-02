// Connects the HUD controls, facility drawer, mobile menu/joystick, and auto-tour
(function () {
  "use strict";

  const startTime = performance.now();
  let tourTimer = null;
  let tourIndex = 0;
  let toastTimer = null;
  let currentViewId = "entrance";

  function $(sel) {
    return document.querySelector(sel);
  }

  window.showToast = function (msg) {
    const el = $("#toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("visible"), 2200);
  };

  window.setHoverLabel = function (text) {
    const el = $("#hover-tooltip");
    if (!el) return;
    if (text) {
      el.textContent = text;
      el.classList.add("visible");
    } else {
      el.classList.remove("visible");
    }
  };

  window.updateTimeButtons = function (mode) {
    document.querySelectorAll("[data-time]").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.time === mode);
    });
  };

  function getRigCtrl() {
    const rig = $("#rig");
    return rig && rig.components["camera-rig-ctrl"];
  }

  function getDayNight() {
    const scene = $("a-scene");
    return scene && scene.components["day-night-cycle"];
  }

  function goToView(viewId, openInfo) {
    const vp = window.RESORT_DATA.viewpoints.find((v) => v.id === viewId);
    if (!vp) return;
    currentViewId = viewId;
    window.setHoverLabel("");
    const tc = $("#top-controls");
    const mb = $("#btn-mobile-menu");
    if (tc) tc.classList.remove("mobile-open");
    if (mb) { mb.classList.remove("active"); mb.setAttribute("aria-expanded", "false"); }
    const ctrl = getRigCtrl();
    // Pass null duration so camera-rig-ctrl uses distance-scaled quintic swoop timing
    if (ctrl) ctrl.moveTo(vp.pos, vp.rot, null);

    // Center the active dock button cleanly inside horizontal mobile scroll strip
    document.querySelectorAll(".dock-btn[data-view]").forEach((b) => {
      const isAct = b.dataset.view === viewId;
      b.classList.toggle("active", isAct);
      if (isAct && b.scrollIntoView) {
        try {
          b.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
        } catch (_) {}
      }
    });
    if (openInfo && vp.infoId) {
      window.openFacilityPanel(vp.infoId);
    } else if (openInfo && !vp.infoId) {
      closeFacilityPanel();
    }
    if (window.playResortChime) window.playResortChime(520);
  }

  window.openFacilityPanel = function (facilityId) {
    const f = window.RESORT_DATA.facilities[facilityId];
    const panel = $("#info-panel");
    if (!f || !panel) return;

    $("#panel-badge").textContent = f.badge;
    $("#panel-title").textContent = f.title;
    $("#panel-subtitle").textContent = f.subtitle;
    $("#panel-desc").textContent = f.description;
    $("#panel-hours").textContent = f.hours;
    $("#panel-rate").textContent = f.rate;

    const ul = $("#panel-amenities");
    ul.innerHTML = "";
    f.amenities.forEach((a) => {
      const li = document.createElement("li");
      li.textContent = a;
      ul.appendChild(li);
    });

    const actWrap = $("#panel-actions");
    actWrap.innerHTML = "";
    (f.actions || []).forEach((act) => {
      const btn = document.createElement("button");
      btn.className = "action-btn";
      btn.textContent = act.label;
      btn.addEventListener("click", () => {
        if (act.type === "door") {
          const d = document.getElementById(act.target);
          if (d && d.components["sliding-door"]) d.components["sliding-door"].toggle();
        } else if (act.type === "fan") {
          const fan = document.getElementById(act.target);
          if (fan && fan.components["ceiling-fan"]) fan.components["ceiling-fan"].cycleSpeed();
          if (act.target === "fan-bistro-1") {
            const f2 = document.getElementById("fan-bistro-2");
            if (f2 && f2.components["ceiling-fan"]) f2.components["ceiling-fan"].cycleSpeed();
          }
        } else if (act.type === "slide") {
          const scr = document.getElementById(act.target);
          if (scr && scr.components["slide-cycler"]) scr.components["slide-cycler"].nextSlide();
        } else if (act.type === "view") {
          goToView(act.target, false);
        } else if (act.type === "pos") {
          const ctrl = getRigCtrl();
          if (ctrl) ctrl.moveTo(act.pos, act.rot, null);
        } else if (act.type === "time") {
          const dn = getDayNight();
          if (dn) dn.setMode(act.target);
        }
      });
      actWrap.appendChild(btn);
    });

    panel.classList.add("open");
    const hud = $("#hud");
    if (hud) hud.classList.add("panel-open");
  };

  function closeFacilityPanel() {
    const panel = $("#info-panel");
    if (panel) panel.classList.remove("open");
    const hud = $("#hud");
    if (hud) hud.classList.remove("panel-open");
  }

  function buildNavDock() {
    const dock = $("#nav-dock");
    if (!dock) return;
    dock.innerHTML = "";
    window.RESORT_DATA.viewpoints.forEach((vp) => {
      const btn = document.createElement("button");
      btn.className = "dock-btn" + (vp.id === currentViewId ? " active" : "");
      btn.dataset.view = vp.id;
      btn.textContent = vp.label;
      btn.addEventListener("click", () => {
        stopTour();
        goToView(vp.id, true);
      });
      dock.appendChild(btn);
    });

    const sep = document.createElement("div");
    sep.className = "dock-sep";
    dock.appendChild(sep);

    const tourBtn = document.createElement("button");
    tourBtn.id = "btn-tour";
    tourBtn.className = "dock-btn";
    tourBtn.textContent = "Auto Tour";
    tourBtn.addEventListener("click", toggleTour);
    dock.appendChild(tourBtn);
  }

  function toggleTour() {
    if (tourTimer) {
      stopTour();
      window.showToast("Guided Tour Paused");
    } else {
      const btn = $("#btn-tour");
      if (btn) btn.classList.add("active");
      const order = ["entrance", "reception", "pool", "chalet", "restaurant", "garden", "conference", "aerial"];
      tourIndex = Math.max(0, order.indexOf(currentViewId));
      window.showToast("Guided Tour Started — Click any zone to exit");
      tourTimer = setInterval(() => {
        tourIndex = (tourIndex + 1) % order.length;
        goToView(order[tourIndex], true);
      }, 6500);
    }
  }

  function stopTour() {
    if (tourTimer) {
      clearInterval(tourTimer);
      tourTimer = null;
      const btn = $("#btn-tour");
      if (btn) btn.classList.remove("active");
    }
  }

  function wireControls() {
    $("#panel-close").addEventListener("click", closeFacilityPanel);

    document.querySelectorAll("[data-time]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const dn = getDayNight();
        if (dn) dn.setMode(btn.dataset.time);
        window.showToast(`Lighting: ${btn.textContent}`);
      });
    });

    const audioBtn = $("#btn-audio");
    audioBtn.addEventListener("click", () => {
      const on = window.toggleResortAudio();
      audioBtn.classList.toggle("active", on);
      audioBtn.textContent = on ? "Sound: On" : "Sound: Off";
      window.showToast(on ? "Ambient Resort Audio Enabled" : "Ambient Audio Muted");
    });

    const statsBtn = $("#btn-stats");
    statsBtn.addEventListener("click", () => {
      const el = $("#perf-stats");
      const open = el.classList.toggle("visible");
      statsBtn.classList.toggle("active", open);
    });

    const hudBtn = $("#btn-hud");
    hudBtn.addEventListener("click", () => {
      const min = $("#hud").classList.toggle("minimal");
      hudBtn.textContent = min ? "Show UI" : "Hide UI";
      const tc = $("#top-controls");
      if (tc) tc.classList.remove("mobile-open");
    });

    // Mobile collapsible top-controls drawer
    const mobileMenuBtn = $("#btn-mobile-menu");
    const topControls = $("#top-controls");
    if (mobileMenuBtn && topControls) {
      mobileMenuBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        const isOpen = topControls.classList.toggle("mobile-open");
        mobileMenuBtn.setAttribute("aria-expanded", String(isOpen));
        mobileMenuBtn.classList.toggle("active", isOpen);
      });
      document.addEventListener("click", (e) => {
        if (!topControls.contains(e.target) && e.target !== mobileMenuBtn) {
          topControls.classList.remove("mobile-open");
          mobileMenuBtn.setAttribute("aria-expanded", "false");
          mobileMenuBtn.classList.remove("active");
        }
      });
    }

    // Wire mobile virtual touch joystick (pointerId multi-touch safe)
    const joyPad = $("#touch-joystick");
    const joyKnob = $("#joystick-knob");
    if (joyPad && joyKnob) {
      let activeId = null;
      const maxR = 26;

      const updateStick = (clientX, clientY) => {
        const rect = joyPad.getBoundingClientRect();
        const cx = rect.left + rect.width * 0.5;
        const cy = rect.top + rect.height * 0.5;
        let dx = clientX - cx;
        let dy = clientY - cy;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist > maxR) {
          dx = (dx / dist) * maxR;
          dy = (dy / dist) * maxR;
        }
        joyKnob.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`;
        const ctrl = getRigCtrl();
        if (ctrl) ctrl.setJoystick(dx / maxR, dy / maxR);
      };

      const resetStick = () => {
        activeId = null;
        joyPad.classList.remove("active");
        joyKnob.style.transform = "translate(0px, 0px)";
        const ctrl = getRigCtrl();
        if (ctrl) ctrl.setJoystick(0, 0);
      };

      joyPad.addEventListener("pointerdown", (e) => {
        if (activeId !== null) return;
        activeId = e.pointerId;
        if (joyPad.setPointerCapture) {
          try { joyPad.setPointerCapture(activeId); } catch (_) {}
        }
        joyPad.classList.add("active");
        updateStick(e.clientX, e.clientY);
        e.preventDefault();
        e.stopPropagation();
      });

      joyPad.addEventListener("pointermove", (e) => {
        if (e.pointerId !== activeId) return;
        updateStick(e.clientX, e.clientY);
        e.preventDefault();
      });

      joyPad.addEventListener("pointerup", (e) => {
        if (e.pointerId === activeId) resetStick();
      });
      joyPad.addEventListener("pointercancel", (e) => {
        if (e.pointerId === activeId) resetStick();
      });
    }

    // Keyboard shortcuts
    window.addEventListener("keydown", (e) => {
      if (e.target && (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA")) return;
      const k = e.key.toLowerCase();
      const idx = parseInt(k, 10);
      if (idx >= 1 && idx <= window.RESORT_DATA.viewpoints.length) {
        stopTour();
        goToView(window.RESORT_DATA.viewpoints[idx - 1].id, true);
      } else if (k === "n") {
        const order = ["day", "sunset", "night", "auto"];
        const dn = getDayNight();
        if (dn) {
          const next = order[(order.indexOf(dn.data.mode) + 1) % order.length];
          dn.setMode(next);
          window.showToast(`Lighting: ${next.charAt(0).toUpperCase() + next.slice(1)}`);
        }
      } else if (k === "m") {
        audioBtn.click();
      } else if (k === "h") {
        hudBtn.click();
      } else if (k === "p") {
        statsBtn.click();
      } else if (k === "e") {
        // Toggle nearest sliding door
        const rig = $("#rig");
        if (!rig) return;
        const rp = new THREE.Vector3();
        rig.object3D.getWorldPosition(rp);
        let best = null, bestD = 9;
        document.querySelectorAll("[sliding-door]").forEach((d) => {
          const wp = new THREE.Vector3();
          d.object3D.getWorldPosition(wp);
          const dist = rp.distanceTo(wp);
          if (dist < bestD) { bestD = dist; best = d; }
        });
        if (best) best.components["sliding-door"].toggle();
      }
    });
  }

  function finishLoading() {
    const loader = $("#loader");
    const bar = $("#loader-bar");
    const status = $("#loader-status");
    if (!loader || loader.classList.contains("hidden")) return;
    const elapsed = ((performance.now() - startTime) / 1000).toFixed(2);
    window.RESORT_LOAD_TIME = elapsed;
    if (bar) bar.style.width = "100%";
    if (status) status.textContent = `Ready in ${elapsed}s · Optimized WebXR Scene`;
    setTimeout(() => loader.classList.add("hidden"), 280);
  }

  document.addEventListener("DOMContentLoaded", () => {
    const bar = $("#loader-bar");
    const status = $("#loader-status");
    if (bar) bar.style.width = "40%";
    if (status) status.textContent = "Building resort architecture & 3D models…";

    // Build all resort entities cleanly before scene finishes rendering
    window.buildResortWorld();
    buildNavDock();
    wireControls();

    const assets = $("a-assets");
    if (assets) {
      let loadedCount = 0;
      const items = assets.querySelectorAll("img, a-asset-item");
      const total = Math.max(1, items.length);
      items.forEach((it) => {
        const bump = () => {
          loadedCount++;
          const pct = Math.min(96, 40 + Math.round((loadedCount / total) * 56));
          if (bar) bar.style.width = `${pct}%`;
        };
        it.addEventListener("load", bump, { once: true });
        it.addEventListener("loaded", bump, { once: true });
      });
      assets.addEventListener("loaded", () => {
        if (status) status.textContent = "Initializing lighting & shaders…";
      });
    }

    const scene = $("a-scene");
    if (scene) {
      scene.addEventListener("loaded", () => {
        setTimeout(finishLoading, 180);
      });
      // Safety fallback so slow local assets never trap the user
      setTimeout(finishLoading, 4500);
    }
  });
})();
