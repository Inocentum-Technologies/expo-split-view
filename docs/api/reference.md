# API Reference

`expo-split-view` exposes compound components as well as direct named exports and hooks.

::: warning Upgrading
`tabletBreakpoint` is now configured **only** on `<SplitView>`. It was removed from `<SplitView.Placeholder>`, `useSplitView()`, and `useDetailScreenBack()`. See the [migration guide](/guide/migration).
:::

## Available Exports

| Export | Type | Description |
| :--- | :--- | :--- |
| `<SplitView>` | Component | Root layout component (renders left master pane and right `<Stack />`). |
| `<SplitView.Placeholder>` / `SplitViewPlaceholder` | Component | Displays master list on phone, placeholder on tablet. |
| `<SplitView.Detail>` / `SplitViewDetail` | Component | Detail screen container with auto-bound edge-swipe gestures. |
| `<BackIcon>` / `BackIcon` | Component | Platform-adaptive back icon with automatic RTL handling and theme support. |
| `useSplitView()` | Hook | Provides `{ isTablet, width, navigate(href) }`. |
| `useDetailScreenBack(options)` | Hook | Configures header back button, Android back handler, and edge-swipe gesture. |
| `useCustomLeftHeader()` | Hook | Hook for master list components to access `{ canGoBack, goBack }`. |
| `useSplitViewResize()` | Hook | Reads and controls the master pane width: `{ resizable, width, minWidth, maxWidth, isResizing, setWidth, reset }`. |


## `<SplitView />`

The root coordinator placed in your route group's `_layout.tsx`.

```tsx
import { SplitView } from 'expo-split-view';
```

### Props

| Prop | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `masterList` | `ReactNode` | *required* | The master list element to render in the left pane. |
| `masterListWidth` | `number` | `masterListDefaultWidth` (`320`) | Width of the left pane on tablets (in dp / points). With `resizable`, this is the starting width, and a changed value (for example a persisted width loaded asynchronously) is adopted by the pane. |
| `masterListDefaultWidth` | `number` | `320` | Width the pane returns to on `reset()` and on a double tap of the resize handle. |
| `resizable` | `boolean` | `false` | Shows a drag handle on the pane boundary (tablet layouts only) so users can resize the left pane. See [Resizable master pane](#resizable-master-pane). |
| `masterListMinWidth` | `number` | `240` | Smallest width in dp the user can drag the pane to. Only used with `resizable`. |
| `masterListMaxWidth` | `number` | `480` | Largest width in dp the user can drag the pane to (also capped to 60% of the window). Only used with `resizable`. |
| `resizeHandle` | `ReactNode \| ((state: SplitViewResizeHandleState) => ReactNode)` | built-in line and grip | Custom visual for the handle (image, SVG, view). Purely visual: gestures and accessibility stay with `<SplitView>`. |
| `resizeHandleHitWidth` | `number` | `24` | Width in dp of the handle's touch target, centered on the pane boundary. |
| `resizeHandleStyle` | `StyleProp<ViewStyle>` | `undefined` | Style for the handle's touch target. |
| `resetWidthOnDoubleTap` | `boolean` | `true` | Double tapping the handle restores `masterListDefaultWidth`. |
| `onMasterListResizeStart` | `(width: number) => void` | `undefined` | Called when the user starts dragging, with the width at the start. |
| `onMasterListResize` | `(width: number) => void` | `undefined` | Called whenever the width changes (continuously while dragging, and for `setWidth` / `reset`). Fires only when the value changes. |
| `onMasterListResizeEnd` | `(width: number) => void` | `undefined` | Called when a resize completes: the user lets go, or `setWidth` / `reset` changed the width. Use this to persist the width. |
| `unmountMasterOnPhone` | `boolean` | `false` | Unmounts the left pane (master list and left header) on phones instead of keeping it mounted but hidden. See [Mounting behavior on phones](#mounting-behavior-on-phones). |
| `tabletBreakpoint` | `number` | `768` | Viewport width threshold (in points) for tablet layout. This is the **only** place the breakpoint is configured: `<SplitView.Placeholder>`, `useSplitView()`, and `useDetailScreenBack()` inside this `<SplitView>` read it automatically (they fall back to `768` outside a `<SplitView>`). |
| `fallbackRoute` | `Href` | inferred parent | Where the sidebar back button and the phone placeholder go when the host has no previous route (reload / direct URL). Defaults to the host layout's logical parent; the app root has no parent, so no button is shown. See [Reload and direct URLs](#reload-and-direct-urls). |
| `containerStyle` | `StyleProp<ViewStyle>` | `undefined` | Styles applied to the root container. |
| `masterStyle` | `StyleProp<ViewStyle>` | `undefined` | Styles applied to the master (left) pane wrapper. |
| `detailStyle` | `StyleProp<ViewStyle>` | `undefined` | Styles applied to the detail (right) pane wrapper. |
| `stackScreenOptions`| `NativeStackNavigationOptions` | [see below](#stack-screen-option-defaults) | Screen options for the underlying Expo Router `<Stack />`, merged over the built-in defaults. Ignored when you pass `children`. |
| `safeAreaEdges` | `Array<'top' \| 'left' \| 'right' \| 'bottom'>` | `['left', 'right', 'bottom']` | Safe-area edges consumed by `<SplitView>`. `'top'` is excluded by default to avoid double status-bar padding. |
| `leftHeader` | `boolean \| ((ctx: SplitViewLeftHeaderValueProps) => ReactNode)` | `false` | Left pane header. `true` renders built-in header with back button; a function lets you render custom header controls. |
| `leftHeaderTitle` | `string` | `undefined` | Title text displayed in the built-in sidebar header. |
| `renderBackIcon` | `() => ReactNode` | `undefined` | Custom back icon renderer for the built-in sidebar header. |
| `leftHeaderHeight` | `number` | [platform-adaptive](#default-sidebar-header-height) | Height in dp of the left sidebar header (excluding safe-area top inset). |
| `leftHeaderBackIconColor` | `ColorValue` | `undefined` | Tint color for the built-in sidebar header back icon. |
| `leftHeaderTitleAlign` | `'left' \| 'center'` | `iOS: 'center', Android/Web: 'left'` | Title alignment for the built-in sidebar header. |
| `leftHeaderTitleStyle` | `StyleProp<TextStyle>` | `undefined` | Custom style for the built-in sidebar header title. |
| `leftHeaderStyle` | `StyleProp<ViewStyle>` | `undefined` | Custom style for the built-in sidebar header container. |
| `children` | `ReactNode` | `undefined` | Custom content for the right pane (overrides `<Stack />`). |

### Mounting behavior on phones

By default the left pane stays mounted on phones, hidden with `display: 'none'` and `width: 0`, so its state survives rotating to a tablet layout. The trade-off is that on phones your master list is mounted **twice**: once hidden in the left pane, and once by `<SplitView.Placeholder>` inside the stack. Its effects, subscriptions, and data fetching run for both copies.

Set `unmountMasterOnPhone` to remove the hidden copy:

```tsx
<SplitView masterList={<MasterList />} unmountMasterOnPhone />
```

With it enabled, below the breakpoint the left pane (including the built-in or custom `leftHeader`) is not rendered at all, so the master list is mounted only once. State held by the sidebar copy of the master list (scroll position, search text, and so on) is lost when the layout crosses the breakpoint, for example on rotation or window resize, because the pane remounts fresh when it becomes visible again. The right pane and its navigation state are not affected.

### Reload and direct URLs <Badge type="tip" text="New in 0.0.5-rc.1" />

On web, Expo Router rebuilds navigation state from the URL alone, so a reload or a
direct link has no in-app history. Every back affordance in this module is derived
from navigation state, which would otherwise leave both panes with no back button.

The module recovers by deriving a **logical parent** from the real URL
(`usePathname()`, so route groups are stripped and dynamic params resolved):

- **Left sidebar:** when the outer stack has no history, the back button goes to
  the inferred parent of the host layout's base path. Pass `fallbackRoute` to
  override it.
- **Detail screens:** `useDetailScreenBack` injects a back button into the native
  header whenever the pane stack has no previous route but the screen has a
  logical parent, on phones and tablets. The fallback is the pathname's parent;
  pass `fallbackRoute` when the parent cannot be inferred (for example a sub-page
  opened from a dynamic detail).
- **Phone placeholder:** when the master list is the only route in the pane stack
  and the host has a logical parent (or a parent navigator has history), the
  placeholder injects its own back button. It pops that parent history when it
  exists and only then navigates to the fallback target.

Anchors are still the most robust option: export
`unstable_settings = { anchor: 'index' }` from the layout that renders
`<SplitView>` (and any nested stack layout) so Expo Router rebuilds the missing
routes on reload and the native headers work on their own. Older Expo Router
versions call this `initialRouteName`. The fallbacks above cover apps that do not
use anchors.

### Resizable master pane <Badge type="tip" text="New in 0.0.5-rc.1" />

Set `resizable` to let users drag the boundary between the panes:

```tsx
<SplitView
  masterList={<MasterList />}
  resizable
  masterListMinWidth={260}
  masterListMaxWidth={520}
  onMasterListResizeEnd={(width) => saveWidth(width)}
/>
```

- The handle is rendered only on tablet layouts. It floats over the boundary and takes no layout space.
- The width is clamped to `masterListMinWidth`..`masterListMaxWidth` and never exceeds 60% of the window. Widths are whole dp values.
- The width is owned by `<SplitView>`, so it survives phone and tablet transitions (even with `unmountMasterOnPhone`).
- When `masterListWidth` changes, the pane adopts the new value without firing resize callbacks. This is how a persisted width is restored.
- RTL layouts are handled: dragging toward the detail pane widens the master pane in both directions.
- The handle is exposed to assistive technology as an adjustable element ("Resize sidebar"). Increment / decrement actions change the width in steps of 24dp.
- When `resizable` is `false`, none of this applies and `masterListWidth` behaves exactly as before.

See [Customization](/guide/customization#resizable-master-pane) for persistence and custom handle examples.

### Stack screen option defaults

When `children` is not provided, `<SplitView>` renders a `<Stack />` with these defaults:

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

The inset flags stop the native header from applying left, right, and bottom insets on its own, since `<SplitView>` already handles them through `safeAreaEdges`.

Your `stackScreenOptions` are merged over these defaults, so you only need to pass what you want to change. Top-level options are merged shallowly, and `unstable_nativeProps` and its `headerConfig` are merged one level deeper, so overriding one inset flag keeps the other two.

::: warning
`unstable_nativeProps` is an unstable API of the underlying native stack and may change between `expo-router` / `react-native-screens` releases.
:::

### Default sidebar header height

When `leftHeaderHeight` is not set, the built-in sidebar header picks a height from the platform and window size. A device counts as tablet-sized when the smaller side of the window is at least 600dp.

| Platform | Height |
| :--- | :--- |
| iOS: iPad, or tablet-sized window | `50` |
| iOS: iPhone, portrait | `44` |
| iOS: iPhone, landscape | `32` |
| Android / Web: tablet-sized window | `64` |
| Android / Web: phone-sized window | `56` |

The safe-area top inset is added on top of these values.


## `<SplitView.Placeholder />`

Index component placed in your route group's root `index.tsx`. Also available as named export `SplitViewPlaceholder`.

```tsx
import { SplitView } from 'expo-split-view';
// or
import { SplitViewPlaceholder } from 'expo-split-view';
```

### Props

| Prop | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `masterList` | `ReactNode` | *required* | The master list element rendered full-screen on phones. |
| `placeholder` | `ReactNode` | `undefined` | Custom placeholder element for tablets. |
| `placeholderText` | `string` | `'Select an item from the left pane'` | Text displayed in default tablet placeholder. |
| `placeholderContainerStyle` | `StyleProp<ViewStyle>` | `undefined` | Style for the tablet placeholder container. |
| `placeholderTextStyle` | `StyleProp<TextStyle>` | `undefined` | Style for the tablet placeholder text. |
| `placeholderStackOptions` | `NativeStackNavigationOptions` | `undefined` | Extra native-stack options for the tablet placeholder screen, like `stackScreenOptions` on `<SplitView>`. |
| `hidePlaceholderHeader` | `boolean` | `false` | Hide the stack header above the placeholder in the right pane on tablets. |

```tsx
<SplitView.Placeholder
  masterList={<MasterList />}
  placeholderStackOptions={{
    headerTitle: 'Employees',
    headerStyle: { backgroundColor: '#F9FAFB' },
    headerTintColor: '#4F46E5',
  }}
/>
```

`placeholderStackOptions` configures the native-stack screen the placeholder renders in the right pane on tablets. Passed values take precedence over the built-in ones (`headerBackVisible`, and the tablet back button suppression), so `headerTitle`, `headerStyle`, `headerRight`, and friends work as usual. It does not affect the phone master-list screen.

`hidePlaceholderHeader` is a shorthand for <span v-pre>`placeholderStackOptions={{ headerShown: false }}`</span> and has the same tablet-only scope. If both props are set, `placeholderStackOptions` wins.

::: info Tablet breakpoint
`<SplitView.Placeholder>` no longer takes a `tabletBreakpoint` prop. It uses the `tabletBreakpoint` of the parent `<SplitView>` (default `768`).
:::

::: tip Back after a reload
On phones, when the master list is the only route in the pane stack but the host
layout has a logical parent (for example `/employees` inside an app whose root is
`/`), the placeholder injects a back button. It pops the screen that pushed the
split view when a parent navigator has history, and otherwise navigates to the
parent `<SplitView>`'s `fallbackRoute` (or its inferred parent). Nothing is
injected when the host is the app root and no parent history exists.
:::


## `<SplitView.Detail />`

Detail container component placed in your route group's `[id]/index.tsx`. Also available as named export `SplitViewDetail`.

```tsx
import { SplitView } from 'expo-split-view';
// or
import { SplitViewDetail } from 'expo-split-view';
```

### Props

| Prop | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `children` | `ReactNode` | *required* | The content of the detail screen. |
| `style` | `StyleProp<ViewStyle>` | `undefined` | Container view style. |
| `backOptions` | `UseDetailScreenBackOptions` | `undefined` | Configuration options passed directly to `useDetailScreenBack`. |


## `useSplitView()`

Helper hook that simplifies responsive layout detection and navigation across tablets and phones.

```tsx
import { useSplitView } from 'expo-split-view';

const { isTablet, width, navigate } = useSplitView();
```

The hook takes no parameters. The tablet breakpoint comes from the parent `<SplitView>`'s `tabletBreakpoint` prop (default `768`, also used when the hook runs outside a `<SplitView>`).

### Return Value (`UseSplitViewResult`)

| Property | Type | Description |
| :--- | :--- | :--- |
| `isTablet` | `boolean` | `true` if current viewport width >= the parent `<SplitView>`'s `tabletBreakpoint`. |
| `width` | `number` | Current screen width in points / dp. |
| `navigate` | `(href: Href) => void` | Navigates to a detail route. On tablet it keeps the placeholder as the pane root, replaces the first-level detail and dismisses subpages. If the pane was opened directly on a detail or subpage, that stack is dropped first so Back never returns to the previous item's screens. On phone it calls `router.push(href)`. |

The returned object is memoized, so it is safe to use in dependency arrays.


## `useDetailScreenBack()`

Custom hook for detail screens providing resilient back navigation and gestures when rotating between tablet and mobile layouts.

```tsx
import { useDetailScreenBack } from 'expo-split-view';

const {
  showCustomBack,
  showCustomMobileBack,
  handleBack,
  panHandlers,
  isTablet,
  hasIndexInHistory,
  isTabletAtRoot,
} = useDetailScreenBack(options);
```

The tablet breakpoint comes from the parent `<SplitView>`'s `tabletBreakpoint` prop. It is not an option of this hook.

### Options (`UseDetailScreenBackOptions`)

| Option | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `fallbackRoute` | `Href` | `usePathname()` parent | Target when this stack has no previous route. The default drops the active path segment from the real URL (route groups stripped, params resolved); search params are not preserved. Pass it when the logical parent cannot be inferred, e.g. a sub-page opened from a dynamic detail. |
| `title` | `string` | `undefined` | Header title string. |
| `backTitle` | `string \| null` | `'Back'` | Back button label on iOS (pass `""` or `null` to hide). |
| `showHeaderButton` | `boolean` | `true` | Automatically inject custom back button when required. |
| `tintColor` | `ColorValue` | `theme-adaptive` | Custom tint color for back chevron and text (defaults to black in light mode and white in dark mode). |
| `masterRouteName` | `string` | `'index'` | Name of the master list route to search for in navigation history. |
| `isMasterRoute` | `(routeName: string) => boolean` | `undefined` | Custom predicate function to match the master list screen in stack history. |
| `onFallback` | `() => void` | `undefined` | Custom callback invoked on fallback navigation (e.g. for custom modals or bottom sheets). An inline function is fine: the latest one is always called, without re-applying header options or handlers. |
| `disableEdgeSwipeGesture` | `boolean` | `false` | Disable edge-swipe back gesture handling (e.g. inside swipeable tabs or bottom sheets). |
| `renderBackIcon` | `(props: { color?: ColorValue }) => ReactNode` | `undefined` | Custom back icon renderer (defaults to chevron `<`). |

::: tip Memoize `renderBackIcon` and `isMasterRoute`
A new function identity makes the hook re-apply the header options (`renderBackIcon`) or re-subscribe to navigation events (`isMasterRoute`) on every render. Defining them outside the component, or wrapping them in `useCallback`, avoids that. `onFallback` does not need this.
:::

### Return Value (`UseDetailBackResult`)

| Property | Type | Description |
| :--- | :--- | :--- |
| `showCustomBack` | `boolean` | `true` when this stack has no previous route but the screen has a logical parent (reload / direct URL). Applies to phones and tablets. |
| `showCustomMobileBack` | `boolean` | Phone-only alias of `showCustomBack`, kept for backwards compatibility. |
| `handleBack` | `() => void` | Executes the safe back action: pops this stack when possible, calls `onFallback`, or navigates to the fallback with `router.dismissTo`. |
| `panHandlers` | `GestureResponderHandlers` | Touch handlers for the edge-swipe back gesture (phone layouts). Handled automatically when using `<SplitView.Detail>`. |
| `isTablet` | `boolean` | `true` if current viewport width >= the parent `<SplitView>`'s `tabletBreakpoint`. |
| `hasIndexInHistory` | `boolean` | `true` if the master list route exists in the current stack history. Matching is exact on the last non-group segment and dynamic routes such as `[id]/index` are excluded; it no longer gates the back handling. |
| `isTabletAtRoot` | `boolean` | `true` when on tablet and at the root of the navigation stack. Back is intercepted to return to placeholder/fallback instead of exiting the app. |

The hook does not re-render your screen on every navigation event or window resize. It re-renders only when the layout crosses the tablet breakpoint or when its navigation-derived values (whether the stack can go back) change. The returned object is memoized, so it is safe to use in dependency arrays.


## `useSplitViewResize()` <Badge type="tip" text="New in 0.0.5-rc.1" />

Reads and controls the master pane width from any component inside a `<SplitView>` (the master list, detail screens, custom handle content).

```tsx
import { useSplitViewResize } from 'expo-split-view';

const { resizable, width, minWidth, maxWidth, isResizing, setWidth, reset } = useSplitViewResize();
```

### Return Value (`UseSplitViewResizeResult`)

| Property | Type | Description |
| :--- | :--- | :--- |
| `resizable` | `boolean` | Whether the enclosing `<SplitView>` has `resizable` enabled. |
| `width` | `number` | Current master pane width in dp. Updates live while dragging. |
| `minWidth` | `number` | Configured lower bound in dp. |
| `maxWidth` | `number` | Configured upper bound in dp. |
| `isResizing` | `boolean` | `true` while the user is dragging the handle (tablet layouts). |
| `setWidth` | `(width: number) => void` | Sets the width programmatically. The value is clamped to the allowed range and fires `onMasterListResize` and `onMasterListResizeEnd` if it changed. No-op when `resizable` is `false`. |
| `reset` | `() => void` | Restores `masterListDefaultWidth`. Same callbacks as `setWidth`. |

::: info Behavior Outside SplitView
Outside a `<SplitView>` the hook returns a read-only default: `resizable: false`, `isResizing: false`, and no-op `setWidth` / `reset`.
:::


## `useCustomLeftHeader()`

Custom hook for master list components rendered by a `<SplitView>` — the left pane on tablets and `SplitView.Placeholder` on phones. Use together with `leftHeader={false}` (default) on `<SplitView>` to build your own custom header or back navigation inside the master list.

```tsx
import { useCustomLeftHeader } from 'expo-split-view';

const { canGoBack, goBack } = useCustomLeftHeader();
```

### Return Value (`SplitViewLeftHeaderValueProps`)

| Property | Type | Description |
| :--- | :--- | :--- |
| `canGoBack` | `boolean` | `true` when the screen hosting the split view has a previous screen in the outer navigator, **or** a logical parent fallback exists (reload / direct URL). |
| `goBack` | `() => void` | Safely pops the screen hosting the split view (never pops right-pane screens), or navigates to the fallback when there is no history. |

::: info Behavior Outside a SplitView
It reads the back state of the screen hosting the split view, so it returns the same value wherever the `<SplitView>` renders the master list. Outside a `<SplitView>` it safely returns `{ canGoBack: false, goBack: () => {} }`.
:::


## `<BackIcon />`

Reusable platform-adaptive back icon component rendering iOS chevron (`back-ios.png`) or Android arrow (`back-android.png`) based on `Platform.OS`. Automatically handles RTL mirroring via `I18nManager.isRTL` and adapts to light/dark color schemes. It is wrapped in `React.memo`, so it only re-renders when its props change.

```tsx
import { BackIcon } from 'expo-split-view';

<BackIcon color="#007AFF" size={24} />
```

### Props (`BackIconProps`)

| Prop | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `color` | `ColorValue` | `theme-adaptive` | Tint color. Defaults to black in light mode (`#000000`) and white in dark mode (`#FFFFFF`). |
| `size` | `number` | `22 (iOS) / 24 (other)` | Rendered icon size in dp. |
| `style` | `StyleProp<ImageStyle>` | `undefined` | Additional styles applied to the icon image. |


## Types

### `SplitViewLeftHeaderValueProps`

Context value passed to the `leftHeader` render function and returned by `useCustomLeftHeader()`:

```tsx
export type SplitViewLeftHeaderValueProps = {
  /** True when the host has a previous screen to return to, or a logical parent fallback. */
  canGoBack: boolean;
  /** Pops the host (never right-pane screens), or navigates to the fallback without history. */
  goBack: () => void;
};
```

### `BackIconProps`

Props accepted by `<BackIcon />`:

```tsx
export type BackIconProps = {
  /** Tint color. Defaults to black in light mode and white in dark mode. */
  color?: ColorValue;
  /** Rendered size in dp. Defaults to 22 on iOS and 24 elsewhere. */
  size?: number;
  style?: StyleProp<ImageStyle>;
};
```

### `SplitViewResizeHandleState` <Badge type="tip" text="New in 0.0.5-rc.1" />

State passed to a function-style `resizeHandle`:

```tsx
export interface SplitViewResizeHandleState {
  /** Current master pane width in dp. */
  width: number;
  /** Configured lower bound in dp. */
  minWidth: number;
  /** Configured upper bound in dp (the pane is additionally capped to 60% of the window). */
  maxWidth: number;
  /** True while the user is dragging the handle. */
  isResizing: boolean;
}
```

### `UseSplitViewResizeResult` <Badge type="tip" text="New in 0.0.5-rc.1" />

Returned by `useSplitViewResize()`:

```tsx
export interface UseSplitViewResizeResult {
  resizable: boolean;
  width: number;
  minWidth: number;
  maxWidth: number;
  isResizing: boolean;
  setWidth: (width: number) => void;
  reset: () => void;
}
```