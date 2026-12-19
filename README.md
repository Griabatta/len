# SupportPlan

Editorial analytics page for management decisions. Stage 1 is the design shell: layout, shared components, and section structure. Calculations and charts come later.

## Prerequisites

- Node.js 20.19+ or 22.12+
- npm

## Install

```bash
npm install
```

## Run

Start the development server:

```bash
npm run dev
```

## Build

Type-check and create a production build:

```bash
npm run build
```

Preview the production build locally:

```bash
npm run preview
```

## Lint

```bash
npm run lint
```

## Project layout

- `src/App.tsx` — page composition
- `src/main.tsx` — React entry point
- `src/components/layout/` — Header, Section, SectionHeader
- `src/components/ui/` — Card, KpiCard, InfoCard, Panel, Divider
- `src/components/sections/` — the seven page sections
- `src/pages/` — page-level views
- `src/data/` — section metadata and placeholders
- `src/types/` — shared TypeScript types
- `src/calculations/` — pure calculation helpers
- `src/styles/` — tokens, reset, global, layout, and component styles
