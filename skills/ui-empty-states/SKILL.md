---
name: ui-empty-states
description: Find and fix every missing or weak empty, loading, error and zero-data state across the app, then verify. Use when the user asks for empty states, loading states, error states, skeletons, zero data screens, or says the app looks broken before data loads or when something fails.
---

# ui-empty-states

Most generated apps only design the happy path. This skill audits every data view and gives it the states real users see first.

## 1. Audit

Find every component that renders fetched or user-created data:

```bash
grep -rlE "useQuery|useSWR|fetch\(|await .*\.(find|select|get)|\.map\(" --include=*.tsx --include=*.jsx --include=*.vue --include=*.svelte src app components 2>/dev/null
```

For each, record a row in a table: component, route, has loading (y/n), has empty (y/n), has error (y/n), has no-results for filtered views (y/n).

Show the user this table before fixing if it has more than 10 rows.

## 2. Patterns

**Loading**
- Under 300 ms expected: show nothing, avoid flashes. Delay the skeleton by 150 ms.
- Skeletons match the final layout exactly: same heights, same grid, same count of rows (8 to 10 for lists). No layout shift when content lands.
- Skeleton color: `surface`. Shimmer only when reduced motion is off, and slower than 1.2 s per cycle.
- Buttons that trigger work: spinner inside, fixed width.

**Empty, first use** (the user has not created anything yet)
- Title: what will live here ("No projects yet").
- One line: what a project gives them.
- One primary action that creates the first item. If import is possible, a secondary action.
- Optional illustration or product screenshot, small, from the project's icon set or a real preview. Never a generic stock illustration.

**Empty, user cleared** (all done, inbox zero)
- Short positive confirmation, no call to action unless there is an obvious next step.

**No results** (filters or search)
- Name the query: `No orders match "refund" in the last 7 days`.
- Actions: clear search, clear filters.

**Error**
- Say what failed in plain words and what the user can do: retry, check connection, contact support with a reference ID.
- Scope the error to the failing widget. The rest of the page stays usable.
- Never show raw error objects, stack traces or HTTP codes alone.

**Offline and permissions**
- Offline: a banner with automatic retry when back online.
- No access: explain who can grant access, with a request-access action if the product supports it.

## 3. Implement

Build reusable components once (`EmptyState`, `ErrorState`, `Skeleton*`) using design.md tokens, then apply them to every row of the audit table. Copy follows the blocklist rules.

## 4. Verify

Render each state (force it with a prop, mock, query param or test route) and run /ui-verify on those routes. All states pass the same standard as the happy path.

## Done when

The audit table has y in every applicable column, and /ui-verify passes on the forced states.
