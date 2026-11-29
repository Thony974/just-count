# AGENTS.md

## Project overview

Just Count is a Next.js 16 / React 19 application for tracking household expenses and accounting salaries between partners. It uses PostgreSQL through Prisma 7, NextAuth, Zustand, PrimeReact, and React-PDF.

The main source code is in `src/`:

- `src/app/` — App Router pages and layouts
- `src/components/` — reusable and page-level React components
- `src/services/database/` — Prisma schema and data access
- `src/services/statemanager/` — Zustand state
- `src/services/auth/` — authentication
- `src/utils/` — shared formatting and accounting calculations
- `__test__/` — Jest unit tests

## Working conventions

- Use strict TypeScript and avoid `any`; follow the existing aliases in `tsconfig.json` (`@/*`, `@components/*`, `@database/*`, `@utils/*`, `@auth/*`).
- Prefer existing components and utilities before adding new abstractions.
- Keep UI copy consistent with the French product interface unless a task explicitly changes localization.
- Mark interactive components as `"use client"` when they use hooks or browser state.
- Add or update Jest tests in `__test__/` for accounting and utility behavior.
- Do not hand-edit generated Prisma files under `src/services/database/prisma/generated/`. Update `schema.prisma`, then run the appropriate Prisma generation or initialization command.
- Preserve the security headers and CSP in `next.config.ts`; verify third-party assets and scripts explicitly if CSP changes are needed.

## Commands

- Install dependencies: `npm install`
- Start the local app: `npm run dev`
- Build: `npm run build`
- Start a production build: `npm start`
- Lint: `npm run lint`
- Test: `npm run test`
- Initialize the local database: `npm run prisma:init`
- Start the default local Prisma database: `npx prisma dev start default`

Use `npm run lint` and `npm run test` after code changes. Run `npm run build` for changes that affect Next.js routing, configuration, or production compilation.
