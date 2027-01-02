# Adablah's Beach Resort — Interactive Virtual Tourist Resort (A-Frame)

An immersive, fast-loading, interactive 3D Virtual Tourist Resort built with **A-Frame 1.6.0 (WebVR/WebXR)** demonstrating 3D modeling, compressed procedural texturing, dynamic lighting, animation, interactivity, performance optimization, and idiomatic **Entity-Component-System (ECS)** architecture.

---

## How to Run

Because browsers restrict loading local `.glb` 3D models and WebGL textures over the `file://` protocol (CORS policy), run the project using a lightweight local HTTP server inside the `AFrameExams` folder:

### Option 1 — Python (recommended)
```bash
cd AFrameExams
python -m http.server 8000
```
Then open **http://localhost:8000** in Chrome, Edge, or Firefox.

### Option 2 — VS Code Live Server
Open the `AFrameExams` folder in VS Code and click **"Go Live"** on `index.html`.

### Option 3 — Node.js
```bash
cd AFrameExams
npx serve .
```

> **Offline Ready:** `vendor/aframe.min.js` is bundled locally — zero internet connection or CDN requests are required!

---

## Facilities Included (6 Complete Facilities)

1. **Grand Reception & Entrance Pavilion** — Open-air limestone lobby, marble floor, curved concierge desk with bell & monitors, luggage trolley, waiting lounge, directory kiosk, waving entry banners, and **interactive auto/click sliding glass doors**.
2. **Lagoon Swimming Pool & Relaxation Deck** — Recessed mosaic-tiled pool with shimmering animated caustic water, submerged LED lights, floating swim ring, teak sun loungers, canvas umbrellas, VIP cabana with swaying curtains, and a **sculpted 3-tier courtyard fountain with parabolic water jets**.
3. **Luxury Guest Chalets & Villa Wing** — Full walk-in furnished *Ocean Breeze Villa* (king four-poster canopy bed, nightstands with glowing lamps, framed sunset art, wardrobe, TV console, rotating ceiling fan, private deck) plus a companion *Palm Grove Suite* and interactive sliding patio doors.
4. **Horizon Bistro — Restaurant & Coastal Bar** — Thatch-roofed terrace pavilion with terrazzo flooring, acoustic walnut wall, bar counter with stools & backlit bottles, espresso/buffet station with **animated rising steam**, chalkboard menu, fairy string lights, spinning ceiling fans, and furnished dining tables.
5. **Serenity Botanical Koi Garden** — River-pebble zen courtyard featuring a shimmering koi pond with **5 animated swimming koi fish**, floating lotus pads, arched teak footbridge, bougainvillea pergola, carved stone Japanese lanterns, and **fluttering butterflies**.
6. **Coral Reef Conference & Event Centre** — Modern glass-and-limestone pavilion with cantilevered awning, acoustic wood-slat wall, podium, seating rows, interactive sliding doors, and a **clickable projection screen** that cycles through 3 presentation slides.

Plus connecting **travertine pathways, perimeter asphalt road, stone welcome arch gate, solar bollard lights, street lamps, and parked electric resort shuttle SUVs (`.glb`)**.

---

## Controls & Navigation

| Action | Control |
|---|---|
| **Look around** | Click & drag mouse (or drag touch on mobile / head-track in VR) |
| **Walk / Explore** | `W` `A` `S` `D` or Arrow keys |
| **Jump to Facility** | Bottom navigation dock or keys `1`–`8` |
| **Guided Auto Tour** | Click **Auto Tour** in bottom dock |
| **Interact** | Click glowing gold beacons, sliding glass doors, ceiling fans, or the conference projection screen |
| **Toggle Nearest Door** | Press `E` |
| **Day / Sunset / Night / Auto** | Top bar buttons or press `N` |
| **Ambient Resort Sound** | Top bar **Sound** toggle or press `M` (zero-asset Web Audio API!) |
| **Performance Stats** | Top bar **Stats** button or press `P` (live FPS, draw calls, triangles, load time) |
| **Hide / Show UI** | Top bar **Hide UI** button or press `H` |
| **Enter WebVR / WebXR** | Bottom-right VR headset button |

---

## A-Frame ECS Architecture (`js/components.js`)

| Component | Responsibility |
|---|---|
| `resort-water` | Scrolling caustic UV animation & subtle vertical ripple wave |
| `fountain-jets` | Pooled parabolic water droplet arcs + expanding splash rings |
| `sliding-door` | Smooth click + proximity-triggered double glass sliding doors |
| `ceiling-fan` | Smooth rotating ceiling fan with click-to-cycle speeds (Off / Low / Med / High) |
| `wind-sway` | Organic sinusoidal breeze sway for palms, cabana curtains & entry flags |
| `koi-swim` | Elliptical swimming path with heading orientation & tail wobble |
| `butterfly-flutter` | Figure-eight fluttering motion with flapping wings |
| `cloud-drift` | Continuous atmospheric drifting clouds with seamless wrap-around |
| `steam-wisp` | Rising semi-transparent wisps over the bistro hot station |
| `slide-cycler` | Cycles conference screen textures across 3 presentation slides |
| `interactive-spot` | Hover scale feedback, tooltip readout & facility info panel trigger |
| `beacon-float` | Subtle floating animation on interactive facility markers |
| `day-night-cycle` | Dynamic sky/fog colors, sun/moon arc, shadow light & automatic night-lamp switching |
| `camera-rig-ctrl` | Smooth ease-in-out teleportation & world boundary clamping |
| `perf-hud` | Real-time FPS, draw calls, triangle count & load time readout |

---

## Performance & Optimization Summary

- **Total 3D Models (8 optimized binary `.glb` files):** `128.7 KB`
  - `palm_tree.glb` (504 tris), `lounger.glb` (284 tris), `resort_car.glb` (556 tris), `lounge_sofa.glb` (240 tris), `fountain_tier.glb` (864 tris), `dining_chair.glb` (144 tris), `decorative_vase.glb` (186 tris), `tropical_bush.glb` (310 tris)
- **Total Compressed Textures (20 power-of-two JPG/PNG files):** `260.1 KB`
- **Total Media Asset Payload:** **`~389 KB`** (loads in under 1 second on localhost!)
- **Self-Hosted A-Frame 1.6.0 (`vendor/aframe.min.js`):** Zero external CDN latency
- **Zero External Audio Files:** Procedural Web Audio API breeze & UI chimes (`0 KB`)
- **Smart GPU Budgeting:** Bounded `1024×1024` PCFSoft directional shadow frustum, shared `<a-assets>` geometry/material caching, selective shadow casting, and practical point lights automatically disabled during bright midday (`intensity: 0`).

---

## Acknowledgements & External Resources

- **A-Frame v1.6.0** (MIT License) — [https://aframe.io](https://aframe.io) — bundled locally inside `vendor/aframe.min.js` for WebVR/WebXR rendering and ECS architecture.
- **Three.js** (MIT License) — included inside A-Frame for WebGL2 rendering and glTF 2.0 loading.
- **Custom 3D Models (`assets/models/*.glb`)** — All eight binary glTF 2.0 models were generated programmatically using a custom Python script (zero downloaded 3D environments or unlicensed assets).
- **Custom Textures & Signage (`assets/textures/*`)** — All 20 seamless JPG/PNG textures, signage, menus, artwork, and presentation slides were generated procedurally with Python + Pillow (PIL).
- **Audio** — Synthesized procedurally in real time with the browser’s built-in Web Audio API (no external audio files).
- **Hosting** — Deployed via GitHub Pages at [https://adablahselorm2-alt.github.io/AFrameExams/](https://adablahselorm2-alt.github.io/AFrameExams/).

---

## Project Structure

```
AFrameExams/
├── index.html               # Main A-Frame scene, <a-assets> & HUD markup
├── README.md                # Documentation & optimization summary
├── css/
│   └── style.css            # Glassmorphic resort UI & loading screen
├── js/
│   ├── data.js              # Facility metadata, viewpoints & rates
│   ├── components.js        # 15 custom A-Frame ECS components + Web Audio
│   ├── resort-builder.js    # Modular procedural resort composer
│   └── app.js               # HUD controller, tour, shortcuts & loader
├── vendor/
│   └── aframe.min.js        # Local A-Frame 1.6.0 runtime
└── assets/
    ├── models/              # 8 low-poly binary glTF 2.0 (.glb) models
    └── textures/            # 20 compressed seamless JPG/PNG textures & signs
```
