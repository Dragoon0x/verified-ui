---
name: ui-expo-motion
description: Build native-feeling motion and gestures in Expo and React Native apps with Reanimated and Gesture Handler, running on the UI thread. Use when the user is working in Expo or React Native and asks for animations, gestures, bottom sheets, haptics, shared transitions, or says the app does not feel native.
---

# ui-expo-motion

On mobile, motion runs on the UI thread or it stutters. Reanimated and Gesture Handler, always.

Read `ui-motion/references/motion-contract.md`; the same durations, springs and rules apply.

## Stack

- `react-native-reanimated` (v3 or newer) for all animation. Never the legacy `Animated` API for new code.
- `react-native-gesture-handler` for gestures, `GestureDetector` with the `Gesture` builder API.
- `@gorhom/bottom-sheet` for sheets if not already using a sheet library.
- `expo-haptics` for tactile feedback.

## Rules

1. Animated values are `useSharedValue`; styles via `useAnimatedStyle`. No React state inside gesture or animation callbacks.
2. Springs: `withSpring(target, { stiffness, damping, mass })` using the contract's named set, defined once in `lib/springs.ts`.
3. Gesture release: pass `event.velocityX/Y` into `withSpring(..., { velocity })` or `withDecay` for flings.
4. Interruptible by default: starting a new `withSpring` on a shared value continues from its current value and velocity.
5. Layout animations: `entering={FadeInDown.springify()}`, `exiting={FadeOut.duration(150)}`, `layout={LinearTransition.springify()}` on list items. Keep keys stable.
6. Shared element transitions only where the navigator supports them stably; otherwise crossfade.
7. Lists: `FlashList` or `FlatList` with `itemLayoutAnimation`; never animate 100 rows individually.

## Haptics map

| Moment | Haptic |
|---|---|
| Toggle, selection change | `Haptics.selectionAsync()` |
| Snap point reached, drag threshold crossed | `impactAsync(ImpactFeedbackStyle.Light)` |
| Successful completion | `notificationAsync(NotificationFeedbackType.Success)` |
| Error | `notificationAsync(NotificationFeedbackType.Error)` |

Never haptics on scroll or on every frame. Respect the system setting.

## Platform feel

- iOS: sheets with the soft spring, swipe back from the left edge on stacks, large titles collapse on scroll.
- Android: predictive back gesture support, ripple feedback on press (`android_ripple`), Material motion timings (fade-through for tab switches).

## Reduced motion

`useReducedMotion()` from Reanimated; swap springs for `withTiming(target, { duration: 0 })` or 150 ms fades. `ReduceMotion.System` on layout animations.

## Done when

1. No animation uses the JS thread (check with the performance monitor: UI thread steady at 60 or 120 fps during gestures).
2. Gestures pass the /ui-gestures release tests on a real device.
3. Screens checked on iOS and Android with reduced motion on and off.
