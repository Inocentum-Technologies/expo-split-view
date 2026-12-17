# expo-split-view API reference

Public surface is `index.ts`. Anything not listed here is internal — do not import it from `expo-split-view/src/...`.

## Exports

| Export | Kind | Notes |
| :--- | :--- | :--- |
| `SplitView` | component (compound) | Also exposes `SplitView.Placeholder` and `SplitView.Detail`. |
| `SplitViewPlaceholder` | component | Same as `SplitView.Placeholder`. |
| `SplitViewDetail` | component | Same as `SplitView.Detail`. |
| `BackIcon` | component | Platform-adaptive chevron/arrow, RTL-aware, `memo`ized. |
| `useSplitView()` | hook | `{ isTablet, width, navigate }`. Takes no arguments. |
| `useDetailScreenBack(options?)` | hook | Header back button + Android back + edge-swipe. |
| `useCustomLeftHeader()` | hook | `{ canGoBack, goBack }` for master list components. |
| `useSplitViewResize()` | hook | Read/control the pane width. |
| `SplitViewLeftHeaderContext` | context | Public, but prefer `useCustomLeftHeader()`. |

Types exported from `src/types.ts`: `SplitViewProps`, `SplitViewPlaceholderProps`, `SplitViewDetailProps`, `SplitViewLeftHeaderValueProps`, `SplitViewResizeHandleState`, `UseDetailScreenBackOptions`, `UseDetailBackResult`, `UseSplitViewResult`, `UseSplitViewResizeResult`, `BackIconProps`.

## `<SplitView>`

Place in the route group `_layout.tsx`. Renders `SafeAreaView > [leftPane, handle?, rightPane(<Stack/>)]`.

| Prop | Type | Default | Notes |
| :--- | :--- | :--- | :--- |
| `masterList` | `ReactNode` | **required** | Left pane on tablet; mounted hidden on phone unless `unmountMasterOnPhone`. |
| `children` | `ReactNode` | – | Replaces the right pane; when set, `<Stack />` is not rendered and `stackScreenOptions` is ignored. |
| `masterListWidth` | `number` | `= masterListDefaultWidth` (320) | Tablet pane width in dp. With `resizable`, it is the starting width; a changed prop is adopted *without* firing resize callbacks. |
| `masterListDefaultWidth` | `number` | `320` | Target of `reset()` and double-tap. Keep separate from a persisted `masterListWidth`. |
| `resizable` | `boolean` | `false` | Drag handle on the pane boundary, tablet only. |
| `masterListMinWidth` | `number` | `240` | Clamp lower bound. |
| `masterListMaxWidth` | `number` | `480` | Clamp upper bound; additionally capped to 60% of window. |
| `resizeHandle` | `ReactNode \| ((s: SplitViewResizeHandleState) => ReactNode)` | built-in line + grip | Visual only; never receives touches. |
| `resizeHandleHitWidth` | `number` | `24` | Touch target width, centered on the boundary. |
| `resizeHandleStyle` | `StyleProp<ViewStyle>` | – | Styles the hit target. |
| `resetWidthOnDoubleTap` | `boolean` | `true` | Double tap (≤300ms, no drag) calls `reset()`. |
| `onMasterListResizeStart` | `(w: number) => void` | – | Fires after the 3dp drag slop. |
| `onMasterListResize` | `(w: number) => void` | – | Every change; fires only when the value changes. Do not persist here. |
| `onMasterListResizeEnd` | `(w: number) => void` | – | Drag end, plus programmatic `setWidth`/`reset`. **Persist here.** |
| `unmountMasterOnPhone` | `boolean` | `false` | Unmounts the hidden left pane (and `leftHeader`) below the breakpoint. |
| `tabletBreakpoint` | `number` | `768` | The **only** place to configure it. Reaches `Placeholder` and hooks via context. |
| `fallbackRoute` | `Href` | inferred parent | Sidebar back + phone placeholder fallback when there is no history. App root ⇒ `null` ⇒ no button. |
| `containerStyle` / `masterStyle` / `detailStyle` | `StyleProp<ViewStyle>` | – | Root / left / right. |
| `stackScreenOptions` | `NativeStackNavigationOptions` | see below | Merged over defaults, shallowly; `unstable_nativeProps.headerConfig` merged one level deeper. |
| `safeAreaEdges` | `('top'\|'left'\|'right'\|'bottom')[]` | `['left','right','bottom']` | `'top'` excluded on purpose — the pane `<Stack>` already applies it. |
| `leftHeader` | `boolean \| ((ctx: SplitViewLeftHeaderValueProps) => ReactNode)` | `false` | `true` = built-in header with back button; function = custom. |
| `leftHeaderTitle` | `string` | – | Built-in header title. |
| `renderBackIcon` | `() => ReactNode` | – | **No arguments** (unlike the hook's `renderBackIcon`). |
| `leftHeaderHeight` | `number` | platform-adaptive | Excludes `insets.top`; the header adds it itself. |
| `leftHeaderBackIconColor` | `ColorValue` | iOS primary / theme text | |
| `leftHeaderTitleAlign` | `'left' \| 'center'` | iOS `'center'`, else `'left'` | |
| `leftHeaderTitleStyle` / `leftHeaderStyle` | styles | – | |
| `fallbackRoute` | `Href` | inferred | See above. |

Default `stackScreenOptions`:

```tsx
{
  headerShown: true,
  unstable_nativeProps: {
    headerConfig: {
      disableLeftInsetApplication: true,
      disableRightInsetApplication: true,
      disableBottomInsetApplication: true,
    },
  },
}
```

Your `stackScreenOptions` are merged over these; pass only deltas. `unstable_nativeProps` is an unstable native-stack API and may change between `expo-router` / `react-native-screens` releases.

Built-in `leftHeader` height defaults: iOS iPad or tablet-sized window `50`, iPhone portrait `44`, iPhone landscape `32`; Android/Web tablet-sized window `64`, phone-sized `56`. "Tablet-sized" means the window's smaller side is ≥600dp. `insets.top` is added on top.

## `<SplitView.Placeholder>`

Place in the pane root `index.tsx`.

| Prop | Type | Default | Notes |
| :--- | :--- | :--- | :--- |
| `masterList` | `ReactNode` | **required** | Rendered full-screen on phone. |
| `placeholder` | `ReactNode` | – | Custom tablet empty state (replaces the default view entirely). |
| `placeholderText` | `string` | `'Select an item from the left pane'` | |
| `placeholderContainerStyle` / `placeholderTextStyle` | styles | – | |
| `placeholderStackOptions` | `NativeStackNavigationOptions` | – | Merged **over** built-ins. Tablet only. |
| `hidePlaceholderHeader` | `boolean` | `false` | Shorthand for `headerShown: false`; `placeholderStackOptions` wins on conflict. Tablet only. |

Behavior:
- Phone → `headerBackVisible: true` while this pane stack has its own history. When the pane stack is at its root and either a `fallbackRoute` exists or a parent navigator can go back, it injects its own back button: `router.back()` when parent history exists, otherwise `router.dismissTo(fallbackRoute)`.
- Tablet → suppresses the native back arrow (`headerBackVisible: false`, `headerLeft: () => null`); the sidebar/left header is the way out.

## `<SplitView.Detail>`

| Prop | Type | Notes |
| :--- | :--- | :--- |
| `children` | `ReactNode` (required) | |
| `style` | `StyleProp<ViewStyle>` | Container view style. |
| `backOptions` | `UseDetailScreenBackOptions` | Passed straight to `useDetailScreenBack`. |

Renders `<View {...panHandlers}>`, so the screen root must be a `View` to keep the gesture. For any other root use the hook.

## `useSplitView()`

```ts
const { isTablet, width, navigate } = useSplitView();
```

- `isTablet` — `width >= breakpoint` (context, else `768`).
- `width` — from `useWindowDimensions()`.
- `navigate(href)` — phone: `router.push(href)`. Tablet: keeps the placeholder as pane root, dismisses sub-pages, replaces the first-level detail; if the pane was loaded directly on a detail/sub-page, drops that whole stack first.

The result is memoized — safe in dependency arrays.

## `useDetailScreenBack(options?)`

```ts
const {
  showCustomBack, showCustomMobileBack, handleBack,
  panHandlers, isTablet, hasIndexInHistory, isTabletAtRoot,
} = useDetailScreenBack(options);
```

| Option | Type | Default | Notes |
| :--- | :--- | :--- | :--- |
| `fallbackRoute` | `Href` | parent of `usePathname()` | Search params are not preserved. Pass it when the parent can't be inferred (e.g. a sub-page opened from a dynamic detail). |
| `title` | `string` | – | Applied via `navigation.setOptions`. |
| `backTitle` | `string \| null` | `'Back'` | iOS label; `''`/`null` hides it. |
| `showHeaderButton` | `boolean` | `true` | Inject/remove the custom header back button. |
| `tintColor` | `ColorValue` | theme-adaptive | |
| `masterRouteName` | `string` | `'index'` | Route treated as the master list. |
| `isMasterRoute` | `(name: string) => boolean` | – | Custom predicate; **memoize**. |
| `onFallback` | `() => void` | – | Called instead of `router.dismissTo`. Inline is fine (held in a ref). |
| `disableEdgeSwipeGesture` | `boolean` | `false` | For swipeable tabs or bottom sheets. |
| `renderBackIcon` | `(p: { color?: ColorValue }) => ReactNode` | platform icon | **Memoize**. |

Result:
- `showCustomBack` — pane stack has no previous route but the screen has a logical parent (phone **and** tablet).
- `showCustomMobileBack` — `showCustomBack && !isTablet` (legacy alias).
- `handleBack()` — pop, else `onFallback()`, else `router.dismissTo(fallback)`.
- `panHandlers` — attach to the screen root.
- `isTablet`
- `hasIndexInHistory` — informational only; no longer gates behavior.
- `isTabletAtRoot` — tablet with nothing to pop; back is intercepted instead of exiting the app.

Side effects it owns: header options (`headerBackVisible`/`headerLeft`), Android `BackHandler` (only when `showCustomBack || isTabletAtRoot`), and a left-edge `PanResponder` (phone only; starts at `pageX < 45`, commits past 50dp or with velocity).

`canGoBack` here is computed from this navigator only (`state.index > 0`), not `navigation.canGoBack()`, which would include parent history.

## `useCustomLeftHeader()`

`{ canGoBack, goBack }`. Resolves wherever a `<SplitView>` renders the master list — the left pane on tablets and `SplitView.Placeholder` on phones. Outside a `<SplitView>` it returns `{ canGoBack: false, goBack: () => {} }`. `goBack()` pops the hosting screen (never the right pane), or navigates to the resolved fallback when there is no history.

## `useSplitViewResize()`

`{ resizable, width, minWidth, maxWidth, isResizing, setWidth, reset }`.

- `setWidth` clamps and fires `onMasterListResize` + `onMasterListResizeEnd` if the value changed; no-op when `resizable` is false.
- `reset` restores `masterListDefaultWidth` with the same callbacks.
- Outside a `<SplitView>`: `resizable: false`, `isResizing: false`, no-op setters.

## `<BackIcon>`

| Prop | Type | Default |
| :--- | :--- | :--- |
| `color` | `ColorValue` | `#000000` light / `#FFFFFF` dark |
| `size` | `number` | `22` iOS / `24` other |
| `style` | `StyleProp<ImageStyle>` | – |

Renders `back-ios.png` or `back-android.png` by `Platform.OS`, mirrors in RTL.

## Internal constants (behavioral defaults)

`tabletBreakpoint 768` · `masterListWidth 320` · `min 240` · `max 480` · `max 60% of window` · `resizeHandleHitWidth 24` · a11y resize step 24dp · double-tap window 300ms · drag slop 3dp.
