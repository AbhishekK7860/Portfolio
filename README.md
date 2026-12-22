<p align="center">
  <img src="docs/assets/hero-banner.svg" alt="Abhishek Kesarwani — Interactive 3D Multi-Page Portfolio" width="100%" />
</p>

<p align="center">
  <a href="https://kineticdrive.in"><img src="https://img.shields.io/badge/Current_Role-Kinetic_Drive_Tech_Solutions-0C0C0E?style=flat-square&labelColor=141417" alt="Kinetic Drive Tech Solutions" /></a>
  <a href="https://www.linkedin.com/in/abhishek-santoshkumar-kesarwani-1723682a1/"><img src="https://img.shields.io/badge/Status-Open_to_Freelance-E04F26?style=flat-square&labelColor=0C0C0E" alt="Open to freelance projects" /></a>
  <img src="https://img.shields.io/badge/Next.js-16.3.3-0C0C0E?style=flat-square&logo=nextdotjs&logoColor=F5F5F3" alt="Next.js 16" />
  <img src="https://img.shields.io/badge/Blender-5.3_GLB-0C0C0E?style=flat-square&logo=blender&logoColor=E04F26" alt="Blender 5.3" />
  <img src="https://img.shields.io/badge/Playwright-10%2F10_Passing-0C0C0E?style=flat-square&logo=playwright&logoColor=F5F5F3" alt="Playwright 10/10" />
</p>

<p align="center">
  <strong>Full-stack, AI &amp; 3D web developer in Prayagraj, India.</strong><br/>
  Built around the <em>Alabaster Studio &amp; Spatial Canvas</em> system — combining real-time Blender 5.3 PBR models, custom WebGL GLSL shaders, a draggable <code>cobe</code> 3D globe, 21st.dev-adapted motion primitives, and 300 scroll/cursor-scrubbed WebP frames.
</p>

<p align="center">
  <a href="https://kineticdrive.in"><strong>kineticdrive.in</strong></a>
  &nbsp;·&nbsp;
  <a href="https://www.linkedin.com/in/abhishek-santoshkumar-kesarwani-1723682a1/">LinkedIn</a>
  &nbsp;·&nbsp;
  <a href="https://medium.com/@mrzubane786">Medium</a>
  &nbsp;·&nbsp;
  <a href="https://github.com/AbhishekK7860">GitHub</a>
  &nbsp;·&nbsp;
  <a href="mailto:mrzubane786@gmail.com">mrzubane786@gmail.com</a>
</p>

---

## Blender 5.3 Hardware Specimens

Three procedural, high-subdivision industrial hardware assemblies generated headlessly with [`scripts/build_blender_assets.py`](scripts/build_blender_assets.py) and exported as uncompressed, offline-safe `.glb` files (**565.8 KB combined** — zero external Draco CDN dependency).

<table>
  <tr>
    <td width="33.3%" align="center" valign="top">
      <img src="docs/assets/gyro_core.webp" alt="Orbital Gimbal Gyroscope Blender render" width="100%" /><br/>
      <sub><strong>Orbital Gimbal Gyroscope</strong><br/><code>gyro_core.glb</code> · 205.1 KB<br/>3 counter-rotating rings · Calm / Turbo · Expand</sub>
    </td>
    <td width="33.3%" align="center" valign="top">
      <img src="docs/assets/monolith_stack.webp" alt="Layered Monolith Stack Blender render" width="100%" /><br/>
      <sub><strong>Layered Monolith Stack</strong><br/><code>monolith_stack.glb</code> · 113.7 KB<br/>5 chamfered layers · Live slider &amp; tab-linked</sub>
    </td>
    <td width="33.3%" align="center" valign="top">
      <img src="docs/assets/optical_dial.webp" alt="Optical Rotary Dial Blender render" width="100%" /><br/>
      <sub><strong>Optical Rotary Dial</strong><br/><code>optical_dial.glb</code> · 247.0 KB<br/>60-flute titanium bezel · Explode / Assemble</sub>
    </td>
  </tr>
</table>

---

## Multi-Page Studio Architecture

Every route shares [`AppShell`](src/app/components/AppShell.tsx): a persistent solid theme-switching `TopBar` with a 2px vermilion scroll-progress rail, full-viewport shutter curtain route transitions ([`TransitionContext`](src/app/components/motion/TransitionContext.tsx)), `<MotionConfig reducedMotion="user">`, and the docked native `<dialog>` **Ask Nemo** assistant.

| Route | Theme | Purpose & Signature Interactions |
| :--- | :--- | :--- |
| **`/`** | Paper → Night | Full-bleed hero with masked display headline, pointer-reactive GLSL contour field, scroll-scrubbed 7-layer hardware core + telemetry bar (`00%`–`100%`), oversized `KineticMarquee`, **Kinetic Drive Tech Solutions** `TiltCard3D` spotlight (`kineticdrive.in` portal curtain), and 3 interactive 3D portal cards. |
| **`/work`** | Night | Featured `kineticdrive.in` spotlight + filterable, keyboard-accessible WAI-ARIA tablist across **6 anonymised project categories** (`Static websites`, `Dynamic web apps`, `E-commerce`, `Business software — ERP`, `CRM & booking`, `AI systems & agents`) paired with the live Blender `monolith_stack.glb` viewer (`Live 3D` ↔ `Motion film`). |
| **`/lab`** | Night | Dedicated 3D playground hosting all three Blender 5.3 `.glb` specimens — gyroscope speed & ring expansion, optical dial explosion & AI turntable, and monolith layer-separation slider (`0–100%`) — over a live GLSL field. |
| **`/about`** | Paper | Editorial profile, current role at **Kinetic Drive Tech Solutions**, 21st.dev `SpotlightCard` capabilities grid, verified GitHub open-source builds (`AI Recruiter Pipeline`, `StadiumOps AI`, `Builder ID`, `CarbonMind AI`, `ClimateIQ`), 4 real Medium articles (`@mrzubane786`), and certifications. |
| **`/contact`** | Night | Freelance contact studio (`Open to freelance projects`), `Magnetic` email CTA (`mrzubane786@gmail.com`), 2×2 social index, docked `Ask Nemo` trigger, and an interactive draggable **`cobe` 3D WebGL globe** pinned to Prayagraj, India (`25.4358° N, 81.8463° E`). |

> **Privacy by design:** Publicly highlights **Kinetic Drive Tech Solutions** and the flagship company site [`kineticdrive.in`](https://kineticdrive.in) (with a popup-safe native `<a>` portal curtain transition). All private client names remain strictly anonymised across copy, data files, and Nemo's system prompt.

---

## System & 3D Asset Pipeline

```mermaid
flowchart LR
  subgraph Assets ["Asset Pipelines"]
    B["Blender 5.3 Headless<br/>(build_blender_assets.py)"] --> G["3 Offline GLBs<br/>565.8 KB total"]
    V["AI 3D Video (.mp4)<br/>(gitignored locally)"] --> F["ffmpeg + ffprobe<br/>(video-to-frames.mjs)"]
    F --> W["300 WebP Frames<br/>3.25 MB total"]
  end

  subgraph Runtime ["Next.js 16 App Router (Turbopack)"]
    G --> R3F["React Three Fiber + Drei<br/>Gyro · Dial · Monolith"]
    W --> SCR["Damped rAF Canvas Scrubbers<br/>Hero · Slabs · Turntable"]
    SH["Custom GLSL Shader + cobe Globe"] --> UI["AppShell · MotionConfig<br/>TransitionProvider · Ask Nemo"]
    R3F --> UI
    SCR --> UI
  end

  subgraph Edge ["Server Route"]
    UI --> API["POST /api/chat<br/>Strict Zod-style checks · 15s timeout"]
    API --> OR["OpenRouter API<br/>(OPENROUTER_API_KEY server-only)"]
  end
```

### Verified Payload Budget

| Asset | Path | Count / Res | Size | Role |
| :--- | :--- | :--- | ---: | :--- |
| Gyroscope GLB | `public/models/gyro_core.glb` | 5 named meshes | `205.1 KB` | Real-time gimbal (`/lab`) |
| Optical Dial GLB | `public/models/optical_dial.glb` | 7 named meshes | `247.0 KB` | Explodable dial (`/about`, `/lab`) |
| Monolith Stack GLB | `public/models/monolith_stack.glb` | 5 named layers | `113.7 KB` | Tab-driven stack (`/work`, `/lab`) |
| Hero Sequence | `public/frames/hero/` | 120 × `1280×720` | `1.95 MB` | Scroll-scrubbed exploded core (`/`) |
| Slabs Sequence | `public/frames/slabs/` | 80 × `960×540` | `0.65 MB` | Cropped film fallback (`/work`, `/lab`) |
| Dial Sequence | `public/frames/dial/` | 100 × `960×540` | `0.65 MB` | Cursor-scrubbed turntable (`/about`, `/lab`) |
| Static Posters | `public/images/` | `dial.webp`, `slab.webp` | `17.2 KB` | Instant LCP & reduced-motion posters |

---

## Design System

<p align="center">
  <img src="docs/assets/design-tokens.svg" alt="Concept B Design System Color Tokens" width="100%" />
</p>

- **Typography:** `Geist` (display & UI) and `Geist Mono` (coordinates, indexes, telemetry) via `next/font/google`.
- **Floor invariants:** Zero literal hex colors inside `src/app/components/**`, zero `transition: all`, GPU-only `transform`/`opacity` animations, `overflow-x: clip` on `html`/`body`, `scroll-padding-top: 5rem` clearing the fixed header, instant `:focus-visible` accent rings, and full `prefers-reduced-motion: reduce` fallbacks (`<MotionConfig reducedMotion="user">`, static posters, hidden motion toggles).
- **WebGL hygiene:** Offscreen-paused `requestAnimationFrame` loops (`IntersectionObserver`), `webglcontextlost` fallbacks on every canvas, `componentDidCatch` error boundaries, cached `useGLTF` scenes, and capped DPR (`1–1.5` shaders, `1–2` R3F).

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Framework & UI** | Next.js `16.3.3` (App Router, Turbopack), React `19.2.8`, TypeScript `5` (strict, zero `any`), Tailwind CSS `4` |
| **3D & Shaders** | Three.js `0.185.1`, React Three Fiber `9.7`, Drei `10.7`, Blender `5.3.1` (headless Python API), `cobe` `2.2.1`, custom GLSL contour shader |
| **Motion & Primitives** | `motion` `13.1` (`motion/react`), 21st.dev-adapted `Magnetic` & GPU-only `SpotlightCard`, `TiltCard3D`, `KineticMarquee`, Phosphor Icons |
| **Backend & AI** | Next.js Route Handler (`/api/chat`) → OpenRouter API with strict 400 validation, `MAX_MESSAGES=40`, `MAX_MESSAGE_LENGTH=2000`, `AbortController` 15s timeout |
| **Verification** | Playwright `1.62` (Chromium E2E), ESLint `9`, TypeScript `tsc --noEmit` |

---

## Local Development

```bash
git clone https://github.com/AbhishekK7860/Portfolio.git
cd Portfolio
npm install
npm run dev
```

Configure `.env.local` (never commit secrets) only if testing **Ask Nemo** locally:

```env
OPENROUTER_API_KEY=your_openrouter_key_here
OPENROUTER_MODEL=nvidia/nemotron-3.5-lightning:free
```

### Verification Commands

```bash
npx tsc --noEmit      # Strict TypeScript check
npm run lint          # ESLint (0 errors, 0 warnings)
npm run build         # Production build (5 static routes + /api/chat)
npx playwright test   # 10 E2E tests (routes, tabs, 3D controls, portal, Nemo, 390px)
```

### Asset Pipeline Commands

```bash
# Regenerate all 3 Blender 5.3 GLBs + local preview renders
"C:/Program Files/Blender Foundation/Blender 5.3/blender.exe" --background --python scripts/build_blender_assets.py

# Slice any MP4/MOV/WebM into an optimized WebP sequence + manifest.json (uses execFileSync)
node scripts/video-to-frames.mjs <input.mp4> public/frames/hero 12 1280 78
```

---

## Project Structure

```text
Portfolio/
├── docs/assets/                # README hero banner, token swatches & Blender WebP previews
├── public/
│   ├── frames/{hero,slabs,dial}/  # 300 optimized WebP frames + manifest.json (3.25 MB)
│   ├── images/{dial,slab}.webp    # Static LCP / reduced-motion posters (17.2 KB)
│   └── models/*.glb               # 3 Blender 5.3 PBR assets (565.8 KB)
├── scripts/
│   ├── build_blender_assets.py    # Headless Blender 5.3 procedural geometry + PBR export
│   └── video-to-frames.mjs        # Safe execFileSync ffmpeg/ffprobe slicer
├── src/
│   ├── app/
│   │   ├── page.tsx               # /        Home showcase
│   │   ├── work/page.tsx          # /work    Kinetic Drive banner + What I build
│   │   ├── lab/page.tsx           # /lab     Interactive 3D Lab (all 3 GLBs)
│   │   ├── about/page.tsx         # /about   Bio, Capabilities, AI builds & Field notes
│   │   ├── contact/page.tsx       # /contact Freelance studio + cobe 3D globe
│   │   ├── api/chat/route.ts      # POST /api/chat (Ask Nemo backend)
│   │   └── components/
│   │       ├── motion/            # TransitionContext, KineticMarquee, MaskedHeadline, ScrollProgressRail, Reveal
│   │       ├── sections/          # HomeShowcase, Hero, KineticSpotlight, WhatIBuild, LabShowcase, About, NotesSection, ContactView, SiteFooter
│   │       ├── shell/             # TopBar (next/link + solid theme switch + mobile <dialog>)
│   │       ├── three/             # GyroViewer, DialViewer, MonolithViewer, HeroSequence, SlabSequence, FreelanceGlobe, ArchitecturalShaderField
│   │       └── ui/                # Magnetic, SpotlightCard, TiltCard3D
│   ├── data/                      # services.ts, about.ts, skills.ts, projects.ts, experiments.ts, writing.ts
│   ├── hooks/                     # usePrefersReducedMotion.ts (useSyncExternalStore)
│   └── lib/                       # site.ts, utils.ts
└── tests/                         # portfolio.spec.ts & chatbot.spec.ts (Playwright)
```

---

## Engineering Discipline & AI Tooling Evidence

Built on branch `redesign/alabaster` with a **Plan → Implement → Verify → Independent Audit** workflow:

- **Blender 5.3 + Visual Inspection:** Every `.glb` preview render and cropped video frame was visually inspected before shipping (catching and removing bottom-right Gemini corner marks cleanly with `ffmpeg`).
- **Prebuilt Component Audit:** Pulled and adapted 21st.dev primitives (`@ibelick/magnetic` → `Magnetic`, PrequelUI `SpotlightCard`). Evaluated `@designcodeio/threeui`'s `OrbitalSphereBackground`, caught a real grey-blob rendering artifact + duplicate Three.js bundle warning during live mobile QA, and **removed it** in favor of the custom pointer-reactive GLSL `ArchitecturalShaderField`.
- **Multi-Round Independent Code Audit (`code-auditor`):** Fixed every blocking finding across all iterations — WCAG contrast (`#b83b18` at `5.23:1` on paper), GPU-only `SpotlightCard` transforms, `<MotionConfig reducedMotion="user">` + hidden reduced-motion toggles, offscreen-paused WebGL shaders, `webglcontextlost` handlers across every canvas, popup-safe native `<a>` portal links with `isSafeHttpUrl`, timer pruning, `/api/chat` strict 400 validation, and consistent Kinetic Drive prompt rules.
- **External Model Router QA:** Initial data drafting tested `poolside/laguna-xs-2.1` (`nvidia`): `services.ts` and `about.ts` were accepted after trimming; `site.ts` was rejected and rewritten by the lead agent after catching an `astro/config` hallucination and masked email. Subsequent timeouts/disconnects fell back cleanly to lead authorship.
- **Final Verification Evidence:**
  - `npx tsc --noEmit` → exit `0`
  - `npm run lint` → exit `0` (**0 errors, 0 warnings**, down from 12 errors / 9 warnings baseline)
  - `npm run build` → exit `0` (all 5 routes static-prerendered)
  - `npx playwright test` → **10/10 passing** (routes, tablist, 3D toggles, `kineticdrive.in` transition curtain, Nemo security/error handling, `390×844` overflow, `prefers-reduced-motion`)
  - Live browser visual QA across `1440×900` and `390×844` viewports

---

<p align="center">
  <sub>© 2026 Abhishek Kesarwani · Prayagraj, India · Working at <a href="https://kineticdrive.in">Kinetic Drive Tech Solutions</a> · Open to freelance projects</sub>
</p>
