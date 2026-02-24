---
inclusion: auto
---

# Static Export Routing Rules (Next.js `output: 'export'` + Capacitor)

This project uses `output: 'export'` in `next.config.js`, which generates static HTML files served by Capacitor's iOS WKWebView. This architecture has strict routing constraints.

## Critical Rules

### 0. `trailingSlash: true` is REQUIRED in `next.config.js`

Without it, static export generates `out/jobs/{uuid}.html` instead of `out/jobs/{uuid}/index.html`. Capacitor's WKWebView can't resolve the former.

```js
const nextConfig = {
  output: 'export',
  trailingSlash: true,  // REQUIRED for Capacitor
};
```

### 1. NEVER use `window.location.href` for navigation in Capacitor

Capacitor's WKWebView with the `capacitor://` custom scheme does NOT reliably handle `window.location.href` assignments. The WKWebView's scheme handler fails silently — the target page never loads and the current page reloads instead.

Use Next.js client-side `router.push()` which swaps the React component tree in-place without requiring the WKWebView to resolve a new HTML file.

The app registers the router globally via `setRouter()` in `AuthGuard` (called on mount). Navigation helpers in `lib/navigation.ts` use this router instance.

BAD:
```tsx
window.location.href = `/job-detail/?id=${job.id}`;
window.location.href = `/job-detail/#id=${job.id}`;
window.location.href = `/jobs/${job.id}`;
window.location.href = '/some-page/';
```

GOOD:
```tsx
import { navigateToJob } from '@/lib/navigation';
navigateToJob(job.id);  // uses router.push('/job-detail/?id=xxx')
```

For pages without a navigation helper, use Next.js `useRouter()` directly:
```tsx
const router = useRouter();
router.push('/some-page/');
```

### 2. Use `lib/navigation.ts` helpers for detail page navigation

Detail pages (`/job-detail`, `/training-detail`) are flat pages that receive IDs via query params (`?id=xxx`) and extract them with `useSearchParams().get('id')`.

```tsx
import { navigateToJob, navigateToTraining } from '@/lib/navigation';

navigateToJob(job.id);         // router.push('/job-detail/?id=xxx')
navigateToTraining(prog.id);   // router.push('/training-detail/?id=xxx')
```

NEVER navigate to detail pages with `window.location.href`. Always use these helpers.

### 3. NEVER use `.html` extensions in links

Static export generates `.html` files but they should never appear in source code.

BAD: `href="/jobs.html"`, `href="/job-detail.html?id=xxx"`
GOOD: `href="/jobs"`, `navigateToJob(id)`

### 4. Dynamic routes MUST have `generateStaticParams`

Every `[id]` or `[slug]` route folder must export `generateStaticParams` in its `page.tsx`:

```tsx
export async function generateStaticParams() {
  try {
    const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
    const res = await fetch(`${API_BASE}/api/jobs?status=published`, { cache: 'no-store' });
    if (res.ok) {
      const items = await res.json();
      return items.map((item: any) => ({ id: item.id }));
    }
  } catch {}
  return [];
}
```

### 5. Client components in dynamic routes MUST extract ID from pathname

Client components inside `[id]` routes should extract the ID from `window.location.pathname`:

```tsx
React.useEffect(() => {
  const segments = window.location.pathname.split('/');
  const id = segments[segments.length - 1];
  if (id) fetchData(id).then(setData).catch(console.error);
}, []);
```

### 6. ALWAYS preserve `export default` on components

Components imported by `page.tsx` files MUST have `export default function`. Dropping it causes build-breaking errors.

## Architecture: How Navigation Works

1. `AuthGuard` mounts → calls `setRouter(router)` to register the Next.js router globally
2. `navigateToJob(id)` / `navigateToTraining(id)` use `router.push()` for client-side navigation
3. Target flat pages (`/job-detail/`, `/training-detail/`) read `?id=` via `useSearchParams()`
4. This avoids `window.location.href` entirely, which is broken in Capacitor's WKWebView

## Current Dynamic Routes

| Route | Client Component | generateStaticParams |
|-------|-----------------|---------------------|
| `app/jobs/[id]` | `JobDetailClient.tsx` | Fetches from API |
| `app/messages/[id]` | `ChatClient.tsx` | Hardcoded IDs |
| `app/training/[id]` | `TrainingDetailClient.tsx` | Hardcoded IDs |
| `app/org/jobs/[id]` | `OrgJobDetailClient.tsx` | Hardcoded IDs |
| `app/org/jobs/[id]/applicants` | `JobApplicantsClient.tsx` | Hardcoded IDs |

## Quick Validation

```bash
pnpm build:web    # catches missing generateStaticParams, missing exports
```
