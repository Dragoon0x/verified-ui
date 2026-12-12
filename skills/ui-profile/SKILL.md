---
name: ui-profile
description: Scan the codebase and write design.md, the machine-readable design system every Verified UI skill and the verify engine follow. Use when design.md is missing, on the first UI task in a project, when the user says set up the design system, extract tokens or match our brand, or after tokens change.
---

# ui-profile

The system already lives in the code. This skill reads it. No references, no questions.

## 1. Run the scan

```bash
for d in .agents/skills .claude/skills .cursor/skills .codex/skills .gemini/skills "$HOME/.agents/skills" "$HOME/.claude/skills"; do [ -f "$d/ui-profile/scripts/profile.mjs" ] && VUI="$d" && break; done
node "$VUI/ui-profile/scripts/profile.mjs"
```

What it reads:
- Tailwind v4 `@theme` blocks and every CSS custom property in `:root`, `.dark` and theme selectors
- `tailwind.config.*` font families (v3)
- Fonts from `next/font`, `geist/font`, `@font-face` and Google Fonts links
- Usage counts of text sizes, radius, spacing steps and durations across all markup
- `components/ui` inventory, shadcn `components.json`, and whether the Kinetiq registry is configured
- Stack: framework, Tailwind version, motion library, Radix, icon set

Exit codes: `0` wrote design.md, `3` no system found, `4` design.md exists (use `--force` to regenerate).

## 2. No system found (exit 3)

Pick the preset that matches the product. Do not ask unless the product type is genuinely unclear.

| Preset | Use for |
|---|---|
| precise-saas | B2B SaaS, admin, productivity |
| editorial | Content, blogs, portfolios, studio and brand sites |
| consumer-warm | Consumer apps, marketplaces, health, food, lifestyle |
| devtool-dark | Developer tools, infra, AI products |
| dense-data | Finance, analytics, ops, CRM |
| mobile-app | Mobile web and Expo apps |

```bash
node "$VUI/ui-profile/scripts/profile.mjs" --preset precise-saas
```

Then make the preset real in code:
1. Write the colors as CSS variables in the global stylesheet (Tailwind v4: inside `@theme`, names `--color-bg`, `--color-surface`, `--color-border`, `--color-text`, `--color-text-muted`, `--color-accent`, `--color-on-accent`, `--color-danger`, `--color-success`, `--color-warning`).
2. Load the fonts in the root layout (`next/font/google` in Next.js, `@fontsource` packages in Vite). `system-ui` needs no loading.
3. Write radius, durations and easing as variables too.
4. Re-run `node "$VUI/ui-profile/scripts/profile.mjs" --force` so design.md points at the real token file.

## 3. Review the output

Open design.md and read **Gaps to close**. Each gap is a concrete instruction. Close the ones that block the current task. Report the rest to the user in one short list.

When a scanned project has more than 2 font families or more than 6 type sizes in use, tell the user which ones you propose to keep and why. Do not silently delete their fonts.

## 4. Rules

- design.md is the source of truth for every ui- skill. If the user changes the system, regenerate it.
- Never invent tokens that are not in the code or the chosen preset.
- Keep the JSON block valid. The verify engine parses it.
