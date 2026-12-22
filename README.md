# Abhishek Kesarwani — Interactive 3D Multi-Page Portfolio

Multi-page creative-engineering portfolio built around the **Alabaster Studio & Spatial Canvas** design direction (`#F5F5F3` paper, `#0C0C0E` obsidian, single `#E04F26` signal-vermilion accent). Combines **Blender 5.3 PBR `.glb` models**, **prebuilt 3D WebGL (`cobe` globe)**, **21st.dev-adapted motion primitives**, custom **GLSL shaders**, and **scroll/cursor-scrubbed AI video frame sequences**.

**Current role:** Software & 3D Web Developer at **Kinetic Drive Tech Solutions** — built the company site [`kineticdrive.in`](https://kineticdrive.in) (opens with a full-viewport shutter curtain transition).  
**Freelance status:** Open to freelance projects · [LinkedIn](https://www.linkedin.com/in/abhishek-santoshkumar-kesarwani-1723682a1/) · `mrzubane786@gmail.com`

---

## Routes

- **`/` (Home):** Full-bleed Hero with masked headline, pointer-reactive GLSL field, scroll-scrubbed 7-layer hardware core + telemetry HUD, oversized marquee, **Kinetic Drive Tech Solutions** `TiltCard3D` spotlight (`kineticdrive.in` portal transition), and 3D portal cards.
- **`/work` (Work & Systems):** Featured `kineticdrive.in` banner + filterable WAI-ARIA tablist across 6 anonymised project categories (`Static websites`, `Dynamic web apps`, `E-commerce`, `Business software — ERP`, `CRM & booking`, `AI systems & agents`) paired with a real-time Blender `monolith_stack.glb` viewer (`Live 3D` ↔ `Motion film`).
- **`/lab` (Interactive 3D Lab):** Dedicated interactive playground showcasing all 3 Blender 5.3 GLBs (`gyro_core.glb` with **Calm / Turbo** & **Expand rings**, `optical_dial.glb` with **Explode layers** & **Turntable**, and `monolith_stack.glb` with live **0–100% separation slider**) + GLSL contour shader.
- **`/about` (About & Notes):** Editorial profile, current role spotlight, 21st.dev `SpotlightCard` capabilities grid, 5 verified GitHub open-source builds, 4 real Medium articles (`@mrzubane786`), and certifications.
- **`/contact` (Freelance & Contact):** Deep-ink studio contact page paired with an interactive draggable **`cobe` 3D WebGL globe** pinned to Prayagraj, India, social index, email CTA, and docked `Ask Nemo` assistant.

---

## Tech Stack

- **App:** Next.js 16 (App Router, Turbopack), React 19, TypeScript (strict), Tailwind CSS v4
- **3D & Shaders:** Three.js, React Three Fiber + Drei, Blender 5.3 headless PBR pipeline ([`scripts/build_blender_assets.py`](scripts/build_blender_assets.py)), [`cobe`](https://cobe.vercel.app/) 3D globe, custom GLSL contour shader
- **Motion & UI:** `motion/react` (`<MotionConfig reducedMotion="user">`), `Magnetic` & `SpotlightCard` (21st.dev adapted), `TiltCard3D`, full-viewport `TransitionProvider` shutter curtain, Phosphor Icons
- **Assistant:** Native `<dialog>` `Ask Nemo` drawer backed by `/api/chat` (OpenRouter, strict knowledge boundaries, 400 validation, 15s timeout)
- **Verification:** Playwright E2E across all 5 routes, ESLint, TypeScript `tsc --noEmit`, independent `code-auditor` review

---

## Commands

```bash
npm install
npm run dev          # Local development
npx tsc --noEmit     # Type check
npm run lint         # ESLint
npm run build        # Production build
npm run start        # Local production server
npx playwright test  # E2E suite (all 5 routes + Nemo security + 390px overflow)
```

### Rebuild Blender 5.3 Assets

```bash
"C:/Program Files/Blender Foundation/Blender 5.3/blender.exe" --background --python scripts/build_blender_assets.py
```

Outputs `public/models/optical_dial.glb` (247 KB), `public/models/monolith_stack.glb` (113.7 KB), and `public/models/gyro_core.glb` (205 KB) — offline-safe uncompressed GLBs with zero external Draco CDN dependency.

### Slice Video → WebP Frame Sequence

```bash
node scripts/video-to-frames.mjs <input.mp4> public/frames/hero 12 1280 78
```
