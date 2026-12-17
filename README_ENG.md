# MindMap

> A markdown-native mind map editor designed for LLM-assisted knowledge work.

Import a Markdown document — get an interactive mind map. Edit visually — export back to clean Markdown. Built as a round-trip bridge between structured text and spatial thinking, with first-class support for code snippets, syntax highlighting, and rich note editing on every node.

![Vue 3](https://img.shields.io/badge/Vue-3.5-42b883?logo=vue.js&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178c6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-7-646cff?logo=vite&logoColor=white)
![Vitest](https://img.shields.io/badge/tested_with-Vitest-6e9f18?logo=vitest&logoColor=white)
[![CI](https://github.com/VictorAiCoder/mindmap/actions/workflows/ci.yml/badge.svg)](https://github.com/VictorAiCoder/mindmap/actions/workflows/ci.yml)
[![Live demo](https://img.shields.io/badge/demo-GitHub_Pages-success?logo=github)](https://victoraicoder.github.io/mindmap/)

**[Live demo → GitHub Pages](https://victoraicoder.github.io/mindmap/)**

![MindMap — markdown turns into an interactive map](docs/screenshots/map-main.png)

---

## ✨ Why this project

Most mind map tools lock your data inside proprietary formats. **MindMap is built around Markdown as its source of truth** — which makes it uniquely suited for:

- **LLM workflows** — paste structured output from ChatGPT/Claude and get an instantly navigable map
- **Git-friendly knowledge bases** — diff, review, and version-control your thinking
- **Reversible serialization** — every visual edit maps cleanly back to Markdown, no data loss

---

## 🎯 Features

- 📥 **Bidirectional Markdown I/O** — lossless import/export of nested structures, notes, and code blocks
- 🌲 **Six layout strategies** — radial, compact, spacious, tree-down, tree-right, mind-map — hot-swappable
- 📝 **Markdown notes on every node** with GFM support (tables, task lists, blockquotes)
- 📊 **Mermaid diagrams in node notes** — fenced `mermaid` code blocks render as SVG
- 🎨 **Syntax highlighting for 50+ languages** via `highlight.js` (atom-one-dark theme)
- 🖼️ **Inline images** with drag-and-drop attachment
- ↩️ **Full undo/redo history**
- 🔍 **Smooth pan & zoom** with Bezier-curve connections
- ⚡ **Drag-and-drop tree editing** with visual hints
- 🌗 **Light/dark theming** via Vuetify design tokens
- 🛡️ **XSS-safe rendering** — all user markdown sanitized through DOMPurify

---

## 📸 Screenshots

| Radial layout | Dark theme |
|---|---|
| ![Radial layout](docs/screenshots/map-radial.png) | ![Dark theme](docs/screenshots/map-dark.png) |

GFM notes on a node: tables and code:

![GFM notes](docs/screenshots/map-notes-dark.png)

---

## 🏛️ Architectural Highlights

This section documents the engineering principles that shaped the codebase. It's deliberately opinionated.

### 1. Composition-first, zero state-management libraries

No Pinia. No Vuex. No Redux-alikes. The entire application state is modeled through **composable functions** (`src/embed/composables/`, with domain logic pushed down into `src/entities/` and `src/features/`), each owning a single slice of behavior:

```
useMindMapApi        → root orchestrator + API facade   (src/embed/composables/)
useHistory           → undo/redo stack                  (src/embed/composables/)
usePersistence       → save/load                        (src/embed/composables/)
usePanZoom           → viewport transforms              (src/embed/composables/)
useConnections       → edge geometry                    (src/embed/composables/)
useNodeDrag          → drag mechanics                   (src/embed/composables/)
useTreeOperations    → CRUD on the tree                 (src/embed/composables/)
useLayout            → layout orchestration             (src/features/layout/)
useTreeTraversal     → read-only queries                (src/entities/mindmap/)
useNodeFactory       → node construction                (src/entities/mindmap/)
```

Each composable is **framework-idiomatic** (returns reactive refs, exposes typed APIs) and **independently testable** — pure logic lives outside components by design.

### 2. Strategy Pattern for layout engines

Layout algorithms live as isolated modules under `src/features/layout/lib/`:

```
layoutCompact.ts
layoutMindMap.ts
layoutRadial.ts
layoutSpacious.ts
layoutTreeDown.ts
layoutTreeRight.ts
```

Adding a new layout requires **zero changes** to the core — just drop a file implementing the `LayoutFn` contract and register it in the `LAYOUT_TYPES` registry (`src/features/layout/model/useAutoLayout.ts`). Shared geometry helpers are extracted to `layoutUtils.ts` to keep each strategy declarative and focused.

This follows the **Open/Closed Principle** at the feature level.

### 3. Type-safe dependency injection

Vue's `provide`/`inject` is powerful but untyped by default. The project addresses this with:

- **`src/embed/injection-keys.ts`** — `InjectionKey<T>` tokens for every provided contract
- **`src/shared/lib/injectStrict.ts`** — a type-narrowing wrapper that throws on missing injections, eliminating the `T | undefined` mess from consumer code

```ts
// Consumer code stays clean and safe:
const api = injectStrict(mindMapKey)  // Typed as MindMapApi, guaranteed non-null
```

### 4. Domain logic separated from UI

The tree domain is split across layers using SRP:

- **`src/entities/mindmap/model/useNodeFactory.ts`** — node construction (Factory)
- **`src/embed/composables/useTreeOperations.ts`** — mutations: add, remove, move, reparent (Command)
- **`src/entities/mindmap/model/useTreeTraversal.ts`** — pure read queries: find, walk, filter (Visitor)

Components never touch the tree directly. They call operations; operations are recorded by `useHistory`; history replays operations in reverse for undo. This makes **undo/redo a free consequence of the architecture**, not a retrofit.

### 5. Reversible Markdown serialization

`src/features/persistence/lib/importMarkdown.ts` and `src/features/persistence/lib/exportMarkdown.ts` are designed as **inverse functions**: `export(import(md)) ≈ md`. This means:

- No proprietary format to learn
- No vendor lock-in
- Human-readable diffs in Git

### 6. Single source of truth for Markdown rendering

`src/embed/lib/markdown.ts` is the **only** place that calls `marked.parse`. All components consume `renderMarkdown(text)` — which means:

- XSS sanitization is enforced **once**, infrastructure-level (via DOMPurify with a strict allow-list)
- Syntax highlighting config lives in **one** place
- Swapping the Markdown engine is a one-file change

### 7. Tree-shaken syntax highlighting

Instead of the 1 MB default `highlight.js` bundle, languages are **explicitly registered** in `src/embed/lib/hljsSetup.ts`:

- 50 languages chosen by real-world popularity (TIOBE / GitHub stats)
- Common aliases mapped (`ts` → typescript, `yml` → yaml, `sh` → bash, `html` → xml)
- Bundle cost: **~40 KB gzipped** vs ~300 KB for the full build

### 8. Math-driven UI primitives

Node connections are rendered as **cubic Bezier curves** (`src/shared/lib/bezier.ts`), with control points computed to produce natural-feeling organic edges — not polyline zigzags. The geometry module is **pure** and unit-tested (`src/shared/lib/__tests__/bezier.spec.ts`).

### 9. Design-token-based theming

No hardcoded colors. All styles consume Vuetify CSS variables (`var(--v-theme-surface)`, `rgb(var(--v-theme-primary))`, …), which means:

- Light/dark theme swap is a single Vuetify API call
- Future custom themes require zero CSS changes

### 10. Build-time type safety

`vue-tsc --build` runs in parallel with Vite's build (via `npm-run-all2`), catching type errors across `.vue` templates — not just `.ts` files. The project treats **TypeScript as a correctness tool**, not decoration.

---

## 🧪 Testing Philosophy

Tests target **pure domain logic**, where the value-per-test is highest:

- `src/shared/lib/__tests__/bezier.spec.ts` — geometric correctness of curves

UI components are intentionally **not** unit-tested — the framework (Vue + Vuetify) already guarantees rendering correctness, and E2E tests would cover user flows better than shallow component tests. This is a deliberate **test-what-matters** stance.

The next test on the roadmap is the round-trip property that the architecture promises: `export(import(md)) ≈ md` — serialization reversibility deserves its own golden test.

Stack: **Vitest** + **happy-dom**.

---

## 🚀 Getting Started

### Prerequisites

- Node.js `^20.19.0` or `>=22.12.0`
- npm / pnpm / yarn

### Installation

```bash
npm install
```

### Development

```bash
npm run dev        # Start Vite dev server
npm run test:watch # Run tests in watch mode
```

### Production build

```bash
npm run build      # Type-check + bundle in parallel
npm run preview    # Preview production build locally
```

### Quality gates

```bash
npm run type-check # Strict TypeScript + Vue template type-checking
npm run test       # Run all tests once
```

---

## 📁 Project Structure

Feature-Sliced Design v2.1 — imports go strictly top-down, every slice exposes its public API via `index.ts`:

```
src/
├── app/        # Application layer: global theme state (useTheme)
├── editor/     # Editor shell: toolbar, editor actions, embed-mode toggle
├── embed/      # Embeddable map library: canvas, nodes, notes, markdown/mermaid rendering, typed public API (index.ts)
├── entities/   # Domain slices: node, mindmap (tree traversal/factory), image
├── features/   # Feature slices: layout (6 pluggable strategies), persistence (markdown import/export)
└── shared/     # Reusable primitives: Bezier geometry, injectStrict, config constants (+ unit tests)
```

Every layer has a **single responsibility**. Cross-module communication goes through typed injection keys (`src/embed/injection-keys.ts`) and typed public APIs.

---

## 🎨 Tech Stack

| Layer         | Choice                         | Why                                           |
|---------------|--------------------------------|-----------------------------------------------|
| Framework     | Vue 3 (Composition API)        | First-class TypeScript, granular reactivity  |
| Language      | TypeScript (strict)            | Catch errors at compile time                 |
| UI toolkit    | Vuetify 4                      | Mature theming, design tokens, a11y built-in |
| Build         | Vite 7                         | Fast, ESM-native, modern                     |
| Testing       | Vitest + happy-dom             | Vite-integrated, zero-config                 |
| Markdown      | marked + marked-highlight      | Standards-compliant, pluggable               |
| Sanitization  | DOMPurify                      | Battle-tested XSS prevention                 |
| Highlighting  | highlight.js (tree-shaken)     | 50 languages, atom-one-dark theme            |

**Notable absences** (by design): no lodash, no Pinia, no Axios, no moment. The project relies on the platform and the framework — not a dependency thicket.

---

## 🧭 Design Principles

- **Markdown is the source of truth** — the UI is a view over a text document, not the other way around
- **Composition over inheritance** — every feature is a composable function
- **Explicit over implicit** — typed injection keys, no magic strings
- **Single Responsibility** — one file, one concern
- **Test what breaks hardest** — pure logic over shallow UI tests
- **Zero vendor lock-in** — your data stays as `.md` files

---

## 📄 License

MIT — see [LICENSE](LICENSE).

---

*Built with deliberate minimalism and architectural discipline.*