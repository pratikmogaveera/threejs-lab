# three-js-starter

Guided learning project to master Three.js — from 3D math fundamentals through scene setup, geometry, lighting, textures, animation, particles, controls, 3D models, GLSL shaders, and React Three Fiber.

## Purpose

A from-scratch, concept-first deep dive into 3D graphics on the web. Every topic is taught with the underlying math and reasoning before any code is written. No prior 3D or linear algebra experience assumed.

## Tech Stack

| Tool | Role |
|------|------|
| [Three.js](https://threejs.org/) | 3D graphics library — abstracts WebGL |
| [Vite](https://vitejs.dev/) | Build tool — fast dev server, ESM-native |
| Vanilla JS/TS | Sections 0–9 — no framework |
| [React Three Fiber](https://docs.pmnd.rs/react-three-fiber) | Section 10 — Three.js in React |
| [@react-three/drei](https://github.com/pmndrs/drei) | Section 10 — R3F helpers and abstractions |

## How to Run

```bash
pnpm install
pnpm dev
```

> Each section lives in its own folder under `src/`. Open the section's `index.html` via Vite to run it.

## File Structure

```
threejs-lab/
├── src/
│   ├── style.css           — global reset, design tokens, shared styles
│   └── section-01/         — Setup & The Core Loop
│       ├── index.html      — section entry point
│       └── main.js         — Three.js code
├── public/                 — static assets
├── index.html              — section nav page
├── vite.config.js          — Vite config
├── package.json
├── README.md               — project identity and resources
├── PLAN.md                 — curriculum roadmap and progress
├── NOTES.md                — concepts, math reference, APIs, Q&A
└── .kiro/
    └── steering/
        └── project.md      — project-specific Kiro teaching config
```

## Resources

| Resource | What it's for |
|----------|--------------|
| [Three.js Docs](https://threejs.org/docs/) | Official API reference |
| [Three.js Examples](https://threejs.org/examples/) | Live demos with source |
| [WebGL Fundamentals](https://webglfundamentals.org/) | Understanding what Three.js sits on top of |
| [The Book of Shaders](https://thebookofshaders.com/) | GLSL and shader concepts (Section 9) |
| [glTF Specification](https://registry.khronos.org/glTF/specs/2.0/glTF-2.0.html) | 3D model format used in Section 8 |
| [React Three Fiber Docs](https://docs.pmnd.rs/react-three-fiber) | R3F reference (Section 10) |
| [CloudAI-X/threejs-skills](https://github.com/CloudAI-X/threejs-skills) | Verified Three.js skills for Kiro — installed globally in `~/.kiro/skills/`. Covers r186 API, working examples, and common outdated patterns to avoid. Load the relevant skill at the start of each section. |
