---
name: ui-navigation
description: Design app and site navigation including top bars, sidebars, tab bars, breadcrumbs and mobile menus so users always know where they are and how to move. Use when the user asks for a navbar, sidebar, navigation, menu, tab bar, breadcrumbs, information architecture, mobile menu, or says users get lost or the nav is cluttered.
---

# ui-navigation

Navigation answers three questions on every screen: where am I, where can I go, how do I get back.

## 1. Pick the pattern

| Product | Desktop | Mobile |
|---|---|---|
| Marketing site, under 6 sections | Top bar with links and one CTA | Top bar with menu button opening a sheet |
| App with 3 to 5 top sections | Top bar or sidebar | Bottom tab bar |
| App with 6+ sections or nested areas | Sidebar with groups | Bottom tab bar for top 4 + "More", or a sheet menu |
| Docs, settings, reference | Sidebar with groups plus on-page table of contents | Collapsible sheet with search |
| Deep hierarchy (folders, records) | Breadcrumbs above the title | Back button with parent name |

## 2. Spec

**Top bar:** 56 to 64 px tall, logo left, 3 to 6 links, one primary action right. Sticky only for long pages, with background and border appearing after scroll.

**Sidebar:** 240 to 280 px. Groups with small labels, 3 to 8 items each. Item height 32 to 36 px (44 on touch). Active item: background `surface-2`, text full strength, a 2 px accent bar or indicator. Collapsible to 56 to 64 px icon rail with tooltips. Workspace switcher and account at the top or bottom, not in the middle.

**Bottom tab bar:** 3 to 5 tabs, icon plus label always (no icon-only), 56 px plus safe area. Active tab: filled icon and accent label. Tapping the active tab scrolls to top.

**Breadcrumbs:** Only for 3+ levels. Last item is the current page, not a link. Truncate the middle on mobile.

**Mobile menu sheet:** Full height or near, links at 48 px height, current page marked, closes on navigation, Escape and backdrop (/ui-sheets).

## 3. Rules

1. Current location is always marked (`aria-current="page"` plus a visual state that is not color alone).
2. Labels are nouns users use, 1 to 2 words. No clever names.
3. Navigation never moves between pages: same order, same positions.
4. Every page is reachable within 3 clicks or one search (/ui-command-menu for apps with many destinations).
5. Active indicator moves with a shared layout animation (snappy spring); the nav itself does not animate on route change.
6. Keyboard: Tab reaches all items, arrows within menus, skip link before the nav.
7. Deep links: every nav state has a URL.

## Done when

1. Pattern chosen per breakpoint and implemented.
2. Current location marked on every route, including nested ones.
3. /ui-verify PASS at all widths with the mobile menu forced open and closed.
