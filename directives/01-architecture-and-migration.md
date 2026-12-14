# Directive 01: Architecture & Phased Migration

## Objective
Migrate HomeFinds from the legacy prototype (`Backend/` Express+MongoDB and `frontend/` CRA) to a production Turborepo monorepo (`apps/web`, `apps/api`, `packages/shared`) without losing existing domain workflows.

## Legacy Features to Preserve & Upgrade
- **Listings (`sell`, `rent`, `donate`)**: Create, edit, delete, browse, filter, search, single product detail.
- **Buyer–Seller Requests**: Create request, view made requests, view received requests, accept/reject/withdraw, plus real-time chat & structured offers.
- **User Accounts**: Signup, login, Google OAuth, profile management, public seller profile, verification states.
- **Admin Dashboard**: User management, product/listing moderation, platform counts & analytics, mandatory 2FA for admin access.

## Phased Execution Order
1. **Phase 0**: Governance (`AGENTS.md`, `directives/`, `execution/`) & approved Implementation Plan.
2. **Phase 1**: Turborepo + pnpm workspaces, `packages/shared` (Zod schemas, types, tokens), `infra/docker-compose.yml`, `.env.example`.
3. **Phase 2**: `apps/api` (NestJS + Prisma + PostGIS + Better Auth + Redis/BullMQ + Cloudinary + Swagger + Vitest/Supertest).
4. **Phase 3**: `apps/web` (Next.js App Router + Circular Craft Premium design system + custom SVG logo/assets + full Marketplace, Dashboards, Real-time Chat, AI Assistant, Admin).
5. **Phase 4**: Playwright E2E, WCAG 2.2 AA audit, Core Web Vitals check, CI/CD & deployment docs.
