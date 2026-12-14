# Directive 02: Backend (NestJS + Prisma + PostGIS + Better Auth)

## Standards
- **Runtime**: Node.js LTS, NestJS, strict TypeScript (`strict: true`).
- **Database**: PostgreSQL + PostGIS via Prisma ORM. Parameterized SQL for PostGIS `ST_DWithin` / `ST_Distance` spatial queries.
- **Auth**: Better Auth integrated with NestJS + PostgreSQL (Email/Password, Google OAuth 2.0/OIDC, Email Verification, Password Reset, 2FA mandatory for `ADMIN`/`SUPER_ADMIN`). Secure `HttpOnly`, `Secure`, `SameSite=Lax` cookies.
- **Validation & Docs**: Shared Zod schemas from `@homefinds/shared`; versioned `/api/v1` routes; OpenAPI/Swagger at `/api/docs`.
- **Real-time & Jobs**: Socket.IO with authenticated rooms and Redis adapter support; BullMQ workers for email, media/EXIF processing, and moderation queues.
- **Security (OWASP ASVS L2)**: Helmet CSP, strict CORS, Redis-backed rate limiting, Argon2id/Better Auth hashing, resource ownership guards, audit logging.
