# AI tells blocklist

Patterns that mark a screen as machine-made. The verify engine detects the first seven automatically. The judge caps scores for the rest.

| Tell | Detected | Replace with |
|---|---|---|
| Violet to blue gradient backgrounds | auto | A flat `bg` or `surface` token. If the brand needs energy, use the accent at full strength on one element. |
| Gradient text on headlines | auto | Solid `text` color. Weight and size carry emphasis. |
| Emoji as icons (🚀 ⚡ ✨ 🔥 in buttons, headings, list items) | auto | The project's icon set (see `stack.icons` in design.md) at one stroke weight, or no icon. |
| Long centered paragraphs (160+ characters) | auto | Left-aligned text in a 60 to 70ch column. Center only short lines. |
| Filler copy: unlock the power, supercharge, revolutionize, seamless, cutting-edge, elevate your, game-changer, next-generation, take it to the next level, in today's fast-paced, harness, effortless, all-in-one platform, leverage, empower, transform the way, robust, state-of-the-art, world-class, best-in-class, unleash | auto | Say what the product does, for whom, with a concrete noun and a number where one exists. "Send invoices in 40 currencies" beats "Seamless global billing". |
| Placeholder content: lorem ipsum, John Doe, Jane Doe, Acme Inc, example.com | auto | Real content from the product, or realistic content that matches its domain. |
| Unstyled default link color | auto | Link token with a visible hover and focus state. |
| Identical icon-card grid (3 to 6 same-size cards, each icon + title + two lines) | warning, judge caps at 3 | Vary the content shape: one large card with a screenshot plus two smaller, a list with real specifics, or a comparison. Only keep a uniform grid when items are truly parallel. |
| Glass panels everywhere (backdrop blur on 3+ elements) | warning | Solid surfaces. Reserve blur for one floating layer such as a sticky nav. |
| Three equally loud CTAs in one viewport | judge | One primary, the rest secondary or text buttons. |
| Fake social proof: invented logos, "Trusted by 10,000+ teams" with no source | judge | Remove, or use real customers and real numbers the user provides. |
| Stock hero layout: centered H1, subtitle, two buttons, floating screenshot, on every page | judge | Let the content decide. A dashboard product can lead with the product. An editorial site can lead with type. |
| Soft shadows on every card plus a border plus a radius over 16 px | judge | Pick one separation method: border or shadow or surface color. |
