# Changelog

All notable changes to `expo-split-view`, newest first. Releases are published on [npm](https://www.npmjs.com/package/expo-split-view).

## 0.1.1

### 🚀 What's New

#### 📱 Expo SDK 59 support
- `expo-split-view` now works with Expo SDK 59 (beta).
- **Peer ranges:** `expo` and `expo-router` `>=56.0.0 <60.0.0`, `react-native` `>=0.85.3 <0.90.0`. SDK 56, 57 and 58 keep working, and there are no API or behavior changes.
- Verified against `expo` 59.0.7, `expo-router` 59.0.7, `react-native` 0.89.1 and `react` 19.3.0.

### 📖 Documentation
- Updated the supported version ranges in the bundled AI agent skill.

## 0.1.0

Nothing changes on screen in this release.

### 🚀 What's New

#### 🧹 Smaller public API
- `useDetailScreenBack()` no longer returns `hasIndexInHistory` or `showCustomMobileBack`. Neither gated the back handling; `showCustomBack` already covers phones and tablets.
- The `masterRouteName` and `isMasterRoute` options of `useDetailScreenBack()` were removed. They only fed `hasIndexInHistory`.
- The `SplitViewPlaceholder` and `SplitViewDetail` named exports were removed. Use `<SplitView.Placeholder>` and `<SplitView.Detail>`.
- The `SplitViewLeftHeaderContext` export was removed. Use `useCustomLeftHeader()`.
- See [Migrate to v0.1.0+](/guide/migration) for the full list and replacements.

#### ↔️ Pane width reporting
- With `resizable`, the width reported by `useSplitViewResize()` and the `onMasterListResize*` callbacks is now always capped to 60% of the window, including right after the window shrinks. The pane itself was already capped, so nothing moves on screen.

### 🐛 Fixes

#### 🧭 Sidebar back button after regaining focus
- The sidebar back button and its fallback target now refresh when a screen regains focus, not only when navigation state changes. Previously they could show a stale state until the next navigation.

### 📖 Documentation
- Updated the [API reference](/api/reference), [Migrate to v0.1.0+](/guide/migration), and the AI agent skill for the removed members.

## 0.0.6-rc.2

### 🐛 Fixes

#### 📱 Phone back button
- On phones, the placeholder now decides whether to inject its back button from the pane stack's **own** history instead of `navigation.canGoBack()`, which also reports parent history. A parent that can go back but renders no header back target — a Tabs navigator, for example — previously suppressed the button and left the master list with no way back.
- The injected button pops real history first (`router.back()`) when a parent navigator can go back, and only then falls back to `router.dismissTo(fallbackRoute)`. Previously it always navigated to the fallback target.

#### 🧭 `useCustomLeftHeader()` on phones
- The left-header context now wraps both panes, so `useCustomLeftHeader()` also works for the master list that `<SplitView.Placeholder>` renders on phones. Previously it returned the default `{ canGoBack: false, goBack: () => {} }` there, because the provider only wrapped the left pane.

### 📖 Documentation
- Updated the `useCustomLeftHeader()` and phone-placeholder back behavior in the [API reference](/api/reference#splitview-placeholder), the [customization guide](/guide/customization#custom-header-in-master-list-usecustomleftheader), and the AI agent skill.

## 0.0.6-rc.1

### 🚀 What's New

#### 🗂️ Placeholder screen options
- `<SplitView.Placeholder>` now accepts `placeholderStackOptions` (`NativeStackNavigationOptions`) to configure the native-stack screen it renders in the right pane on tablets, the placeholder counterpart of `stackScreenOptions` on `<SplitView>`. Your values are merged over the built-in ones, so `headerTitle`, `headerStyle`, `headerRight`, and friends take precedence.
- New `hidePlaceholderHeader` prop (`false` by default) hides the header above the placeholder. It is shorthand for <span v-pre>`placeholderStackOptions={{ headerShown: false }}`</span>; when both are set, `placeholderStackOptions` wins.
- Both props are scoped to the tablet placeholder. The phone master-list screen is left untouched, so its layout and back navigation do not change.
- See the [API reference](/api/reference#splitview-placeholder) and [Placeholder Screen Options](/guide/customization#placeholder-screen-options).

#### 🤖 AI agent integration skill
- A new `expo-split-view-integration` skill ships in `skills/` (and in the npm tarball), so an AI agent can add the module to an existing Expo Router app: version preflight, the supported routing shapes, the core four-file contract, the rules that break layouts, and a symptom-to-fix troubleshooting guide.
- Install it with `npx skills add Inocentum-Technologies/expo-split-view --skill expo-split-view-integration`, adding `--global` to make it available to every project. See the [README](https://github.com/Inocentum-Technologies/expo-split-view#ai-agent-skill).

### 📖 Documentation

- Documented `placeholderStackOptions` and `hidePlaceholderHeader` in the [API reference](/api/reference#splitview-placeholder) and the [customization guide](/guide/customization#placeholder-screen-options), and the AI agent skill in the README.

## 0.0.5-rc.1

### 🚀 What's New

#### ↔️ Resizable master pane
- New opt-in `resizable` prop on `<SplitView>` (default `false`, so existing apps behave exactly as before). On tablet layouts a drag handle sits on the boundary between the panes and lets the user change the master pane width.
- **Limits:** `masterListMinWidth` (default `240`) and `masterListMaxWidth` (default `480`). The pane is additionally capped to 60% of the window so the detail pane stays usable.
- **Listeners:** `onMasterListResizeStart`, `onMasterListResize` (live, while dragging) and `onMasterListResizeEnd` (when the user lets go). Use `onMasterListResizeEnd` to persist the width.
- **Restoring a saved width:** pass it as `masterListWidth`. The pane adopts the new value whenever the prop changes, so an async storage read works. `masterListDefaultWidth` (default `320`) is what reset returns to.
- **Custom handle:** `resizeHandle` accepts any element (an `<Image>`, an SVG, a `<View>`) or a function receiving `{ width, minWidth, maxWidth, isResizing }`. `resizeHandleHitWidth` and `resizeHandleStyle` control the touch target.
- **Double tap to reset:** a double tap on the handle restores `masterListDefaultWidth` (turn off with `resetWidthOnDoubleTap={false}`).
- **`useSplitViewResize()`:** new hook returning `{ resizable, width, minWidth, maxWidth, isResizing, setWidth, reset }` for any component inside a `<SplitView>`.
- Also works with RTL layouts and web mouse dragging, and exposes accessibility increment / decrement actions on the handle.
- See [Resizable master pane](/guide/customization#resizable-master-pane) and the [API reference](/api/reference#resizable-master-pane).

#### 🔙 Back navigation after reload and direct URLs
- On web, a reload or direct URL load has no in-app history. The sidebar back button, the detail header and the phone placeholder derive a **logical parent** from the real URL (`usePathname()`, so route groups are stripped and dynamic params resolved) and navigate there.
- New `<SplitView fallbackRoute>` prop overrides the inferred parent for the sidebar and phone placeholder. The default is the host layout's parent; a root host shows no button.
- `useDetailScreenBack()` injects its header back button on **tablets** as well as phones whenever the pane stack has no previous route but a logical parent exists. A new `showCustomBack` result field exposes the combined condition; `showCustomMobileBack` remains as the phone-only alias.
- The injected button follows the navigation theme and matches the native header's left inset. An anchor (`unstable_settings.anchor`) suppresses it, since the native button is then present.
- Fallback navigation uses `router.dismissTo()`, which pops when the target is in history and otherwise navigates to it, keeping browser history coherent.
- Master-list detection ignores route groups and never mistakes dynamic routes such as `[id]/index` for the index screen.
- On tablet, selecting a master-list item after a reload or direct URL load replaces the loaded pane stack, so Back returns to the placeholder rather than the previously viewed detail.
- Docs recommend `unstable_settings = { anchor: 'index' }` (or `initialRouteName` on older Expo Router versions) on the layout that renders the split view as the most robust option. See [Reload and direct URLs](/api/reference#reload-and-direct-urls).

### 🔄 Behavior notes

- `useCustomLeftHeader().canGoBack` is also `true` when the host has a logical parent fallback (reload / direct URL), and `goBack()` navigates there when there is no outer history.

## 0.0.4-rc.1

::: warning Breaking change
`tabletBreakpoint` is now configured only on `<SplitView>`. See [Upgrading](#upgrading) below or [Migrate to v0.0.4+](/guide/migration-0-0-4).
:::

### ⚠️ Breaking Changes

#### Single source of truth for `tabletBreakpoint`
The tablet breakpoint is now set once, on `<SplitView>`. `<SplitView.Placeholder>`, `useSplitView()`, and `useDetailScreenBack()` read it automatically, so the layout, the placeholder, the hooks, and back handling can no longer disagree about what counts as a tablet.

**Removed:**
- The `tabletBreakpoint` prop of `<SplitView.Placeholder>`.
- The `breakpoint` argument of `useSplitView(breakpoint?)`, which is now `useSplitView()`.
- The `tabletBreakpoint` option of `useDetailScreenBack()` (and of `backOptions` on `<SplitView.Detail>`).

Outside a `<SplitView>`, the hooks and the placeholder fall back to the default `768`. TypeScript reports every leftover usage; in plain JavaScript the old values are silently ignored. Apps that never customized the breakpoint are not affected.

### 🚀 What's New

#### 📱 Opt-in `unmountMasterOnPhone`
- New `<SplitView>` prop (default `false`, so existing apps behave exactly as before).
- By default the master list is mounted **twice** on phones: once hidden in the left pane and once full-screen by `<SplitView.Placeholder>`, so its effects, subscriptions, and data fetching run twice. With `unmountMasterOnPhone`, the hidden left pane (including `leftHeader`) is not rendered below the breakpoint, so the master list is mounted once.
- Trade-off: state held by the sidebar copy of the master list (scroll position, search text) is lost when the layout crosses the breakpoint, because the pane remounts fresh when it returns.
- See [Mounting behavior on phones](/api/reference#mounting-behavior-on-phones).

#### 🧱 Smarter `stackScreenOptions`
- Your `stackScreenOptions` are now merged over the built-in defaults, so you only pass what you want to change. Top-level options merge shallowly; `unstable_nativeProps` and its `headerConfig` merge one level deeper.
- The defaults now also include native header inset flags (`unstable_nativeProps.headerConfig`: `disableLeftInsetApplication`, `disableRightInsetApplication`, `disableBottomInsetApplication`), since `<SplitView>` already handles those insets through `safeAreaEdges`.
- See [Stack screen option defaults](/api/reference#stack-screen-option-defaults).

#### 📐 Refined sidebar header sizing
The built-in sidebar header (`leftHeader={true}`) now adapts to the window as well as the platform. A window counts as tablet-sized when its smaller side is at least `600dp`.

| Platform | Default height |
| :--- | :--- |
| iOS: iPad or tablet-sized window | `50` |
| iOS: iPhone, portrait | `44` |
| iOS: iPhone, landscape | `32` |
| Android / Web: tablet-sized window | `64` |
| Android / Web: phone-sized window | `56` (previously `64`) |

Set `leftHeaderHeight` to override. See [Default sidebar header height](/api/reference#default-sidebar-header-height).

### ⚡ Performance

- **Fewer re-renders on resize:** `<SplitView>`, `<SplitView.Placeholder>`, and `useDetailScreenBack()` now re-render only when the window width crosses the breakpoint, not on every resize tick. This matters most for web window drags, iPad Stage Manager, and foldables.
- **`<SplitView>` no longer re-renders on every route change.** The outer back state is read through a subscription and only triggers a render when `canGoBack` actually flips.
- **`useDetailScreenBack()` re-renders only when needed:** it re-renders when the layout crosses the breakpoint or when its navigation-derived values change, not on every navigation `state` or `focus` event.
- **Stable handlers:** an inline `onFallback` no longer rebuilds the back handler, the edge-swipe `PanResponder`, the header options, and the hardware-back subscription on every render.
- **Memoized results:** `useSplitView()` and `useDetailScreenBack()` return memoized objects, so they are safe to use in dependency arrays.
- **Stable defaults:** default `stackScreenOptions`, `safeAreaEdges`, and the placeholder's header options are module-level constants instead of new objects on every render.
- **`<BackIcon />`** is wrapped in `React.memo` and its style is memoized.

### 🛠️ Improvements & Refactoring

- **Sidebar header:** `renderBackIcon` is now called only when the back button is actually visible. The duplicated back button was extracted into one internal component.
- **Web:** fixed the `pointerEvents` prop deprecation warning in the sidebar header by moving it into `style`.
- **RTL:** the `<BackIcon />` mirror flip is now a static style, applied only in RTL layouts.
- **Internal:** the default breakpoint and the breakpoint context live in internal modules that are not part of the public exports.
- **JSDoc:** updated `stackScreenOptions` and `leftHeaderHeight`, and fixed the `index.ts` usage example to use `masterList`.

### 📦 Packaging

- `react` is now declared as a `>=18` peer dependency (required by `useSyncExternalStore`).
- `@expo/config-plugins` is now listed in `peerDependencies` (still optional via `peerDependenciesMeta`), so package managers no longer warn about a meta entry without a peer.
- Added `"sideEffects": false` so bundlers can tree-shake unused exports.
- `prepublishOnly` now runs the typecheck, so a broken build cannot be published.
- `expo`, `expo-router`, `react`, `react-native`, and `react-native-safe-area-context` were added as `devDependencies` so `npm run typecheck` works in CI. `isolatedModules` is enabled in `tsconfig.json`.

### 📖 Documentation

- New [Migrate to v0.0.4+](/guide/migration-0-0-4) guide and this changelog page.
- Updated the [API reference](/api/reference), [Getting Started](/guide/getting-started), [Customization](/guide/customization), and [Example](/guide/example) pages with `tabletBreakpoint`, `unmountMasterOnPhone`, `stackScreenOptions` defaults, the new header heights, and `isTabletAtRoot`.
- Documented that `renderBackIcon` and `isMasterRoute` should be defined outside the component or wrapped in `useCallback`.

### 🔄 Upgrading

```tsx
// Before
<SplitView masterList={<MasterList />} tabletBreakpoint={900} />
<SplitView.Placeholder masterList={<MasterList />} tabletBreakpoint={900} />
const { isTablet } = useSplitView(900);
useDetailScreenBack({ tabletBreakpoint: 900 });

// After
<SplitView masterList={<MasterList />} tabletBreakpoint={900} />
<SplitView.Placeholder masterList={<MasterList />} />
const { isTablet } = useSplitView();
useDetailScreenBack();
```

Search your project for `tabletBreakpoint`, `useSplitView(`, and `backOptions` to find leftovers. If you relied on the previous fixed sidebar header heights, set `leftHeaderHeight` explicitly.

## 0.0.3-rc.2

### 🚀 What's New

#### 📱 Native Platform-Adaptive Sidebar Header
- **Dynamic Platform Height**: The left sidebar header (`leftHeader={true}`) now automatically matches native platform navigation stack specifications:
  - **iPad**: `50dp`
  - **iPhone**: `44dp`
  - **Android & Web (Material 3)**: `64dp`
  - Integrated safe-area top inset padding (`height + insets.top`).
- **Platform Title Alignment**: The title now defaults to `'center'` on iOS and `'left'` on Android and Web, conforming to native platform header conventions.
- **New Header Styling Props**:
  - `leftHeaderTitleAlign`: Control title alignment (`'left' | 'center'`).
  - `leftHeaderTitleStyle`: Custom `TextStyle` overrides for the header title.
  - `leftHeaderStyle`: Custom `ViewStyle` overrides for the header container.
  - `leftHeaderBackIconColor`: Now typed as `ColorValue` (supporting dynamic colors and `PlatformColor`).

#### 📦 New Example: Nested Split View App (`example-split-view-nested`)
- Added a full demo application showcasing how to nest `<SplitView>` inside an outer Expo Router stack (`Dashboard → Employees`):
  - Demonstrates left sidebar header integration and safe outer back navigation.
  - Demonstrates multi-page right-pane stack flows (`/employees/[id]` → `/employees/leave`).
  - Demonstrates bottom sheet integration in master-detail flows.
  - Added runnable root shortcut: `npm run example:nested`.

### 🛠️ Improvements & Refactoring

- **Encapsulated Internal Header Component**: Kept `SplitViewSidebarHeader` and its internal props scoped to the component rather than leaking internal implementation types into public root exports.
- **TypeScript Interface Standardization**: Standardized prop definitions to TypeScript `interface` declarations.
- **JSDoc & Docstring Fixes**: Corrected documentation for `leftHeader` default value (`false`).

### 📖 Documentation

- Updated `docs/api/reference.md` and `docs/guide/customization.md` with:
  - Details on the new platform-adaptive sizing defaults and title alignment.
  - Code examples for `leftHeaderTitleAlign`, `leftHeaderTitleStyle`, and `leftHeaderStyle`.
  - Comprehensive comparison between root and nested layout patterns.

## 0.0.3-rc.1

### 🚀 Features & Enhancements

- **Custom Left Pane Headers**: Added `useCustomLeftHeader` and `SplitViewLeftHeaderContext`, allowing custom master list components to access navigation controls (`canGoBack`, `goBack`).
- **Exported `BackIcon`**: Exported the platform-adaptive `BackIcon` component directly from the root package.
- **Placeholder Header Fix**: Configured `SplitViewPlaceholder` to hide default left back buttons when displayed on tablets.

### 🛠️ Improvements & Refactor

- **Back Button Tint Color**: Simplified back button tint color handling across `useDetailScreenBack` and `SplitViewSidebarHeader`.
- **CI / Release Workflow**: Streamlined the automated GitHub Release and npm publish workflow.

### 📖 Documentation & Assets

- Updated `README.md` layout with demo GIF, badges, and quick-start links.
- Added API reference guides and examples for custom sidebar headers in VitePress docs.

## 0.0.2-beta

### 🚀 Features & Enhancements

- **`BackIcon` Component**: Added the platform-adaptive `BackIcon` component for back buttons.

### 🐛 Bug Fixes

- **Nested Screen Navigation**: Fixed navigation handling for nested screens.
- **TypeScript Types**: Fixed type definitions.

### 🛠️ Improvements & Refactor

- **Simplified Codebase**: Cleaned up and simplified the internal code.

### 📖 Documentation

- Updated the documentation.

## 0.0.1-beta

### Initial Beta Version

**Supports:** Android, iOS, Web, and Expo Go.

**What it does:**
- Mobile / small screens: behaves like a normal stack with full-screen navigation.
- Tablet / desktop / landscape: splits the screen into left (master) and right (detail) panes using Expo Router.
- Preserves state when rotating or resizing, with no unmounting and no lost form inputs.
- Smart navigation helper (`useSplitView`): uses `router.replace` on tablets to avoid history stacking in the right pane and `router.push` on phones so native back works.
- Handles mobile back: header back button, Android hardware back, and edge-swipe gestures.
- Works on Android, iOS, and Web, including Expo Go with zero native dependencies.
- Optional config plugin for iPad multitasking in native builds.