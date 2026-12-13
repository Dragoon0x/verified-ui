---
name: ui-navigation
description: Design app and site navigation including top bars, sidebars, tab bars, breadcrumbs and mobile menus so users always know where they are and how to move. Use when the user asks for a navbar, sidebar, navigation, menu, tab bar, breadcrumbs, information architecture, mobile menu, or says users get lost or the nav is cluttered.
---

# ui-navigation

Navigation answers three questions on every screen: where am I, where can I go, and how do I get back. Generated navigation fails with ten top-level links, an active state shown only by color, a hamburger menu that traps nobody's focus and closes on nothing, and labels nobody uses ("Hub", "Insights Center").

## Gather first

1. Read `design.md`. Missing → run /ui-profile.
2. **Inventory every destination:** route, label, who can see it, how often it is used. Usage data beats opinion; if none exists, ask which 3 to 5 areas people use daily.
3. **Depth:** flat sections, nested areas, or records inside records (folders, projects, invoices).
4. The router (Next.js App Router, React Router, Vue Router, SvelteKit) and how it exposes the current path.

## 1. Pick the pattern

| Product | Desktop | Phone |
|---|---|---|
| Marketing site, under 6 sections | Top bar with links and one CTA | Top bar with a menu button opening a sheet |
| App with 3 to 5 top sections | Top bar or sidebar | Bottom tab bar |
| App with 6+ sections or nested areas | Sidebar with groups | Tab bar for the top 4 plus More, or a sheet menu |
| Docs, settings, reference | Sidebar with groups plus an on-page contents list | A sheet with search |
| Deep hierarchy (folders, records) | Breadcrumbs above the title | A back button naming the parent |

## 2. Specs

| Element | Spec |
|---|---|
| Top bar | 56 to 64 px tall; logo left; 3 to 6 links; one primary action right. Sticky only on long pages, with its border appearing after scroll |
| Sidebar | 240 to 280 px; groups with small labels, 3 to 8 items each; items 32 to 36 px tall (44 on touch). Collapsible to a 56 to 64 px icon rail with tooltips. Workspace switcher and account at the top or bottom |
| Active item | Background surface-2, full-strength text, plus a 2 px indicator or weight change: never color alone |
| Bottom tab bar | 3 to 5 tabs, icon and label always, 56 px plus `env(safe-area-inset-bottom)`. Active: filled icon and accent label. Tapping the active tab scrolls to top |
| Breadcrumbs | Only for 3+ levels. The last item is the current page as text, not a link. Collapse the middle on phones |
| Menu sheet | Near full height, links 48 px tall, current page marked, closes on navigation, Escape and backdrop (/ui-sheets) |

## 3. Semantics

```html
<a class="skip-link" href="#main">Skip to content</a>
<nav aria-label="Main">
  <ul>
    <li><a href="/invoices" aria-current="page">Invoices</a></li>
    <li><a href="/customers">Customers</a></li>
  </ul>
</nav>
<nav aria-label="Breadcrumb">
  <ol><li><a href="/projects">Projects</a></li><li><a href="/projects/atlas">Atlas</a></li><li aria-current="page">Settings</li></ol>
</nav>
```

- Each `nav` gets a distinct `aria-label` when there is more than one.
- The current page uses `aria-current="page"`, including nested routes (the parent section shows as active too).
- The mobile menu button has `aria-expanded` and `aria-controls`; the open sheet moves focus inside and returns it to the button on close.

```ts
const isActive = (href: string, path: string) => href === '/' ? path === '/' : path === href || path.startsWith(href + '/');
```

## 4. Rules

1. The current location is always marked, visually and with `aria-current`.
2. Labels are nouns people use, one or two words, matching the page titles.
3. Navigation never moves between pages: the same order and positions everywhere.
4. Every page is reachable in 3 clicks or one search (/ui-command-menu for apps with many destinations).
5. The active indicator may slide with a shared layout animation (/ui-shared-layout); the nav itself does not animate on route change.
6. Keyboard: a skip link first, Tab reaches every item, arrow keys inside menus.
7. Every nav state has a URL; filters and tabs that change content are in the URL too.

## 5. Information architecture checks

- 7 top-level items at most; group the rest.
- No item appears in two places with different labels.
- Rarely used admin pages live under Settings, not in the main nav.
- Empty or permission-hidden sections disappear rather than leading to a dead end.

## Traps

| Trap | Why it fails | Do instead |
|---|---|---|
| 10 links in a top bar | Wraps or overflows at 1024 px; nothing stands out | Group, move to a sidebar |
| Active state by color only | Fails color blindness and contrast | Background plus indicator plus `aria-current` |
| Icon-only tab bar | People guess | Icon plus label |
| Hamburger menu on desktop | Hides navigation that fits | Visible links |
| Menu that does not close on navigation | The new page is hidden behind it | Close on route change |
| Breadcrumb where every item is a link | The current page link goes nowhere | Last item as text |

## Must pass before done

1. The pattern is chosen per breakpoint and implemented.
2. The current location is marked on every route, including nested ones.
3. /ui-verify passes at all widths with the mobile menu forced open and closed.

## Hand off

- /ui-sheets for the mobile menu, /ui-command-menu for fast jumps.
- /ui-shared-layout for the sliding active indicator.
- /ui-page-transitions for movement between pages.

Worked example with the measured before and after, the changes and the code diff: `references/example.md`.
