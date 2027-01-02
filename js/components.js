/**
 * Adablah's Beach Resort — Custom A-Frame ECS Components
 * Demonstrates idiomatic Entity-Component-System (ECS) architecture:
 *   - resort-water        : Scrolling caustic texture + subtle ripple motion
 *   - fountain-jets       : Lightweight parabolic water arcs + expanding splash rings
 *   - sliding-door        : Interactive click + proximity auto-sliding double glass doors
 *   - ceiling-fan         : Rotating ceiling fan with click-to-cycle speed
 *   - wind-sway           : Organic breeze animation for palms, curtains & flags
 *   - koi-swim            : Smooth elliptical swimming path + yaw orientation for koi fish
 *   - butterfly-flutter   : Gentle fluttering garden butterflies
 *   - cloud-drift         : Soft atmospheric drifting cloud deck
 *   - steam-wisp          : Rising wisps above bistro buffet/coffee station
 *   - slide-cycler        : Clickable conference projection screen
 *   - interactive-spot    : Hover/click raycast feedback + info panel trigger
 *   - day-night-cycle     : Dynamic sky, sun/moon arc, fog, lighting & night-lamp controller
 *   - camera-rig-ctrl     : Smooth viewpoint transitions + soft boundary clamping
 *   - resort-audio        : Zero-asset Web Audio API ambient breeze/fountain/chime
 *   - perf-hud            : Lightweight FPS / draw call / triangle monitor
 */
(function () {
  "use strict";

  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const lerp = (a, b, t) => a + (b - a) * t;

  function lerpColor(hexA, hexB, t) {
    const a = new THREE.Color(hexA);
    const b = new THREE.Color(hexB);
    return a.lerp(b, clamp(t, 0, 1));
  }

  /* =========================================================
     1. resort-water — Scrolling caustics & gentle surface shimmer
     ========================================================= */
  AFRAME.registerComponent("resort-water", {
    schema: {
      speedX: { type: "number", default: 0.035 },
      speedY: { type: "number", default: 0.022 },
      amplitude: { type: "number", default: 0.022 },
      freq: { type: "number", default: 1.8 }
    },
    init: function () {
      this.baseY = this.el.object3D.position.y;
      this.phase = Math.random() * Math.PI * 2;
      this.tex = null;
      this.el.addEventListener("materialtextureloaded", () => {
        this.grabTexture();
      });
      setTimeout(() => this.grabTexture(), 200);
    },
    grabTexture: function () {
      const mesh = this.el.getObject3D("mesh");
      if (mesh && mesh.material && mesh.material.map) {
        this.tex = mesh.material.map;
        this.tex.wrapS = THREE.RepeatWrapping;
        this.tex.wrapT = THREE.RepeatWrapping;
      }
    },
    tick: function (time, delta) {
      const dt = Math.min(delta || 16, 50) / 1000;
      if (this.tex) {
        this.tex.offset.x = (this.tex.offset.x + this.data.speedX * dt) % 1;
        this.tex.offset.y = (this.tex.offset.y + this.data.speedY * dt) % 1;
      }
      const s = time * 0.001 * this.data.freq + this.phase;
      this.el.object3D.position.y = this.baseY + Math.sin(s) * this.data.amplitude;
    }
  });

  /* =========================================================
     2. fountain-jets — Pooled parabolic water droplets & ripples
     ========================================================= */
  AFRAME.registerComponent("fountain-jets", {
    schema: {
      jets: { type: "int", default: 10 },
      dropletsPerJet: { type: "int", default: 3 },
      radius: { type: "number", default: 1.65 },
      height: { type: "number", default: 2.85 }
    },
    init: function () {
      this.droplets = [];
      const dropGeo = new THREE.SphereGeometry(0.055, 6, 5);
      const dropMat = new THREE.MeshBasicMaterial({
        color: 0xdff8ff,
        transparent: true,
        opacity: 0.78
      });

      const group = new THREE.Group();
      // Top vertical plume droplets
      for (let i = 0; i < 6; i++) {
        const m = new THREE.Mesh(dropGeo, dropMat);
        group.add(m);
        this.droplets.push({ mesh: m, mode: "plume", t: i / 6, angle: (i / 6) * Math.PI * 2 });
      }
      // Radial arched jets from upper tier into lower basin
      for (let j = 0; j < this.data.jets; j++) {
        const angle = (j / this.data.jets) * Math.PI * 2;
        for (let d = 0; d < this.data.dropletsPerJet; d++) {
          const m = new THREE.Mesh(dropGeo, dropMat);
          group.add(m);
          this.droplets.push({
            mesh: m,
            mode: "arc",
            t: d / this.data.dropletsPerJet,
            angle: angle
          });
        }
      }
      // Expanding splash rings in lower basin
      this.rings = [];
      const ringGeo = new THREE.RingGeometry(0.28, 0.34, 24);
      ringGeo.rotateX(-Math.PI / 2);
      for (let r = 0; r < 2; r++) {
        const rm = new THREE.Mesh(
          ringGeo,
          new THREE.MeshBasicMaterial({
            color: 0xe6fbff,
            transparent: true,
            opacity: 0.5,
            side: THREE.DoubleSide
          })
        );
        rm.position.y = 0.66;
        group.add(rm);
        this.rings.push({ mesh: rm, t: r * 0.5 });
      }
      this.el.setObject3D("fountain-fx", group);
    },
    tick: function (time, delta) {
      const dt = Math.min(delta || 16, 50) / 1000;
      const maxR = this.data.radius;
      const topY = this.data.height;
      for (let i = 0; i < this.droplets.length; i++) {
        const d = this.droplets[i];
        d.t = (d.t + dt * (d.mode === "plume" ? 1.05 : 0.88)) % 1.0;
        const u = d.t;
        if (d.mode === "plume") {
          const r = 0.08 + u * 0.55;
          const y = topY + Math.sin(u * Math.PI) * 0.82 - u * 0.62;
          d.mesh.position.set(Math.cos(d.angle) * r, y, Math.sin(d.angle) * r);
          const sc = 0.7 + Math.sin(u * Math.PI) * 0.55;
          d.mesh.scale.setScalar(sc);
        } else {
          const r = 0.25 + u * (maxR - 0.15);
          const y = 2.24 + 0.55 * u - 2.18 * u * u;
          d.mesh.position.set(Math.cos(d.angle) * r, y, Math.sin(d.angle) * r);
          const sc = 0.65 + Math.sin(u * Math.PI) * 0.5;
          d.mesh.scale.setScalar(sc);
        }
      }
      for (let i = 0; i < this.rings.length; i++) {
        const rg = this.rings[i];
        rg.t = (rg.t + dt * 0.55) % 1.0;
        const sc = 1.0 + rg.t * 4.8;
        rg.mesh.scale.set(sc, 1, sc);
        rg.mesh.material.opacity = (1.0 - rg.t) * 0.45;
      }
    },
    remove: function () {
      this.el.removeObject3D("fountain-fx");
    }
  });

  /* =========================================================
     3. sliding-door — Click + proximity animated double doors
     ========================================================= */
  AFRAME.registerComponent("sliding-door", {
    schema: {
      slideDistance: { type: "number", default: 1.05 },
      axis: { type: "string", default: "x" },
      open: { type: "boolean", default: false },
      autoDistance: { type: "number", default: 4.4 },
      label: { type: "string", default: "Glass Door" }
    },
    init: function () {
      this.leftLeaf = this.el.querySelector(".door-left");
      this.rightLeaf = this.el.querySelector(".door-right");
      this.progress = this.data.open ? 1 : 0;
      this.target = this.data.open ? 1 : 0;
      this.manualHold = false;
      this.manualTimer = 0;
      this.worldPos = new THREE.Vector3();
      this.camPos = new THREE.Vector3();
      this.lastCheck = 0;

      this.el.addEventListener("click", (evt) => {
        if (evt.stopPropagation) evt.stopPropagation();
        this.toggle();
      });
    },
    toggle: function () {
      this.target = this.target > 0.5 ? 0 : 1;
      this.manualHold = true;
      this.manualTimer = 7.0;
      if (window.playResortChime) window.playResortChime(this.target > 0.5 ? 620 : 440);
      if (window.showToast) {
        window.showToast(`${this.data.label}: ${this.target > 0.5 ? "Opening" : "Closing"}`);
      }
    },
    tick: function (time, delta) {
      const dt = Math.min(delta || 16, 50) / 1000;
      if (this.manualHold) {
        this.manualTimer -= dt;
        if (this.manualTimer <= 0) this.manualHold = false;
      } else if (time - this.lastCheck > 180) {
        this.lastCheck = time;
        const rig = document.querySelector("#rig");
        if (rig) {
          this.el.object3D.getWorldPosition(this.worldPos);
          rig.object3D.getWorldPosition(this.camPos);
          const dx = this.worldPos.x - this.camPos.x;
          const dz = this.worldPos.z - this.camPos.z;
          const dist = Math.sqrt(dx * dx + dz * dz);
          if (dist < this.data.autoDistance) {
            this.target = 1;
          } else if (dist > this.data.autoDistance + 1.4) {
            this.target = 0;
          }
        }
      }

      if (Math.abs(this.progress - this.target) > 0.002) {
        this.progress = lerp(this.progress, this.target, clamp(dt * 4.5, 0, 1));
        const shift = this.progress * this.data.slideDistance;
        if (this.leftLeaf && this.rightLeaf) {
          const baseL = parseFloat(this.leftLeaf.dataset.baseOffset || "-0.58");
          const baseR = parseFloat(this.rightLeaf.dataset.baseOffset || "0.58");
          if (this.data.axis === "z") {
            this.leftLeaf.object3D.position.z = baseL - shift;
            this.rightLeaf.object3D.position.z = baseR + shift;
          } else {
            this.leftLeaf.object3D.position.x = baseL - shift;
            this.rightLeaf.object3D.position.x = baseR + shift;
          }
        }
      }
    }
  });

  /* =========================================================
     4. ceiling-fan — Smooth rotating fan with speed toggle
     ========================================================= */
  AFRAME.registerComponent("ceiling-fan", {
    schema: {
      speed: { type: "number", default: 210 } // deg/sec
    },
    init: function () {
      this.speeds = [0, 110, 220, 360];
      this.speedIndex = 2;
      this.curSpeed = this.data.speed;
      this.el.addEventListener("click", (evt) => {
        if (evt.stopPropagation) evt.stopPropagation();
        this.cycleSpeed();
      });
    },
    cycleSpeed: function () {
      this.speedIndex = (this.speedIndex + 1) % this.speeds.length;
      const labels = ["Off", "Low", "Medium", "High"];
      if (window.playResortChime) window.playResortChime(500 + this.speedIndex * 80);
      if (window.showToast) window.showToast(`Ceiling Fan: ${labels[this.speedIndex]}`);
    },
    tick: function (time, delta) {
      const dt = Math.min(delta || 16, 50) / 1000;
      const target = this.speeds[this.speedIndex];
      this.curSpeed = lerp(this.curSpeed, target, clamp(dt * 3.0, 0, 1));
      if (this.curSpeed > 0.5) {
        this.el.object3D.rotation.y += (this.curSpeed * Math.PI / 180) * dt;
      }
    }
  });

  /* =========================================================
     5. wind-sway — Organic tropical breeze sway
     ========================================================= */
  AFRAME.registerComponent("wind-sway", {
    schema: {
      amp: { type: "number", default: 0.025 }, // radians
      speed: { type: "number", default: 1.05 },
      axis: { type: "string", default: "z" }
    },
    init: function () {
      this.phase = Math.random() * Math.PI * 2;
      this.baseX = this.el.object3D.rotation.x;
      this.baseY = this.el.object3D.rotation.y;
      this.baseZ = this.el.object3D.rotation.z;
    },
    tick: function (time) {
      const t = time * 0.001 * this.data.speed + this.phase;
      const w = Math.sin(t) * this.data.amp + Math.sin(t * 2.17) * this.data.amp * 0.35;
      if (this.data.axis === "x") {
        this.el.object3D.rotation.x = this.baseX + w;
      } else if (this.data.axis === "y") {
        this.el.object3D.rotation.y = this.baseY + w;
      } else if (this.data.axis === "both") {
        this.el.object3D.rotation.z = this.baseZ + w;
        this.el.object3D.rotation.x = this.baseX + w * 0.6;
      } else {
        this.el.object3D.rotation.z = this.baseZ + w;
      }
    }
  });

  /* =========================================================
     6. koi-swim — Graceful elliptical pond swimming animation
     ========================================================= */
  AFRAME.registerComponent("koi-swim", {
    schema: {
      rx: { type: "number", default: 2.2 },
      rz: { type: "number", default: 1.3 },
      speed: { type: "number", default: 0.48 },
      phase: { type: "number", default: 0.0 },
      dir: { type: "number", default: 1 }
    },
    init: function () {
      this.baseY = this.el.object3D.position.y;
    },
    tick: function (time) {
      const t = time * 0.001 * this.data.speed * this.data.dir + this.data.phase;
      const x = Math.cos(t) * this.data.rx;
      const z = Math.sin(t) * this.data.rz;
      const dx = -Math.sin(t) * this.data.rx * this.data.dir;
      const dz = Math.cos(t) * this.data.rz * this.data.dir;
      this.el.object3D.position.x = x;
      this.el.object3D.position.z = z;
      this.el.object3D.position.y = this.baseY + Math.sin(t * 2.4) * 0.015;
      this.el.object3D.rotation.y = Math.atan2(dx, dz) + Math.sin(time * 0.008 + this.data.phase) * 0.08;
    }
  });

  /* =========================================================
     7. butterfly-flutter — Floating garden butterflies
     ========================================================= */
  AFRAME.registerComponent("butterfly-flutter", {
    schema: {
      radius: { type: "number", default: 2.6 },
      speed: { type: "number", default: 0.6 },
      phase: { type: "number", default: 0 }
    },
    init: function () {
      this.origin = this.el.object3D.position.clone();
      this.wings = this.el.querySelectorAll(".wing");
    },
    tick: function (time) {
      const t = time * 0.001 * this.data.speed + this.data.phase;
      const x = this.origin.x + Math.sin(t) * this.data.radius;
      const z = this.origin.z + Math.sin(t * 2.0) * (this.data.radius * 0.52);
      const y = this.origin.y + Math.sin(t * 3.1) * 0.28;
      this.el.object3D.position.set(x, y, z);
      this.el.object3D.rotation.y = Math.atan2(Math.cos(t), Math.cos(t * 2.0) * 1.04);
      const flap = Math.sin(time * 0.022 + this.data.phase) * 0.85;
      if (this.wings.length >= 2) {
        this.wings[0].object3D.rotation.z = flap;
        this.wings[1].object3D.rotation.z = -flap;
      }
    }
  });

  /* =========================================================
     8. cloud-drift — Atmospheric slowly drifting clouds
     ========================================================= */
  AFRAME.registerComponent("cloud-drift", {
    schema: {
      speed: { type: "number", default: 0.55 },
      bounds: { type: "number", default: 78 }
    },
    tick: function (time, delta) {
      const dt = Math.min(delta || 16, 60) / 1000;
      const p = this.el.object3D.position;
      p.x += this.data.speed * dt;
      if (p.x > this.data.bounds) p.x = -this.data.bounds;
    }
  });

  /* =========================================================
     9. steam-wisp — Subtle rising buffet/coffee steam
     ========================================================= */
  AFRAME.registerComponent("steam-wisp", {
    init: function () {
      this.wisps = [];
      const geo = new THREE.SphereGeometry(0.08, 6, 5);
      const g = new THREE.Group();
      for (let i = 0; i < 4; i++) {
        const mat = new THREE.MeshBasicMaterial({
          color: 0xffffff,
          transparent: true,
          opacity: 0.28,
          depthWrite: false
        });
        const m = new THREE.Mesh(geo, mat);
        g.add(m);
        this.wisps.push({ mesh: m, t: i * 0.25 });
      }
      this.el.setObject3D("steam", g);
    },
    tick: function (time, delta) {
      const dt = Math.min(delta || 16, 50) / 1000;
      for (const w of this.wisps) {
        w.t = (w.t + dt * 0.42) % 1.0;
        const u = w.t;
        w.mesh.position.set(
          Math.sin(u * 6 + time * 0.001) * 0.07,
          u * 0.85,
          Math.cos(u * 5 + time * 0.001) * 0.06
        );
        w.mesh.scale.setScalar(0.55 + u * 1.45);
        w.mesh.material.opacity = (1.0 - u) * 0.28;
      }
    }
  });

  /* =========================================================
     10. slide-cycler — Conference Centre presentation screen
     ========================================================= */
  AFRAME.registerComponent("slide-cycler", {
    init: function () {
      this.slides = ["#tex-slide-1", "#tex-slide-2", "#tex-slide-3"];
      this.index = 0;
      this.el.addEventListener("click", (evt) => {
        if (evt.stopPropagation) evt.stopPropagation();
        this.nextSlide();
      });
    },
    nextSlide: function () {
      this.index = (this.index + 1) % this.slides.length;
      this.el.setAttribute("material", "src", this.slides[this.index]);
      if (window.playResortChime) window.playResortChime(740);
      if (window.showToast) window.showToast(`Presentation Slide ${this.index + 1} / ${this.slides.length}`);
    }
  });

  /* =========================================================
     11. interactive-spot — Unified hover highlight & info trigger
     ========================================================= */
  AFRAME.registerComponent("interactive-spot", {
    schema: {
      facility: { type: "string", default: "" },
      title: { type: "string", default: "Explore" }
    },
    init: function () {
      this.baseScale = this.el.object3D.scale.clone();
      this.hovered = false;

      this.el.addEventListener("mouseenter", () => {
        this.hovered = true;
        this.el.object3D.scale.set(
          this.baseScale.x * 1.12,
          this.baseScale.y * 1.12,
          this.baseScale.z * 1.12
        );
        if (window.setHoverLabel) window.setHoverLabel(this.data.title);
      });
      this.el.addEventListener("mouseleave", () => {
        this.hovered = false;
        this.el.object3D.scale.copy(this.baseScale);
        if (window.setHoverLabel) window.setHoverLabel("");
      });
      this.el.addEventListener("click", (evt) => {
        if (evt.stopPropagation) evt.stopPropagation();
        if (window.playResortChime) window.playResortChime(580);
        if (this.data.facility && window.openFacilityPanel) {
          window.openFacilityPanel(this.data.facility);
        }
      });
    }
  });

  /* =========================================================
     12. beacon-float — Gentle floating pulse for info markers
     ========================================================= */
  AFRAME.registerComponent("beacon-float", {
    init: function () {
      this.baseY = this.el.object3D.position.y;
      this.phase = Math.random() * Math.PI * 2;
    },
    tick: function (time) {
      const s = time * 0.0022 + this.phase;
      this.el.object3D.position.y = this.baseY + Math.sin(s) * 0.14;
      this.el.object3D.rotation.y += 0.015;
    }
  });

  /* =========================================================
     13. day-night-cycle — Full atmospheric lighting & sky system
     ========================================================= */
  AFRAME.registerComponent("day-night-cycle", {
    schema: {
      mode: { type: "string", default: "day" }, // day | sunset | night | auto
      phase: { type: "number", default: 0.28 }  // 0..1 (0.28=day, 0.52=sunset, 0.85=night)
    },
    init: function () {
      this.targetPhase = 0.28;
      this.curPhase = 0.28;
      this.auto = false;
      this.skyEl = null;
      this.sunEl = null;
      this.sunOrb = null;
      this.hemiEl = null;
      this.nightLights = [];
      this.glowMeshes = [];
      this.initialized = false;
    },
    bindSceneRefs: function () {
      this.skyEl = document.querySelector("#sky-dome");
      this.sunEl = document.querySelector("#sun-light");
      this.sunOrb = document.querySelector("#celestial-orb");
      this.hemiEl = document.querySelector("#hemi-light");
      this.nightLights = Array.from(document.querySelectorAll(".night-point-light"));
      this.glowMeshes = Array.from(document.querySelectorAll(".night-glow"));
      this.initialized = true;
      this.applyPhase(this.curPhase);
    },
    setMode: function (mode) {
      this.data.mode = mode;
      if (mode === "auto") {
        this.auto = true;
      } else {
        this.auto = false;
        if (mode === "day") this.targetPhase = 0.28;
        else if (mode === "sunset") this.targetPhase = 0.54;
        else if (mode === "night") this.targetPhase = 0.84;
      }
      if (window.updateTimeButtons) window.updateTimeButtons(mode);
    },
    applyPhase: function (p) {
      // Elevation: sin curve over full day (0.08..0.52 daytime, 0.54 sunset, 0.65..1.0 night)
      const dayAngle = p * Math.PI * 2 - Math.PI * 0.1;
      const elev = Math.sin(dayAngle); // -1..1
      const isNight = elev < -0.06;
      const nightAmt = clamp((-elev + 0.02) / 0.36, 0, 1);
      const sunsetAmt = Math.exp(-Math.pow((elev - 0.06) / 0.22, 2));

      // Sky & fog color blend (vibrant golden-coral sunset & deep romantic night!)
      let skyCol = lerpColor("#69b7e8", "#071222", nightAmt);
      skyCol = skyCol.lerp(new THREE.Color("#e86f3e"), sunsetAmt * 0.88);
      const skyHex = "#" + skyCol.getHexString();

      let fogCol = lerpColor("#b7ddf0", "#091526", nightAmt);
      fogCol = fogCol.lerp(new THREE.Color("#eb8c54"), sunsetAmt * 0.82);

      if (this.skyEl) {
        this.skyEl.setAttribute("color", skyHex);
      }
      if (this.el.object3D && this.el.sceneEl && this.el.sceneEl.object3D.fog) {
        this.el.sceneEl.object3D.fog.color.copy(fogCol);
      }

      // Sun/Moon directional light
      const r = 46;
      const lx = Math.cos(dayAngle) * r;
      const ly = Math.max(7, Math.abs(elev) * r * 0.92 + 5);
      const lz = 20 + Math.sin(dayAngle * 0.5) * 14;
      if (this.sunEl) {
        this.sunEl.object3D.position.set(lx, ly, lz);
        const sunInt = isNight
          ? lerp(0.22, 0.18, nightAmt)
          : lerp(0.65, 1.15, clamp(elev * 1.35, 0, 1));
        let sunColor = lerpColor("#fff8e6", "#7a9ee0", nightAmt);
        sunColor = sunColor.lerp(new THREE.Color("#ff8e47"), sunsetAmt * 0.92);
        this.sunEl.setAttribute("light", {
          intensity: sunInt,
          color: "#" + sunColor.getHexString()
        });
      }

      // Visible orb in sky
      if (this.sunOrb) {
        this.sunOrb.object3D.position.set(lx * 1.55, Math.max(9, elev * 48 + 14), lz * 1.4 - 44);
        const orbColor = isNight ? "#dceaff" : (sunsetAmt > 0.25 ? "#ff9248" : "#fff5cf");
        this.sunOrb.setAttribute("material", {
          color: orbColor,
          emissive: orbColor,
          emissiveIntensity: isNight ? 0.9 : 1.0
        });
      }

      // Hemisphere ambient (significantly darker at night so lamps & LEDs pop!)
      if (this.hemiEl) {
        const hInt = lerp(0.66, 0.11, nightAmt);
        let topCol = lerpColor("#d6f0ff", "#1c2d4a", nightAmt).lerp(new THREE.Color("#ffb884"), sunsetAmt * 0.55);
        let gndCol = lerpColor("#7d9470", "#0d161e", nightAmt).lerp(new THREE.Color("#5a3b30"), sunsetAmt * 0.45);
        this.hemiEl.setAttribute("light", {
          intensity: hInt,
          color: "#" + topCol.getHexString(),
          groundColor: "#" + gndCol.getHexString()
        });
      }

      // Practical night point lights (disabled during bright midday for GPU savings!)
      const lightOn = nightAmt > 0.2 || sunsetAmt > 0.35;
      const pInt = lightOn ? clamp(nightAmt * 1.55 + sunsetAmt * 0.85, 0.25, 1.65) : 0.0;
      for (let i = 0; i < this.nightLights.length; i++) {
        this.nightLights[i].setAttribute("light", "intensity", pInt);
      }

      // Emissive lamps, pool LEDs, bollards & fairy lights
      const emInt = lerp(0.22, 1.95, clamp(nightAmt + sunsetAmt * 0.72, 0, 1));
      for (let i = 0; i < this.glowMeshes.length; i++) {
        const el = this.glowMeshes[i];
        const mat = el.getAttribute("material");
        if (mat) el.setAttribute("material", "emissiveIntensity", emInt);
      }

      // Expose state for procedural audio (birds vs crickets)
      window.RESORT_NIGHT_AMOUNT = nightAmt;
    },
    tick: function (time, delta) {
      if (!this.initialized) {
        if (document.querySelector("#sky-dome")) this.bindSceneRefs();
        return;
      }
      const dt = Math.min(delta || 16, 60) / 1000;
      if (this.auto) {
        this.curPhase = (this.curPhase + dt * 0.024) % 1.0;
        this.targetPhase = this.curPhase;
        this.applyPhase(this.curPhase);
      } else {
        // Shortest circular lerp
        let diff = this.targetPhase - this.curPhase;
        if (diff > 0.5) diff -= 1.0;
        if (diff < -0.5) diff += 1.0;
        if (Math.abs(diff) > 0.001) {
          this.curPhase = (this.curPhase + diff * clamp(dt * 4.5, 0, 1) + 1.0) % 1.0;
          this.applyPhase(this.curPhase);
        }
      }
    }
  });

  /* =========================================================
     14. camera-rig-ctrl — Quintic swoop glide + damped walk + portrait FOV
     ========================================================= */
  AFRAME.registerComponent("camera-rig-ctrl", {
    schema: {
      bounds: { type: "number", default: 52 },
      walkSpeed: { type: "number", default: 9.5 }
    },
    init: function () {
      this.transitioning = false;
      this.startPos = new THREE.Vector3();
      this.endPos = new THREE.Vector3();
      this.t = 0;
      this.duration = 1.15;
      this.arcLift = 0;
      this.camEl = this.el.querySelector("a-camera");
      this.startYaw = 0;
      this.endYaw = 0;
      this.startPitch = 0;
      this.endPitch = 0;

      // Smooth damped movement state (keyboard + touch joystick)
      this.velX = 0;
      this.velZ = 0;
      this.joyX = 0;
      this.joyY = 0;
      this.keys = Object.create(null);

      // Reusable vectors to avoid GC churn
      this._fwd = new THREE.Vector3();
      this._right = new THREE.Vector3();

      this._onKeyDown = (e) => {
        if (e.target && (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA")) return;
        this.keys[e.key.toLowerCase()] = true;
      };
      this._onKeyUp = (e) => {
        this.keys[e.key.toLowerCase()] = false;
      };
      this._onBlur = () => {
        this.keys = Object.create(null);
        this.joyX = 0;
        this.joyY = 0;
      };
      this._onResize = () => this.adjustPortraitFov();

      window.addEventListener("keydown", this._onKeyDown);
      window.addEventListener("keyup", this._onKeyUp);
      window.addEventListener("blur", this._onBlur);
      window.addEventListener("resize", this._onResize);

      // Initial portrait FOV tweak after scene loads
      this.el.sceneEl.addEventListener("loaded", () => this.adjustPortraitFov());
      setTimeout(() => this.adjustPortraitFov(), 250);
    },
    remove: function () {
      window.removeEventListener("keydown", this._onKeyDown);
      window.removeEventListener("keyup", this._onKeyUp);
      window.removeEventListener("blur", this._onBlur);
      window.removeEventListener("resize", this._onResize);
    },
    adjustPortraitFov: function () {
      if (!this.camEl) return;
      const w = window.innerWidth || 1;
      const h = window.innerHeight || 1;
      const aspect = w / h;
      const fov = aspect < 1.0 ? clamp(78 + (1.0 - aspect) * 32, 78, 96) : 78;
      this.camEl.setAttribute("fov", fov.toFixed(1));
    },
    setJoystick: function (x, y) {
      this.joyX = clamp(x, -1, 1);
      this.joyY = clamp(y, -1, 1);
    },
    moveTo: function (posStr, rotStr, duration) {
      const p = posStr.trim().split(/\s+/).map(Number);
      const r = (rotStr || "0 0 0").trim().split(/\s+/).map(Number);
      this.startPos.copy(this.el.object3D.position);
      this.endPos.set(p[0], p[1], p[2]);

      // Reset momentum so arrival feels silky and grounded
      this.velX = 0;
      this.velZ = 0;

      const dist = this.startPos.distanceTo(this.endPos);
      // Distance-scaled duration for consistently calm, cinematic glide speed
      this.duration = duration || clamp(0.85 + dist * 0.022, 0.85, 1.9);
      // Gentle overhead arc on long exterior hops so camera glides smoothly above hedges/pool
      this.arcLift = dist > 14 ? clamp(dist * 0.13, 0, 4.8) : 0;
      this.t = 0;
      this.transitioning = true;

      if (this.camEl && this.camEl.components["look-controls"]) {
        const lc = this.camEl.components["look-controls"];
        this.startPitch = lc.pitchObject.rotation.x;
        this.startYaw = lc.yawObject.rotation.y;
        this.endPitch = THREE.MathUtils.degToRad(r[0] || 0);
        this.endYaw = THREE.MathUtils.degToRad(r[1] || 0);
      }
    },
    tick: function (time, delta) {
      const dt = Math.min(delta || 16, 50) / 1000;

      // Read desired horizontal input (WASD / Arrows + Touch Joystick)
      let inX = this.joyX;
      let inZ = this.joyY;
      if (this.keys.w || this.keys.arrowup) inZ -= 1;
      if (this.keys.s || this.keys.arrowdown) inZ += 1;
      if (this.keys.a || this.keys.arrowleft) inX -= 1;
      if (this.keys.d || this.keys.arrowright) inX += 1;
      const inLen = Math.sqrt(inX * inX + inZ * inZ);
      if (inLen > 1) { inX /= inLen; inZ /= inLen; }

      // Yield glide smoothly if user actively starts walking
      if (this.transitioning && inLen > 0.18) {
        this.transitioning = false;
      }

      if (this.transitioning) {
        this.t += dt / this.duration;
        const u = clamp(this.t, 0, 1);
        // Quintic smootherstep: zero velocity AND zero acceleration at start & end
        const e = u * u * u * (u * (u * 6 - 15) + 10);
        this.el.object3D.position.lerpVectors(this.startPos, this.endPos, e);
        if (this.arcLift > 0) {
          this.el.object3D.position.y += Math.sin(e * Math.PI) * this.arcLift;
        }
        if (this.camEl && this.camEl.components["look-controls"]) {
          const lc = this.camEl.components["look-controls"];
          lc.pitchObject.rotation.x = lerp(this.startPitch, this.endPitch, e);
          let dy = this.endYaw - this.startYaw;
          while (dy > Math.PI) dy -= Math.PI * 2;
          while (dy < -Math.PI) dy += Math.PI * 2;
          lc.yawObject.rotation.y = this.startYaw + dy * e;
        }
        if (u >= 1) this.transitioning = false;
      } else {
        // Compute camera-relative world movement direction (flat on XZ plane)
        let yaw = 0;
        if (this.camEl && this.camEl.components["look-controls"]) {
          yaw = this.camEl.components["look-controls"].yawObject.rotation.y;
        }
        const sinY = Math.sin(yaw);
        const cosY = Math.cos(yaw);
        const targetVX = (inX * cosY + inZ * sinY) * this.data.walkSpeed;
        const targetVZ = (-inX * sinY + inZ * cosY) * this.data.walkSpeed;

        // Smooth acceleration & gentle braking glide
        const rate = inLen > 0.05 ? 8.5 : 7.0;
        const k = 1 - Math.exp(-rate * dt);
        this.velX = lerp(this.velX, targetVX, k);
        this.velZ = lerp(this.velZ, targetVZ, k);

        if (Math.abs(this.velX) > 0.01 || Math.abs(this.velZ) > 0.01) {
          this.el.object3D.position.x += this.velX * dt;
          this.el.object3D.position.z += this.velZ * dt;
        }

        // Keep user gently inside the resort grounds
        const b = this.data.bounds;
        const pos = this.el.object3D.position;
        if (pos.x < -b) pos.x = -b;
        if (pos.x > b) pos.x = b;
        if (pos.z < -b) pos.z = -b;
        if (pos.z > b) pos.z = b;
      }
    }
  });

  /* =========================================================
     15. resort-audio — Zero-asset Web Audio ambient soundscape
     ========================================================= */
  let audioCtx = null;
  let ambientGain = null;
  let ambientActive = false;

  function ensureAudioCtx() {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      audioCtx = new AC();
    }
    if (audioCtx.state === "suspended") audioCtx.resume();
    return audioCtx;
  }

  window.playResortChime = function (freq) {
    if (!audioCtx || audioCtx.state !== "running" || !ambientActive) return;
    try {
      const osc = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      osc.type = "sine";
      osc.frequency.value = freq || 580;
      g.gain.setValueAtTime(0.055, audioCtx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.28);
      osc.connect(g);
      g.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.3);
    } catch (_) {}
  };

  window.toggleResortAudio = function () {
    const ctx = ensureAudioCtx();
    if (!ctx) return false;
    if (!ambientGain) {
      // Soft filtered white noise -> gentle tropical breeze / fountain trickle
      const bufferSize = ctx.sampleRate * 2;
      const noiseBuf = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = noiseBuf.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * 0.4;
      }
      const src = ctx.createBufferSource();
      src.buffer = noiseBuf;
      src.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = 520;

      ambientGain = ctx.createGain();
      ambientGain.gain.value = 0.0;

      src.connect(filter);
      filter.connect(ambientGain);
      ambientGain.connect(ctx.destination);
      src.start();
    }
    ambientActive = !ambientActive;
    ambientGain.gain.setTargetAtTime(ambientActive ? 0.08 : 0.0, ctx.currentTime, 0.25);
    if (ambientActive) window.playResortChime(660);
    return ambientActive;
  };

  /* =========================================================
     16. perf-hud — Lightweight live FPS / draw-call readout
     ========================================================= */
  AFRAME.registerComponent("perf-hud", {
    init: function () {
      this.frames = 0;
      this.lastTime = performance.now();
      this.elOut = document.querySelector("#perf-stats");
    },
    tick: function () {
      this.frames++;
      const now = performance.now();
      if (now - this.lastTime >= 600) {
        const fps = Math.round((this.frames * 1000) / (now - this.lastTime));
        this.frames = 0;
        this.lastTime = now;
        if (this.elOut && this.elOut.classList.contains("visible")) {
          const info = this.el.renderer && this.el.renderer.info;
          const calls = info ? info.render.calls : 0;
          const tris = info ? info.render.triangles : 0;
          const load = window.RESORT_LOAD_TIME ? `${window.RESORT_LOAD_TIME}s` : "—";
          this.elOut.innerHTML =
            `<span><b>FPS</b> ${fps}</span>` +
            `<span><b>Draw Calls</b> ${calls}</span>` +
            `<span><b>Tris</b> ${tris.toLocaleString()}</span>` +
            `<span><b>Load</b> ${load}</span>` +
            `<span><b>Assets</b> 389 KB</span>`;
        }
      }
    }
  });
})();
