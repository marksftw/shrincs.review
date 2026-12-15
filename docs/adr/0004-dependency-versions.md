# 0004 — Dependency major versions

Status: ACCEPTED (owner, 2026-12-10)
Date: 2026-12-10
Spec references: C37; 03 §2.3 A ("Bun + TypeScript 6, Astro 5 + Tailwind CSS v4, Hono + SQLite, oxlint + vitest + playwright")

## Context
The registry offers newer majors than the spec names for some packages (TypeScript 7, Astro 6). The spec names
no major for Hono, vitest or oxlint.

## Decision
Follow the spec where it names a major: TypeScript 6.0.3, Astro 5.18.2, Tailwind CSS 4.3.5 (`@tailwindcss/vite`).
Elsewhere take the current release, pinned exactly: Hono 5.0.1, vitest 5.1.2, oxlint 1.97.0, `@playwright/test`
1.65.2 (matches the preinstalled browsers). All versions are exact in `package.json` and locked in `bun.lock`.

## Consequences
Upgrading TypeScript or Astro past the spec's majors is a platform PR plus an ADR.
