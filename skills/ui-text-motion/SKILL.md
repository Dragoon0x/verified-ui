---
name: ui-text-motion
description: Animate headlines, labels and text changes with restraint, including word reveals, text swaps, typing indicators and streaming AI text, without hurting readability or accessibility. Use when the user asks for text animation, animated headline, word by word reveal, text swap, typewriter, streaming text, rotating words, or AI response animation.
---

# ui-text-motion

Text is for reading. Animate it only when the motion itself carries meaning, and never make anyone wait to read.

Read `ui-motion/references/motion-contract.md`.

## Allowed uses

| Use | Spec |
|---|---|
| Hero headline reveal (marketing only, once) | Split by word, not letter. Each word: opacity and translateY 0.3em → 0, 320 ms ease-out, 30 ms stagger, max 12 words. Whole reveal under 700 ms |
| Label swap (button "Save" → "Saved", status changes) | Old text fades and moves up 4 px (120 ms), new text fades in from 4 px below (160 ms). Container width locked or FLIPped |
| Rotating word in a headline | Only if each word is a real use case. 2.5 s per word, swap as above, pauses on hover and when off screen, stops after 3 cycles |
| Streaming AI text | Append tokens as they arrive with a 120 ms fade per chunk (not per character). Caret or pulse at the end while streaming. Auto-scroll only if the user is at the bottom |
| Typing indicator | Three dots pulsing opacity 0.3 → 1, 1.2 s, 150 ms offset |
| Highlight a changed value | Background flash 600 ms, see /ui-number-motion |

## Not allowed

- Letter-by-letter typewriter for content people must read (use it only for a single short decorative line, under 1 s total).
- Scrambling or glitch effects on readable copy.
- Text that animates in on every scroll past it.
- Body paragraphs animating at all.

## Accessibility

1. Split text must remain one readable string for assistive tech: put the full text in an `aria-label` on the container and `aria-hidden="true"` on the split spans, or use a visually hidden copy.
2. Streaming responses: `aria-live="polite"` on a region that receives completed sentences, not every token. Announce completion.
3. Rotating words: pause control if they keep cycling, and the static sentence must make sense with the first word.
4. Text must be selectable and copyable once revealed.

## Implementation

Split with a small utility that wraps words in `<span style="display:inline-block">` preserving spaces; animate with CSS custom properties for delay (`--i`) or the motion library's `staggerChildren`. Never split on the server in a way that breaks SEO text.

## Reduced motion

All text appears instantly. Swaps become a 120 ms crossfade. Streaming still appends (that is information), without fades.

## Done when

1. Every text animation is in the allowed table, with its purpose.
2. Screen reader reads each animated string once, correctly.
3. /ui-verify PASS; line height and line length checks unaffected.
