# Abhishek Kesarwani — Portfolio

Minimal editorial portfolio built around the **Alabaster Studio & Spatial Canvas** design direction (`#F5F5F3` gallery paper, `#0C0C0E` obsidian showcase, single `#E04F26` signal-vermilion accent). Focuses on the **types of systems** built — static & dynamic websites, e-commerce stores, business ERPs, booking/CRM tools and multi-agent AI pipelines — without disclosing private client names.

**Status:** Open to freelance projects · [LinkedIn](https://www.linkedin.com/in/abhishek-santoshkumar-kesarwani-1723682a1/) · `mrzubane786@gmail.com`

---

## Stack

- **Framework:** Next.js 16 (App Router, Turbopack), React 19, TypeScript (strict)
- **Styling:** Tailwind CSS v4 design tokens in [`src/app/globals.css`](src/app/globals.css)
- **Typography:** Geist & Geist Mono via `next/font/google`
- **Motion:** `motion/react` (GPU-only `transform`/`opacity`, `prefers-reduced-motion` gated)
- **3D & Scroll Sequences:** React Three Fiber + Drei (`DialViewer`) and a custom canvas frame-sequence scrubber (`HeroSequence`)
- **Icons:** Phosphor Icons
- **Assistant:** `Ask Nemo` native `<dialog>` drawer backed by `/api/chat` (OpenRouter, strict knowledge boundaries, timeout & input sanitization)
- **Testing:** Playwright E2E, ESLint, TypeScript `tsc --noEmit`

---

## Key Sections

1. **Hero (`#home`):** Headline, positioning sentence, two primary CTAs, LinkedIn freelance availability link and `<HeroSequence />` scroll-scrubbed 3D core with subtle cursor tilt.
2. **What I build (`#work`):** Matte obsidian band with filterable, keyboard-accessible tablist (`aria-selected` / `tabpanel`) covering 6 project categories, anonymised example engagements, repo-verified stack tags and Blender hardware slab preview.
3. **About & Capabilities (`#about`):** Balanced two-column layout pairing concise factual bio + interactive `<DialViewer />` (`public/models/dial.glb`) above a 4-column hairline-divided capability matrix and verified certifications.
4. **Open-source & Field notes (`#notes`):** Verified GitHub AI/full-stack builds alongside the 4 real Medium articles (`@mrzubane786`).
5. **Contact & Footer (`#contact`):** Deep-ink band with email CTA, 2×2 social index and inline docked `Ask Nemo` trigger (zero floating widgets overlapping content or footer).

---

## Local Development

```bash
npm install
npm run dev
```

Verify static quality and tests:

```bash
npx tsc --noEmit
npm run lint
npm run build
npx playwright test
```

Configure `.env.local` (never commit secrets) if testing `/api/chat` locally:

```bash
OPENROUTER_API_KEY=...
OPENROUTER_MODEL=nvidia/nemotron-3.5-lightning:free
```

---

## 3D Assets & Video-to-Frames Pipeline

`HeroSequence` reads `/frames/hero/manifest.json` (`{ count, width, height, pattern }`), renders Frame 1 immediately as an LCP poster (`fetchPriority="high"`), progressively preloads the remaining frames on idle and scrubs them via a damped `requestAnimationFrame` lerp loop tied to scroll progress.

To drop in **any AI-generated 3D `.mp4` / `.mov` / `.webm` video** (single continuous shot, matching `#F5F5F3` background):

```bash
node scripts/video-to-frames.mjs assets/hero-3d.mp4 public/frames/hero 24 1280 80
```

This requires `ffmpeg` and `ffprobe` on `PATH`, uses `execFileSync` (no shell interpolation), strips stale `frame_*.webp` files, converts frames to WebP and writes `public/frames/hero/manifest.json`.

### Optional Blender PBR Assets

- `public/frames/hero/` — 120-frame exploded modular ceramic/aluminium/smoked-glass core (`assets/blender/hero_core.blend`)
- `public/models/dial.glb` + `public/images/dial.webp` — ceramic & knurled-titanium optical dial for `DialViewer`
- `public/images/slab.webp` — dark anodised slab study for the `What I build` preview panel

---

## AI Tooling & QA Workflow

This redesign used a **Lead + External-Model Labour** workflow on branch `redesign/alabaster`:

- **Lead / QA Agent (Claude Opus 5.5):** Owned design tokens, layout architecture, motion/reduced-motion invariants, frame-sequence canvas engine, R3F viewer, `/api/chat` security hardening, review of every external output, final integration and verification.
- **External Model Router (`external-model-router`):**
  - `poolside/laguna-xs-2.1` (`nvidia`) drafted `src/lib/site.ts` (**rejected & rewritten** after QA caught an `astro/config` hallucination and masked email), `src/data/services.ts` (**accepted after trimming/copy tightening**), and `src/data/about.ts` (**accepted after trimming/copy tightening**).
  - Subsequent dispatches (`scripts/video-to-frames.mjs`, `Contact.tsx`, `NotesSection.tsx`) hit timeout / closed MCP transport and were cleanly completed by the Lead agent per fallback policy.
- **Verification:** Clean `tsc --noEmit`, ESLint, Next.js production build, invariant greps (zero `kinetic` references, zero `"available for work/hire"`, zero literal hex colors inside components), Playwright E2E and live visual inspection.
