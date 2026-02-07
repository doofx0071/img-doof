# Agent Instructions: ImageToURL

## Project Context
ImageToURL is a high-performance image hosting service. It leverages Next.js for the frontend and API routes, with Convex as the backend for data persistence and authentication. Storage is handled via Cloudflare R2 using presigned URLs.

## Tech Stack
- **Framework**: Next.js 16 (App Router)
- **Backend**: Convex (BaaS)
- **Database**: Convex (NoSQL, transactional)
- **Authentication**: Convex Auth
- **Styling**: Tailwind CSS 4, Shadcn/UI (Radix-based)
- **Icons**: Lucide React
- **Client Hooks**: Convex React Hooks
- **Server Utilities**: `@aws-sdk/client-s3`, `nanoid`, `clsx`, `tailwind-merge`

---

## Core Commands

### Development & Maintenance
- `npm run dev` - Starts the Next.js development server.
- `npx convex dev` - **CRITICAL**: Runs the Convex development environment. Must be running to sync backend changes and generate types.
- `npm run build` - Builds the production application.
- `npm run start` - Starts the production server.
- `npm run lint` - Executes ESLint checks.

### Testing (Proposed)
*Note: No test suite currently exists. If adding tests, use Vitest.*
- `npm test` - Run all tests (once implemented).
- `npx vitest <path>` - Run a single test file (e.g., `npx vitest src/lib/utils.test.ts`).

### Convex Specifics
- `npx convex dashboard` - Opens the Convex web dashboard.
- `npx convex data` - Interact with Convex data from the CLI.
- `npx convex deploy` - Deploy backend to production.

---

## Directory Structure
- `src/app/` - App Router routes.
  - `api/` - Next.js Route Handlers (Server-side logic).
  - `(auth)/` - Auth-related routes (if grouping exists).
- `src/components/` - React components.
  - `ui/` - Shadcn/UI components (do not modify directly).
- `src/lib/` - Shared business logic and utilities.
- `convex/` - Backend schema and functions.
  - `_generated/` - Auto-generated files (NEVER manually edit).
  - `schema.ts` - Database schema definition.
- `public/` - Static assets.

---

## Coding Standards & Guidelines

### 1. General Principles
- **TypeScript**: Mandatory strict mode. Avoid `any`. Use `zod` for runtime validation where applicable.
- **Components**: Prefer Server Components for data fetching. Use Client Components (`"use client"`) only for interactivity or using hooks (e.g., `useQuery`, `useState`).
- **Composition**: Prefer component composition over complex prop drilling.

### 2. Naming Conventions
- **Files**:
  - Routes: `page.tsx`, `layout.tsx`, `route.ts`.
  - Components: `kebab-case.tsx` (e.g., `upload-zone.tsx`).
  - Logic/Utils: `camelCase.ts` (e.g., `r2.ts`).
- **Functions/Variables**: `camelCase`.
- **Components/Classes**: `PascalCase`.
- **Constants**: `UPPER_SNAKE_CASE`.
- **Convex Exported Functions**: `camelCase` (e.g., `export const saveImage = mutation(...)`).

### 3. Import Order & Style
- Use path aliases: `@/*` maps to `src/*`.
- Group imports:
  1. React/Next.js (`next/server`, `react`, etc.)
  2. External dependencies (`convex/server`, `lucide-react`)
  3. Internal Components (`@/components/...`)
  4. Internal Utils/Lib (`@/lib/...`)
  5. Convex API Objects (`@/convex/_generated/api`)
- Example: `import { api } from "@/convex/_generated/api";`

### 4. Convex Backend Patterns
- **Schema**: Always update `convex/schema.ts` for database changes.
- **Arguments**: Use `v` from `convex/values` for type-safe arguments.
- **Context**: Use `ctx.db` for database operations.
- **Auth**: Always check for `userId` using `await getAuthUserId(ctx)` in mutations that require ownership.
- **Indexes**: Leverage `.index()` in schema for efficient queries. Use `.withIndex()` in queries.

### 5. Frontend & Styling
- **Tailwind 4**: Use utility-first styling. Prefer theme variables (e.g., `bg-primary`, `text-muted-foreground`) over arbitrary values.
- **Class Merging**: Use the `cn()` utility (`@/lib/utils.ts`) for all conditional class merging.
- **Toasts**: Use `sonner` for all user feedback (success/error).

### 6. API Routes
- Use `NextResponse.json()` for structured responses.
- Implement appropriate status codes: `200` (OK), `201` (Created), `400` (Bad Request), `401` (Unauthorized), `403` (Forbidden), `500` (Internal Error).
- Always wrap API logic in `try/catch` for robust error handling.

### 7. Error Handling
- **Backend**: Throw `Error` with clear messages. Convex handles these and sends them to the client.
- **Frontend**: Catch errors from Convex calls and display using toasts or error boundaries.
- **Logs**: Use `console.error` for server-side logging in API routes.

---

## AI Agent Workflow
1. **Explore First**: Check `convex/schema.ts` and `@/convex/_generated/api` to understand data structures.
2. **Sync Backend**: Ensure `npx convex dev` is considered if you add/modify backend functions.
3. **Validate**: Run `npm run lint` after making changes.
4. **Follow Patterns**: Observe existing patterns in `src/app/api/upload/route.ts` and `convex/images.ts` before implementing new logic.
5. **Security**: Never expose R2 secrets or Convex admin keys. Use environment variables.
6. **Git**: Create descriptive, atomic commits if requested. Always run `lsp_diagnostics` on changed files.
