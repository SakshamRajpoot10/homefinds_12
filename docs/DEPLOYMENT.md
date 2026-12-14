# HomeFinds 2.0 — Deployment & Cloud Guide

HomeFinds 2.0 is configured for local Docker Compose execution as well as cloud deployment across **Vercel** (Frontend), **Render** (Spring Boot 3 Microservices), and **Aiven.io** (Managed PostgreSQL + `pgvector`).

---

## 1. Docker Compose (Full Stack Local / Staging)

```bash
cp .env.example .env
docker compose -f infra/docker-compose.yml up --build -d
```

This starts:
- `pgvector/pgvector:pg17` on port `5434` (auto-running `infra/postgres/init.sql`)
- `redis:7-alpine` on port `6379`
- `auth-service` (`8081`), `marketplace-service` (`8082`), `messaging-service` (`8083`), `ai-service` (`8084`), `admin-service` (`8085`)
- `gateway-service` (`8080`)
- `web` (`3000`)

---

## 2. Cloud Deployment Blueprint (Vercel + Render + Aiven.io)

### A. Database — Aiven.io for PostgreSQL
1. Provision a PostgreSQL 16/17 service on **Aiven.io**.
2. Enable `pgvector` if available (`CREATE EXTENSION IF NOT EXISTS vector;`).
3. Copy the JDBC URL with SSL (`jdbc:postgresql://<host>:<port>/<db>?sslmode=require`).

### B. Backend Microservices — Render (`infra/render.yaml`)
1. Connect your GitHub repository to **Render** using `infra/render.yaml`.
2. Set environment variables on the backend services:
   - `SPRING_DATASOURCE_URL`, `SPRING_DATASOURCE_USERNAME`, `SPRING_DATASOURCE_PASSWORD`
   - `JWT_SECRET` (minimum 32 random characters)
   - `COOKIE_SECURE=true` and `COOKIE_SAME_SITE=None` (required for cross-origin Vercel ↔ Render cookies)
   - `WEB_URL=https://<your-vercel-domain>.vercel.app`
   - `AI_PROVIDER_API_KEY` *(optional, enables Gemini LLM enhancement)*

### C. Frontend — Vercel (`apps/web`)
1. Import the repository in **Vercel** with Root Directory set to `apps/web`.
2. Set `NEXT_PUBLIC_API_URL=https://<your-render-gateway>.onrender.com/api/v1`.
3. Optionally set `AI_PROVIDER_API_KEY` for streaming Gemini responses in `/api/ai/chat`.

---

## 3. CI/CD Pipeline (`.github/workflows/ci.yml`)

Every push or pull request to `main` runs two automated jobs:
1. **`java-microservices`:** Sets up Temurin Java 21 and runs `./mvnw test` across all 8 Maven modules.
2. **`web-nextjs`:** Installs dependencies with `pnpm`, builds `@homefinds/shared`, and runs `typecheck` + `next build` on `@homefinds/web`.
