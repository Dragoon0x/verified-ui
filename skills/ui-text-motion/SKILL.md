---
name: ui-text-motion
description: Animate headlines, labels and text changes with restraint, including word reveals, text swaps, typing indicators and streaming AI text, without hurting readability or accessibility. Use when the user asks for text animation, animated headline, word by word reveal, text swap, typewriter, streaming text, rotating words, or AI response animation.
---

# ui-text-motion

Text is for reading. Animate it only when the motion itself carries meaning, and never make anyone wait to read. Generated text motion fails with letter-by-letter typewriters on paragraphs, scrambled glitch headlines, split letters that screen readers spell out one by one, and streaming chat that yanks the scroll to the bottom while someone reads above.

Read `ui-motion/references/motion-contract.md`.

## Gather first

1. Read `design.md` → type and motion. Missing → run /ui-profile.
2. **Each text that moves** and what the motion tells the reader (it changed, it is arriving, it is the headline). No answer means no motion.
3. For AI streaming: how tokens arrive (SSE, fetch stream, a framework hook such as the AI SDK's `useChat`) and the chunk size.

## 1. Allowed uses

| Use | Spec |
|---|---|
| Hero headline reveal (marketing, once) | Split by word, never by letter. Each word: opacity and `translateY(0.3em) → 0`, 320 ms ease-out, 30 ms stagger, 12 words at most. The whole reveal under 700 ms |
| Label swap ("Save" → "Saved", status changes) | Old text fades and rises 4 px over 120 ms; new text fades in from 4 px below over 160 ms. Container width locked or FLIPped |
| Rotating word in a headline | Only when each word is a real use case. 2.5 s per word with the swap above; pauses on hover, focus and when off screen; stops after 3 cycles |
| Streaming AI text | Append chunks as they arrive with a 120 ms fade per chunk, not per character. A caret at the end while streaming. Auto-scroll only when the reader is already at the bottom |
| Typing indicator | Three dots pulsing opacity 0.3 → 1, 1.2 s loop, 150 ms offset each |
| A changed value | Background holds 800 ms, fades over 400 ms; see /ui-number-motion |

## 2. Not allowed

- Letter-by-letter typewriter on content people must read. A single short decorative line under 1 s total is the only exception.
- Scramble or glitch effects on readable copy.
- Text that animates in every time it scrolls past.
- Body paragraphs animating at all.

## 3. Patterns

Word split that stays one string for assistive tech:

```tsx
function RevealWords({ text, as: Tag = 'h1' }) {
  const words = text.split(' ');
  return (
    <Tag aria-label={text} className="reveal-words">
      {words.map((w, i) => (
        <span key={i} aria-hidden="true" style={{ '--i': i } as React.CSSProperties}>{w}{i < words.length - 1 ? ' ' : ''}</span>
      ))}
    </Tag>
  );
}
```

```css
.reveal-words span { display: inline-block; white-space: pre; }
@media (prefers-reduced-motion: no-preference) {
  .reveal-words span { animation: word-in 320ms var(--ease-out) both; animation-delay: calc(var(--i) * 30ms); }
}
@keyframes word-in { from { opacity: 0; transform: translateY(0.3em); } }
```

Streaming that respects the reader's scroll:

```ts
const nearBottom = () => el.scrollHeight - el.scrollTop - el.clientHeight < 48;
function onChunk(chunk: string) {
  const stick = nearBottom();
  append(chunk);                                  // one span per chunk, faded in over 120 ms
  if (stick) el.scrollTop = el.scrollHeight;
}
```

- A polite live region receives completed sentences or the finished answer, not every token.
- Announce completion ("Answer ready") and move focus only if the user asked for it.
- While streaming, the Stop button is visible and reachable from the keyboard.

Label swap with locked width:

```tsx
<button className="btn" style={{ minWidth }} aria-live="polite">
  <span className="swap" data-state={saved ? 'b' : 'a'}><span>Save</span><span>Saved</span></span>
</button>
```

## 4. Accessibility

1. Split text stays one readable string: an `aria-label` on the container and `aria-hidden` on the pieces, or a visually hidden copy. Never split headings into letters without this.
2. Rotating words: a pause control if they keep cycling, and the sentence makes sense with the first word alone.
3. Revealed text is selectable and copyable.
4. Line length and line height checks still pass after splitting (inline-block words keep normal wrapping).

## 5. Reduced motion

All text appears at once. Swaps become a crossfade of 120 ms. Streaming still appends (that is information) with no fades. The typing indicator becomes static text ("Typing…") because the verify reduced-motion check allows no loops.

## Traps

| Trap | Why it fails | Do instead |
|---|---|---|
| Letter-by-letter typewriter | Readers wait; screen readers spell letters | Words, or no motion |
| Split spans without a label | Assistive tech reads fragments | `aria-label` plus `aria-hidden` |
| Fade per streamed character | Hundreds of animations; text shimmers | Per chunk |
| Auto-scroll always | Readers above the fold get yanked down | Stick only when near the bottom |
| Rotating words forever | Distracting; fails reduced-motion expectations | Stop after 3 cycles, pause on hover |
| Glitch headline | Unreadable for a second, cheap feel | A plain reveal or none |

## Must pass before done

1. Every text animation is in the allowed table, with its purpose in a comment.
2. A screen reader reads each animated string once, correctly.
3. /ui-verify passes; line height and line length checks are unaffected.

## Hand off

- /ui-choreography when the headline reveal is part of a page entrance.
- /ui-number-motion for numbers, /ui-copy for the words themselves.

Worked example with the measured before and after, the changes and the code diff: `references/example.md`.
