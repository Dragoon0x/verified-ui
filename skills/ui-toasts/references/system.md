# Building the toast system

Use the project's toast library when it has one; configure it to the spec in SKILL.md. When there is none, or the library cannot meet the spec, build this: one store, one region, one component.

## API

```ts
type Tone = 'success' | 'info' | 'error';
type ToastInput = {
  title: string;                       // what happened, named: "Invoice INV-1042 sent"
  description?: string;                // one line of detail
  tone?: Tone;                         // default 'success'
  action?: { label: string; onClick: () => void | Promise<void> };
  duration?: number;                   // ms; Infinity for errors with Retry
  id?: string;                         // same id replaces the toast in place
};

toast({ title: 'Invoice deleted', description: 'INV-1042 for Northwind', action: { label: 'Undo', onClick: restore } });
toast.error({ title: 'Payment failed to send', action: { label: 'Retry', onClick: retry } });
toast.promise(send(), { loading: 'Sending invoice…', success: 'Invoice sent', error: 'Invoice did not send' });
```

Rules for callers:
- The title names the object and the outcome. "Saved" alone is not enough when several things could have saved.
- One action at most. Two actions mean the moment needs a dialog.
- Errors from a field or a widget stay inline; only background failures become toasts.

## Store

```ts
type Toast = ToastInput & { id: string; createdAt: number; remaining: number; paused: boolean };
const MAX_VISIBLE = 3;
const listeners = new Set<() => void>();
let toasts: Toast[] = [];
const emit = () => listeners.forEach((l) => l());

export function toast(input: ToastInput) {
  const id = input.id ?? crypto.randomUUID();
  const words = (input.title + ' ' + (input.description ?? '')).split(/\s+/).length;
  const base = input.tone === 'error' && input.action ? Infinity : input.action ? 6000 : 4000;
  const duration = input.duration ?? (base === Infinity ? base : base + Math.max(0, words - 10) * 100);
  const existing = toasts.findIndex((t) => t.id === id || (t.title === input.title && t.description === input.description));
  const next: Toast = { ...input, id, tone: input.tone ?? 'success', createdAt: Date.now(), remaining: duration, paused: false };
  toasts = existing >= 0 ? toasts.map((t, i) => (i === existing ? next : t)) : [next, ...toasts];
  emit();
  return id;
}
toast.error = (i: ToastInput) => toast({ ...i, tone: 'error' });
toast.dismiss = (id: string) => { toasts = toasts.filter((t) => t.id !== id); emit(); };
toast.promise = async <T,>(p: Promise<T>, m: { loading: string; success: string; error: string }) => {
  const id = toast({ title: m.loading, tone: 'info', duration: Infinity });
  try { const v = await p; toast({ id, title: m.success }); return v; }
  catch (e) { toast({ id, title: m.error, tone: 'error', duration: Infinity }); throw e; }
};
export const useToasts = () => useSyncExternalStore((l) => (listeners.add(l), () => listeners.delete(l)), () => toasts);
```

Duplicates replace the existing toast instead of stacking a second copy. The reading-time rule (1 s more per 10 words beyond 10) is built into the default duration.

## Timers that pause

```ts
function useToastTimer(t: Toast, paused: boolean) {
  useEffect(() => {
    if (paused || t.remaining === Infinity) return;
    const start = Date.now();
    const timer = setTimeout(() => toast.dismiss(t.id), t.remaining);
    return () => { clearTimeout(timer); t.remaining -= Date.now() - start; };   // keep what is left
  }, [paused, t.id]);
}
// paused = hovering the region || focus inside the region || document.hidden
```

All visible toasts pause together while the pointer is over the region, so the stack never collapses under the cursor.

## Region

```tsx
function Toaster() {
  const list = useToasts();
  const [hover, setHover] = useState(false);
  const [focusIn, setFocusIn] = useState(false);
  const hidden = useDocumentHidden();
  const paused = hover || focusIn || hidden;
  return (
    <section aria-label="Notifications" className="toaster" data-expanded={hover || focusIn}
      onPointerEnter={() => setHover(true)} onPointerLeave={() => setHover(false)}
      onFocus={() => setFocusIn(true)} onBlur={(e) => !e.currentTarget.contains(e.relatedTarget as Node) && setFocusIn(false)}>
      <ol>
        {list.slice(0, MAX_VISIBLE).map((t, i) => <ToastItem key={t.id} t={t} index={i} paused={paused} />)}
      </ol>
    </section>
  );
}
```

Render the region at app start, empty, so screen readers register the live regions before the first message.

## Item

```tsx
function ToastItem({ t, index, paused }) {
  useToastTimer(t, paused);
  return (
    <li className="toast" data-tone={t.tone} style={{ '--i': index } as React.CSSProperties}
      role={t.tone === 'error' ? 'alert' : 'status'} aria-live={t.tone === 'error' ? 'assertive' : 'polite'} aria-atomic="true">
      <ToneIcon tone={t.tone} aria-hidden="true" />
      <div className="toast-text"><p className="toast-title">{t.title}</p>{t.description && <p className="toast-desc">{t.description}</p>}</div>
      {t.action && <button type="button" className="btn btn-sm" onClick={async () => { await t.action!.onClick(); toast.dismiss(t.id); }}>{t.action.label}</button>}
      <button type="button" className="icon-btn" aria-label={`Dismiss: ${t.title}`} onClick={() => toast.dismiss(t.id)}><XIcon aria-hidden="true" /></button>
    </li>
  );
}
```

## Stack geometry

Collapsed, each toast behind the front one sits 8 px further back and 5 percent smaller; expanded, they form a list with 8 px gaps. Measure heights once on mount to compute the expanded offsets.

```css
.toaster { position: fixed; z-index: 60; right: 24px; bottom: 24px; width: min(360px, calc(100vw - 32px)); }
.toaster ol { display: grid; margin: 0; padding: 0; list-style: none; }
.toast { grid-area: 1 / 1; align-self: end; transform-origin: bottom center;
  transform: translateY(calc(var(--i) * -8px)) scale(calc(1 - var(--i) * 0.05));
  transition: transform 200ms var(--ease-out), opacity 200ms var(--ease-out); }
.toast:nth-child(n + 2) .toast-text, .toast:nth-child(n + 2) button { opacity: 0; }       /* behind: only the edge shows */
.toaster[data-expanded='true'] .toast { transform: translateY(calc(var(--offset, 0px) * -1)); }
.toaster[data-expanded='true'] .toast * { opacity: 1; }
@media (max-width: 639px) { .toaster { left: 16px; right: 16px; width: auto; bottom: calc(var(--bottom-nav-h, 0px) + max(16px, env(safe-area-inset-bottom))); } }
@media (prefers-reduced-motion: reduce) { .toast { transition: opacity 120ms linear; } }
```

`--offset` for each toast is the sum of the heights of the toasts in front of it plus 8 px per gap, set from a `ResizeObserver`.

## Keyboard

```ts
useEffect(() => {
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'F6' || (e.altKey && e.key.toLowerCase() === 't')) {
      const first = document.querySelector<HTMLElement>('.toaster button');
      if (first) { e.preventDefault(); first.focus(); }
    }
  };
  addEventListener('keydown', onKey); return () => removeEventListener('keydown', onKey);
}, []);
```

Announce the shortcut once in the toast for actions people may want to reach: the visually hidden text "Press F6 to reach Undo".

## Checks

| Case | Expected |
|---|---|
| Save twice quickly | One toast, replaced, not two |
| Hover the stack | Expands; timers pause; nothing dismisses under the cursor |
| Switch tabs for 10 s | Toasts still there on return |
| Undo after 5 s | Item restored, "Invoice restored" shown |
| Error with Retry | Stays until dismissed; Retry works from the keyboard |
| Phone with bottom nav | Toasts sit above the nav and the safe area |
| Screen reader | Success read politely once; errors read immediately |
