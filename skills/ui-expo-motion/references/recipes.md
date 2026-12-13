# Expo and React Native motion recipes

Each recipe runs on the UI thread with Reanimated and Gesture Handler, uses the named springs from `lib/springs.ts`, and includes its reduced-motion and accessibility path. Copy the closest one, then adapt.

## Setup checks (motion silently breaks without these)

| Check | Why | Fix |
|---|---|---|
| `GestureHandlerRootView` wraps the app | Gestures never fire without it | Wrap the root layout once (`app/_layout.tsx` in Expo Router) |
| The worklets Babel plugin runs | Worklets run on the JS thread or crash | `babel-preset-expo` adds it automatically; bare projects add `react-native-reanimated/plugin` (v3) or `react-native-worklets/plugin` (v4) last in `plugins` |
| Versions match the SDK | Native crashes on launch | `npx expo install react-native-reanimated react-native-gesture-handler` |
| New Architecture for Reanimated 4 | v4 requires it | Expo SDK 53+ enables it by default; check `newArchEnabled` |
| Clear the cache after changing Babel | Old transforms linger | `npx expo start -c` |
| Profile in a release build | Dev mode is several times slower | `npx expo run:ios --configuration Release` or an EAS preview build |

```tsx
// app/_layout.tsx
import { GestureHandlerRootView } from 'react-native-gesture-handler';
export default function Root() {
  return <GestureHandlerRootView style={{ flex: 1 }}><Stack /></GestureHandlerRootView>;
}
```

In Reanimated 4, `scheduleOnRN` from `react-native-worklets` replaces `runOnJS`; both are shown as `runOnJS` below.

## Shared helpers

```ts
// lib/motion.ts
import { Extrapolation, interpolate } from 'react-native-reanimated';
export const springs = {
  snappy: { stiffness: 500, damping: 40, mass: 1 },
  default: { stiffness: 380, damping: 34, mass: 1 },
  soft: { stiffness: 260, damping: 30, mass: 1 },
} as const;

export function clamp(v: number, min: number, max: number) { 'worklet'; return Math.min(Math.max(v, min), max); }

// Resistance past a limit: grows slower the further you pull, never past `size`
export function rubberBand(over: number, size: number, c = 0.55) {
  'worklet';
  const sign = Math.sign(over), x = Math.abs(over);
  return sign * (1 - 1 / ((x * c) / size + 1)) * size;
}

// Pick the nearest snap point, biased by velocity (px/s), ~200 ms of projected travel
export function snapTo(value: number, velocity: number, points: number[]) {
  'worklet';
  const projected = value + velocity * 0.2;
  return points.reduce((a, b) => (Math.abs(b - projected) < Math.abs(a - projected) ? b : a));
}

export const fadeOpacity = (p: number) => { 'worklet'; return interpolate(p, [0, 1], [0, 1], Extrapolation.CLAMP); };
```

## Press feedback

```tsx
function PressableScale({ onPress, children, accessibilityLabel }) {
  const s = useSharedValue(1);
  const reduce = useReducedMotion();
  const tap = Gesture.Tap()
    .onBegin(() => { if (!reduce) s.value = withSpring(0.97, springs.snappy); })
    .onFinalize((_, success) => {
      s.value = withSpring(1, springs.snappy);
      if (success) runOnJS(onPress)();
    });
  const style = useAnimatedStyle(() => ({ transform: [{ scale: s.value }] }));
  return (
    <GestureDetector gesture={tap}>
      <Animated.View style={style} accessible accessibilityRole="button" accessibilityLabel={accessibilityLabel}
        onAccessibilityTap={onPress}>
        {children}
      </Animated.View>
    </GestureDetector>
  );
}
```

On Android, a `Pressable` with `android_ripple={{ color: tokens.ripple }}` is the native feel; keep the scale subtle or drop it there.

## Swipe row with actions

```tsx
const ACTION_W = 80;
function SwipeRow({ onArchive, children }) {
  const x = useSharedValue(0);
  const start = useSharedValue(0);
  const crossed = useSharedValue(false);
  const pan = Gesture.Pan()
    .activeOffsetX([-10, 10]).failOffsetY([-8, 8])
    .onBegin(() => { start.value = x.value; })
    .onChange((e) => {
      const raw = start.value + e.translationX;                         // track the raw finger offset
      x.value = raw > 0 ? rubberBand(raw, ACTION_W) : raw;              // resist swiping the wrong way
      const past = x.value < -ACTION_W * 2;
      if (past !== crossed.value) { crossed.value = past; runOnJS(Haptics.impactAsync)(Haptics.ImpactFeedbackStyle.Light); }
    })
    .onEnd((e) => {
      if (x.value < -ACTION_W * 2 || e.velocityX < -1200) {
        x.value = withSpring(-600, { ...springs.soft, velocity: e.velocityX }, (done) => done && runOnJS(onArchive)());
      } else {
        x.value = withSpring(snapTo(x.value, e.velocityX, [0, -ACTION_W]), { ...springs.snappy, velocity: e.velocityX });
      }
    });
  const row = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }] }));
  return (
    <View accessibilityActions={[{ name: 'archive', label: 'Archive' }]} onAccessibilityAction={(e) => e.nativeEvent.actionName === 'archive' && onArchive()}>
      <View style={styles.actions}><Text style={styles.actionLabel}>Archive</Text></View>
      <GestureDetector gesture={pan}><Animated.View style={[styles.row, row]}>{children}</Animated.View></GestureDetector>
    </View>
  );
}
```

The haptic fires once per crossing, not every frame. The row also has an Archive item in its long-press menu.

## Draggable sheet with snap points

Prefer `@gorhom/bottom-sheet` (snap points, keyboard handling, accessibility built in). When a custom sheet is needed:

```tsx
function Sheet({ height, onClose, children }) {
  const points = [0, height * 0.5];                  // translateY: 0 = fully open, height*0.5 = half
  const y = useSharedValue(height);
  const start = useSharedValue(0);
  useEffect(() => { y.value = withSpring(points[1], springs.soft); }, []);
  const pan = Gesture.Pan()
    .onBegin(() => { start.value = y.value; })
    .onChange((e) => {
      const next = start.value + e.translationY;
      y.value = next < 0 ? -rubberBand(-next, height) : next;
    })
    .onEnd((e) => {
      if (y.value > height * 0.65 || e.velocityY > 500) {
        y.value = withSpring(height, { ...springs.soft, velocity: e.velocityY }, (d) => d && runOnJS(onClose)());
      } else y.value = withSpring(snapTo(y.value, e.velocityY, points), { ...springs.soft, velocity: e.velocityY });
    });
  const style = useAnimatedStyle(() => ({ transform: [{ translateY: y.value }] }));
  return (
    <GestureDetector gesture={pan}>
      <Animated.View style={[styles.sheet, { height }, style]} accessibilityViewIsModal accessibilityLabel="Filters">
        <View style={styles.handle} />
        {children}
      </Animated.View>
    </GestureDetector>
  );
}
```

Native alternative with Expo Router: `presentation: 'formSheet'` with `sheetAllowedDetents: [0.5, 1]` on the screen.

## Collapsing large title

```tsx
const scrollY = useSharedValue(0);
const onScroll = useAnimatedScrollHandler((e) => { scrollY.value = e.contentOffset.y; });
const big = useAnimatedStyle(() => ({
  opacity: interpolate(scrollY.value, [0, 40], [1, 0], Extrapolation.CLAMP),
  transform: [{ translateY: interpolate(scrollY.value, [0, 40], [0, -8], Extrapolation.CLAMP) }],
}));
const small = useAnimatedStyle(() => ({ opacity: interpolate(scrollY.value, [32, 56], [0, 1], Extrapolation.CLAMP) }));

<Animated.ScrollView onScroll={onScroll} scrollEventThrottle={16}>
  <Animated.Text style={[styles.largeTitle, big]} accessibilityRole="header">Invoices</Animated.Text>
  …
</Animated.ScrollView>
```

Only opacity and transform change; the header height stays fixed so the list never jumps.

## List insert and remove

```tsx
<Animated.FlatList
  data={items}
  keyExtractor={(i) => i.id}
  itemLayoutAnimation={LinearTransition.springify().damping(34).stiffness(380).reduceMotion(ReduceMotion.System)}
  renderItem={({ item }) => (
    <Animated.View entering={FadeInDown.duration(200).reduceMotion(ReduceMotion.System)}
      exiting={FadeOut.duration(140).reduceMotion(ReduceMotion.System)}>
      <Row item={item} />
    </Animated.View>
  )}
/>
```

`entering` runs on every mount, including the first render and rows scrolled into view. Skip it on the initial load: keep a `mounted` ref and pass `entering={mounted.current ? FadeInDown : undefined}`.

## Keyboard-aware footer

```tsx
const kb = useAnimatedKeyboard();
const insets = useSafeAreaInsets();
const footer = useAnimatedStyle(() => ({ transform: [{ translateY: -Math.max(kb.height.value - insets.bottom, 0) }] }));
<Animated.View style={[styles.footer, { paddingBottom: Math.max(16, insets.bottom) }, footer]}>
  <Button title="Send invoice" />
</Animated.View>
```

The footer follows the keyboard frame by frame because both run on the UI thread. `react-native-keyboard-controller` offers the same with more control over interactive dismissal.

## Segmented control indicator

```tsx
function Segmented({ options, value, onChange }) {
  const [w, setW] = useState(0);
  const index = options.indexOf(value);
  const x = useSharedValue(0);
  useEffect(() => { x.value = withSpring(index * (w / options.length), springs.snappy); }, [index, w]);
  const pill = useAnimatedStyle(() => ({ width: w / options.length, transform: [{ translateX: x.value }] }));
  return (
    <View onLayout={(e) => setW(e.nativeEvent.layout.width)} style={styles.track} accessibilityRole="tablist">
      <Animated.View style={[styles.pill, pill]} />
      {options.map((o) => (
        <Pressable key={o} onPress={() => { Haptics.selectionAsync(); onChange(o); }} style={styles.segment}
          accessibilityRole="tab" accessibilityState={{ selected: o === value }}>
          <Text>{o}</Text>
        </Pressable>
      ))}
    </View>
  );
}
```

The pill's width is set once from layout, not animated; only `translateX` moves.

## Pull to refresh

Use the platform `RefreshControl` on lists: it matches each OS and handles accessibility. A custom indicator is justified only when the brand calls for it; then drive it from the scroll offset with `useAnimatedScrollHandler`, trigger at 64 px of overscroll, and keep `RefreshControl` as the accessible fallback.

## Threshold haptics, once

```ts
const armed = useSharedValue(true);
// inside onChange
if (armed.value && progress > 1) { armed.value = false; runOnJS(Haptics.impactAsync)(Haptics.ImpactFeedbackStyle.Light); }
if (!armed.value && progress < 0.9) armed.value = true;     // hysteresis: re-arm only after backing off
```

## Screen transitions with Expo Router

| Navigation | Option |
|---|---|
| Push a detail screen | Default native stack animation (`animation: 'default'`): platform-correct on both |
| Modal task | `presentation: 'modal'` (iOS card, Android full screen) |
| Half-height task | `presentation: 'formSheet'` with `sheetAllowedDetents` |
| Tab switch | No slide; `animation: 'fade'` on tabs that change context |
| Auth to app | `animation: 'fade'` and `gestureEnabled: false` |

Keep native transitions where they exist; custom JS transitions on a native stack fight the system back gesture.

## Reduced motion in every recipe

| Recipe | Reduced |
|---|---|
| Press scale | No scale; opacity 0.7 on press |
| Swipe row | The gesture still works; release uses `withTiming(target, { duration: 0 })` |
| Sheet | Appears at its snap point with a 150 ms fade |
| Collapsing title | Still collapses (driven by scroll, not time) |
| List insert | `ReduceMotion.System` turns entering and exiting off |
| Segmented pill | Jumps to the new segment |

```ts
const reduce = useReducedMotion();
const go = (target: number, v = 0) => (reduce ? withTiming(target, { duration: 0 }) : withSpring(target, { ...springs.default, velocity: v }));
```

## Number roll on a total

```tsx
function RollingTotal({ value, format }: { value: number; format: (n: number) => string }) {
  const v = useSharedValue(value);
  const reduce = useReducedMotion();
  const [shown, setShown] = useState(format(value));
  useEffect(() => { v.value = reduce ? value : withTiming(value, { duration: 400, easing: Easing.out(Easing.cubic) }); }, [value]);
  useAnimatedReaction(() => Math.round(v.value * 100) / 100, (n, prev) => { if (n !== prev) runOnJS(setShown)(format(n)); });
  return (
    <Text style={styles.total} accessibilityLabel={format(value)} accessibilityLiveRegion="polite">
      {shown}
    </Text>
  );
}
// styles.total: { fontVariant: ['tabular-nums'], minWidth: … }
```

The accessible label carries the final value only; `fontVariant: ['tabular-nums']` keeps digits from jittering. Crossing to JS for the text is fine at this rate (one string per frame for 400 ms); for many tickers on one screen, use an `AnimatedTextInput` with `animatedProps` instead.

## Skeleton shimmer

```tsx
function Shimmer({ width, height }) {
  const reduce = useReducedMotion();
  const x = useSharedValue(-1);
  useEffect(() => { if (!reduce) x.value = withRepeat(withTiming(1, { duration: 1600, easing: Easing.linear }), -1); }, [reduce]);
  const band = useAnimatedStyle(() => ({ transform: [{ translateX: x.value * width }] }));
  return (
    <View style={{ width, height, borderRadius: 6, backgroundColor: tokens.surface2, overflow: 'hidden' }}
      accessibilityRole="progressbar" accessibilityLabel="Loading">
      {!reduce && <Animated.View style={[StyleSheet.absoluteFill, band]}><LinearGradient colors={['transparent', tokens.shimmer, 'transparent']} start={{ x: 0, y: 0.5 }} end={{ x: 1, y: 0.5 }} style={StyleSheet.absoluteFill} /></Animated.View>}
    </View>
  );
}
```

Skeleton blocks match the loaded row height so nothing jumps when data lands. Under reduced motion the block is static.

## Long press with a lift

```tsx
const s = useSharedValue(1);
const lift = Gesture.LongPress().minDuration(350)
  .onBegin(() => { s.value = withTiming(0.97, { duration: 350 }); })            // a slow squeeze tells people to keep holding
  .onStart(() => { s.value = withSpring(1.03, springs.snappy); runOnJS(Haptics.impactAsync)(Haptics.ImpactFeedbackStyle.Medium); runOnJS(openMenu)(); })
  .onFinalize(() => { s.value = withSpring(1, springs.default); });
```

The squeeze during the hold shows progress toward the action; the lift and haptic confirm it. Every long-press action also appears in a visible menu button or an `accessibilityActions` entry.

## Pinch to zoom an image

```tsx
const scale = useSharedValue(1), saved = useSharedValue(1);
const fx = useSharedValue(0), fy = useSharedValue(0);
const pinch = Gesture.Pinch()
  .onStart((e) => { fx.value = e.focalX; fy.value = e.focalY; })
  .onUpdate((e) => { scale.value = clamp(saved.value * e.scale, 0.8, 5); })
  .onEnd(() => {
    const target = clamp(scale.value, 1, 4);                       // spring back inside the allowed range
    scale.value = withSpring(target, springs.default);
    saved.value = target;
  });
const doubleTap = Gesture.Tap().numberOfTaps(2).onEnd(() => {
  const target = saved.value > 1 ? 1 : 2;
  scale.value = withSpring(target, springs.default); saved.value = target;
});
const style = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
<GestureDetector gesture={Gesture.Exclusive(doubleTap, pinch)}><Animated.Image style={[styles.photo, style]} source={src} /></GestureDetector>
```

Allow a little over-pinch (0.8 to 5) during the gesture, then settle inside 1 to 4. Pair it with visible zoom buttons for people who cannot pinch.

## Tabs that follow the pager

```tsx
const scrollX = useSharedValue(0);
const onScroll = useAnimatedScrollHandler((e) => { scrollX.value = e.contentOffset.x; });
const indicator = useAnimatedStyle(() => {
  const i = scrollX.value / pageWidth;                                   // fractional page index
  return { transform: [{ translateX: interpolate(i, tabs.map((_, k) => k), tabLefts) }],
           width: interpolate(i, tabs.map((_, k) => k), tabWidths) };
});
<Animated.ScrollView horizontal pagingEnabled onScroll={onScroll} scrollEventThrottle={16} showsHorizontalScrollIndicator={false}>…</Animated.ScrollView>
```

The indicator is driven by the scroll position, so it tracks the finger mid-swipe and needs no spring. `tabLefts` and `tabWidths` come from `onLayout` of each tab label. Animating `width` here is acceptable because it is one small view on the UI thread; for many items, scale a fixed-width bar instead.

## Toast

```tsx
function Toast({ message, onDone }) {
  const y = useSharedValue(24), o = useSharedValue(0);
  const insets = useSafeAreaInsets();
  useEffect(() => {
    y.value = withSpring(0, springs.default); o.value = withTiming(1, { duration: 160 });
    const t = setTimeout(() => { o.value = withTiming(0, { duration: 160 }, (d) => d && runOnJS(onDone)()); y.value = withTiming(8, { duration: 160 }); }, 4000);
    AccessibilityInfo.announceForAccessibility(message);
    return () => clearTimeout(t);
  }, []);
  const style = useAnimatedStyle(() => ({ opacity: o.value, transform: [{ translateY: y.value }] }));
  return <Animated.View pointerEvents="box-none" style={[styles.toast, { bottom: insets.bottom + 16 }, style]}><Text style={styles.toastText}>{message}</Text></Animated.View>;
}
```

Position above the tab bar and home indicator; announce the message for VoiceOver and TalkBack; add a swipe to dismiss with the swipe row's release logic when toasts carry actions.

## Diagnosing jank on a device

| Symptom | Check | Fix |
|---|---|---|
| Smooth in the simulator, choppy on the phone | Release build? Dev mode adds heavy checks | Profile a release or preview build |
| Gesture lags behind the finger | `setState` or `runOnJS` in `onUpdate`/`onChange` | Keep per-frame work in worklets and shared values |
| Animation freezes while data loads | JS-thread animation (`Animated` without native driver, `setInterval`) | Move to Reanimated |
| List stutters on scroll | Heavy rows re-rendering, images decoding | `FlashList` with `estimatedItemSize` (v1) or v2 defaults, memoized rows, sized images (`expo-image`) |
| First animation after launch stutters | Hermes compiling, assets decoding | Warm up: preload images with `Image.prefetch`, avoid heavy work on the first frame |
| 60 fps instead of 120 on ProMotion iPhones | `CADisableMinimumFrameDurationOnPhone` missing | Set it to `true` in `Info.plist` (via `app.json` → `ios.infoPlist`) |
| Haptics feel laggy | Fired from JS after a delay | Trigger from the gesture callback through `runOnJS` at the moment of crossing |

Measure with the performance monitor (shake menu → Perf Monitor): the UI and JS frame rates should both stay near the display rate during the gesture. A JS rate that drops while the UI rate holds is fine for Reanimated-driven motion; a UI rate drop is the problem to fix.

## Progress ring

```tsx
import Svg, { Circle } from 'react-native-svg';
const AnimatedCircle = Animated.createAnimatedComponent(Circle);

function ProgressRing({ progress, size = 56, stroke = 6 }: { progress: number; size?: number; stroke?: number }) {
  const r = (size - stroke) / 2, c = 2 * Math.PI * r;
  const p = useSharedValue(progress);
  const reduce = useReducedMotion();
  useEffect(() => { p.value = reduce ? progress : withTiming(progress, { duration: 300, easing: Easing.out(Easing.cubic) }); }, [progress]);
  const props = useAnimatedProps(() => ({ strokeDashoffset: c * (1 - clamp(p.value, 0, 1)) }));
  return (
    <View accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: 100, now: Math.round(progress * 100) }}>
      <Svg width={size} height={size} style={{ transform: [{ rotate: '-90deg' }] }}>
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={tokens.surface2} strokeWidth={stroke} fill="none" />
        <AnimatedCircle cx={size / 2} cy={size / 2} r={r} stroke={tokens.accent} strokeWidth={stroke} fill="none"
          strokeDasharray={c} strokeLinecap="round" animatedProps={props} />
      </Svg>
    </View>
  );
}
```

`useAnimatedProps` writes the SVG attribute on the UI thread; the React tree never re-renders while the ring fills.

## Expanding card

Let the layout engine animate the size change instead of animating `height` yourself:

```tsx
function Expandable({ title, children }) {
  const [open, setOpen] = useState(false);
  return (
    <Animated.View layout={LinearTransition.springify().stiffness(380).damping(34).reduceMotion(ReduceMotion.System)} style={styles.card}>
      <Pressable onPress={() => setOpen((o) => !o)} accessibilityRole="button" accessibilityState={{ expanded: open }} style={styles.header}>
        <Text style={styles.title}>{title}</Text>
        <Chevron open={open} />
      </Pressable>
      {open && (
        <Animated.View entering={FadeIn.duration(160).delay(60)} exiting={FadeOut.duration(100)}>
          {children}
        </Animated.View>
      )}
    </Animated.View>
  );
}

function Chevron({ open }: { open: boolean }) {
  const r = useDerivedValue(() => withSpring(open ? 180 : 0, springs.snappy), [open]);
  const style = useAnimatedStyle(() => ({ transform: [{ rotate: `${r.value}deg` }] }));
  return <Animated.View style={style}><ChevronDownIcon /></Animated.View>;
}
```

Siblings below the card need `layout` too, so they slide instead of jumping. Content fades in after the size starts changing (60 ms delay), never before.

## Swipe deck

```tsx
function Deck({ cards, onDecide }) {
  const x = useSharedValue(0), y = useSharedValue(0);
  const { width } = useWindowDimensions();
  const pan = Gesture.Pan()
    .onChange((e) => { x.value += e.changeX; y.value += e.changeY; })
    .onEnd((e) => {
      const decide = Math.abs(x.value) > width * 0.35 || Math.abs(e.velocityX) > 800;
      if (decide) {
        const dir = Math.sign(x.value || e.velocityX);
        x.value = withSpring(dir * width * 1.5, { ...springs.soft, velocity: e.velocityX }, (done) => {
          if (done) { runOnJS(onDecide)(dir > 0 ? 'keep' : 'skip'); x.value = 0; y.value = 0; }
        });
      } else { x.value = withSpring(0, springs.snappy); y.value = withSpring(0, springs.snappy); }
    });
  const top = useAnimatedStyle(() => ({
    transform: [{ translateX: x.value }, { translateY: y.value }, { rotate: `${interpolate(x.value, [-width, width], [-12, 12])}deg` }],
  }));
  const next = useAnimatedStyle(() => ({ transform: [{ scale: interpolate(Math.abs(x.value), [0, width * 0.35], [0.95, 1], Extrapolation.CLAMP) }] }));
  return (
    <View style={styles.deck}>
      {cards[1] && <Animated.View style={[styles.card, next]}><Card {...cards[1]} /></Animated.View>}
      <GestureDetector gesture={pan}><Animated.View style={[styles.card, top]}><Card {...cards[0]} /></Animated.View></GestureDetector>
      <View style={styles.buttons}>
        <Button title="Skip" onPress={() => onDecide('skip')} />
        <Button title="Keep" onPress={() => onDecide('keep')} />
      </View>
    </View>
  );
}
```

Rotation is capped at 12 degrees; the next card grows as the top card leaves, so the hand-off is continuous. The Skip and Keep buttons are the accessible path and the faster one for many people.

## Tab bar icon feedback

```tsx
function TabIcon({ focused, Icon, label }) {
  const s = useDerivedValue(() => withSpring(focused ? 1 : 0, springs.snappy), [focused]);
  const style = useAnimatedStyle(() => ({ transform: [{ scale: 1 + s.value * 0.08 }, { translateY: -s.value * 2 }] }));
  return (
    <View style={styles.tab}>
      <Animated.View style={style}><Icon filled={focused} /></Animated.View>
      <Text style={[styles.tabLabel, focused && styles.tabLabelActive]}>{label}</Text>
    </View>
  );
}
```

The label never animates; the filled icon and label color carry the state, the 8 percent scale only adds feel. Pair it with `Haptics.selectionAsync()` in the tab press listener.

## Testing motion

| Layer | Tool | What to assert |
|---|---|---|
| Unit | Jest with `react-native-reanimated` mock setup (`jest.mock('react-native-reanimated', () => require('react-native-reanimated/mock'))`) and `@testing-library/react-native` | The final state after the interaction: the row is archived, the sheet is closed, the accessibility action works |
| Timing | Reanimated's Jest helpers (`withReanimatedTimer`, `advanceAnimationByTime`) | Values reach their targets; reduced motion jumps straight to the end |
| Flows | Maestro or Detox on a simulator | Swipe, long press and drag gestures complete; the screen ends in the right state |
| Feel | A real mid-range Android phone and an iPhone, release builds | Gestures track the finger, 120 Hz where available, haptics land on the crossing |

```yaml
# maestro/archive-row.yaml
appId: com.northbill.app
---
- launchApp
- tapOn: "Invoices"
- swipe:
    from: "INV-1042"
    direction: LEFT
- assertVisible: "Archived INV-1042"
```

Assert outcomes, not frame values: motion parameters change during tuning, outcomes should not.

## Reanimated 3 and 4

| Topic | Reanimated 3 | Reanimated 4 |
|---|---|---|
| Architecture | Old and New Architecture | New Architecture only |
| Babel plugin | `react-native-reanimated/plugin` | `react-native-worklets/plugin` (in `babel-preset-expo` on current SDKs) |
| Calling JS from a worklet | `runOnJS(fn)(args)` | `scheduleOnRN(fn, args)` from `react-native-worklets` (`runOnJS` kept for migration) |
| CSS-style animations | Not available | `animationName` keyframes and `transitionProperty` / `transitionDuration` in styles, for state-driven motion |
| Shared values, gestures, springs | Same API | Same API |

The recipes here use shared values and springs, which work in both. Reanimated 4's CSS-style transitions suit simple state changes (a color or a size on a prop change); gestures and anything interruptible stay on shared values and springs.

## One set of motion tokens for web and native

Keep the numbers in one module both apps import, so a tuned spring feels the same on the site and the phone:

```ts
// packages/motion-tokens/index.ts
export const duration = { fast: 120, base: 200, slow: 320 } as const;                 // ms
export const ease = { out: [0.22, 1, 0.36, 1], inOut: [0.65, 0, 0.35, 1] } as const;
export const springs = {
  snappy: { stiffness: 500, damping: 40, mass: 1 },
  default: { stiffness: 380, damping: 34, mass: 1 },
  soft: { stiffness: 260, damping: 30, mass: 1 },
} as const;

// web (motion):   transition={{ type: 'spring', ...springs.default }}  ·  ease: ease.out
// native:         withSpring(v, springs.default)  ·  withTiming(v, { duration: duration.base, easing: Easing.bezier(...ease.out) })
```

The spring numbers are physical (stiffness, damping, mass), so they produce the same curve in `motion` on the web and in Reanimated. Durations map one to one; easing arrays map to `Easing.bezier`.

## Platform differences worth respecting

| Moment | iOS | Android |
|---|---|---|
| Press | Highlight or slight scale | Ripple from the touch point (`android_ripple`) |
| Back | Edge swipe with the previous screen sliding in | Predictive back: the screen shrinks toward the edge before committing |
| Sheets | Detents, grabber, page behind scales slightly | Bottom sheets with a drag handle, no page scale |
| Haptics | Rich, subtle; `selectionAsync` on pickers and toggles | Varies by device; keep to confirmations and thresholds |
| Lists | Bounce at the ends | Stretch overscroll (Android 12+) |

Match the platform where the user is already trained by the system; keep brand motion for moments the system does not define.

## Before you ship a motion change

1. Release build on a mid-range Android phone and an iPhone: gestures track the finger, no dropped frames in the Perf Monitor.
2. Reduce Motion on (iOS Settings → Accessibility → Motion; Android Settings → Accessibility → Remove animations): every state change still visible, nothing slides or bounces.
3. VoiceOver and TalkBack: every gesture has an accessibility action or a visible button that does the same thing.
4. Large text (iOS Larger Text, Android Font size at maximum): animated containers grow with their content and nothing clips mid-animation.
5. Interrupt every animation: tap again mid-motion, start a drag during a spring, rotate the device. Nothing jumps or gets stuck.
