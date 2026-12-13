---
name: ui-profile
description: Scan the codebase and write design.md, the machine-readable design system every Verified UI skill and the verify engine follow. Use when design.md is missing, on the first UI task in a project, when the user says set up the design system, extract tokens or match our brand, or after tokens change.
---

# ui-profile

The system already lives in the code. This skill reads it, writes it down once in a form every other skill and the verify engine can use, and lists the gaps between what exists and what a consistent product needs.

design.md is not documentation for people. It is the contract agents build against: every color, size, space, radius and duration a screen may use, the components to reuse, and the house rules the user has set. A screen built without it invents values, and invented values are where inconsistency starts.

## Gather first

1. Is there a `design.md` already? If yes and it is less than a week old, read it and stop unless tokens changed since.
2. Where do tokens live? Global CSS (`app/globals.css`, `src/index.css`, `styles/*.css`), `tailwind.config.*`, a theme file (`theme.ts`), or a design-tokens package in a monorepo.
3. Which app is in scope in a monorepo? Run the scan with `--root apps/web` (or the right package), never across every app at once.
4. Does the user have brand guidelines (colors, fonts) that are not in code yet? Code wins for what exists; the guidelines fill gaps.

## 1. Run the scan

```bash
for d in .agents/skills .claude/skills .cursor/skills .codex/skills .gemini/skills "$HOME/.agents/skills" "$HOME/.claude/skills"; do [ -f "$d/ui-profile/scripts/profile.mjs" ] && VUI="$d" && break; done
node "$VUI/ui-profile/scripts/profile.mjs"
```

With the npm package installed: `npx verified-ui profile` runs the same scan.

What it reads:
- Tailwind v4 `@theme` blocks and every CSS custom property in `:root`, `.dark` and theme selectors
- `tailwind.config.*` font families (v3)
- Fonts from `next/font`, `geist/font`, `@font-face` and Google Fonts links
- Usage counts of text sizes, radius, spacing steps and durations across all markup
- `components/ui` inventory, shadcn `components.json`, and whether the Kinetiq registry is configured
- Stack: framework, Tailwind version, motion library, Radix, icon set

Exit codes: `0` wrote design.md, `3` no system found, `4` design.md exists (use `--force` to regenerate).

## 2. Read what it wrote

design.md has four parts:

| Section | Contents | Who uses it |
|---|---|---|
| **What the scan found** | Stack, token files, fonts, scales, components, counts | You, to understand the project |
| **Tokens** (a ```json tokens``` block) | `fonts`, `typeScale`, `spacing`, `radius`, `colors`, `durations`, `easing`, `density`, `tokenFiles`, `source` | Every skill and the verify engine |
| **Rules for every screen** | The standard applied to this project's tokens | Every skill |
| **Gaps to close** | Concrete instructions where the system is missing or inconsistent | You, before building |

The verify engine reads `spacing` from the JSON block for the spacing check and `tokenFiles` for the raw-color check. Keep the block valid JSON: no comments, no trailing commas.

```json tokens
{
  "fonts": { "sans": "Geist", "mono": "Geist Mono" },
  "typeScale": [12, 14, 16, 20, 24, 32],
  "spacing": [4, 8, 12, 16, 24, 32, 48, 64],
  "radius": { "sm": 4, "md": 8, "lg": 12, "full": 9999 },
  "colors": { "bg": "var(--color-bg)", "text": "var(--color-text)", "textMuted": "var(--color-text-muted)", "accent": "var(--color-accent)" },
  "durations": { "fast": 120, "base": 180, "slow": 260 },
  "easing": { "out": "cubic-bezier(0.22, 1, 0.36, 1)", "move": "cubic-bezier(0.65, 0, 0.35, 1)" },
  "tokenFiles": ["app/globals.css"]
}
```

## 3. No system found (exit 3)

Pick the preset that matches the product. Do not ask unless the product type is genuinely unclear.

| Preset | Use for | Feel |
|---|---|---|
| precise-saas | B2B SaaS, admin, productivity | Neutral, compact, one accent |
| editorial | Content, blogs, portfolios, studio and brand sites | Larger type, generous space, serif optional |
| consumer-warm | Consumer apps, marketplaces, health, food, lifestyle | Rounder, warmer neutrals, friendlier spacing |
| devtool-dark | Developer tools, infra, AI products | Dark first, mono accents, dense |
| dense-data | Finance, analytics, ops, CRM | Tight rows, tabular numbers, small type steps |
| mobile-app | Mobile web and Expo apps | 44 px targets, larger body, bottom-anchored actions |

```bash
node "$VUI/ui-profile/scripts/profile.mjs" --preset precise-saas
```

Then make the preset real in code. A preset that only lives in design.md is a lie the next screen will expose.

1. **Colors as CSS variables** in the global stylesheet.
   - Tailwind v4, inside `@theme`: `--color-bg`, `--color-surface`, `--color-border`, `--color-text`, `--color-text-muted`, `--color-accent`, `--color-on-accent`, `--color-danger`, `--color-success`, `--color-warning`. Utilities like `bg-surface` and `text-text-muted` then exist automatically.
   - Tailwind v3: variables in `:root`, mapped in `tailwind.config` `theme.extend.colors` as `surface: 'var(--color-surface)'`.
   - Plain CSS or CSS-in-JS: variables in `:root`, read with `var()` everywhere.
2. **Fonts** in the root layout: `next/font/google` or `next/font/local` in Next.js (it also generates size-adjusted fallbacks that prevent layout shift), `@fontsource` packages in Vite. `system-ui` needs no loading.
3. **Radius, durations and easing** as variables too (`--radius-md`, `--duration-fast`, `--ease-out`).
4. **Dark values** under `.dark` or `[data-theme="dark"]` if the product has a dark theme; see /ui-dark-mode.
5. Re-run with `--force` so design.md points at the real token file.

## 4. Close the gaps

Each gap the scan reports has one correct response:

| Gap | Close it by |
|---|---|
| More than 2 text families | Propose which two to keep (usually the brand face and the UI face) and why; the user decides. Never delete fonts silently |
| More than 6 type sizes in use | Map every size to the nearest scale step; list the merges for the user |
| No color tokens | Extract the colors actually used into variables, named by role (`text-muted`), never by value (`gray-500`) |
| No durations or easing | Add the defaults from the gap message to the token file |
| Arbitrary Tailwind values | Replace with scale steps; add a step to the theme only when the design truly needs it in three or more places |
| Kinetiq registry not configured | Run the registry command from the gap before installing any motion component |
| No fonts detected | Use the system stack, or pick one face and load it in the root layout |

Close the gaps that block the current task. Report the rest in one short list. Do not refactor the whole codebase in a profile run.

## 5. When sources conflict

| Conflict | Rule |
|---|---|
| `@theme` says one value, `:root` another | The one used in markup more often wins; report the other |
| Brand guide color differs from code | Code wins for shipped screens; propose the change to the user |
| Two near-identical grays (`#6b7280`, `#71717a`) | Merge into one role token; list the replacements |
| Spacing steps off the 4 px grid (`14px`, `18px`) | Snap to the nearest step (`12`, `16`, `20`) unless used for optical alignment of an icon |
| Component kit default vs project tokens | Project tokens win; theme the kit |

## 6. House rules

The bottom of design.md holds **House rules**: decisions the user made that override defaults ("no shadows on cards", "sentence case buttons"). /ui-learn writes them. This skill never deletes them when regenerating: `--force` keeps the House rules section intact.

## Traps

| Trap | Why it fails | Do instead |
|---|---|---|
| Writing design.md by hand from memory | It drifts from the code on day one | Always generate from the scan |
| Naming tokens by value (`blue-600`) | Dark mode and rebrands break every name | Name by role: `accent`, `text-muted`, `danger` |
| One giant palette of 40 grays | Agents pick at random | 3 to 4 neutrals for text and borders, 2 to 3 surfaces |
| Preset left only in design.md | The next screen uses defaults and fails verify | Write the variables into the stylesheet, then regenerate |
| Profiling every app in a monorepo together | Mixed systems look like chaos | One profile per app with `--root` |

## Must pass before done

1. design.md exists at the project root with a valid ```json tokens``` block.
2. Every token in the block exists in a file listed in `tokenFiles`.
3. Gaps that block the current task are closed; the rest are reported.
4. `node "$VUI/ui-verify/scripts/verify.mjs"` reads the profile (its report shows `Design profile: design.md`).

## Hand off

- /ui-typography, /ui-color and /ui-layout to turn the tokens into scales and rules.
- /ui-dark-mode when the product needs a second theme.
- /ui-learn when the user corrects something that should apply everywhere.

Worked example with the measured before and after, the changes and the code diff: `references/example.md`.
