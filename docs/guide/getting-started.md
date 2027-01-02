# Getting Started

`expo-split-view` is an adaptive master-detail split-view architecture for **Expo Router**. It seamlessly transitions between a tablet master-detail layout and a full-screen mobile stack navigation without unmounting components or losing state.

Supports **Android**, **iOS**, and **Web**, and works in **Expo Go** out of the box with zero native build dependencies.

## Features

- **Adaptive Split Layout:** Automatically presents a side-by-side master-detail pane on tablets, desktops, and wide viewports, and transitions to a native full-screen stack on mobile phones.
- **State Preservation Across Form Factors:** Screens and inputs remain mounted when rotating between orientations or unfolding foldable devices. Form input values, search queries, and scroll positions are preserved.
- **Smart Responsive Navigation (`useSplitView`):** The `navigate` helper automatically executes `router.replace` on tablets (dismissing deep subpages and any directly loaded item stack so history never piles up) and `router.push` on phones (preserving native back history).
- **Left Sidebar Header & Outer Back Navigation:** Optional built-in or custom header for the master pane that hooks into the outer navigator (`canGoBack` / `goBack`), safely popping the screen hosting the split view without disturbing right-pane navigation.
- **Resizable Master Pane:** Opt-in (`resizable`) drag handle on the pane boundary so users can make the left pane wider or narrower within limits you set. Resize callbacks and the `useSplitViewResize()` hook let you persist the width, and the handle's look is fully customizable. See [Resizable master pane](/guide/customization#resizable-master-pane).
- **Safe Area Inset Management:** Configurable edge insets via `safeAreaEdges` that safely clear landscape cutouts and home indicators while preventing double status-bar top padding in Expo Router stacks.
- **Resilient Back Navigation:** Works when `router.replace` on a tablet leaves the stack without the master list in history, and after a web reload or direct URL load where there is no in-app history at all. Injects a header back button when the native one would be missing, listens to the Android hardware back button, and binds edge-swipe gestures.
- **Compound Component API:** Provides clean, declarative compound components (`<SplitView>`, `<SplitView.Placeholder>`, `<SplitView.Detail>`) as well as direct named exports.
- **Expo Go & Web Ready:** Built using standard React Native and Expo Router primitives with zero native build dependencies.

## Installation

Install the package in your Expo project:

```bash
npx expo install expo-split-view
```

### Requirements

- `expo` and `expo-router` **56 or newer**
- `react` **19.2.3 or newer**
- `react-native` and `react-native-safe-area-context` (already part of a standard Expo Router project)

### Expo Config Plugin (Optional)

Add the config plugin to your `app.json` to automatically enable iPad / tablet multitasking support (`ios.supportsTablet: true`) in native builds:

```json
{
  "expo": {
    "plugins": ["expo-split-view"]
  }
}
```

## How It Works

```text
+-----------------------------------------------------------------------------------+
| TABLET VIEW (width >= 768)                                                        |
| +------------------------------------+------------------------------------------+ |
| | LEFT PANE (MasterList - width: 320)| RIGHT PANE (<Stack /> navigation)        | |
| |                                    |                                          | |
| | [Item A] (Active) --------------> | Shows: app/items/[id]                    | |
| | [Item B]                           | (or placeholder if no item is selected)  | |
| | [Item C]                           |                                          | |
| +------------------------------------+------------------------------------------+ |
+-----------------------------------------------------------------------------------+

+-----------------------------------------------------------------------------------+
| MOBILE VIEW (width < 768)                                                         |
| +-------------------------------------------------------------------------------+ |
| | MasterList stays mounted in background (display: 'none', width: 0).           | |
| | The <Stack /> occupies 100% of the screen:                                    | |
| |                                                                               | |
| | 1. Stack Root (index.tsx)     ==>  Renders MasterList full-screen             | |
| | 2. Tap item                   ==>  navigate('/items/[id]')                    | |
| | 3. Detail screen ([id].tsx)   ==>  <SplitView.Detail> provides safe back      | |
| +-------------------------------------------------------------------------------+ |
+-----------------------------------------------------------------------------------+
```

### Tablet Layout (`width >= tabletBreakpoint`, default 768)

The breakpoint is the `tabletBreakpoint` prop of `<SplitView>`. It is configured only there: `<SplitView.Placeholder>`, `useSplitView()`, and `useDetailScreenBack()` all follow it automatically. Components re-render only when the window width crosses the breakpoint, not on every resize tick.

On tablets or desktop viewports, `<SplitView>` divides the screen horizontally:
- The **left pane** renders your master list with a fixed or customized width (default `320dp`).
- The **right pane** renders an Expo Router `<Stack />` displaying detail screens or a placeholder when no item has been chosen.
- Navigation via `navigate(href)` uses `router.replace` so selecting different master items does not create an endless navigation history inside the right pane.

### Mobile Layout (`width < tabletBreakpoint`)
On phones:
- The left pane is hidden (`display: 'none'`, `width: 0`), keeping all component state and scroll position intact in memory.
- The `<Stack />` expands to take up 100% of the screen.
- At the root `index.tsx`, `<SplitView.Placeholder>` renders the master list full-screen.
- When an item is tapped, `navigate(href)` calls `router.push`, pushing the detail screen natively onto the mobile stack.

::: tip Avoid the duplicate master list on phones
Because the hidden left pane stays mounted, your master list is mounted twice on phones (hidden in the left pane, and full-screen by `<SplitView.Placeholder>`), so its effects and data fetching run twice. If that matters, pass `unmountMasterOnPhone` to `<SplitView>` to unmount the hidden copy. The trade-off is that the sidebar copy's state (scroll position, search text) is lost when the layout crosses the breakpoint. See [Mounting behavior on phones](/api/reference#mounting-behavior-on-phones).
:::

### Reload and direct URLs <Badge type="tip" text="New in 0.0.5-rc.1" />

On web, Expo Router rebuilds navigation state from the URL alone. A reload or a
direct link therefore has no in-app history, and the native headers have nothing
to go back to. Two things keep back navigation working:

1. **Anchors (recommended).** Export `anchor` from the layout that renders the
   split view (and from any nested stack layout you add) so Expo Router recreates
   the missing routes on reload. Older Expo Router versions call it
   `initialRouteName`.

   ```tsx
   // app/items/_layout.tsx — the layout that renders <SplitView>
   export const unstable_settings = { anchor: 'index' };
   ```

2. **Module fallbacks.** Without anchors, the module derives a logical parent from
   the real URL (route groups stripped, params resolved). The sidebar back button,
   the detail header and the phone placeholder use it when the stack has no
   history. The phone placeholder pops a parent navigator's history when that
   exists, and only then uses the fallback. Pass `fallbackRoute` to `<SplitView>`
   when the host's parent cannot be inferred, and use the `fallbackRoute` option of
   `useDetailScreenBack` for sub-pages whose parent is not simply the previous URL
   segment.

See [Reload and direct URLs](/api/reference#reload-and-direct-urls) in the API
reference for the exact behavior.