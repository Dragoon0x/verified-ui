---
name: ui-expo-motion
description: Build native-feeling motion and gestures in Expo and React Native apps with Reanimated and Gesture Handler, running on the UI thread. Use when the user is working in Expo or React Native and asks for animations, gestures, bottom sheets, haptics, shared transitions, or says the app does not feel native.
---

# ui-expo-motion

On phones, motion runs on the UI thread or it stutters. Reanimated and Gesture Handler, always. Generated React Native motion fails by using the legacy `Animated` API with `useNativeDriver: false`, setting React state inside gesture callbacks (so every frame re-renders), dropping release velocity, and firing haptics on every scroll tick.

Read `ui-motion/references/motion-contract.md`; the same durations, springs and rules apply.

## Gather first

1. Read `design.md` → motion springs. Missing → run /ui-profile.
2. **Versions:** Expo SDK, React Native, Reanimated (3, or 4 which needs the New Architecture and `react-native-worklets`), Gesture Handler. Check `package.json`; install with `npx expo install` so versions match the SDK.
3. The navigator (Expo Router, React Navigation) and the sheet library in use.

## 1. Stack

| Need | Library |
|---|---|
| All animation | `react-native-reanimated`; never the legacy `Animated` API for new code |
| Gestures | `react-native-gesture-handler` with `GestureDetector` and the `Gesture` builder |
| Sheets | `@gorhom/bottom-sheet`, unless another sheet library is already in use |
| Haptics | `expo-haptics` |
| Long lists | `@shopify/flash-list` or `FlatList` |

## 2. Rules

1. Animated values are `useSharedValue`; styles come from `useAnimatedStyle`. No React state inside gesture or animation callbacks; cross to JS with `runOnJS` only for side effects at the end.
2. Springs: `withSpring(target, springs.default)` from one `lib/springs.ts` holding the contract's named set.
3. Gesture release passes `event.velocityX` or `velocityY` into `withSpring(…, { velocity })`, or `withDecay` for flings.
4. Interruptible by default: a new `withSpring` on a shared value continues from its current value and velocity.
5. Layout animations: `entering={FadeInDown.springify()}`, `exiting={FadeOut.duration(150)}`, `layout={LinearTransition.springify()}` on list items, with stable keys.
6. Shared element transitions only where the navigator supports them reliably; otherwise crossfade.
7. Lists animate only user actions on visible rows, never 100 rows on load.

## 3. Patterns

`references/recipes.md` has full recipes: setup checks that silently break motion, shared helpers (rubber band, velocity snap), press feedback, swipe row, draggable sheet, collapsing title, list insert and remove, keyboard-aware footer, segmented indicator, threshold haptics, Expo Router transitions, and the reduced-motion variant of each.

```ts
// lib/springs.ts
export const springs = {
  snappy: { stiffness: 500, damping: 40, mass: 1 },
  default: { stiffness: 380, damping: 34, mass: 1 },
  soft: { stiffness: 260, damping: 30, mass: 1 },
} as const;
```

Swipe to dismiss a card on the UI thread:

```tsx
const x = useSharedValue(0);
const pan = Gesture.Pan()
  .activeOffsetX([-8, 8]).failOffsetY([-8, 8])                         // direction lock, lets vertical scroll win
  .onChange((e) => { x.value += e.changeX; })
  .onEnd((e) => {
    const commit = Math.abs(x.value) > width * 0.3 || Math.abs(e.velocityX) > 500;
    if (commit) {
      x.value = withSpring(Math.sign(x.value || e.velocityX) * width * 1.2, { ...springs.soft, velocity: e.velocityX },
        (done) => done && runOnJS(onDismiss)());
    } else x.value = withSpring(0, { ...springs.snappy, velocity: e.velocityX });
  });
const style = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }], opacity: 1 - Math.min(1, Math.abs(x.value) / width) }));

<GestureDetector gesture={pan}><Animated.View style={[styles.card, style]} /></GestureDetector>
```

Press feedback:

```tsx
const s = useSharedValue(1);
const tap = Gesture.Tap().onBegin(() => { s.value = withSpring(0.97, springs.snappy); })
  .onFinalize(() => { s.value = withSpring(1, springs.snappy); });
```

Every gesture also has an accessible path: `accessibilityActions` on the view (`[{ name: 'dismiss', label: 'Dismiss' }]`) handled in `onAccessibilityAction`.

## 4. Haptics

| Moment | Haptic |
|---|---|
| Toggle, selection change | `Haptics.selectionAsync()` |
| Snap point reached, drag threshold crossed | `Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)` |
| Success | `Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)` |
| Error | `Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error)` |

Fire threshold haptics once per crossing (track a flag in a shared value). Never on scroll or every frame.

## 5. Platform feel

- **iOS:** sheets with the soft spring; swipe back from the left edge on stacks; large titles collapse on scroll.
- **Android:** predictive back support; ripple on press (`android_ripple`); fade-through between tabs.
- Respect safe areas (`react-native-safe-area-context`) in every sheet and bar.

## 6. Reduced motion

`useReducedMotion()` from Reanimated; swap springs for `withTiming(target, { duration: 0 })` or fades of 150 ms or less. Layout animations take `.reduceMotion(ReduceMotion.System)`. Haptics stay (they are not motion) unless the user turned them off.

## Traps

| Trap | Why it fails | Do instead |
|---|---|---|
| `Animated` with `useNativeDriver: false` | Runs on the JS thread; stutters under load | Reanimated |
| `setState` in `onChange` | Re-renders every frame | Shared values |
| `withTiming` on release | Flicks lose their speed | `withSpring` with velocity |
| Haptic on every scroll tick | Buzzing, battery drain | Once per threshold |
| Gesture only, no accessibility action | VoiceOver users cannot act | `accessibilityActions` |
| `entering` animations on 100 rows | Frame drops on load | Animate user actions only |

## Must pass before done

1. No animation runs on the JS thread: the performance monitor shows the UI thread steady at 60 or 120 fps during gestures.
2. Gestures pass the /ui-gestures test matrix on a real device.
3. Screens checked on iOS and Android with reduced motion on and off.

## Hand off

- /ui-gestures for the gesture contract, /ui-springs for tuning.
- /ui-motion-perf for profiling, /ui-reduced-motion for the reduce variants.

Worked example with the measured before and after, the changes and the code diff: `references/example.md`.
