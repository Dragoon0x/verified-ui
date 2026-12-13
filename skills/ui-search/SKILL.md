---
name: ui-search
description: Build search experiences with instant results, filters, facets, highlighting, empty and error states, and URL-synced queries. Use when the user asks for search, a search page, search results, filters, faceted search, autocomplete, typeahead, or says search is slow or hard to use.
---

# ui-search

Search should show useful results before people finish typing, explain why each result matched, and never blank the screen between keystrokes. Generated search fails with an icon that expands into a tiny field, results that flash empty on every key, stale responses overwriting newer ones, and filters that vanish on refresh.

## Gather first

1. Read `design.md`. Missing → run /ui-profile.
2. **What is searchable:** entities, fields, and how people refer to them (order number, customer email, product name).
3. **Where search runs:** local data (how many items) or a server endpoint (latency, pagination, highlighting support, facet counts).
4. **Filters people need:** status, date range, owner, type. Ask which 3 are used most.

## 1. Input

- A visible field, not an icon that expands, wherever search is a primary task.
- The placeholder names what can be searched: "Search orders by number, email or product". It is never the label; add a visible or `sr-only` label.
- A clear button inside the field when it has a value. `/` focuses search where it does not conflict with typing.
- `type="search"`, inside a `role="search"` landmark, with `enterkeyhint="search"`.

```html
<form role="search" action="/orders" class="search">
  <label for="q" class="sr-only">Search orders</label>
  <input id="q" name="q" type="search" enterkeyhint="search" autocomplete="off" placeholder="Search orders by number, email or product">
</form>
```

## 2. Timing

| Data | Strategy |
|---|---|
| Under about 2,000 local items | Filter on every keystroke, no debounce |
| Server search | Debounce 200 ms; cancel in-flight requests; keep previous results visible with a quiet progress line until new ones arrive |
| Slow server (over 1 s) | A "Searching…" row after 300 ms |

```ts
const ctrl = useRef<AbortController>();
const run = useDebouncedCallback(async (q: string) => {
  ctrl.current?.abort();
  const c = (ctrl.current = new AbortController());
  setPending(true);
  try {
    const res = await fetch(`/api/search?${new URLSearchParams({ q, ...filters })}`, { signal: c.signal });
    if (!c.signal.aborted) setResults(await res.json());    // stale responses never land
  } catch (e) { if ((e as Error).name !== 'AbortError') setError(e); }
  finally { if (!c.signal.aborted) setPending(false); }
}, 200);
```

Never clear results to a blank state between keystrokes.

## 3. Results

1. The count in a polite live region: `128 results for "invoice"`.
2. Matched terms highlighted with `<mark>`, styled as weight plus a light tint that keeps text contrast at 4.5:1.
3. Each result shows why it matched (a snippet from the field) and its type when types are mixed.
4. Default sort is relevance; date and other sorts when people need them.
5. Pages of 20 to 50 or Load more; scroll position restored on back navigation.
6. Keyboard: arrow keys move through typeahead suggestions; Enter opens; results are links.

## 4. Filters

| Context | Pattern |
|---|---|
| Desktop, many facets | A left column of facets with counts |
| Desktop, under 5 filters | A filter bar of dropdown chips |
| Phone | A "Filters (2)" button opening a sheet with Apply and Clear |

- Active filters appear as removable chips above results, with Clear all.
- Facet counts update with the query; options with 0 results are disabled, not hidden, so people understand the space.
- Query, filters, sort and page live in the URL: results are shareable and Back works.

```ts
const params = new URLSearchParams(location.search);
router.replace(`?${new URLSearchParams({ ...Object.fromEntries(params), q, status, page: '1' })}`, { scroll: false });
```

## 5. States

| State | Treatment |
|---|---|
| Before typing | Recent searches and popular items |
| Searching | Previous results stay with a progress line |
| No results | Echo the query, suggest a spelling fix, offer to remove filters, link to browse |
| Too broad | Results plus a hint to add filters |
| Error | Keep the query and results; Retry inline |

## Traps

| Trap | Why it fails | Do instead |
|---|---|---|
| Results blank on each keystroke | Flicker; people lose their place | Keep the previous results |
| No request cancellation | An old slow response replaces newer results | Abort or sequence-check |
| Placeholder as label | Disappears on typing; screen readers lose it | A label, visible or `sr-only` |
| Filters only in state | Refresh and share lose them | URL params |
| Hidden zero-count facets | The filter list jumps as people type | Disable, show 0 |
| Highlight with color only | Lost for low-vision users | Weight plus tint |

## Must pass before done

1. Typing never blanks results; stale responses never overwrite newer ones.
2. A URL round trip restores the exact search, filters, sort and page.
3. /ui-verify passes on the search route with results, with no results, and with the filters sheet open.

## Hand off

- /ui-tables for tabular results, /ui-empty-states for no results.
- /ui-sheets for the phone filters panel.
- /ui-command-menu for global quick search.

Worked example with the measured before and after, the changes and the code diff: `references/example.md`.
