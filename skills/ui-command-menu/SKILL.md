---
name: ui-command-menu
description: Build a ⌘K command palette for search, navigation and actions with fuzzy matching, grouped results, keyboard control and recent items. Use when the user asks for a command menu, command palette, cmd k, ctrl k, quick search, spotlight search, keyboard-first navigation, or power-user shortcuts.
---

# ui-command-menu

One shortcut to go anywhere and do anything. It must open instantly and never lose focus.

Use `cmdk` in React projects if it is not already present; it handles filtering and keyboard. This skill owns the behavior, content and motion.

## Content

| Group | Items | Notes |
|---|---|---|
| Recent | Last 5 visited pages or used commands | Shown before typing |
| Suggestions | 3 to 5 context actions for the current page | Shown before typing |
| Pages | Every navigable destination | Matches title and synonyms |
| Actions | Create, invite, toggle theme, sign out | Verb first: "Create project" |
| Records | Projects, people, files from search API | Debounced 150 ms, shows a loading row |
| Help | Docs, shortcuts, contact | Bottom |

Each item: icon, label, optional sublabel (path or type), optional shortcut hint right-aligned in `kbd`.

## Behavior

1. Opens with ⌘K (Mac) and Ctrl+K (others), plus a visible trigger (search field look-alike in the top bar showing the shortcut).
2. Focus lands in the input. Typing filters instantly (under 16 ms per keystroke for local items).
3. Fuzzy matching on label and keywords; matched characters highlighted with weight, not color alone.
4. Arrow keys move, Enter runs, Escape clears the query first, then closes. Home and End jump. Mouse hover moves the selection.
5. Nested commands (e.g., "Change theme" → options) push a page with a breadcrumb chip; Backspace on empty input goes back.
6. Selection scrolls into view. Results capped at 50 per group with "Show all".
7. Empty result: "No results for "query"" plus a fallback action (search everything, create "query").
8. `role="combobox"` input with `aria-expanded`, `aria-controls` the `listbox`, `aria-activedescendant` for the selected option.

## Layout and motion

- Width 560 to 640 px, top 20 percent of the viewport, max height 400 px with internal scroll. On mobile: full-width sheet from the top or bottom.
- Open: scale 0.98 → 1 and opacity, 140 ms ease-out. Close: 100 ms fade. Backdrop 0.3 fade.
- Selection highlight moves instantly (no animation on arrow navigation; it must feel immediate).
- Reduced motion: fade only.

## Done when

1. Every page and primary action is reachable through the menu.
2. Keyboard-only run: open, search, navigate, nested page, back, run, close.
3. /ui-verify PASS with the menu forced open (with results and with no results) at all widths.
