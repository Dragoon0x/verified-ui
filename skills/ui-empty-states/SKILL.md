---
name: ui-empty-states
description: Find and fix every missing or weak empty, loading, error and zero-data state across the app, then verify. Use when the user asks for empty states, loading states, error states, skeletons, zero data screens, or says the app looks broken before data loads or when something fails.
---

# ui-empty-states

Most generated apps design only the happy path. Real users meet the other states first: the empty account on day one, the slow network, the failed request, the filter that matches nothing. This skill audits every data view and gives each of those states a design that tells people what happened and what to do next.

## Gather first

1. Read `design.md`. Missing → run /ui-profile.
2. The data layer in use (React Query, SWR, server components, loaders, Apollo) and how it exposes loading, error and empty.
3. Existing shared components (`EmptyState`, `Skeleton`, `ErrorBoundary`). Extend them; do not add a second set.

## 1. Audit

Find every component that renders fetched or user-created data:

```bash
grep -rlE "useQuery|useSWR|useSuspenseQuery|fetch\(|await .*\.(find|select|get)|\.map\(" \
  --include=*.tsx --include=*.jsx --include=*.vue --include=*.svelte src app components 2>/dev/null
```

Record one row per view:

| View | Route | Loading | Empty (first use) | No results | Error | Offline / no access |
|---|---|---|---|---|---|---|
| Invoice list | /invoices | skeleton | missing | missing | raw message | missing |

Show the user this table before fixing when it has more than 10 rows.

## 2. The six states

### Loading

- Expected under 300 ms: show nothing at first. Delay skeletons by 150 ms so fast loads never flash.
- Skeletons match the final layout exactly: the same heights, grid and row count (8 to 10 for lists). Nothing moves when content arrives (/ui-layout-shift proves it).
- Skeleton color is the surface token. A shimmer, if any, runs slower than 1.2 s per cycle and stops under reduced motion.
- Over 10 s: say what is happening ("Still loading 12,000 records") and offer cancel when possible.
- Buttons that start work show progress inside and keep their width.

### Empty, first use

The most important empty state: it is the user's first impression of the feature.

| Part | Rule |
|---|---|
| Title | What will live here: "No invoices yet" |
| Line | What the first one gives them, under 20 words |
| Primary action | Creates the first item: "Create an invoice" |
| Secondary | Import, use a template, or view a sample, when the product supports it |
| Visual | Optional: a small icon from the project set or a real preview of a filled view. Never a stock illustration |

### Empty, cleared

Inbox zero, all tasks done: a short confirmation ("All caught up") with no call to action unless there is an obvious next step.

### No results

- Name the query and filters: `No invoices match "refund" in the last 7 days`.
- Actions: Clear search, Clear filters, and a broader search when available.
- Keep the toolbar and filters visible so people can adjust.

### Error

- Say what failed and what to do: "Invoices did not load. Check your connection and try again."
- Scope it to the failing widget; the rest of the page stays usable.
- Retry is a real button. Repeated failures add a support path with a reference ID.
- Never show raw error objects, stack traces or a bare HTTP code.

### Offline and no access

- Offline: a banner ("You are offline. Changes will sync when you reconnect.") with automatic retry when the connection returns.
- No access: who can grant it, with Request access when the product supports it. Never a blank page.

## 3. Implement once, apply everywhere

```tsx
function DataView<T>({ query, isFiltered, onClearFilters, empty, children, skeleton }: Props<T>) {
  const showSkeleton = useDelayed(query.isPending, 150);
  if (query.isPending) return showSkeleton ? skeleton : null;
  if (query.isError) return <ErrorState title="Could not load this" detail={humanize(query.error)} onRetry={query.refetch} />;
  if (!query.data.length) return isFiltered
    ? <NoResults onClear={onClearFilters} />
    : <EmptyState {...empty} />;
  return children(query.data);
}
```

```tsx
function EmptyState({ icon: Icon, title, body, action, secondary }) {
  return (
    <section className="empty" aria-labelledby="empty-title">
      {Icon && <Icon aria-hidden="true" className="empty-icon" />}
      <h2 id="empty-title">{title}</h2>
      <p className="muted">{body}</p>
      <div className="actions">{action}{secondary}</div>
    </section>
  );
}
```

- Empty states sit in the space where the content would be, at its size, not centered in the full viewport.
- Announce result changes for search and filters with a polite live region ("12 results", "No results").
- Copy follows /ui-copy: no `Oops!`, no `Something went wrong`, no exclamation marks.

## 4. Force every state

Each state must render on demand for verification: a prop, a mock handler (MSW), a query flag (`?state=empty`), or a story. Then run /ui-verify on those routes; they meet the same standard as the happy path.

## Traps

| Trap | Why it fails | Do instead |
|---|---|---|
| Spinner in the middle of a blank page | No sense of what is coming; layout jumps later | Layout-matched skeleton |
| `Something went wrong!` | Says nothing, offers nothing | What failed and Retry |
| One empty state for first use and no results | "Create your first invoice" when a filter hides 300 | Separate states |
| Generic illustration filling half the screen | Pushes the action below the fold on phones | Small icon or real preview |
| Error replaces the whole page | One failed widget blocks everything | Scope to the widget |
| Skeleton flashes for 50 ms | Feels slower than nothing | 150 ms delay |

## Must pass before done

1. The audit table has every applicable cell filled.
2. Every state can be forced, and /ui-verify passes on each forced state.
3. No layout shift between skeleton and content (/ui-layout-shift under budget).

## Hand off

- /ui-loading-motion for skeleton and progress motion.
- /ui-copy for titles, lines and errors.
- /ui-layout-shift to prove skeletons reserve the right space.

Worked example with the measured before and after, the changes and the code diff: `references/example.md`.
