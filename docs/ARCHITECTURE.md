# HomeFinds 2.0 — System Architecture

HomeFinds 2.0 is built as a **Java 21 + Spring Boot 3 microservices backend** paired with a **Next.js 15 + React 19 + TypeScript** frontend and an **AI Concierge / Semantic RAG layer**.

---

## 1. High-Level System Architecture

```mermaid
flowchart TB
    User["End User (Desktop / Tablet / Mobile Browser)"]
    Web["apps/web: Next.js 15 + React 19 + Tailwind CSS + shadcn/ui"]
    AIChat["Next.js /api/ai/chat (Vercel AI SDK + LangGraph.js)"]
    GW["gateway-service (:8080) Spring Cloud Gateway MVC"]
    Auth["auth-service (:8081) Spring Security + JWT"]
    Market["marketplace-service (:8082) Listings + Requests + Wishlist + Reviews"]
    Msg["messaging-service (:8083) Conversations + STOMP WebSocket"]
    AI["ai-service (:8084) Spring AI + Guardrails + Hybrid RAG"]
    Admin["admin-service (:8085) Reports + RBAC Moderation"]
    PG[("PostgreSQL 17 (+ pgvector in Docker/Aiven)")]
    Redis[("Redis 7 (Docker / Optional)")]
    LLM["Gemini API (Optional AI_PROVIDER_API_KEY)"]

    User --> Web
    Web -->|Streaming AI Chat| AIChat
    AIChat -->|RAG Context| GW
    AIChat -.->|Optional LLM Stream| LLM
    Web -->|REST + httpOnly JWT Cookie| GW
    GW --> Auth
    GW --> Market
    GW --> Msg
    GW --> AI
    GW --> Admin
    Auth --> PG
    Market --> PG
    Msg --> PG
    AI --> PG
    Admin --> PG
    AI -.->|Optional LLM Copy| LLM
    GW -.-> Redis
```

---

## 2. Frontend Architecture (`apps/web`)

```mermaid
flowchart LR
    AppRouter["Next.js 15 App Router"]
    Pages["Pages: /, /explore, /listings/[slug], /sell/new, /messages, /dashboard, /admin"]
    UI["shadcn/ui + Circular Craft Design System"]
    State["TanStack Query + Zustand Store"]
    Concierge["ConciergeDrawer (useChat + LangGraph.js)"]
    ApiClient["apiFetch + auth-client (httpOnly JWT)"]

    AppRouter --> Pages
    Pages --> UI
    Pages --> State
    Pages --> Concierge
    State --> ApiClient
```

---

## 3. Database Entity-Relationship Diagram

```mermaid
erDiagram
    HF_USERS {
        string id PK
        string name
        string email UK
        string password_hash
        string role
        boolean two_factor_enabled
        boolean is_suspended
    }
    HF_LISTINGS {
        string id PK
        string slug UK
        string title
        string category
        string type
        decimal price
        string condition
        string status
        string seller_id FK
    }
    HF_LISTING_MEDIA {
        string listing_id FK
        int sort_order
        string url
    }
    HF_WISHLIST_ITEMS {
        string id PK
        string user_id FK
        string listing_id FK
    }
    HF_REQUESTS {
        string id PK
        string listing_id FK
        string buyer_id FK
        string seller_id FK
        decimal offered_price
        string status
    }
    HF_CONVERSATIONS {
        string id PK
        string listing_id FK
        string buyer_id FK
        string seller_id FK
    }
    HF_MESSAGES {
        string id PK
        string conversation_id FK
        string sender_id FK
        string body
        boolean read
    }
    HF_REPORTS {
        string id PK
        string target_type
        string target_id
        string reason
        string status
        string reporter_id FK
    }
    HF_REVIEWS {
        string id PK
        string reviewer_id FK
        string target_user_id FK
        string listing_id FK
        int rating
    }

    HF_USERS ||--o{ HF_LISTINGS : creates
    HF_LISTINGS ||--o{ HF_LISTING_MEDIA : has
    HF_USERS ||--o{ HF_WISHLIST_ITEMS : saves
    HF_LISTINGS ||--o{ HF_WISHLIST_ITEMS : saved_in
    HF_LISTINGS ||--o{ HF_REQUESTS : receives
    HF_LISTINGS ||--o{ HF_CONVERSATIONS : linked_to
    HF_CONVERSATIONS ||--o{ HF_MESSAGES : contains
    HF_USERS ||--o{ HF_REPORTS : submits
    HF_USERS ||--o{ HF_REVIEWS : writes
```

---

## 4. LangGraph AI Concierge Workflow

```mermaid
sequenceDiagram
    participant U as User
    participant UI as ConciergeDrawer (useChat)
    participant LG as LangGraph.js (/api/ai/chat)
    participant AI as ai-service (:8084 /api/v1/ai/rag)

    U->>UI: Sends query ("hi" or "study desk for rent")
    UI->>LG: POST /api/ai/chat
    LG->>LG: classifyIntent (greeting / safety / offer_help / search)
    alt Not a greeting
        LG->>AI: POST /api/v1/ai/rag
        AI-->>LG: Top-k listings + safety policies
    end
    LG->>LG: synthesizeAnswer + guardrailCheck
    LG-->>UI: Stream formatted response + clickable item links
```
