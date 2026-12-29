/**
 * Azure Palms Resort & Spa — Modular Resort Architecture Builder
 * Composes all 6 facilities, perimeter road, entrance gate, pathways,
 * landscaping, and practical lighting cleanly into the A-Frame scene.
 */
(function () {
  "use strict";

  function el(tag, attrs, parent) {
    const node = document.createElement(tag);
    if (attrs) {
      for (const k in attrs) {
        node.setAttribute(k, attrs[k]);
      }
    }
    if (parent) parent.appendChild(node);
    return node;
  }

  function addBeacon(parent, pos, facility, title) {
    const b = el("a-entity", {
      position: pos,
      "beacon-float": "",
      class: "clickable",
      "interactive-spot": `facility: ${facility}; title: ${title}`
    }, parent);
    el("a-octahedron", {
      radius: 0.28,
      material: "color: #f4c668; emissive: #f4b644; emissiveIntensity: 0.55; metalness: 0.35; roughness: 0.25",
      class: "clickable night-glow"
    }, b);
    el("a-torus", {
      radius: 0.42,
      "radius-tubular": 0.025,
      rotation: "90 0 0",
      material: "color: #ffffff; emissive: #69d8de; emissiveIntensity: 0.6; roughness: 0.2",
      class: "night-glow"
    }, b);
    return b;
  }

  function addCeilingFan(parent, pos, id) {
    const hub = el("a-entity", { position: pos }, parent);
    el("a-cylinder", {
      radius: 0.04,
      height: 0.48,
      position: "0 0.24 0",
      color: "#3f2e22"
    }, hub);
    const rotor = el("a-entity", {
      id: id,
      class: "clickable",
      "ceiling-fan": "speed: 220",
      "interactive-spot": "title: Click to Toggle Ceiling Fan"
    }, hub);
    el("a-cylinder", {
      radius: 0.2,
      height: 0.14,
      color: "#4a3324",
      class: "clickable"
    }, rotor);
    for (let i = 0; i < 4; i++) {
      const ang = i * 90;
      const bladeWrap = el("a-entity", { rotation: `0 ${ang} 0` }, rotor);
      el("a-box", {
        width: 1.15,
        height: 0.03,
        depth: 0.19,
        position: "0.70 0 0",
        rotation: "10 0 0",
        color: "#6b472b",
        class: "clickable"
      }, bladeWrap);
    }
    // Integrated warm dome light
    el("a-sphere", {
      radius: 0.13,
      position: "0 -0.10 0",
      class: "night-glow",
      material: "color: #fff3d2; emissive: #ffd27d; emissiveIntensity: 0.35; roughness: 0.2"
    }, hub);
  }

  function addBollard(parent, x, z) {
    const g = el("a-entity", { position: `${x} 0 ${z}` }, parent);
    el("a-cylinder", { radius: 0.09, height: 0.65, "segments-radial": 8, position: "0 0.325 0", color: "#2c383d", roughness: 0.6 }, g);
    el("a-cylinder", {
      radius: 0.085,
      height: 0.16,
      "segments-radial": 8,
      position: "0 0.72 0",
      class: "night-glow",
      material: "color: #ffefc4; emissive: #ffcc6a; emissiveIntensity: 0.3"
    }, g);
    el("a-cylinder", { radius: 0.12, height: 0.05, "segments-radial": 8, position: "0 0.82 0", color: "#2c383d" }, g);
  }

  function addLampPost(parent, x, z) {
    const g = el("a-entity", { position: `${x} 0 ${z}` }, parent);
    el("a-cylinder", { radius: 0.10, height: 0.18, "segments-radial": 8, position: "0 0.09 0", color: "#263136" }, g);
    el("a-cylinder", { radius: 0.06, height: 3.4, "segments-radial": 8, position: "0 1.8 0", color: "#2d3b40", metalness: 0.4, roughness: 0.5 }, g);
    el("a-cylinder", {
      radius: 0.17,
      height: 0.34,
      "segments-radial": 8,
      position: "0 3.64 0",
      class: "night-glow",
      material: "color: #fff2cf; emissive: #ffca70; emissiveIntensity: 0.35"
    }, g);
    el("a-cone", { "radius-bottom": 0.28, "radius-top": 0.04, height: 0.18, "segments-radial": 8, position: "0 3.90 0", color: "#263136" }, g);
  }

  function addUmbrella(parent, x, z, color) {
    const u = el("a-entity", { position: `${x} 0.06 ${z}` }, parent);
    el("a-cylinder", { radius: 0.24, height: 0.08, position: "0 0.04 0", color: "#5e564e" }, u);
    el("a-cylinder", { radius: 0.04, height: 2.35, position: "0 1.22 0", color: "#684226" }, u);
    el("a-cone", {
      "radius-bottom": 1.65,
      "radius-top": 0.08,
      height: 0.58,
      position: "0 2.48 0",
      "segments-radial": 10,
      color: color || "#f7f1e3",
      roughness: 0.92,
      shadow: "cast: true"
    }, u);
  }

  function addSlidingDoor(parent, id, pos, rotY, label) {
    const frame = el("a-entity", {
      id: id,
      position: pos,
      rotation: `0 ${rotY} 0`,
      class: "clickable",
      "sliding-door": `slideDistance: 1.05; label: ${label}`,
      "interactive-spot": `title: Click to Open/Close ${label}`
    }, parent);
    // Outer frame posts + lintel
    el("a-box", { width: 0.12, height: 2.65, depth: 0.16, position: "-1.24 1.325 0", color: "#3d2f25" }, frame);
    el("a-box", { width: 0.12, height: 2.65, depth: 0.16, position: "1.24 1.325 0", color: "#3d2f25" }, frame);
    el("a-box", { width: 2.62, height: 0.14, depth: 0.18, position: "0 2.68 0", color: "#3d2f25" }, frame);
    // Sliding glass leaves
    const left = el("a-entity", { class: "door-left", position: "-0.58 1.30 0", "data-base-offset": "-0.58" }, frame);
    el("a-box", {
      width: 1.12, height: 2.52, depth: 0.05,
      class: "clickable",
      material: "color: #bfe8f2; opacity: 0.42; transparent: true; roughness: 0.08; metalness: 0.4"
    }, left);
    el("a-box", { width: 1.16, height: 0.06, depth: 0.07, position: "0 1.24 0", color: "#3d2f25" }, left);
    el("a-box", { width: 1.16, height: 0.06, depth: 0.07, position: "0 -1.24 0", color: "#3d2f25" }, left);
    el("a-cylinder", { radius: 0.02, height: 0.45, position: "0.42 0 0.06", color: "#d4af58", metalness: 0.8 }, left);

    const right = el("a-entity", { class: "door-right", position: "0.58 1.30 0", "data-base-offset": "0.58" }, frame);
    el("a-box", {
      width: 1.12, height: 2.52, depth: 0.05,
      class: "clickable",
      material: "color: #bfe8f2; opacity: 0.42; transparent: true; roughness: 0.08; metalness: 0.4"
    }, right);
    el("a-box", { width: 1.16, height: 0.06, depth: 0.07, position: "0 1.24 0", color: "#3d2f25" }, right);
    el("a-box", { width: 1.16, height: 0.06, depth: 0.07, position: "0 -1.24 0", color: "#3d2f25" }, right);
    el("a-cylinder", { radius: 0.02, height: 0.45, position: "-0.42 0 0.06", color: "#d4af58", metalness: 0.8 }, right);
  }

  function addPitchedRoof(parent, width, depth, height, posY, texId) {
    // Wrapper handles non-uniform rectangular scale AFTER inner cone's 45deg square alignment
    const wrap = el("a-entity", {
      position: `0 ${posY + height * 0.5} 0`,
      scale: `${(width * 0.5).toFixed(3)} 1 ${(depth * 0.5).toFixed(3)}`
    }, parent);
    const roof = el("a-cone", {
      rotation: "0 45 0",
      "segments-radial": 4,
      "radius-bottom": 1.42,
      "radius-top": 0.14,
      height: height,
      material: `src: #${texId}; repeat: 5 3; roughness: 0.82`,
      shadow: "cast: true"
    }, wrap);
    return wrap;
  }

  function addPalm(parent, x, z, scale, rotY) {
    el("a-entity", {
      "gltf-model": "#model-palm",
      position: `${x} 0 ${z}`,
      rotation: `0 ${rotY || 0} 0`,
      scale: `${scale || 1} ${scale || 1} ${scale || 1}`,
      "wind-sway": "amp: 0.024; speed: 0.9; axis: both"
    }, parent);
  }

  function addBush(parent, x, z, scale, rotY) {
    el("a-entity", {
      "gltf-model": "#model-bush",
      position: `${x} 0 ${z}`,
      rotation: `0 ${rotY || 0} 0`,
      scale: `${scale || 1} ${scale || 1} ${scale || 1}`,
      shadow: "cast: false"
    }, parent);
  }

  function addVase(parent, x, y, z, scale) {
    el("a-entity", {
      "gltf-model": "#model-vase",
      position: `${x} ${y} ${z}`,
      scale: `${scale || 1} ${scale || 1} ${scale || 1}`
    }, parent);
  }

  function buildGroundAndRoads(root) {
    // Lush tropical grounds
    el("a-plane", {
      rotation: "-90 0 0",
      width: 140,
      height: 140,
      position: "0 0 0",
      material: "src: #tex-grass; repeat: 28 28; roughness: 0.95",
      shadow: "receive: true"
    }, root);

    // Distant coastal ocean horizon ring
    el("a-ring", {
      rotation: "-90 0 0",
      position: "0 -0.15 0",
      "radius-inner": 68,
      "radius-outer": 180,
      material: "color: #218ab5; roughness: 0.25; metalness: 0.15"
    }, root);

    // Perimeter low resort garden walls / hedges
    const hedgeDefs = [
      { pos: "0 0.65 -41", w: 80, d: 1.4 },
      { pos: "-40 0.65 -4", w: 1.4, d: 75 },
      { pos: "40 0.65 -4", w: 1.4, d: 75 },
      { pos: "-23 0.65 33.5", w: 34, d: 1.4 },
      { pos: "23 0.65 33.5", w: 34, d: 1.4 }
    ];
    hedgeDefs.forEach((h) => {
      el("a-box", {
        position: h.pos,
        width: h.w,
        height: 1.3,
        depth: h.d,
        color: "#2d5d2f",
        roughness: 0.92
      }, root);
    });

    // Main asphalt road outside south gate
    el("a-plane", {
      rotation: "-90 0 0",
      width: 120,
      height: 7.2,
      position: "0 0.015 39.2",
      material: "src: #tex-asphalt; repeat: 18 2; roughness: 0.92",
      shadow: "receive: true"
    }, root);
    // Dashed center line
    for (let x = -48; x <= 48; x += 6) {
      el("a-plane", {
        rotation: "-90 0 0",
        width: 2.8,
        height: 0.16,
        position: `${x} 0.024 39.2`,
        color: "#f2dc98"
      }, root);
    }

    // Arrival driveway & parking apron
    el("a-plane", {
      rotation: "-90 0 0",
      width: 10,
      height: 11.5,
      position: "0 0.02 31.2",
      material: "src: #tex-stone; repeat: 4 5; roughness: 0.85",
      shadow: "receive: true"
    }, root);
    el("a-plane", {
      rotation: "-90 0 0",
      width: 11.5,
      height: 6.5,
      position: "11.5 0.018 35.8",
      material: "src: #tex-asphalt; repeat: 3 2; roughness: 0.92"
    }, root);

    // Parking bay striping & 2 resort electric SUV shuttles (.glb!)
    [-0.1, 3.6].forEach((offset, idx) => {
      el("a-plane", {
        rotation: "-90 0 0",
        width: 0.12,
        height: 4.8,
        position: `${8.2 + offset} 0.025 35.6`,
        color: "#ebe8df"
      }, root);
      el("a-entity", {
        "gltf-model": "#model-car",
        position: `${10.0 + offset} 0.02 ${35.4 + idx * 0.15}`,
        rotation: `0 ${idx === 0 ? 180 : 180} 0`,
        shadow: "cast: true"
      }, root);
    });

    // Grand Stone Entrance Gate Arch (z = 33.5)
    const gate = el("a-entity", { position: "0 0 33.5" }, root);
    [-5.4, 5.4].forEach((gx) => {
      el("a-box", { position: `${gx} 2.25 0`, width: 1.4, height: 4.5, depth: 1.4, material: "src: #tex-stucco; repeat: 1 2" }, gate);
      el("a-box", { position: `${gx} 4.65 0`, width: 1.7, height: 0.35, depth: 1.7, color: "#c9baa0" }, gate);
      el("a-sphere", {
        radius: 0.24,
        position: `${gx} 5.05 0`,
        class: "night-glow",
        material: "color: #fff2cf; emissive: #ffca6a; emissiveIntensity: 0.35"
      }, gate);
    });
    // Cross lintel beam + welcome sign
    el("a-box", { position: "0 4.25 0", width: 11.4, height: 0.72, depth: 0.85, color: "#1c4a54" }, gate);
    el("a-plane", {
      position: "0 4.25 0.46",
      width: 5.4,
      height: 2.36,
      material: "src: #tex-welcome; roughness: 0.4"
    }, gate);
    el("a-box", { position: "0 4.25 0.43", width: 5.65, height: 2.55, depth: 0.05, color: "#d6b05c", metalness: 0.55 }, gate);

    // Waving resort banner flagpoles flanking the gate
    [-8.2, 8.2].forEach((fx) => {
      el("a-cylinder", { position: `${fx} 3.8 32.8`, radius: 0.07, height: 7.6, color: "#dde2e6", metalness: 0.7, roughness: 0.3 }, root);
      const flagWrap = el("a-entity", { position: `${fx + 0.07} 6.9 32.8`, "wind-sway": "amp: 0.14; speed: 2.1; axis: y" }, root);
      el("a-plane", {
        position: "0.75 0 0",
        width: 1.5,
        height: 0.95,
        material: "color: #167c8a; side: double; roughness: 0.7"
      }, flagWrap);
      el("a-plane", {
        position: "0.75 0 0.01",
        width: 0.48,
        height: 0.12,
        material: "color: #f4c668; side: double"
      }, flagWrap);
    });

    // Travertine connecting walkways
    const paths = [
      { pos: "0 0.03 19.5", w: 6.2, h: 15.5, rx: 3, ry: 7 },     // Gate -> Reception -> Fountain
      { pos: "-15.5 0.03 2.0", w: 8.5, h: 3.4, rx: 4, ry: 2 },   // Pool -> Chalet 1
      { pos: "-18.2 0.03 -5.5", w: 3.2, h: 15.0, rx: 2, ry: 7 }, // Chalet 1 <-> Chalet 2
      { pos: "15.5 0.03 2.0", w: 7.5, h: 3.4, rx: 4, ry: 2 },    // Pool -> Bistro
      { pos: "0 0.03 -14.2", w: 4.8, h: 9.0, rx: 2, ry: 4 },     // Pool -> Koi Garden
      { pos: "13.2 0.03 -18.0", w: 12.0, h: 3.2, rx: 5, ry: 2 }, // Garden -> Conference
      { pos: "24.0 0.03 -8.2", w: 3.2, h: 10.5, rx: 2, ry: 5 }   // Bistro -> Conference
    ];
    paths.forEach((p) => {
      el("a-plane", {
        rotation: "-90 0 0",
        position: p.pos,
        width: p.w,
        height: p.h,
        material: `src: #tex-stone; repeat: ${p.rx} ${p.ry}; roughness: 0.85`,
        shadow: "receive: true"
      }, root);
    });

    // Solar walkway bollard lights
    const bollards = [
      [-3.5, 29], [3.5, 29], [-3.5, 26], [3.5, 26],
      [-3.5, 14.2], [3.5, 14.2],
      [-14.2, 0.2], [-14.2, 3.8], [14.2, 0.2], [14.2, 3.8],
      [-2.8, -12.0], [2.8, -12.0], [-2.8, -15.5], [2.8, -15.5],
      [11.5, -16.2], [14.5, -16.2]
    ];
    bollards.forEach(([x, z]) => addBollard(root, x, z));
    addLampPost(root, -7.2, 32.0);
    addLampPost(root, 7.2, 32.0);
    addLampPost(root, -13.6, 10.8);
    addLampPost(root, 13.6, 10.8);
    addLampPost(root, -13.6, -10.8);
    addLampPost(root, 13.6, -10.8);
  }

  function buildReception(root) {
    const g = el("a-entity", { id: "facility-reception", position: "0 0 20" }, root);

    // Marble plinth & steps
    el("a-box", { position: "0 0.09 0", width: 14.4, height: 0.18, depth: 9.4, material: "src: #tex-marble; repeat: 7 4; roughness: 0.28", shadow: "receive: true" }, g);
    el("a-box", { position: "0 0.045 5.0", width: 5.4, height: 0.09, depth: 0.7, color: "#ded4c1" }, g);
    el("a-box", { position: "0 0.045 -5.0", width: 5.4, height: 0.09, depth: 0.7, color: "#ded4c1" }, g);

    // Warm stucco side wings (leaving wide central breezeway!)
    el("a-box", { position: "-6.9 2.0 0", width: 0.36, height: 3.64, depth: 8.6, material: "src: #tex-stucco; repeat: 4 2", shadow: "cast: true" }, g);
    el("a-box", { position: "6.9 2.0 0", width: 0.36, height: 3.64, depth: 8.6, material: "src: #tex-stucco; repeat: 4 2", shadow: "cast: true" }, g);
    // Front flanking walls around sliding doors
    el("a-box", { position: "-4.15 2.0 4.2", width: 5.2, height: 3.64, depth: 0.34, material: "src: #tex-stucco; repeat: 2 2" }, g);
    el("a-box", { position: "4.15 2.0 4.2", width: 5.2, height: 3.64, depth: 0.34, material: "src: #tex-stucco; repeat: 2 2" }, g);
    // Wide glass windows on front walls
    [-4.15, 4.15].forEach((wx) => {
      el("a-box", { position: `${wx} 2.0 4.21`, width: 3.2, height: 1.9, depth: 0.38, material: "color: #bfe6f0; opacity: 0.48; transparent: true; roughness: 0.1" }, g);
    });
    // Back flanking walls with open pool-view breezeway
    el("a-box", { position: "-4.35 2.0 -4.2", width: 4.8, height: 3.64, depth: 0.34, material: "src: #tex-stucco; repeat: 2 2" }, g);
    el("a-box", { position: "4.35 2.0 -4.2", width: 4.8, height: 3.64, depth: 0.34, material: "src: #tex-stucco; repeat: 2 2" }, g);

    // Timber colonnade columns
    [[-6.7, 4.35], [-1.9, 4.35], [1.9, 4.35], [6.7, 4.35], [-6.7, -4.35], [6.7, -4.35]].forEach(([cx, cz]) => {
      el("a-cylinder", { position: `${cx} 2.0 ${cz}`, radius: 0.22, height: 3.64, color: "#efe6d5" }, g);
      el("a-cylinder", { position: `${cx} 0.32 ${cz}`, radius: 0.28, height: 0.28, color: "#c9baa0" }, g);
    });

    // Fascia header & terracotta hip roof
    el("a-box", { position: "0 3.92 0", width: 15.2, height: 0.42, depth: 10.2, color: "#4e3626" }, g);
    addPitchedRoof(g, 16.0, 10.8, 2.75, 4.1, "tex-terracotta");

    // Front welcome fascia sign mounted cleanly in front of roof overhang
    el("a-box", { position: "0 4.55 5.14", width: 3.96, height: 1.78, depth: 0.08, color: "#d6b05c", metalness: 0.5 }, g);
    el("a-plane", { position: "0 4.55 5.19", width: 3.8, height: 1.66, material: "src: #tex-welcome; roughness: 0.4" }, g);

    // Interactive Sliding Glass Entrance Doors
    addSlidingDoor(g, "door-reception", "0 0.18 4.25", 0, "Reception Entrance Doors");

    // Concierge Welcome Desk (offset right so straight breezeway stays clear!)
    const desk = el("a-entity", { position: "3.2 0.18 -0.6" }, g);
    el("a-box", { position: "0 0.52 0", width: 3.8, height: 1.04, depth: 0.92, color: "#5e3d24" }, desk);
    el("a-box", { position: "0 1.08 0.05", width: 4.0, height: 0.10, depth: 1.06, material: "src: #tex-marble; repeat: 2 1; roughness: 0.22" }, desk);
    // Brass concierge bell & check-in monitors
    el("a-sphere", { radius: 0.08, position: "-1.1 1.15 0.28", color: "#e6c15c", metalness: 0.85, roughness: 0.2 }, desk);
    el("a-box", { position: "0.4 1.32 -0.1", width: 0.58, height: 0.36, depth: 0.04, color: "#1c242b" }, desk);
    el("a-plane", { position: "0.4 1.32 -0.075", width: 0.52, height: 0.30, material: "color: #4cc2d4; emissive: #2b94a8; emissiveIntensity: 0.5" }, desk);
    el("a-box", { position: "1.2 1.32 -0.1", width: 0.58, height: 0.36, depth: 0.04, color: "#1c242b" }, desk);

    // Directory Kiosk board
    const kiosk = el("a-entity", { position: "-4.4 0.18 2.4", rotation: "0 26 0" }, g);
    el("a-box", { position: "0 0.9 0", width: 0.18, height: 1.8, depth: 0.18, color: "#3d2f25" }, kiosk);
    el("a-box", { position: "0 1.65 0.06", width: 2.15, height: 1.6, depth: 0.08, color: "#d6b05c", metalness: 0.4 }, kiosk);
    el("a-plane", { position: "0 1.65 0.11", width: 2.0, height: 1.48, material: "src: #tex-directory; roughness: 0.4" }, kiosk);

    // Waiting Lounge (west inside)
    el("a-entity", { "gltf-model": "#model-sofa", position: "-4.1 0.18 -1.4", rotation: "0 90 0" }, g);
    el("a-box", { position: "-2.7 0.42 -1.4", width: 0.85, height: 0.44, depth: 1.35, color: "#5e3d24" }, g);
    el("a-cylinder", { position: "-2.7 0.68 -1.4", radius: 0.12, height: 0.22, color: "#d67a54" }, g);

    // Luggage trolley with suitcases
    const cart = el("a-entity", { position: "5.4 0.18 2.1", rotation: "0 -30 0" }, g);
    el("a-box", { position: "0 0.14 0", width: 1.1, height: 0.08, depth: 0.68, color: "#d6b05c", metalness: 0.8 }, cart);
    el("a-torus", { radius: 0.55, "radius-tubular": 0.025, arc: 180, position: "0 0.65 0", color: "#d6b05c", metalness: 0.8 }, cart);
    el("a-box", { position: "-0.22 0.36 0", width: 0.42, height: 0.36, depth: 0.26, color: "#2d5c6b" }, cart);
    el("a-box", { position: "0.24 0.32 0.05", width: 0.34, height: 0.28, depth: 0.24, color: "#9c4738" }, cart);

    // Potted lobby urns
    addVase(g, -6.1, 0.18, 3.3, 1.0);
    addVase(g, 6.1, 0.18, 3.3, 1.0);
    addVase(g, -2.5, 0.18, -3.5, 0.9);
    addVase(g, 2.5, 0.18, -3.5, 0.9);

    // Ceiling Fan & warm practical night light
    addCeilingFan(g, "0 3.72 0", "fan-reception");
    el("a-light", {
      type: "point",
      color: "#ffd99a",
      intensity: 0.0,
      distance: 15,
      decay: 2,
      position: "0 3.1 0",
      class: "night-point-light"
    }, g);

    addBeacon(g, "0 1.9 5.5", "reception", "Grand Reception & Concierge");
  }

  function buildPoolAndFountain(root) {
    // Central Tiered Courtyard Fountain Plaza between Reception & Pool (0, 0, 11.8)
    const plaza = el("a-entity", { position: "0 0 11.8" }, root);
    el("a-cylinder", {
      radius: 4.3,
      height: 0.08,
      position: "0 0.04 0",
      material: "src: #tex-stone; repeat: 4 4; roughness: 0.85",
      shadow: "receive: true"
    }, plaza);
    el("a-entity", {
      "gltf-model": "#model-fountain",
      position: "0 0.08 0",
      shadow: "cast: true"
    }, plaza);
    // Fountain water surface inside lower basin
    el("a-circle", {
      radius: 2.08,
      rotation: "-90 0 0",
      position: "0 0.72 0",
      "resort-water": "speedX: 0.05; speedY: -0.04; amplitude: 0.008; freq: 2.8",
      material: "src: #tex-caustic; repeat: 2 2; opacity: 0.86; transparent: true; roughness: 0.1; metalness: 0.2"
    }, plaza);
    // Animated parabolic water jets & splash rings
    el("a-entity", { position: "0 0.08 0", "fountain-jets": "jets: 10; dropletsPerJet: 3; radius: 1.65; height: 2.85" }, plaza);

    // Swimming Pool Deck (split into 4 slabs around recessed 14 x 9.5 basin!)
    const pool = el("a-entity", { id: "facility-pool", position: "0 0 0" }, root);
    // South slab: z 4.75 .. 10.0
    el("a-box", { position: "0 0.04 7.375", width: 26, height: 0.08, depth: 5.25, material: "src: #tex-stone; repeat: 11 2; roughness: 0.84", shadow: "receive: true" }, pool);
    // North slab: z -10.0 .. -4.75
    el("a-box", { position: "0 0.04 -7.375", width: 26, height: 0.08, depth: 5.25, material: "src: #tex-stone; repeat: 11 2; roughness: 0.84", shadow: "receive: true" }, pool);
    // West slab: x -13 .. -7, z -4.75 .. 4.75
    el("a-box", { position: "-10 0.04 0", width: 6, height: 0.08, depth: 9.5, material: "src: #tex-stone; repeat: 3 4; roughness: 0.84", shadow: "receive: true" }, pool);
    // East slab: x 7 .. 13, z -4.75 .. 4.75
    el("a-box", { position: "10 0.04 0", width: 6, height: 0.08, depth: 9.5, material: "src: #tex-stone; repeat: 3 4; roughness: 0.84", shadow: "receive: true" }, pool);

    // Mosaic pool basin floor & raised lip coping border
    el("a-plane", {
      rotation: "-90 0 0",
      position: "0 -0.22 0",
      width: 14,
      height: 9.5,
      material: "src: #tex-pool; repeat: 8 6; roughness: 0.35"
    }, pool);
    // Coping border
    const borderMat = "color: #ebe3d3; roughness: 0.65";
    el("a-box", { position: "0 0.11 4.92", width: 14.68, height: 0.14, depth: 0.38, material: borderMat }, pool);
    el("a-box", { position: "0 0.11 -4.92", width: 14.68, height: 0.14, depth: 0.38, material: borderMat }, pool);
    el("a-box", { position: "-7.18 0.11 0", width: 0.38, height: 0.14, depth: 9.5, material: borderMat }, pool);
    el("a-box", { position: "7.18 0.11 0", width: 0.38, height: 0.14, depth: 9.5, material: borderMat }, pool);

    // Shimmering animated water surface
    el("a-plane", {
      rotation: "-90 0 0",
      position: "0 0.05 0",
      width: 13.95,
      height: 9.45,
      "resort-water": "speedX: 0.032; speedY: 0.022; amplitude: 0.014; freq: 1.7",
      material: "src: #tex-caustic; repeat: 5 3; opacity: 0.78; transparent: true; roughness: 0.12; metalness: 0.25"
    }, pool);

    // Submerged glowing pool LEDs (glow softly at night!)
    [-4.5, 0, 4.5].forEach((lx) => {
      [-4.65, 4.65].forEach((lz) => {
        el("a-circle", {
          radius: 0.18,
          position: `${lx} 0.01 ${lz}`,
          rotation: `0 ${lz > 0 ? 180 : 0} 0`,
          class: "night-glow",
          material: "color: #70f0ff; emissive: #14d8f0; emissiveIntensity: 0.45"
        }, pool);
      });
    });

    // Chrome ladder on north edge
    [-0.3, 0.3].forEach((lx) => {
      el("a-cylinder", { position: `${lx} 0.42 -4.72`, radius: 0.03, height: 0.9, color: "#dce4ea", metalness: 0.9, roughness: 0.15 }, pool);
    });
    el("a-box", { position: "0 0.85 -4.72", width: 0.64, height: 0.04, depth: 0.04, color: "#dce4ea", metalness: 0.9 }, pool);

    // Floating swim ring gently bobbing in the pool!
    const floatRing = el("a-entity", {
      position: "-2.8 0.10 0.8",
      animation: "property: position; to: -2.2 0.13 0.2; dir: alternate; dur: 4200; loop: true; easing: easeInOutSine"
    }, pool);
    el("a-torus", { radius: 0.46, "radius-tubular": 0.14, rotation: "90 0 0", color: "#ff7285", roughness: 0.35 }, floatRing);

    // 6 Sun Loungers + Umbrellas + Side Tables (West & East pool decks)
    const westZ = [-2.8, 0.0, 2.8];
    westZ.forEach((lz) => {
      el("a-entity", { "gltf-model": "#model-lounger", position: `-9.6 0.08 ${lz}`, rotation: "0 90 0", shadow: "cast: true" }, pool);
      el("a-entity", { "gltf-model": "#model-lounger", position: `9.6 0.08 ${lz}`, rotation: "0 -90 0", shadow: "cast: true" }, pool);
    });
    addUmbrella(pool, -9.6, -1.4, "#f7f1e3");
    addUmbrella(pool, -9.6, 1.4, "#f7f1e3");
    addUmbrella(pool, 9.6, -1.4, "#e8f3f4");
    addUmbrella(pool, 9.6, 1.4, "#e8f3f4");

    // Drink side tables with tropical glasses
    [[-9.6, -1.4], [9.6, 1.4]].forEach(([tx, tz]) => {
      el("a-cylinder", { position: `${tx} 0.30 ${tz}`, radius: 0.28, height: 0.42, color: "#684226" }, pool);
      el("a-cylinder", { position: `${tx + 0.06} 0.57 ${tz}`, radius: 0.05, height: 0.14, color: "#ff9b42" }, pool);
    });

    // Shaded VIP Cabana at North-West corner (-9.2, 0.08, -7.2)
    const cab = el("a-entity", { position: "-9.2 0.08 -7.2" }, pool);
    el("a-box", { position: "0 0.18 0", width: 3.4, height: 0.36, depth: 3.2, material: "src: #tex-wood; repeat: 3 2" }, cab);
    el("a-box", { position: "0 0.48 0", width: 2.9, height: 0.24, depth: 2.7, color: "#f6f2e8", roughness: 0.94 }, cab);
    [[-1.55, -1.45], [1.55, -1.45], [-1.55, 1.45], [1.55, 1.45]].forEach(([px, pz]) => {
      el("a-box", { position: `${px} 1.45 ${pz}`, width: 0.14, height: 2.9, depth: 0.14, color: "#5e3d24" }, cab);
    });
    el("a-box", { position: "0 2.92 0", width: 3.55, height: 0.16, depth: 3.35, color: "#5e3d24" }, cab);
    el("a-plane", { position: "0 3.01 0", rotation: "-90 0 0", width: 3.3, height: 3.1, color: "#faf6ec" }, cab);
    // Swaying sheer linen curtains
    [[-1.52, 1.42], [1.52, 1.42]].forEach(([cx, cz]) => {
      el("a-plane", {
        position: `${cx} 1.55 ${cz}`,
        width: 0.65,
        height: 2.45,
        "wind-sway": "amp: 0.05; speed: 1.4; axis: x",
        material: "color: #ffffff; opacity: 0.72; transparent: true; side: double"
      }, cab);
    });

    // Underwater turquoise night glow light
    el("a-light", {
      type: "point",
      color: "#4de4ff",
      intensity: 0.0,
      distance: 16,
      decay: 2,
      position: "0 1.4 0",
      class: "night-point-light"
    }, pool);

    addBeacon(pool, "0 2.0 5.3", "pool", "Lagoon Pool & Relaxation Deck");
  }

  function buildChalets(root) {
    // Chalet 1 — Full Walk-In Furnished Suite ("Ocean Breeze Villa") at (-24, 0, 2)
    const c1 = el("a-entity", { id: "facility-chalet", position: "-24 0 2" }, root);
    // Elevated hardwood deck (12m x 10m)
    el("a-box", { position: "0 0.16 0", width: 11.4, height: 0.32, depth: 9.8, material: "src: #tex-wood; repeat: 6 5; roughness: 0.78", shadow: "receive: true" }, c1);
    el("a-box", { position: "6.05 0.08 0", width: 0.7, height: 0.16, depth: 2.8, color: "#8c613c" }, c1);

    // Interior walls (8m x 7m shifted west so front porch faces pool!)
    const wallMat = "src: #tex-stucco; repeat: 3 2; roughness: 0.85";
    // Back wall (West)
    el("a-box", { position: "-4.4 2.02 0", width: 0.28, height: 3.4, depth: 7.4, material: wallMat, shadow: "cast: true" }, c1);
    // North & South side walls with picture windows
    el("a-box", { position: "-0.8 2.02 -3.6", width: 7.4, height: 3.4, depth: 0.28, material: wallMat, shadow: "cast: true" }, c1);
    el("a-box", { position: "-0.8 2.02 3.6", width: 7.4, height: 3.4, depth: 0.28, material: wallMat, shadow: "cast: true" }, c1);
    [-0.8].forEach((wx) => {
      el("a-box", { position: `${wx} 2.05 3.62`, width: 2.8, height: 1.5, depth: 0.32, material: "color: #bfe8f2; opacity: 0.45; transparent: true" }, c1);
      el("a-box", { position: `${wx} 2.05 -3.62`, width: 2.8, height: 1.5, depth: 0.32, material: "color: #bfe8f2; opacity: 0.45; transparent: true" }, c1);
    });
    // Front East flanking walls around sliding glass patio doors
    el("a-box", { position: "2.8 2.02 -2.42", width: 0.28, height: 3.4, depth: 2.55, material: wallMat }, c1);
    el("a-box", { position: "2.8 2.02 2.42", width: 0.28, height: 3.4, depth: 2.55, material: wallMat }, c1);
    // Porch columns supporting overhang
    [[-3.6, -4.4], [5.1, -4.4], [5.1, 4.4]].forEach(([px, pz]) => {
      if (px > 0) el("a-box", { position: `${px} 2.02 ${pz}`, width: 0.22, height: 3.4, depth: 0.22, color: "#684226" }, c1);
    });

    // Fascia & Terracotta Hip Roof
    el("a-box", { position: "0.3 3.78 0", width: 11.8, height: 0.22, depth: 10.2, color: "#4e3626" }, c1);
    addPitchedRoof(c1, 12.6, 11.0, 2.55, 3.88, "tex-terracotta");

    // Interactive Sliding Patio Doors facing East (+X toward pool)
    addSlidingDoor(c1, "door-chalet", "2.8 0.32 0", 90, "Chalet Patio Doors");

    // --- Interior Furnishings (King Four-Poster Bed, Lamps, Rug, TV, Art) ---
    el("a-plane", { rotation: "-90 0 0", position: "-1.2 0.335 0", width: 4.4, height: 3.6, color: "#d9ccb6", roughness: 0.96 }, c1);
    // Bed frame & canopy posts
    const bed = el("a-entity", { position: "-2.9 0.32 0" }, c1);
    el("a-box", { position: "0 0.26 0", width: 2.3, height: 0.34, depth: 2.15, color: "#5e3d24" }, bed);
    el("a-box", { position: "0 0.56 0", width: 2.18, height: 0.30, depth: 2.02, color: "#f9f7f2", roughness: 0.94 }, bed);
    // Teal bed runner & 4 pillows
    el("a-box", { position: "0.52 0.72 0", width: 0.68, height: 0.04, depth: 2.04, color: "#157c8a" }, bed);
    [-0.52, 0.52].forEach((pz) => {
      el("a-box", { position: `-0.72 0.80 ${pz}`, width: 0.42, height: 0.18, depth: 0.68, color: "#ffffff" }, bed);
      el("a-box", { position: `-0.48 0.78 ${pz}`, width: 0.28, height: 0.14, depth: 0.42, color: "#f2c66d" }, bed);
    });
    // Headboard & 4 canopy posts
    el("a-box", { position: "-1.12 0.98 0", width: 0.12, height: 1.4, depth: 2.22, color: "#4a2e1a" }, bed);
    [[-1.08, -1.02], [1.08, -1.02], [-1.08, 1.02], [1.08, 1.02]].forEach(([px, pz]) => {
      el("a-cylinder", { position: `${px} 1.32 ${pz}`, radius: 0.05, height: 2.6, color: "#4a2e1a" }, bed);
    });
    el("a-box", { position: "0 2.62 -1.02", width: 2.24, height: 0.07, depth: 0.07, color: "#4a2e1a" }, bed);
    el("a-box", { position: "0 2.62 1.02", width: 2.24, height: 0.07, depth: 0.07, color: "#4a2e1a" }, bed);

    // Nightstands + glowing bedside lamps
    [-1.48, 1.48].forEach((nz) => {
      el("a-box", { position: `-3.7 0.58 ${nz}`, width: 0.56, height: 0.52, depth: 0.56, color: "#5e3d24" }, c1);
      el("a-cylinder", { position: `-3.7 0.98 ${nz}`, radius: 0.05, height: 0.28, color: "#c9a459" }, c1);
      el("a-cone", {
        position: `-3.7 1.18 ${nz}`,
        "radius-bottom": 0.18,
        "radius-top": 0.11,
        height: 0.24,
        class: "night-glow",
        material: "color: #fff2d4; emissive: #ffc968; emissiveIntensity: 0.35"
      }, c1);
    });

    // Framed beach sunset painting over headboard
    el("a-box", { position: "-4.23 2.15 0", width: 0.06, height: 1.24, depth: 1.68, color: "#4a2e1a" }, c1);
    el("a-plane", { position: "-4.18 2.15 0", rotation: "0 90 0", width: 1.54, height: 1.10, material: "src: #tex-art" }, c1);

    // Wardrobe + TV console on opposite interior wall
    el("a-box", { position: "-3.6 1.32 -2.75", width: 1.0, height: 2.0, depth: 1.35, color: "#6b472b" }, c1);
    el("a-box", { position: "-0.2 0.62 -3.12", width: 1.85, height: 0.62, depth: 0.48, color: "#4e331f" }, c1);
    el("a-box", { position: "-0.2 1.35 -3.18", width: 1.48, height: 0.86, depth: 0.06, color: "#15191f" }, c1);
    addVase(c1, 1.8, 0.32, 2.7, 0.9);

    // Private Balcony deck chairs
    el("a-entity", { "gltf-model": "#model-chair", position: "4.15 0.32 -1.9", rotation: "0 -115 0" }, c1);
    el("a-entity", { "gltf-model": "#model-chair", position: "4.15 0.32 1.9", rotation: "0 -65 0" }, c1);
    el("a-cylinder", { position: "4.35 0.54 0", radius: 0.42, height: 0.46, color: "#684226" }, c1);

    // Ceiling fan & warm practical light inside chalet
    addCeilingFan(c1, "-0.8 3.55 0", "fan-chalet");
    el("a-light", {
      type: "point",
      color: "#ffd99a",
      intensity: 0.0,
      distance: 11,
      decay: 2,
      position: "-0.8 2.8 0",
      class: "night-point-light"
    }, c1);

    addBeacon(c1, "6.2 2.0 0", "chalet", "Ocean Breeze Villa (Walk Inside!)");

    // Chalet 2 — Companion Suite ("Palm Grove Suite") at (-24, 0, -13)
    const c2 = el("a-entity", { position: "-24 0 -13", rotation: "0 10 0" }, root);
    el("a-box", { position: "0 0.16 0", width: 9.8, height: 0.32, depth: 8.4, material: "src: #tex-wood; repeat: 5 4; roughness: 0.78", shadow: "receive: true" }, c2);
    el("a-box", { position: "-0.8 1.92 0", width: 6.8, height: 3.2, depth: 6.4, material: wallMat, shadow: "cast: true" }, c2);
    // Warm lit glass sliding front doors
    el("a-box", {
      position: "2.62 1.48 0",
      width: 0.08,
      height: 2.35,
      depth: 2.8,
      class: "night-glow",
      material: "color: #d8f0f6; emissive: #ffd27f; emissiveIntensity: 0.2"
    }, c2);
    el("a-box", { position: "0.1 3.60 0", width: 10.2, height: 0.22, depth: 8.8, color: "#4e3626" }, c2);
    addPitchedRoof(c2, 10.8, 9.4, 2.35, 3.7, "tex-terracotta");
    el("a-entity", { "gltf-model": "#model-chair", position: "3.75 0.32 -1.6", rotation: "0 -105 0" }, c2);
    el("a-entity", { "gltf-model": "#model-chair", position: "3.75 0.32 1.6", rotation: "0 -75 0" }, c2);
    addVase(c2, 4.1, 0.32, 3.3, 0.9);
  }

  function buildRestaurant(root) {
    const g = el("a-entity", { id: "facility-restaurant", position: "24 0 2" }, root);

    // Terrazzo terrace platform
    el("a-box", { position: "0 0.12 0", width: 14.0, height: 0.24, depth: 12.0, material: "src: #tex-interior; repeat: 7 6; roughness: 0.55", shadow: "receive: true" }, g);
    el("a-box", { position: "-7.35 0.06 0", width: 0.7, height: 0.12, depth: 3.4, color: "#d5cbb8" }, g);

    // Back acoustic wood-slat accent wall (East) + bar backdrop
    el("a-box", { position: "6.4 2.0 0", width: 0.32, height: 3.55, depth: 11.2, material: "src: #tex-slat; repeat: 6 2; roughness: 0.72", shadow: "cast: true" }, g);

    // Timber colonnade posts
    [[-6.4, -5.4], [-6.4, 5.4], [0, -5.4], [0, 5.4], [6.2, -5.4], [6.2, 5.4]].forEach(([px, pz]) => {
      el("a-cylinder", { position: `${px} 2.0 ${pz}`, radius: 0.19, height: 3.55, color: "#5c3b22" }, g);
    });
    // Cross pergola beams & warm thatch-shingle pitched roof
    el("a-box", { position: "0 3.82 0", width: 14.2, height: 0.26, depth: 12.2, color: "#4e331f" }, g);
    addPitchedRoof(g, 15.0, 12.8, 2.65, 3.92, "tex-thatch");

    // Warm String Fairy Lights attached along a delicate black wire cord!
    el("a-cylinder", {
      position: "-6.45 3.66 0",
      rotation: "90 0 0",
      radius: 0.012,
      height: 10.8,
      "segments-radial": 6,
      color: "#1e2124"
    }, g);
    for (let i = -5; i <= 5; i++) {
      const z = i * 0.98;
      el("a-cylinder", {
        position: `-6.45 3.61 ${z}`,
        radius: 0.008,
        height: 0.12,
        "segments-radial": 5,
        color: "#1e2124"
      }, g);
      el("a-sphere", {
        radius: 0.055,
        "segments-width": 8,
        "segments-height": 6,
        position: `-6.45 3.53 ${z}`,
        class: "night-glow",
        material: "color: #fff4d2; emissive: #ffbe5c; emissiveIntensity: 0.45"
      }, g);
    }

    // Coastal Bar Counter & Backlit Bottle Shelves (East interior)
    const bar = el("a-entity", { position: "4.0 0.24 1.6" }, g);
    el("a-box", { position: "0 0.56 0", width: 1.0, height: 1.12, depth: 5.4, color: "#3f2c1f" }, bar);
    el("a-box", { position: "-0.08 1.14 0", width: 1.24, height: 0.09, depth: 5.65, material: "src: #tex-marble; repeat: 1 3; roughness: 0.2" }, bar);
    // 4 Barstools
    [-1.8, -0.6, 0.6, 1.8].forEach((sz) => {
      el("a-cylinder", { position: `-1.02 0.38 ${sz}`, radius: 0.05, height: 0.76, color: "#2d2a28" }, bar);
      el("a-cylinder", { position: `-1.02 0.78 ${sz}`, radius: 0.22, height: 0.08, color: "#a8623b" }, bar);
    });
    // Back shelves + bottles
    el("a-box", { position: "2.1 1.65 0", width: 0.38, height: 0.06, depth: 4.6, color: "#684226" }, bar);
    el("a-box", { position: "2.1 2.25 0", width: 0.38, height: 0.06, depth: 4.6, color: "#684226" }, bar);
    ["#1fa37a", "#e8a24a", "#4fa0d8", "#d65d5d", "#8fd462"].forEach((col, bi) => {
      el("a-cylinder", { position: `2.1 1.86 ${(bi - 2) * 0.75}`, radius: 0.06, height: 0.34, color: col, roughness: 0.2 }, bar);
    });
    // Espresso / Hot buffet station with animated rising steam!
    el("a-box", { position: "0 1.42 -1.9", width: 0.62, height: 0.48, depth: 0.72, color: "#2d3238", metalness: 0.6 }, bar);
    el("a-entity", { position: "-0.1 1.68 -1.9", "steam-wisp": "" }, bar);

    // Chalkboard Menu Sign facing West (-X)
    const menu = el("a-entity", { position: "-5.9 0.24 -3.6", rotation: "0 -90 0" }, g);
    el("a-box", { position: "0 1.35 0", width: 2.15, height: 2.15, depth: 0.12, color: "#4e331f" }, menu);
    el("a-plane", { position: "0 1.35 0.07", width: 1.96, height: 1.96, material: "src: #tex-menu; roughness: 0.7" }, menu);
    el("a-cylinder", { position: "-0.85 0.4 0", radius: 0.04, height: 0.8, color: "#4e331f" }, menu);
    el("a-cylinder", { position: "0.85 0.4 0", radius: 0.04, height: 0.8, color: "#4e331f" }, menu);

    // 4 Furnished Dining Tables with tablecloths, mini centerpieces & dining_chair.glb
    const tables = [[-2.6, -2.5], [-2.6, 2.5], [0.6, -2.5], [0.6, 2.5]];
    tables.forEach(([tx, tz]) => {
      const t = el("a-entity", { position: `${tx} 0.24 ${tz}` }, g);
      el("a-cylinder", { position: "0 0.37 0", radius: 0.07, height: 0.74, color: "#3f2c1f" }, t);
      el("a-cylinder", { position: "0 0.76 0", radius: 0.82, height: 0.06, color: "#f8f4ea", roughness: 0.85 }, t);
      // Vase & candle centerpiece
      el("a-cylinder", { position: "0 0.88 0", radius: 0.07, height: 0.18, color: "#157c8a" }, t);
      el("a-sphere", { position: "0 1.02 0", radius: 0.07, color: "#ff728c" }, t);
      // 4 sculpted chairs around each table
      [[0, -1.08, 0], [0, 1.08, 180], [-1.08, 0, 90], [1.08, 0, -90]].forEach(([cx, cz, ry]) => {
        el("a-entity", { "gltf-model": "#model-chair", position: `${cx} 0 ${cz}`, rotation: `0 ${ry} 0` }, t);
      });
    });

    // Two Animated Ceiling Fans + warm night light
    addCeilingFan(g, "-1.2 3.68 -2.2", "fan-bistro-1");
    addCeilingFan(g, "-1.2 3.68 2.2", "fan-bistro-2");
    el("a-light", {
      type: "point",
      color: "#ffd185",
      intensity: 0.0,
      distance: 15,
      decay: 2,
      position: "-1.0 3.0 0",
      class: "night-point-light"
    }, g);

    addBeacon(g, "-7.2 2.0 0", "restaurant", "Horizon Bistro & Coastal Bar");
  }

  function buildBotanicalGarden(root) {
    const g = el("a-entity", { id: "facility-garden", position: "0 0 -24" }, root);

    // River-pebble circular zen garden courtyard
    el("a-cylinder", {
      radius: 9.2,
      height: 0.04,
      position: "0 0.02 0",
      material: "src: #tex-pebble; repeat: 8 8; roughness: 0.94",
      shadow: "receive: true"
    }, g);

    // Koi Pond recessed rim & natural rocks
    el("a-cylinder", {
      radius: 4.5,
      height: 0.06,
      position: "0 0.03 0",
      scale: "1.25 1 0.85",
      material: "src: #tex-pool; repeat: 5 4; roughness: 0.4",
      color: "#1b5866"
    }, g);
    // Shimmering Koi Pond water surface
    el("a-circle", {
      radius: 4.25,
      rotation: "-90 0 0",
      position: "0 0.09 0",
      scale: "1.24 0.84 1",
      "resort-water": "speedX: 0.022; speedY: -0.018; amplitude: 0.008; freq: 1.5",
      material: "src: #tex-caustic; repeat: 4 3; opacity: 0.72; transparent: true; color: #248a94; roughness: 0.14"
    }, g);

    // Pond perimeter rocks (leave clear opening around North & South bridge landings!)
    for (let i = 0; i < 20; i++) {
      const ang = (i / 20) * Math.PI * 2;
      const rx = Math.cos(ang) * 5.45;
      const rz = Math.sin(ang) * 3.72;
      if (Math.abs(rx) < 1.85) continue;
      const sc = 0.28 + (i % 3) * 0.12;
      el("a-dodecahedron", {
        position: `${rx.toFixed(2)} ${sc * 0.42} ${rz.toFixed(2)}`,
        radius: sc,
        scale: "1.2 0.7 1.0",
        color: i % 2 === 0 ? "#85817a" : "#6c6962",
        roughness: 0.95
      }, g);
    }

    // Floating green lily pads & pink lotus blossoms
    [[-2.2, 1.3], [2.4, -1.2], [-3.0, -0.8], [1.9, 1.6]].forEach(([lx, lz], i) => {
      el("a-circle", { radius: 0.36 + (i % 2) * 0.1, rotation: "-90 0 0", position: `${lx} 0.115 ${lz}`, color: "#2d7d3d", roughness: 0.7 }, g);
      if (i % 2 === 0) {
        el("a-cone", { position: `${lx} 0.18 ${lz}`, "radius-bottom": 0.12, "radius-top": 0.02, height: 0.14, color: "#ff8ab8" }, g);
      }
    });

    // 5 Animated Swimming Koi Fish!
    const koiColors = ["#ff6b2b", "#f7f3eb", "#f7a42c", "#e84a2a", "#ff8c42"];
    koiColors.forEach((col, i) => {
      const koi = el("a-entity", {
        position: "0 0.075 0",
        "koi-swim": `rx: ${(1.5 + i * 0.55).toFixed(2)}; rz: ${(0.95 + i * 0.36).toFixed(2)}; speed: ${(0.42 + (i % 3) * 0.12).toFixed(2)}; phase: ${(i * 1.3).toFixed(2)}; dir: ${i % 2 === 0 ? 1 : -1}`
      }, g);
      el("a-sphere", { scale: "0.09 0.06 0.24", color: col, roughness: 0.3 }, koi);
      el("a-cone", { rotation: "-90 0 0", position: "0 0 -0.26", "radius-bottom": 0.09, "radius-top": 0.01, height: 0.16, color: col }, koi);
    });

    // Arched Teak Footbridge spanning North-South across the pond
    const bridge = el("a-entity", { position: "0 0.08 0" }, g);
    for (let s = -4; s <= 4; s++) {
      const z = s * 0.92;
      const archY = Math.cos((s / 4.5) * Math.PI * 0.5) * 0.92;
      const tilt = Math.sin((s / 4.5) * Math.PI * 0.5) * 16;
      el("a-box", { position: `0 ${archY + 0.1} ${z}`, rotation: `${tilt} 0 0`, width: 2.0, height: 0.12, depth: 0.88, color: "#7d3d28", roughness: 0.78 }, bridge);
      // Side rail posts
      [-0.96, 0.96].forEach((rx) => {
        el("a-box", { position: `${rx} ${archY + 0.55} ${z}`, width: 0.09, height: 0.92, depth: 0.09, color: "#5e2a1b" }, bridge);
      });
    }
    [-0.96, 0.96].forEach((rx) => {
      el("a-box", { position: `${rx} 1.48 0`, width: 0.12, height: 0.08, depth: 3.6, color: "#5e2a1b" }, bridge);
    });

    // Bougainvillea Pergola Arbor on the North rim (z = -6.8)
    const perg = el("a-entity", { position: "0 0 -6.8" }, g);
    [[-3.0, 0], [3.0, 0], [-3.0, -2.0], [3.0, -2.0]].forEach(([px, pz]) => {
      el("a-box", { position: `${px} 1.5 ${pz}`, width: 0.24, height: 3.0, depth: 0.24, color: "#5e3d24" }, perg);
    });
    for (let i = -3; i <= 3; i++) {
      el("a-box", { position: `${i * 0.98} 3.06 -1.0`, width: 0.16, height: 0.16, depth: 2.8, color: "#684226" }, perg);
    }
    // Pink bougainvillea blossom clusters draped overhead
    [-2.4, -0.8, 0.9, 2.5].forEach((bx, bi) => {
      el("a-sphere", { position: `${bx} 3.22 ${bi % 2 === 0 ? -0.4 : -1.5}`, radius: 0.65, scale: "1.4 0.55 1.1", color: "#d6336c", roughness: 0.85 }, perg);
    });
    // Garden bench under pergola
    el("a-box", { position: "0 0.46 -1.1", width: 2.2, height: 0.08, depth: 0.58, color: "#7a4e2b" }, perg);
    el("a-box", { position: "0 0.80 -1.35", width: 2.2, height: 0.48, depth: 0.08, color: "#7a4e2b" }, perg);
    [-0.9, 0.9].forEach((bx) => el("a-box", { position: `${bx} 0.23 -1.1`, width: 0.12, height: 0.46, depth: 0.52, color: "#3d2f25" }, perg));

    // 4 Carved Stone Japanese Lanterns (glow warmly at night!)
    [[-6.4, -4.6], [6.4, -4.6], [-6.4, 4.6], [6.4, 4.6]].forEach(([lx, lz]) => {
      const l = el("a-entity", { position: `${lx} 0 ${lz}` }, g);
      el("a-box", { position: "0 0.42 0", width: 0.34, height: 0.84, depth: 0.34, color: "#9e988d" }, l);
      el("a-box", {
        position: "0 1.02 0",
        width: 0.36,
        height: 0.36,
        depth: 0.36,
        class: "night-glow",
        material: "color: #ffefc4; emissive: #ffb84a; emissiveIntensity: 0.35"
      }, l);
      el("a-cone", { position: "0 1.38 0", "radius-bottom": 0.46, "radius-top": 0.05, height: 0.36, "segments-radial": 4, rotation: "0 45 0", color: "#857f74" }, l);
    });

    // Animated fluttering garden butterflies
    const bColors = ["#ffbe3b", "#64d8ff", "#ff7db8"];
    bColors.forEach((col, i) => {
      const bf = el("a-entity", {
        position: `${(i - 1) * 3.0} 1.6 ${i % 2 === 0 ? 2.4 : -2.6}`,
        "butterfly-flutter": `radius: ${(1.8 + i * 0.5).toFixed(2)}; speed: ${(0.55 + i * 0.14).toFixed(2)}; phase: ${i * 2.1}`
      }, g);
      el("a-plane", { class: "wing", position: "-0.08 0 0", width: 0.16, height: 0.12, material: `color: ${col}; side: double` }, bf);
      el("a-plane", { class: "wing", position: "0.08 0 0", width: 0.16, height: 0.12, material: `color: ${col}; side: double` }, bf);
    });

    addBeacon(g, "-2.6 2.0 5.4", "garden", "Serenity Botanical Koi Garden");
  }

  function buildConferenceCentre(root) {
    const g = el("a-entity", { id: "facility-conference", position: "24 0 -18" }, root);

    // Modern limestone plinth
    el("a-box", { position: "0 0.12 0", width: 14.0, height: 0.24, depth: 11.4, material: "src: #tex-marble; repeat: 7 5; roughness: 0.38", shadow: "receive: true" }, g);

    // Walls (Back East = acoustic walnut slats, North/South = limestone + tall glass windows)
    // Extended to height 4.18 (y=0.12..4.30) so joints seal flush into the cantilevered ceiling soffit!
    el("a-box", { position: "6.8 2.22 0", width: 0.36, height: 4.16, depth: 10.9, material: "src: #tex-slat; repeat: 6 2; roughness: 0.7", shadow: "cast: true" }, g);
    el("a-box", { position: "0 2.22 -5.2", width: 14.0, height: 4.16, depth: 0.36, material: "src: #tex-stucco; repeat: 5 2" }, g);
    el("a-box", { position: "0 2.22 5.2", width: 14.0, height: 4.16, depth: 0.36, material: "src: #tex-stucco; repeat: 5 2" }, g);
    el("a-box", { position: "0.2 2.2 5.22", width: 5.6, height: 2.3, depth: 0.40, material: "color: #6ca6bd; opacity: 0.38; transparent: true; roughness: 0.12; metalness: 0.35" }, g);
    el("a-box", { position: "0.2 2.2 -5.22", width: 5.6, height: 2.3, depth: 0.40, material: "color: #6ca6bd; opacity: 0.38; transparent: true; roughness: 0.12; metalness: 0.35" }, g);
    // Front West flanking glass/stucco walls around sliding doors
    el("a-box", { position: "-6.8 2.22 -3.35", width: 0.36, height: 4.16, depth: 4.1, material: "src: #tex-stucco; repeat: 2 2" }, g);
    el("a-box", { position: "-6.8 2.22 3.35", width: 0.36, height: 4.16, depth: 4.1, material: "src: #tex-stucco; repeat: 2 2" }, g);

    // Sleek cantilevered flat modern architectural roof with wood soffit
    el("a-box", { position: "-0.4 4.35 0", width: 16.0, height: 0.42, depth: 12.6, color: "#1c4a54", shadow: "cast: true" }, g);
    el("a-box", { position: "-0.4 4.12 0", width: 15.2, height: 0.08, depth: 11.8, material: "src: #tex-wood; repeat: 6 5" }, g);
    el("a-box", { position: "-8.4 4.35 0", width: 0.14, height: 0.42, depth: 12.6, color: "#d6b05c", metalness: 0.5 }, g);

    // Interactive Sliding Glass Doors facing West
    addSlidingDoor(g, "door-conference", "-6.8 0.24 0", 90, "Conference Centre Doors");

    // Stage plinth, wooden podium & GIANT interactive projection screen!
    el("a-box", { position: "5.2 0.34 0", width: 2.8, height: 0.24, depth: 7.2, color: "#4e3626" }, g);
    el("a-box", { position: "4.6 1.02 2.2", width: 0.65, height: 1.15, depth: 0.72, color: "#684226" }, g);
    el("a-cylinder", { position: "4.5 1.72 2.2", radius: 0.02, height: 0.26, rotation: "0 0 -22", color: "#222" }, g);

    // Interactive Presentation Screen (click to cycle 3 slides!)
    el("a-box", { position: "6.56 2.45 0", width: 0.08, height: 2.75, depth: 4.82, color: "#1d2228" }, g);
    el("a-plane", {
      id: "conf-screen",
      position: "6.49 2.45 0",
      rotation: "0 -90 0",
      width: 4.62,
      height: 2.60,
      class: "clickable",
      "slide-cycler": "",
      "interactive-spot": "title: Click Screen to Next Slide",
      material: "src: #tex-slide-1; emissive: #ffffff; emissiveIntensity: 0.18; roughness: 0.35"
    }, g);

    // 3 rows x 4 columns of conference seating facing East toward screen
    [-3.2, -1.3, 0.6].forEach((rx) => {
      [-2.8, -0.95, 0.95, 2.8].forEach((cz) => {
        el("a-entity", { "gltf-model": "#model-chair", position: `${rx} 0.24 ${cz}`, rotation: "0 90 0" }, g);
      });
    });

    // Recessed warm ceiling light inside hall
    el("a-light", {
      type: "point",
      color: "#ffebd0",
      intensity: 0.0,
      distance: 15,
      decay: 2,
      position: "0 3.7 0",
      class: "night-point-light"
    }, g);

    addBeacon(g, "-8.2 2.0 0", "conference", "Coral Reef Conference Centre");
  }

  function buildLandscapingAndClouds(root) {
    // Strategic Palm Trees framing sightlines without blocking central cameras!
    const palms = [
      [-10, 30, 1.05, 18], [10, 30, 1.0, 210],
      [-15, 22, 1.12, 45], [15, 22, 1.08, 120],
      [-16, 12, 1.0, 88], [16, 12, 1.14, 15],
      [-32, 10, 1.18, 65], [-33, -6, 1.05, 185],
      [-31, -22, 1.12, 30], [33, 12, 1.1, 270],
      [33, -6, 1.0, 140], [32, -28, 1.16, 75],
      [-12, -22, 1.08, 110], [-11, -33, 1.22, 235],
      [11, -32, 1.15, 310], [0, -35, 1.25, 20],
      [-22, -31, 1.1, 95], [22, -31, 1.08, 165],
      [-20, 26, 0.96, 205], [21, 26, 1.04, 340]
    ];
    palms.forEach(([x, z, sc, ry]) => addPalm(root, x, z, sc, ry));

    // Flowering tropical bushes framing pathways, decks & garden
    const bushes = [
      [-8.5, 24, 1.0, 12], [8.5, 24, 1.0, 95],
      [-7.2, 13.5, 0.95, 45], [7.2, 13.5, 0.95, 130],
      [-15.2, 7.6, 1.1, 20], [15.2, 7.6, 1.1, 70],
      [-16.4, -20.5, 1.0, 18], [14.8, -11.5, 0.95, 205],
      [-7.5, -18.5, 1.05, 30], [7.5, -18.5, 1.05, 115],
      [-8.2, -31.0, 1.15, 55], [8.2, -31.0, 1.15, 185],
      [-11.2, -3.5, 0.85, 42], [-11.2, 3.5, 0.85, 128],
      [11.2, -3.5, 0.85, 76], [11.2, 3.5, 0.85, 210],
      [-6.5, 33.8, 1.05, 10], [6.5, 33.8, 1.05, 190]
    ];
    bushes.forEach(([x, z, sc, ry]) => addBush(root, x, z, sc, ry));

    // Soft layered atmospheric drifting clouds
    const cloudConfigs = [
      { x: -42, y: 26, z: -28, s: 1.4, spd: 0.55 },
      { x: -12, y: 29, z: -42, s: 1.7, spd: 0.42 },
      { x: 24, y: 27, z: -24, s: 1.5, spd: 0.62 },
      { x: 52, y: 31, z: -38, s: 1.8, spd: 0.36 },
      { x: -28, y: 32, z: 12, s: 1.3, spd: 0.48 },
      { x: 34, y: 28, z: 8, s: 1.25, spd: 0.58 }
    ];
    cloudConfigs.forEach((c) => {
      const cl = el("a-entity", {
        position: `${c.x} ${c.y} ${c.z}`,
        scale: `${c.s} ${c.s * 0.68} ${c.s}`,
        "cloud-drift": `speed: ${c.spd}; bounds: 78`
      }, root);
      const cMat = "color: #ffffff; opacity: 0.86; transparent: true; roughness: 1.0; shader: flat";
      el("a-sphere", { radius: 3.1, "segments-width": 10, "segments-height": 8, position: "0 0 0", material: cMat }, cl);
      el("a-sphere", { radius: 2.3, "segments-width": 10, "segments-height": 8, position: "-2.8 -0.3 0.5", material: cMat }, cl);
      el("a-sphere", { radius: 2.45, "segments-width": 10, "segments-height": 8, position: "2.9 -0.25 -0.4", material: cMat }, cl);
      el("a-sphere", { radius: 1.9, "segments-width": 10, "segments-height": 8, position: "0.8 0.9 0.7", material: cMat }, cl);
    });
  }

  window.buildResortWorld = function () {
    const worldRoot = document.querySelector("#resort-world");
    if (!worldRoot) return;
    buildGroundAndRoads(worldRoot);
    buildReception(worldRoot);
    buildPoolAndFountain(worldRoot);
    buildChalets(worldRoot);
    buildRestaurant(worldRoot);
    buildBotanicalGarden(worldRoot);
    buildConferenceCentre(worldRoot);
    buildLandscapingAndClouds(worldRoot);
  };
})();
