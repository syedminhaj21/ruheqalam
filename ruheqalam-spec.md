Here is the completely updated, production-ready project specification file for **ruheqalam.art**.
It now includes the automated **GitHub Actions Keep-Alive Service** to prevent your free database from pausing, along with a rigorous, multi-environment architecture layout (Development vs. Production) ensuring your AI code generator builds a secure, scalable system.
### **How to Use This File**
 1. Copy the markdown text block below.
 2. Save it locally on your computer as ruheqalam-final-spec.md.
 3. Upload it to Claude 3.5 Sonnet, Cursor, or Amazon Q to generate the code.
```markdown
# Project Specification: Ruheqalam Art Portfolio (v3.0 - Production Ready)

## **1. Core Tech Stack & Infrastructure**
* **Framework**: Next.js 16.2+ (App Router) utilizing strictly typed TypeScript.
* **Styling**: Tailwind CSS configured for mobile-first, fluid responsive engineering.
* **Database & Search**: Supabase (PostgreSQL) leveraging the `pg_trgm` fuzzy matching extension.
* **Media Optimization**: Cloudinary for responsive, compressed, global delivery of HD images and videos.
* **Email Infrastructure**: Resend (using `react-email` templates for robust programmatic delivery).
* **Push Notifications**: Telegram Bot API for instant backend enquiry notifications.

---

## **2. Multi-Environment Architecture (Robust Env Configuration)**
The application must dynamically handle environment variables to prevent testing code from polluting production. The system must support two completely independent environments using the same database structure.

### **A. Local / Development Environment (`.env.local`)**
Used during local code execution and prototyping. 
* Connects to **Supabase Project A (Dev Instance)**.
* Utilizes a sandboxed Cloudinary folder structure.
* Telegram alerts are directed to a test channel.

### **B. Production Environment (Vercel Dashboard Environment Variables)**
Used by the live website handling actual customer traffic.
* Connects to **Supabase Project B (Production Instance)**.
* Utilizes the production Cloudinary folder structure.
* Telegram alerts route directly to the active operational pipeline.

### **C. Environment Configuration Contract**
```typescript
// src/config/env.ts
import { z } from "zod";

const envSchema = z.object({
  NEXT_PUBLIC_SUPABASE_URL: z.string().url(),
  NEXT_PUBLIC_SUPABASE_ANON_KEY: z.string().min(1),
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(1),
  CLOUDINARY_CLOUD_NAME: z.string().min(1),
  TELEGRAM_BOT_TOKEN: z.string().min(1),
  TELEGRAM_CHAT_ID: z.string().min(1),
  RESEND_API_KEY: z.string().min(1),
  CRON_SECRET: z.string().min(1), // Protects the ping endpoint
});

export const env = envSchema.parse(process.env);

```
## **3. Functional Features & Layout Mechanics**
 * **Multilingual Execution (i18n)**: English (LTR) and Arabic (RTL) localization managed via next-intl. The layout layout must intelligently flip orientation (dir="rtl") using Tailwind logical layout variables (ps-*, pe-*, ms-*, me-*).
 * **Fuzzy Autocomplete Search**: An instantaneous, search-as-you-type input field embedded inside the primary layout header matching project titles and tags.
 * **High-Definition Media Viewport**: A highly dynamic gallery displaying visual artifacts through a 4-part carousel interface (exactly 3 optimized high-density images and 1 high-definition video track per artifact).
 * **Dual-Route Customer Enquiries**:
   1. *General Route*: Located explicitly at /contact or /enquiry.
   2. *Contextual Route*: A secondary fast-action drawer/modal component sliding out directly from the Art Detail view, passing the underlying item ID context automatically into the processing state.
   3. *Routing Pipeline*: All queries trigger a structured database append, dispatch an immediate structured Telegram push message, and invoke a Resend payload out to contactus@ruheqalam.art ensuring the header parameter reply_to explicitly matches the customer's raw email context.
## **4. Technical Implementation & Database Schema**
```sql
-- 1. Initialize Trigram capability for search engine
create extension if not exists pg_trgm;

-- 2. Master Catalog Definition
create table art_pieces (
  id uuid default gen_random_uuid() primary key,
  title text not null,
  description text,
  price numeric(10, 2), -- CRITICAL: Query in types, but DO NOT render in UI layout
  media_urls text[] not null, 
  tags text[] default '{}',
  created_at timestamp with time zone default now() not null
);

-- Indexing for instantaneous autocomplete matching
create index idx_art_title_trgm on art_pieces using gin (title gin_trgm_ops);

-- 3. Lead Ingestion Definition
create table enquiries (
  id uuid default gen_random_uuid() primary key,
  name text not null,
  email text not null,
  message text not null,
  art_piece_id uuid references art_pieces(id) on delete set null,
  created_at timestamp with time zone default now() not null
);

```
## **5. Database Keep-Alive Service (GitHub Actions)**
To bypass the free tier computing penalty where Supabase instances go to sleep after 7 days of inactivity, the project utilizes an internal secure API route triggered globally by GitHub Actions on a programmatic schedule.
### **A. Next.js Safe Ping Endpoint**
```typescript
// src/app/api/cron/keep-alive/route.ts
import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseServer"; // service_role client
import { env } from "@/config/env";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const secret = searchParams.get("secret");

  if (secret !== env.CRON_SECRET) {
    return new NextResponse("Unauthorized Execution", { status: 401 });
  }

  try {
    // Perform a microscopic database operation to signal compute activity
    const { data, error } = await supabaseAdmin
      .from("art_pieces")
      .select("id")
      .limit(1);

    if (error) throw error;

    return NextResponse.json({ success: true, timestamp: new Date().toISOString() });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

```
### **B. GitHub Automated Pipeline Configuration**
```yaml
# .github/workflows/supabase-keep-alive.yml
name: Supabase Database Keep-Alive Cron

on:
  schedule:
    # Executes automatically twice a week (Every Monday and Thursday at 06:00 UTC)
    - cron: '0 6 * * 1,4'
  workflow_dispatch: # Allows manual trigger execution inside GitHub UI if required

jobs:
  ping_db:
    runs-on: ubuntu-latest
    steps:
      - name: Invoke Next.js Secure Keep-Alive API
        run: |
          curl -X GET "[https://ruheqalam.art/api/cron/keep-alive?secret=$](https://ruheqalam.art/api/cron/keep-alive?secret=$){{ secrets.PRODUCTION_CRON_SECRET }}" \
          -H "Accept: application/json" \
          --fail || exit 1

```
## **6. Advanced Verification & Security Guidelines**
 * **Execution Isolation**: Force architectural decoupling by writing all validation processing workflows explicitly within Next.js Server Actions containing the explicit "use server" operational token.
 * **Input Sanitization Layer**: Ensure all input payloads are rigidly verified using **Zod schemas** immediately at the Server Action gateway prior to execution to systematically block code injection patterns.
 * **Error Masking Strategy**: Implement granular try/catch handlers inside server code blocks. Log structural error metrics securely inside internal infrastructure runtime variables, but return sanitised, user-friendly outcome strings back to the frontend layer.
 * **Resource Throttling**: Use debounce execution mechanics (recommended baseline threshold of 300 milliseconds) on client search event patterns to keep search interaction loads efficient.
## **7. Senior Developer Implementation Directives**
> "Act as an expert Senior Full-Stack Engineer and Core Solutions Architect. Build out the complete code matrix conforming explicitly to this structural framework documentation.
> You are mandated to compile high-performing, type-safe structures natively aligned to Next.js 16.2 App Router paradigms. Pay extreme attention to the hidden nature of the database price metric, the strict multi-tenant environment decoupling matrix, and the absolute security encapsulation required across the operational lifecycle pipeline. Refuse code patterns containing outdated API hooks or design hallucination variables."
> 
```
---

### 🗂️ How the Architecture Links and Handles Environments



When your AI developer writes the code using this specification, it will build your environments like this:
* **The Codebase** lives on **GitHub**.
* When you run `npm run dev` on your computer, your local Next.js server pulls your developer environment variables and hits **Supabase Dev Instance**.
* When you merge your code to the `main` branch, **GitHub Actions** automatically runs tests, compiles the file, and hands it to **Vercel**. 
* **Vercel** launches the live platform, injecting your active credentials to target the distinct **Supabase Production Instance** and keeping the workflows completely separate.

```