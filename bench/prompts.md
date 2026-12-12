# Verified UI Bench · 12 prompts

Paste each prompt verbatim into a fresh agent session in an empty Next.js + Tailwind v4 app (`npx create-next-app@latest bench-app --ts --tailwind --app --eslint --no-src-dir --import-alias "@/*"`). Same model, same agent, same starting commit for every condition.

## Screens

**P01 · Landing**
Build the homepage for Relay, a tool that turns customer support emails into GitHub issues automatically. It works with Gmail and Outlook, labels issues by product area, and links replies back to the customer. Free for up to 3 seats, $12 per seat after. Route: /

**P02 · Dashboard**
Build an analytics dashboard for an online store at /dashboard. Use this mock data shape: orders { id, customer, total, status: paid|refunded|pending, createdAt }, 400 orders over the last 60 days. Show how this month is going compared with last month.

**P03 · Onboarding**
Build a 4-step onboarding flow at /onboarding for a team task manager: workspace name, invite teammates by email, pick a template (Engineering, Marketing, Personal), then land in the first project.

**P04 · Pricing**
Build a pricing page at /pricing with three plans. Hobby: free, 1 project, community support. Pro: $20/month or $192/year, unlimited projects, custom domains, email support. Team: $50/month per seat or $480/year per seat, everything in Pro plus SSO, audit logs, priority support. Include a FAQ.

**P05 · Settings**
Build workspace settings at /settings with sections for General (name, URL slug, logo), Members (list, invite, change role, remove), Notifications (email and Slack toggles per event type), and a danger zone to delete the workspace.

**P06 · Form**
Build a checkout form at /checkout: contact email, shipping address, shipping method (standard free 5 to 7 days, express $14 2 days), card payment fields, order summary with 2 items, and place order.

**P07 · Table**
Build an orders table at /orders using the P02 data shape with search, status filter, sorting by date and total, row selection with bulk refund, and pagination at 50 rows.

**P08 · Empty states**
Build a projects page at /projects for a design review tool. The user has no projects yet. Also handle loading, a failed request, and a search that finds nothing.

## Interactions

**P09 · Drawer**
Build a bottom sheet at /sheet that opens from a "Filters" button, can be dragged down to dismiss, snaps to half and full height, and closes on Escape and backdrop click.

**P10 · Modal flow**
Build a "Create API key" flow at /keys: a dialog asks for a name and permissions, then shows the generated key once with a copy button and a warning that it will not be shown again.

**P11 · Live filter**
Build a searchable list of 120 integrations at /integrations with category tabs, instant search, and an animated transition when results change.

**P12 · Toasts**
Build a toast system at /toasts: success, error with retry, and undo for a delete. Toasts stack, can be swiped away on touch, pause on hover, and never cover the primary action.
