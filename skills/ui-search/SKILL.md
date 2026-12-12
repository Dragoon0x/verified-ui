---
name: ui-search
description: Build search experiences with instant results, filters, facets, highlighting, empty and error states, and URL-synced queries. Use when the user asks for search, a search page, search results, filters, faceted search, autocomplete, typeahead, or says search is slow or hard to use.
---

# ui-search

Search should show useful results before the user finishes typing, and tell them why each result matched.

## Input

- Visible field, not an icon that expands, on pages where search is a primary task.
- Placeholder names what can be searched: "Search orders by number, email or product".
- Clear button inside the field when it has a value. `/` focuses search where it does not conflict with typing.
- `type="search"`, `role="searchbox"` or inside `role="search"`, `enterkeyhint="search"`.

## Results timing

| Data | Strategy |
|---|---|
| Under 2,000 local items | Filter on every keystroke, no debounce |
| Server search | Debounce 200 ms, cancel in-flight requests (`AbortController`), keep previous results visible with a subtle loading indicator until new ones arrive |
| Slow server (over 1 s) | Show "Searching…" row after 300 ms |

Never clear results to a blank state between keystrokes.

## Results

1. Count: "128 results for "invoice"" in an `aria-live="polite"` region.
2. Highlight matched terms with `<mark>` styled as weight plus a light tint.
3. Each result shows why it matched (field snippet) and its type when types are mixed.
4. Sort default: relevance; offer date and other sorts when users need them.
5. Pagination or "Load more" at 20 to 50; keep the scroll position on back navigation.

## Filters

- Desktop: left column of facets with counts, or a filter bar of dropdown chips for under 5 filters.
- Mobile: "Filters (2)" button opening a sheet with Apply and Clear.
- Active filters as removable chips above results with "Clear all".
- Facet counts update with the query; options with 0 results are disabled, not hidden.
- Query, filters, sort and page live in the URL so results are shareable and back works.

## States

| State | Treatment |
|---|---|
| Before typing | Recent searches and popular items |
| No results | Echo the query, suggest spelling fix, offer to remove filters, link to browse |
| Error | Keep the query, show retry inline |
| Too broad | Results plus a hint to add filters |

## Done when

1. Typing never blanks the results; stale responses never overwrite newer ones.
2. URL round-trip restores the exact search.
3. /ui-verify PASS on the search route with results, no results and filters open.
