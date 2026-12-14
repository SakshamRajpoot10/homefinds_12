<div align="center">

<img src="apps/web/public/brand/wordmark-light.svg" alt="HomeFinds 2.0 Logo" height="56" />

# HomeFinds 2.0 — Circular Craft Recommerce Marketplace

**Give Every Home Essential a Second Life.**

Discover, buy, rent, and donate pre-loved furniture, lighting, and home essentials within your local community through a modern, AI-assisted circular marketplace.

[![Next.js](https://img.shields.io/badge/Next.js-15.2-000000?style=flat-square&logo=next.js)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19-149ECA?style=flat-square&logo=react)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Java](https://img.shields.io/badge/Java-21-ED8B00?style=flat-square&logo=openjdk&logoColor=white)](https://openjdk.org/)
[![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3.4.3-6DB33F?style=flat-square&logo=springboot&logoColor=white)](https://spring.io/projects/spring-boot)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-17-4169E1?style=flat-square&logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-v4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Docker](https://img.shields.io/badge/Docker-Ready-2496ED?style=flat-square&logo=docker&logoColor=white)](https://www.docker.com/)

[Live Website](https://homefinds-12.vercel.app) · [Live API](https://homefinds-api.onrender.com/api/v1/health) · [Architecture](docs/ARCHITECTURE.md) · [API Reference](docs/API.md) · [Deployment Guide](docs/DEPLOYMENT.md) · [Demo Video](docs/assets/demos/homefinds-walkthrough.mp4)

</div>

---

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [Problem Statement & Solution](#2-problem-statement--solution)
3. [Core Marketplace Modules (Buy · Rent · Donate)](#3-core-marketplace-modules)
4. [Complete Feature Matrix](#4-complete-feature-matrix)
5. [Application Screenshots & Showcase](#5-application-screenshots--showcase)
6. [Complete Technology Stack](#6-complete-technology-stack)
7. [System Architecture](#7-system-architecture)
8. [Monorepo Directory Structure](#8-monorepo-directory-structure)
9. [Installation & Quick Start](#9-installation--quick-start)
10. [Environment Variables](#10-environment-variables)
11. [Testing & Quality Assurance](#11-testing--quality-assurance)
12. [Circular Craft Design System](#12-circular-craft-design-system)
13. [Deployment & Cloud Infrastructure](#13-deployment--cloud-infrastructure)
14. [Future Roadmap](#14-future-roadmap)
15. [Troubleshooting & FAQ](#15-troubleshooting--faq)
16. [Author](#16-author)

---

## 1. Project Overview

**HomeFinds 2.0** is a hyperlocal circular recommerce web platform built around three everyday needs: **Buy**, **Rent**, and **Donate** household furniture, lighting, appliances, and decor.

- **Who it serves:** Students, renters moving cities, families upgrading their homes, and neighbours who prefer giving usable items a second life instead of discarding them.
- **Why it exists:** Furniture and home goods are expensive to buy new for temporary stays and wasteful to throw away when moving. HomeFinds connects nearby neighbours in one structured, transparent marketplace.
- **How AI helps:** An integrated **AI Concierge** (LangGraph + Vercel AI SDK) and **AI Smart Listing Assistant** + **Semantic Search** (Spring AI + RAG) help shoppers discover items in natural language and help sellers draft accurate listing copy without fabricating defects or prices.

---

## 2. Problem Statement & Solution

| Problem | How HomeFinds 2.0 Addresses It |
| :--- | :--- |
| **High cost of new furniture** | Lets neighbours buy well-maintained pre-loved items at transparent local prices. |
| **Temporary accommodation needs** | Dedicated **Rent** listings with `DAY` / `WEEK` / `MONTH` pricing for students and remote workers. |
| **Usable household waste** | Dedicated **Donate (`₹0`)** workflow so neighbours can pass on items for free local pickup. |
| **Fragmented local discovery** | Unified **Explore** page with category, type, PIN code, keyword, and **AI Semantic Search**. |
| **Trust & safety concerns** | Seller condition/defect disclosures, authenticated request/offer lifecycles, and community **Report Listing** moderation. |

---

## 3. Core Marketplace Modules

### A. Buy (`type: sell`)
- Browse verified local listings across 10 curated home categories (`Furniture`, `Lighting`, `Kitchen & Dining`, `Home Decor`, `Storage & Organization`, `Textiles & Rugs`, `Appliances`, `Garden & Patio`, `Office & Study`, `Kids & Nursery`).
- Submit purchase requests with optional custom price offers and pickup notes; sellers can accept, reject, or mark completed.

### B. Rent (`type: rent`)
- Dedicated **Rent** filter and badges displaying rental rates (`DAY`, `WEEK`, `MONTH`).
- Supports rental inquiry requests, direct buyer–seller messaging, and status transitions (`PENDING` → `RESERVED` → `COMPLETED`).

### C. Donate (`type: donate`)
- Zero-cost (`₹0` / `Free (Donation)`) listings designed for community reuse.
- Recipients can send pickup requests and coordinate directly with donors in the Inbox.

---

## 4. Complete Feature Matrix

| Feature | Description | User Benefit | Status |
| :--- | :--- | :--- | :--- |
| **User Registration & Login** | Email/password signup & login via `auth-service` + BCrypt + `httpOnly` JWT cookies | Secure, persistent sessions | Implemented and Verified |
| **Role-Based Access & 2FA Flag** | `USER`, `MODERATOR`, `ADMIN`, `SUPER_ADMIN` roles + 2FA toggle | Protects admin & moderation endpoints | Implemented and Verified |
| **Google OAuth 2.0** | Spring Security OAuth2 client dependency included | One-click social login | Implemented, Configuration Required |
| **Buy / Rent / Donate Listings** | Full CRUD, slug routing, 10 categories, condition grades, defect disclosure | Structured marketplace flows | Implemented and Verified |
| **Search & Filters** | Keyword, type, category, PIN code, price range, and pagination | Fast item discovery | Implemented and Verified |
| **AI Semantic Search** | Hybrid cosine + keyword ranking via `/api/v1/ai/search` | Natural-language product discovery | Implemented and Verified |
| **AI Concierge Chatbot** | Floating `ConciergeDrawer` using Gemini 2.5 Flash tool-calling, Generative UI cards & LangGraph RAG fallback | Conversational search, interactive cards & safety guidance | Implemented and Verified |
| **AI Smart Listing & Vision** | Generates title, description, category, condition & price from notes or uploaded photos (`/api/ai/vision-listing`) | Instant photo-to-listing drafting | Implemented and Verified |
| **Wishlist & Favorites** | Persisted database wishlist (`POST /api/v1/listings/{id}/wishlist`) + `/dashboard/wishlist` | Save items across sessions | Implemented and Verified |
| **Requests / Offers Lifecycle** | `PENDING` → `ACCEPTED` (`RESERVED`) → `COMPLETED` (`SOLD`) / `REJECTED` / `WITHDRAWN` | Transparent order tracking | Implemented and Verified |
| **Real-Time Messaging** | Listing-linked conversations (`messaging-service`) with REST + STOMP WebSocket | Direct buyer–seller coordination | Implemented and Verified |
| **Reporting & Admin Console** | Report modal on listings + `/admin` moderation queue & user suspension | Community trust & safety | Implemented and Verified |
| **Redis Caching** | `redis:7-alpine` configured in `infra/docker-compose.yml` | Production caching & rate-limiting | Partially Implemented |
| **External LLM / Cloud Storage** | Gemini 2.5 Flash (`AI_PROVIDER_API_KEY`) live on Render & Vercel; optional S3/cloud object storage | Live LLM reasoning, Vision & streaming | Implemented and Configured |

---

## 5. Application Screenshots & Showcase

> Full walkthrough video recorded directly on `localhost`: [Watch `homefinds-walkthrough.mp4`](docs/assets/demos/homefinds-walkthrough.mp4)

### Desktop Showcase (`1440 × 900`)

<table>
  <tr>
    <td align="center" width="50%">
      <strong>Homepage — Circular Craft Editorial Hero</strong><br />
      <img src="docs/assets/screenshots/desktop/homepage-desktop.png" alt="HomeFinds Homepage Desktop" /><br />
      <sub>Buy · Rent · Donate pillars, 10 home categories, and featured community listings.</sub>
    </td>
    <td align="center" width="50%">
      <strong>Explore — Filters & AI Semantic Search</strong><br />
      <img src="docs/assets/screenshots/desktop/explore-desktop.png" alt="HomeFinds Explore Desktop" /><br />
      <sub>Filter by Buy/Rent/Donate, category, PIN code, or toggle AI Semantic Search.</sub>
    </td>
  </tr>
  <tr>
    <td align="center" width="50%">
      <strong>Product Details & Request Workflow</strong><br />
      <img src="docs/assets/screenshots/desktop/product-details-desktop.png" alt="Listing Detail Desktop" /><br />
      <sub>Gallery, seller trust badge, wishlist Save, offer/request form, and Report modal.</sub>
    </td>
    <td align="center" width="50%">
      <strong>AI Concierge (LangGraph RAG + Vercel AI SDK)</strong><br />
      <img src="docs/assets/screenshots/desktop/ai-concierge-desktop.png" alt="AI Concierge Desktop" /><br />
      <sub>Conversational assistant returning clickable, catalog-grounded listing matches.</sub>
    </td>
  </tr>
  <tr>
    <td align="center" width="50%">
      <strong>Create Listing + AI Smart Assistant</strong><br />
      <img src="docs/assets/screenshots/desktop/create-listing-desktop.png" alt="Create Listing Desktop" /><br />
      <sub>Publish Buy, Rent, or Donate items with AI-drafted title, description, and category.</sub>
    </td>
    <td align="center" width="50%">
      <strong>User Dashboard (Orders, Listings & Metrics)</strong><br />
      <img src="docs/assets/screenshots/desktop/dashboard-desktop.png" alt="Dashboard Desktop" /><br />
      <sub>Track buyer orders, incoming seller requests, active listings, and revenue.</sub>
    </td>
  </tr>
  <tr>
    <td align="center" width="50%">
      <strong>Saved Wishlist</strong><br />
      <img src="docs/assets/screenshots/desktop/wishlist-desktop.png" alt="Wishlist Desktop" /><br />
      <sub>Persisted user-saved listings synced with PostgreSQL.</sub>
    </td>
    <td align="center" width="50%">
      <strong>Admin RBAC Guard</strong><br />
      <img src="docs/assets/screenshots/desktop/admin-guard-desktop.png" alt="Admin Guard Desktop" /><br />
      <sub>Role-protected moderation console blocking non-admin accounts (`403`).</sub>
    </td>
  </tr>
</table>

### Responsive Showcase (Tablet `768 × 1024` & Mobile `390 × 844`)

<table>
  <tr>
    <td align="center" width="33%">
      <strong>Tablet Homepage</strong><br />
      <img src="docs/assets/screenshots/tablet/homepage-tablet.png" alt="Tablet Homepage" />
    </td>
    <td align="center" width="33%">
      <strong>Mobile Homepage</strong><br />
      <img src="docs/assets/screenshots/mobile/homepage-mobile.png" alt="Mobile Homepage" />
    </td>
    <td align="center" width="33%">
      <strong>Mobile Product Detail</strong><br />
      <img src="docs/assets/screenshots/mobile/product-details-mobile.png" alt="Mobile Product Detail" />
    </td>
  </tr>
</table>

---

## 6. Complete Technology Stack

| Layer | Technology | Version | Purpose |
| :--- | :--- | :--- | :--- |
| **Frontend** | Next.js (App Router) | `15.2+` | SSR/CSR React framework & `/api/ai/chat` route |
| **Frontend** | React | `19.0` | UI component library |
| **Frontend** | TypeScript | `5.7` | Strict end-to-end type safety |
| **Frontend** | Tailwind CSS + shadcn/ui | `v4` / Radix | Circular Craft design tokens & accessible UI primitives |
| **Frontend** | TanStack Query + Zustand | `5.66` / `5.0` | Server-state caching & client wishlist/UI state |
| **AI (Frontend)** | Vercel AI SDK + LangGraph | `7.1` / `1.2` | Streaming AI Concierge & stateful RAG agent graph |
| **Backend** | Java + Spring Boot | `21` / `3.4.3` | 6-service modular microservices backend |
| **Backend** | Spring Cloud Gateway MVC | `2024.0.0` | Unified API gateway on `:8080` + CORS |
| **Backend** | Spring Security + JJWT | `6.4` / `0.12.6` | Stateless HS256 JWT auth (`httpOnly` cookies + Bearer) + RBAC |
| **Backend** | Spring Data JPA + Hibernate | `3.4.3` | Relational persistence & dynamic Specification search |
| **Backend** | Spring WebSocket (STOMP) | `3.4.3` | Real-time conversation messaging |
| **AI (Backend)** | Spring AI + Micrometer | `1.0.0-M6` | Hybrid RAG retrieval, guardrails, and AI observability metrics |
| **Database** | PostgreSQL (+ `pgvector`) | `17` | Core relational & vector similarity storage |
| **DevOps** | Docker + GitHub Actions | Compose / CI | Multi-stage Dockerfiles, `render.yaml`, automated CI checks |

---

## 7. System Architecture

```mermaid
flowchart TB
    Browser["Browser (Next.js 15 + shadcn/ui + ConciergeDrawer)"]
    Gateway["gateway-service (:8080)"]
    Auth["auth-service (:8081) JWT + Spring Security"]
    Market["marketplace-service (:8082) Listings + Requests + Wishlist"]
    Msg["messaging-service (:8083) Chat + STOMP"]
    AI["ai-service (:8084) Spring AI + RAG + Guardrails"]
    Admin["admin-service (:8085) Reports + RBAC"]
    DB[("PostgreSQL 17 (+ pgvector)")]

    Browser -->|"/api/v1/*"| Gateway
    Browser -->|"/api/ai/chat (Vercel AI SDK + LangGraph)"| AI
    Gateway --> Auth
    Gateway --> Market
    Gateway --> Msg
    Gateway --> AI
    Gateway --> Admin
    Auth --> DB
    Market --> DB
    Msg --> DB
    AI --> DB
    Admin --> DB
```

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for the complete Frontend, Database ER, and LangGraph sequence diagrams, and [docs/API.md](docs/API.md) for all endpoints.

---

## 8. Monorepo Directory Structure

```text
HomeFinds/
├── .github/workflows/ci.yml       # CI/CD: Java 21 Maven + Next.js build
├── apps/
│   └── web/                       # Next.js 15 App Router + shadcn/ui + Vercel AI SDK + LangGraph
├── packages/
│   └── shared/                    # Shared Zod schemas, TypeScript types & design tokens
├── services/                      # Java 21 + Spring Boot 3 Microservices (Maven Wrapper)
│   ├── common-security/           # Shared JwtService, JwtAuthFilter, GlobalExceptionHandler
│   ├── gateway-service/           # Port 8080: API Gateway + CORS + Health aggregation
│   ├── auth-service/              # Port 8081: Spring Security + JWT + User profiles
│   ├── marketplace-service/       # Port 8082: Listings + Seeder + Wishlist + Requests + Reviews
│   ├── messaging-service/         # Port 8083: Conversations + STOMP WebSocket
│   ├── ai-service/                # Port 8084: Spring AI + Hybrid RAG + Guardrails + Metrics
│   ├── admin-service/             # Port 8085: Moderation reports + RBAC analytics
│   └── Dockerfile                 # Multi-stage Java 21 build for all services
├── infra/
│   ├── docker-compose.yml         # pgvector/pg17 + Redis + all 6 services + Web
│   ├── postgres/init.sql          # Enables pgvector extension when available
│   └── render.yaml                # Render deployment blueprint
├── docs/                          # Architecture, API, Deployment docs & real screenshots
├── directives/                    # 3-Layer operating SOPs
├── execution/                     # env check & AI evaluation scripts
└── .env.example                   # Safe environment template
```

---

## 9. Installation & Quick Start

### Prerequisites
- **Node.js** `>= 20` & **pnpm** `>= 9`
- **Java 21+** (JDK 21 or newer; Maven Wrapper `mvnw` / `mvnw.cmd` is included)
- **PostgreSQL 16/17** (or **Docker**)

### Local Setup (Without Docker)
1. **Clone & install JS dependencies:**
   ```bash
   git clone https://github.com/<your-username>/HomeFinds.git
   cd HomeFinds
   pnpm install
   cp .env.example .env
   ```
2. **Build & package the Java 21 Spring Boot 3 microservices:**
   ```bash
   # Windows PowerShell
   cd services; .\mvnw.cmd package -DskipTests; cd ..

   # macOS / Linux
   cd services && chmod +x mvnw && ./mvnw package -DskipTests && cd ..
   ```
3. **Start the microservices** (ensure PostgreSQL is running on `localhost:5434` with DB `homefinds`):
   ```bash
   java -jar services/auth-service/target/auth-service-2.0.0.jar
   java -jar services/marketplace-service/target/marketplace-service-2.0.0.jar
   java -jar services/messaging-service/target/messaging-service-2.0.0.jar
   java -jar services/ai-service/target/ai-service-2.0.0.jar
   java -jar services/admin-service/target/admin-service-2.0.0.jar
   java -jar services/gateway-service/target/gateway-service-2.0.0.jar
   ```
4. **Start the Next.js frontend:**
   ```bash
   pnpm --filter @homefinds/web dev
   ```
5. **Open in browser:**
   - Web App: `http://localhost:3000`
   - API Gateway Health: `http://localhost:8080/api/v1/health`

---

## 10. Environment Variables

| Variable | Purpose | Required | Default / Example |
| :--- | :--- | :--- | :--- |
| `SPRING_DATASOURCE_URL` | PostgreSQL JDBC connection string | Yes | `jdbc:postgresql://localhost:5434/homefinds` |
| `SPRING_DATASOURCE_USERNAME` | PostgreSQL username | Yes | `homefinds` |
| `SPRING_DATASOURCE_PASSWORD` | PostgreSQL password | Yes | `homefinds_dev` |
| `JWT_SECRET` | HS256 signing secret (min 32 chars) | Yes | `dev-only-change-in-production-32-chars` |
| `NEXT_PUBLIC_API_URL` | Gateway API base URL for Next.js | Yes | `http://localhost:8080/api/v1` |
| `WEB_URL` | Allowed CORS origin | Yes | `http://localhost:3000` |
| `COOKIE_SECURE` | Set `true` for HTTPS production | Prod | `false` (`true` on Render) |
| `COOKIE_SAME_SITE` | `Lax` locally, `None` cross-origin | Prod | `Lax` (`None` for Vercel ↔ Render) |
| `AI_PROVIDER_API_KEY` | Optional Gemini API key for LLM copy/chat | Optional | *(falls back to deterministic RAG)* |

---

## 11. Testing & Quality Assurance

All checks below were executed against the rebuilt codebase:

| Verification | Command | Status | Details |
| :--- | :--- | :--- | :--- |
| **Java 21 Microservices** | `cd services; .\mvnw.cmd test` | Passed | All 8 Maven modules built; `AuthControllerTest` passed |
| **TypeScript Check** | `.\apps\web\node_modules\.bin\tsc --noEmit -p apps/web/tsconfig.json` | Passed | 0 type errors |
| **Next.js Production Build** | `cd apps/web; .\node_modules\.bin\next build` | Passed | 19/19 static + dynamic routes built cleanly |
| **AI Evaluation & Guardrails** | `node execution/eval_ai.mjs` | Passed | Verified semantic search, RAG context, prompt-injection sanitization & AI metrics |
| **Playwright E2E Suite** | `cd apps/web; .\node_modules\.bin\playwright test` | Passed | 8/8 tests passed (`chromium` & `mobile-chrome`) |
| **Live Chrome Walkthrough** | End-to-end browser verification | Passed | 0 broken images (`brokenCount: 0`), 0 console errors |

---

## 12. Circular Craft Design System

| Token | Hex | Usage |
| :--- | :--- | :--- |
| `--hf-bg` | `#FBF9F5` | Warm alabaster canvas |
| `--hf-surface` | `#FFFFFF` | Card & modal surfaces |
| `--hf-primary` | `#1E3F32` | Deep forest green primary CTAs & active pills |
| `--hf-accent` | `#B85D3B` | Warm terracotta highlights & links |
| `--hf-secondary` | `#D4A373` / `#EFECE6` | Sand & soft stone badges |
| **Typography** | `Instrument Serif` + `Plus Jakarta Sans` | Editorial display headings + clean UI body |

---

## 13. Deployment & Cloud Infrastructure

Recommended zero-to-low-cost production stack:
- **Frontend (`apps/web`):** Vercel
- **Backend (`services/*`):** Render (via [infra/render.yaml](infra/render.yaml))
- **Database (`PostgreSQL 17 + pgvector`):** Aiven.io

See [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) for step-by-step setup and cross-origin cookie configuration.

---

## 14. Future Roadmap

- [x] Hyperlocal Buy · Rent · Donate marketplace & request lifecycle
- [x] Java 21 + Spring Boot 3 microservices + JWT security
- [x] LangGraph + Vercel AI SDK Concierge & Spring AI Semantic Search
- [x] Persisted Wishlist, Report Listing modal & Admin RBAC console
- [ ] Wire Google OAuth 2.0 login UI & callback flow in `auth-service`
- [ ] Enable Redis distributed caching & rate limiting in `gateway-service`
- [ ] Direct cloud object storage (S3/GCS) image uploads

---

## 15. Troubleshooting & FAQ

- **Database connection refused (`5434`):** Ensure PostgreSQL is running and `SPRING_DATASOURCE_URL` matches your port (`5434` for `docker-compose`, or your Aiven.io JDBC URL).
- **Is an external AI key required?** No — `ai-service` and `/api/ai/chat` run deterministic RAG & structured drafting when `AI_PROVIDER_API_KEY` is unset, and automatically upgrade to Gemini streaming when configured.
- **Cross-origin login cookies on Vercel + Render:** Set `COOKIE_SECURE=true` and `COOKIE_SAME_SITE=None` on `auth-service`.

---

## 16. Author

**Saksham Rajpoot**  
Full-Stack & AI Software Engineer

---

<div align="center">
  <sub>Building a more sustainable future, one home essential at a time.</sub>
</div>
