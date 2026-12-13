# Frontend Architecture

The InfluenceHub frontend is a React 18 + Vite 5 + Tailwind CSS 3 application structured around a Linear/Stripe/Vercel-inspired neutral light design system, lazy-loaded route bundles, a unified `AppShell`, and centralized Axios HTTP interception.

---

## Component & Routing Architecture

```mermaid
flowchart TD
    Root["main.jsx + ErrorBoundary"] --> AuthCtx["AuthContext (JWT + Role State)"]
    AuthCtx --> Router["React Router v6 + Suspense"]
    Router --> Public["Public Routes<br/>Home, Login, Register, RegisterChoice, CreatorLogin, CreatorRegister"]
    Router --> Shell["AppShell Layout Wrapper"]
    Shell --> Sidebar["Collapsible Left Sidebar (14 Links + Mobile Drawer)"]
    Shell --> TopBar["Top Command Bar (Global Search, Cmd+K, WS Notifications, Help, Profile)"]
    Shell --> Palette["CommandPalette Modal (Cmd+K / Ctrl+K)"]
    Shell --> LazyPages["React.lazy() Route Views"]
    LazyPages --> Pages["Dashboards (Brand, Creator, Agency, Admin)<br/>Discovery, AI Copilot, Content Studio, Analytics,<br/>Marketplace, Messages, Calendar, Billing, Reports, Settings"]
```

---

## Key Architectural Decisions

1. **Code Splitting & Bundle Performance**
   - Every dashboard and secondary workspace is loaded with `React.lazy()` in `frontend/src/App.jsx` behind `<Suspense>` and `<ErrorBoundary>`.
   - Main entry chunk builds at `~222 kB` minified (`npm run build`), isolating heavy visualization modules (`recharts`, `lucide-react` subtrees) into route-specific chunks.

2. **Design System Tokens (`frontend/src/index.css` & `frontend/src/components/ds/index.jsx`)**
   - Surface hierarchy: `#FAFAFA` app canvas (`bg-zinc-50`), `#FFFFFF` crisp elevated surfaces, `1px solid #E4E4E7` hairline borders.
   - Tabular figures (`tabular-nums`) for all financial (INR/USD), engagement %, and follower metrics.
   - Reusable primitives: `Button`, `Badge`, `Card`, `PageHeader`, `EmptyState`, `SkeletonCard`.
   - Accessibility: `@media (prefers-reduced-motion: reduce)` disables non-essential motion; interactive controls meet keyboard/ARIA standards.

3. **Workspace Navigation (`AppShell.jsx`)**
   - Role-aware Overview resolution (`company` -> `/company-dashboard`, `influencer` -> `/influencer-dashboard`, `agency` -> `/agency-dashboard`, `admin` -> `/admin-dashboard`, unauthenticated -> `/dashboard`).
   - Quick-access Global Search (`⌘K`) across all 14 navigation sections and rapid AI/campaign actions.
   - Responsive breakpoints tested across Desktop (`1440×900`), Tablet (`768×1024`), and Mobile (`375×812`) using slide-over drawers on narrow viewports with zero horizontal overflow.

4. **HTTP Client & Auth Persistence (`frontend/src/utils/api.js`)**
   - Axios instance targets `VITE_API_URL` (defaulting to local dev proxy or production Render URL).
   - Attaches `Authorization: Bearer <token>` on every API request.
   - Automatically attempts token refresh via `POST /api/auth/refresh` or clears stale sessions cleanly on unrecoverable `401`.
