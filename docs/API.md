# HomeFinds 2.0 — REST API Reference

- **Gateway Base URL (Local):** `http://localhost:8080/api/v1`
- **Authentication:** `httpOnly` cookie `hf_access_token` (HS256 JWT) or `Authorization: Bearer <token>`
- **Error Format:** RFC 7807 `ProblemDetail` with `message` and field-level `errors` map on `400`

---

## 1. Gateway & Health

| Method | Endpoint | Description | Auth |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/health` | Aggregates health status of all 5 downstream microservices | Public |

---

## 2. Authentication & Users (`auth-service`)

| Method | Endpoint | Description | Auth |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/auth/register` | Register a new user and issue JWT cookie | Public |
| `POST` | `/api/v1/auth/login` | Authenticate with email/password and issue JWT cookie | Public |
| `POST` | `/api/v1/auth/logout` | Clear `hf_access_token` cookie | Public |
| `GET` | `/api/v1/auth/session` | Return current authenticated user or `null` | Public |
| `POST` | `/api/v1/auth/2fa/toggle` | Toggle 2FA flag for current user | JWT |
| `GET` | `/api/v1/users/me` | Fetch current user profile | JWT |
| `PATCH` | `/api/v1/users/me` | Update profile (`name`, `bio`, `contact`, `address`, `city`, `pincode`) | JWT |

---

## 3. Marketplace, Requests & Reviews (`marketplace-service`)

| Method | Endpoint | Description | Auth |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/listings` | Search & filter active listings (`q`, `type`, `category`, `city`, `minPrice`, `maxPrice`, `page`, `limit`) | Public |
| `GET` | `/api/v1/listings/{idOrSlug}` | Fetch single listing detail & increment view count | Public |
| `GET` | `/api/v1/listings/mine` | List items created by current user | JWT |
| `GET` | `/api/v1/listings/wishlist` | List items saved to current user's wishlist | JWT |
| `POST` | `/api/v1/listings` | Create a Buy, Rent, or Donate listing | JWT |
| `PATCH` | `/api/v1/listings/{id}` | Update listing (owner or moderator/admin) | JWT |
| `DELETE` | `/api/v1/listings/{id}` | Delete listing (owner or admin) | JWT |
| `POST` | `/api/v1/listings/{id}/wishlist` | Toggle listing in user wishlist | JWT |
| `POST` | `/api/v1/requests` | Submit purchase, rental, or donation request/offer | JWT |
| `GET` | `/api/v1/requests/made` | List requests sent by current user (buyer) | JWT |
| `GET` | `/api/v1/requests/received` | List requests received by current user (seller) | JWT |
| `PATCH` | `/api/v1/requests/{id}` | Accept, reject, withdraw, or complete a request | JWT |
| `POST` | `/api/v1/reviews` | Submit a user/transaction review | JWT |
| `GET` | `/api/v1/reviews/user/{userId}` | Fetch reviews for a user | Public |

---

## 4. Messaging (`messaging-service`)

| Method | Endpoint | Description | Auth |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/conversations` | List authenticated user's conversations | JWT |
| `POST` | `/api/v1/conversations` | Start or resume a listing-linked conversation | JWT |
| `GET` | `/api/v1/conversations/{id}/messages` | Fetch messages and mark incoming as read | JWT |
| `POST` | `/api/v1/conversations/{id}/messages` | Send a message and broadcast via STOMP `/topic/conversations/{id}` | JWT |

---

## 5. AI & Semantic Search (`ai-service` + Next.js)

| Method | Endpoint | Description | Auth |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/ai/suggest-listing` | Generate title, description, and category draft from seller notes with guardrails | JWT |
| `POST` | `/api/v1/ai/search` | Hybrid semantic + keyword listing search | Public |
| `POST` | `/api/v1/ai/rag` | Retrieve top-k listings and safety policies for RAG | Public |
| `POST` | `/api/v1/ai/triage-report` | Classify report severity & recommended action | JWT |
| `GET` | `/api/v1/ai/metrics` | AI request counts, guardrail triggers, average latency, and vector backend status | Public |
| `POST` | `http://localhost:3000/api/ai/chat` | Streaming AI Concierge endpoint (Vercel AI SDK + LangGraph.js) | Public |

---

## 6. Moderation & Admin (`admin-service`)

| Method | Endpoint | Description | Auth |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/reports` | Submit a listing, user, or message report | JWT |
| `GET` | `/api/v1/admin/analytics` | Marketplace & open-report counts | `ADMIN` / `SUPER_ADMIN` |
| `GET` | `/api/v1/admin/users` | List registered users with listing counts | `ADMIN` / `SUPER_ADMIN` |
| `PATCH` | `/api/v1/admin/users/{id}/suspend` | Suspend or unsuspend a user account | `ADMIN` / `SUPER_ADMIN` |
| `GET` | `/api/v1/admin/reports` | List moderation reports | `MODERATOR` / `ADMIN` |
| `PATCH` | `/api/v1/admin/reports/{id}` | Resolve or dismiss a moderation report | `MODERATOR` / `ADMIN` |
