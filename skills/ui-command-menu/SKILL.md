---
name: ui-command-menu
description: Build a ⌘K command palette for search, navigation and actions with fuzzy matching, grouped results, keyboard control and recent items. Use when the user asks for a command menu, command palette, cmd k, ctrl k, quick search, spotlight search, keyboard-first navigation, or power-user shortcuts.
---

# ui-command-menu

One shortcut to go anywhere and do anything. It must open instantly, keep focus where the keyboard expects it, and never make people reach for the mouse.

Use `cmdk` in React projects (it handles filtering, grouping and keyboard). In other stacks build on the combobox pattern below. This skill owns the content, behavior and motion.

## Gather first

1. Read `design.md`. Missing → run /ui-profile.
2. **Destinations:** every route from the router, with its title and synonyms people use ("Billing" for "Plans and invoices").
3. **Actions:** what people do often (create, invite, switch workspace, toggle theme, sign out), each as verb plus object.
4. **Records:** which entities are searchable and the search endpoint, its latency and limits.
5. Existing shortcuts, so the palette does not collide with them.

## 1. Content

| Group | Items | Shown |
|---|---|---|
| Recent | The last 5 pages or commands used | Before typing |
| Suggestions | 3 to 5 actions for the current page | Before typing |
| Pages | Every navigable destination | Matches title and keywords |
| Actions | "Create invoice", "Invite teammate", "Switch to dark theme" | Verb first |
| Records | Projects, people, files from the search API | Debounced 150 ms with a loading row |
| Help | Docs, keyboard shortcuts, contact | Last |

Each item: an icon, a label, an optional sublabel (path or type), and an optional shortcut hint right-aligned in `kbd`.

## 2. Behavior

1. Opens with ⌘K on Mac and Ctrl+K elsewhere, plus a visible trigger in the top bar that looks like a search field and shows the shortcut.
2. Focus lands in the input; typing filters instantly (under 16 ms per keystroke for local items).
3. Fuzzy matching on label and keywords; matched characters shown with weight, not color alone.
4. Arrow keys move, Enter runs, Escape clears the query first and closes on the second press, Home and End jump. Hovering moves the selection.
5. Nested commands ("Change theme" → options) push a page with a breadcrumb chip; Backspace on an empty input goes back.
6. The selected item scrolls into view. 50 results per group at most, with Show all.
7. No results: `No results for "atlas"` plus a fallback (search everything, create "atlas").
8. Running a command closes the palette and returns focus to where it was, unless the command navigates.

```tsx
useEffect(() => {
  const onKey = (e: KeyboardEvent) => {
    if (e.key.toLowerCase() === 'k' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); setOpen((o) => !o); }
  };
  window.addEventListener('keydown', onKey);
  return () => window.removeEventListener('keydown', onKey);
}, []);

<Command.Dialog open={open} onOpenChange={setOpen} label="Command menu">
  <Command.Input placeholder="Search pages, actions, invoices" />
  <Command.List>
    <Command.Empty>No results for "{query}"</Command.Empty>
    <Command.Group heading="Pages">
      {pages.map((p) => <Command.Item key={p.href} value={p.title} keywords={p.keywords} onSelect={() => go(p.href)}><p.icon aria-hidden="true" />{p.title}</Command.Item>)}
    </Command.Group>
  </Command.List>
</Command.Dialog>
```

## 3. Accessibility

- The input is `role="combobox"` with `aria-expanded`, `aria-controls` pointing at the `listbox`, and `aria-activedescendant` naming the selected option.
- Options are `role="option"` with `aria-selected`; group headings are labelled groups.
- The dialog has an accessible name, traps focus, and closes on Escape.
- A polite live region announces the result count after typing pauses.

## 4. Layout and motion

- 560 to 640 px wide, placed at 20 percent from the top, 400 px maximum height with internal scroll. On phones: full width from the top, above the keyboard.
- Open: scale 0.98 to 1 with opacity over 140 ms ease-out. Close: a 100 ms fade. Backdrop fades.
- The selection highlight moves instantly; arrow navigation must feel immediate.
- Reduced motion: fade only.

## 5. Ranking

1. Exact prefix matches on the label.
2. Word-start matches ("ci" → "Create invoice").
3. Keyword matches.
4. Fuzzy matches.
Within a tier, recent use ranks higher. Keep ranking stable while typing so items do not jump between keystrokes.

## Traps

| Trap | Why it fails | Do instead |
|---|---|---|
| Only ⌘K, no visible trigger | Nobody discovers it | A search-like trigger with the shortcut |
| Animated selection highlight | Feels laggy under fast arrowing | Instant highlight |
| Remote search on every keystroke | Flicker and rate limits | 150 ms debounce, local items first |
| Escape closes with a query typed | People lose their query | Clear first, close second |
| Nouns as actions ("Invoice") | Unclear what runs | Verb plus object |
| Focus lost after closing | Keyboard users restart from the top | Return focus |

## Must pass before done

1. Every page and primary action is reachable through the menu.
2. A keyboard-only run works: open, search, move, nested page, back, run, close.
3. /ui-verify passes with the menu forced open, with results and with no results, at all widths.

## Hand off

- /ui-search for the records endpoint and result display.
- /ui-dialogs for the overlay, /ui-micro for the trigger hover and press.
- /ui-navigation for the destinations list.

Worked example with the measured before and after, the changes and the code diff: `references/example.md`.
