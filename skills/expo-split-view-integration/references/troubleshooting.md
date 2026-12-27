# Troubleshooting

Symptom → cause → fix. Check the first three before anything else: they account for most integration failures.

## Symptom table

| Symptom | Cause | Fix |
| :--- | :--- | :--- |
| Never goes into the split layout | iPad build letterboxed, or width below the breakpoint | Add the `expo-split-view` config plugin (`ios.supportsTablet: true`), set `orientation: "default"`, and confirm `tabletBreakpoint` (default `768`) against the real window width. |
| Tall blank gap above every header | `safeAreaEdges` applied `'top'` twice, or `leftHeader` + `'top'` | Remove `'top'` from `safeAreaEdges` (it is excluded by default — do not add it back). If a parent handles insets, pass `[]`. |
| Master list fetches/effects run twice on phone | By design: hidden left pane + placeholder both mount it | Pass `unmountMasterOnPhone` to `<SplitView>`, or lift the fetch to a parent. |
| Sidebar state (search text, scroll) lost on rotation | `unmountMasterOnPhone` is on | Turn it off (accept the double mount), or keep the state above the breakpoint boundary. |
| Back from a tablet detail cycles through previously viewed items | Master list navigated with `router.push` instead of `navigate()` | Use `navigate()` from `useSplitView()`. |
| Sub-pages pile up in the right pane | Same cause, or sub-pages pushed with `router.push` and never replaced | `navigate()` for list-level navigation; `router.push` is correct for deliberate sub-pages. |
| Back exits the app from a tablet detail | `router.replace` left nothing to pop and nothing intercepted it | Use `<SplitView.Detail>` or `useDetailScreenBack()` — `isTabletAtRoot` intercepts back. |
| No back button after web reload or direct URL | No in-app history; URLs rebuilt from the URL alone | Export `unstable_settings = { anchor: 'index' }` from the split-view layout (and nested stack layouts). Otherwise pass `fallbackRoute` on `<SplitView>` and in `backOptions`. |
| No back button on phone under a Tabs navigator | The tab can go back (tab history) but renders no header back target, so the pane header has none | Use the current version — `SplitView.Placeholder` now injects its own button here. On older versions, render one in the master list with `useCustomLeftHeader()`. |
| Back button goes to the wrong place on a sub-page | Parent is not the previous URL segment (e.g. sub-page of a dynamic detail) | Set `backOptions.fallbackRoute` (or the hook's `fallbackRoute`) explicitly. |
| Edge-swipe back does not work | Screen root is a `ScrollView`/`FlatList`, so `<SplitView.Detail>`'s `panHandlers` never reach the root | Call `useDetailScreenBack()` yourself and spread `panHandlers` on the root. |
| Edge-swipe fights a tab swiper or sheet | Gesture conflict | `disableEdgeSwipeGesture: true` in `backOptions`, or handle dismissal with `onFallback`. |
| Header back button flickers / navigation re-subscribes every render | `renderBackIcon` is an inline function | Define it at module scope or wrap in `useCallback`. |
| `<Stack>` appears twice / double headers | A second `<Stack>` rendered in the same layout | Remove it; `<SplitView>` owns the stack. Options go through `<Stack.Screen>` / `navigation.setOptions`. |
| Screen fails to render / Metro can't resolve the package | Package ships raw TS (`main: index.ts`) and was excluded from transpilation | Do not add `expo-split-view` to `transpilePackages`/block lists; let Metro transpile `node_modules/expo-split-view`. |
| `tabletBreakpoint` passed to a hook/Placeholder is ignored | Removed in 0.0.4 — breakpoint lives only on `<SplitView>` | Move it to `<SplitView tabletBreakpoint={...} />`. TypeScript will error; plain JS silently uses `768`. |
| Dark mode detail backgrounds look wrong | No expo-router `ThemeProvider`; theme reads fall back to `#fff`/`#000` | Render `ThemeProvider` from `expo-router` at the root (all reads are null-safe but use hardcoded fallbacks). |
| Pane resizes past the intended max | Values are clamped to `masterListMaxWidth` *and* 60% of the window | Expected. Raise the window or accept the 60% cap. |
| Drag handle invisible | Custom `resizeHandle` rendered but hit target is transparent | That is intentional (`resizeHandleStyle` styles the target); style it to see it while designing. |
| `useSplitViewResize().setWidth` does nothing | `resizable` is false, or below the breakpoint | Set `resizable` on `<SplitView>`; resize only applies to tablet layouts. |
| Wrong route treated as the placeholder | Pane root route is not named `index`, or a custom layout name | Keep the pane root at `index`: `navigate()` detects the placeholder by that route name. |

## Debugging checks

- **Is it the breakpoint?** Log `useSplitView().width` and compare to the configured `tabletBreakpoint`. Web and iPad Stage Manager windows are often narrower than expected.
- **Is it the route name?** Log `usePathname()` in the pane root. If it is not `.../index`, the module will not treat it as the placeholder.
- **Is it insets?** Temporarily set `safeAreaEdges={[]}`. If the gap disappears, the issue was insets, not layout.
- **Is it mounting?** Log a `useEffect` in the master list and count invocations per platform. Two on phone = the default double mount.
- **Is it history?** Compare `showCustomBack` and `isTabletAtRoot` from `useDetailScreenBack()`: `showCustomBack` means nothing to pop but a logical parent exists; `isTabletAtRoot` means tablet with nothing to pop.

## Do not

- Do not add `patch-package` patches or edit `node_modules/expo-split-view` — everything above is configuration.
- Do not add `'top'` to `safeAreaEdges` to "fix" a gap; that is the cause.
- Do not wrap `<SplitView>` in another navigator's screen that also renders a header unless that header is explicitly hidden for the route.
- Do not report a version-range failure as a bug: `expo`/`expo-router` must be `>=56 <59`, `react-native >=0.85.3 <0.89`, `react >=19.2.3`.
- Do not copy docs claiming `react 18+`; the package manifest requires `react >=19.2.3`.
