# HomeFinds 2.0 — Agent Operating Instructions (`AGENTS.md`)

> Project-specific operating guide built on the 3-Layer Architecture from `ALL you need to build  Projects`.

## 1. Mission & Core Standards

Build **HomeFinds 2.0** into an industry-grade, secure, accessible, and high-performance recommerce marketplace (**Buy · Rent · Donate**), following the **Circular Craft Premium — Modern Editorial Recommerce** identity.

- **Preserve Business Truth:** Maintain the core HomeFinds domain model (Buy/Sell, Rent, Donate listings; buyer–seller request/offer lifecycle; user & admin workflows) while migrating cleanly from the legacy prototype (`Backend/` + `frontend/`).
- **Zero Fake Data or Stubs:** Never ship placeholder features, simulated API responses, fake reviews, fake verification badges, or hardcoded production data. Document unconfigured external integrations explicitly.
- **Verify Before Declaring Done:** Every phase must pass typecheck, lint, unit/integration tests, and Playwright E2E/responsive checks before moving forward.

## 2. Three-Layer Architecture

1. **Layer 1 — Directives (`directives/`):**
   - `01-architecture-and-migration.md`: Turborepo monorepo layout, legacy preservation, and phased migration rules.
   - `02-backend-nestjs-prisma.md`: NestJS modular monolith, PostgreSQL + PostGIS + Prisma, Better Auth (Google OAuth + Email/Password + 2FA), Redis + BullMQ, Socket.IO, Zod, Cloudinary, and OWASP ASVS Level 2 security.
   - `03-frontend-nextjs-design-system.md`: Next.js App Router, React, TypeScript strict mode, Tailwind CSS + shadcn/ui + Radix, Circular Craft Premium tokens, WCAG 2.2 AA, and Core Web Vitals targets.
   - `04-verification-and-testing.md`: Vitest, Supertest, Playwright E2E, accessibility, and CI/CD quality gates.
2. **Layer 2 — Orchestration:**
   - Read relevant directives before acting. Plan in phases, validate inputs, and run deterministic execution scripts.
3. **Layer 3 — Execution (`execution/`):**
   - Deterministic Node.js/shell scripts for environment checks, schema validation, health checks, and test orchestration.

## 3. Target Monorepo Structure

```text
HomeFinds-main/
├── AGENTS.md
├── directives/                 # Living SOPs
├── execution/                  # Deterministic automation & verification scripts
├── apps/
│   ├── web/                    # Next.js App Router (Circular Craft UI)
│   └── api/                    # NestJS Modular Monolith + Prisma + Socket.IO + BullMQ
├── packages/
│   └── shared/                 # Shared Zod schemas, TypeScript types, constants, design tokens
├── infra/
│   └── docker-compose.yml      # PostgreSQL + PostGIS + Redis for local/staging
├── Backend/                    # Legacy prototype (preserved during phased migration)
├── frontend/                   # Legacy prototype (preserved during phased migration)
├── .env.example                # Safe environment variable template
└── .tmp/                       # Regenerable scratch/test artifacts (gitignored)
```

## 4. Security & Secret Hygiene

- Never commit `.env`, credentials, or tokens. Never print secret values in logs or responses.
- Keep `httpOnly`, `Secure`, `SameSite` cookies for Better Auth sessions; enforce RBAC + resource ownership checks on every protected endpoint.
- Strip EXIF metadata and validate file types/sizes before Cloudinary uploads.
