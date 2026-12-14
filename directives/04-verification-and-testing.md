# Directive 04: Verification & Testing

## Gates Before Completing Any Phase
1. **Type & Lint**: `pnpm turbo typecheck lint` passes with zero errors.
2. **Backend Tests**: Vitest unit + Supertest API integration tests pass (auth, RBAC, ownership, concurrent reservations, validation, error paths).
3. **Frontend & E2E**: Playwright tests cover registration, login, browse/search/filter, listing creation, wishlist, messaging, offers/requests, reporting, and admin moderation across desktop and mobile viewports.
4. **Honest Reporting**: Never claim a check passed unless actually executed and observed passing. Clearly mark any feature waiting on external credentials (Google OAuth, Cloudinary, AI API, Map tiles) as unconfigured until supplied.
