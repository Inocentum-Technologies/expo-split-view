import type { Href, NativeStackNavigationOptions } from 'expo-router';
import type { ReactNode } from 'react';
import type {
    ColorValue,
    GestureResponderHandlers,
    StyleProp,
    TextStyle,
    ViewStyle,
} from 'react-native';

export interface SplitViewLeftHeaderValueProps {
    /** True when the screen hosting the split view has a previous screen to return to. */
    canGoBack: boolean;
    /** Pops the screen hosting the split view. Never pops right-pane screens. */
    goBack: () => void;
}

/** State passed to a function-style `resizeHandle` so a custom handle can react to dragging. */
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

export interface SplitViewProps {
    /**
     * The master list component or element to render.
     * On tablet screens, this is visible in the left pane.
     * On phone screens, this stays mounted but is hidden with zero width,
     * allowing the Stack to natively manage the full-screen view
     * (unless `unmountMasterOnPhone` is set).
     */
    masterList: ReactNode;
    /**
     * Custom children to render in the right pane instead of the default `<Stack />`.
     */
    children?: ReactNode;
    /**
     * Width of the master pane on tablet in dp. Defaults to `masterListDefaultWidth` (320).
     *
     * With `resizable`, this is the *starting* width and acts as the place to feed back a
     * persisted value: when the prop value changes (for example after an async storage read)
     * the pane adopts it. Dragging does not require you to update this prop.
     */
    masterListWidth?: number;
    /**
     * Width in dp the pane returns to on `reset()` and on a double tap of the resize handle.
     * Defaults to 320. Useful when `masterListWidth` carries a persisted, user-chosen value.
     */
    masterListDefaultWidth?: number;
    /**
     * When `true`, the user can drag a handle on the boundary between the panes to change
     * the master pane width (tablet layouts only). Defaults to `false`.
     */
    resizable?: boolean;
    /**
     * Smallest width in dp the user can drag the master pane to. Defaults to 240.
     * Only used with `resizable`.
     */
    masterListMinWidth?: number;
    /**
     * Largest width in dp the user can drag the master pane to. Defaults to 480.
     * The pane is additionally capped to 60% of the window width so the detail pane stays usable.
     * Only used with `resizable`.
     */
    masterListMaxWidth?: number;
    /**
     * Custom visual for the resize handle. Replaces the built-in line + grip; gestures,
     * hit area and accessibility are still handled by `SplitView`.
     *
     * Pass any element (an `<Image>`, an SVG, a `<View>`, ...) or a function that receives the
     * live state, e.g. to highlight the handle while dragging:
     *
     * ```tsx
     * resizeHandle={({ isResizing }) => <MyGrip active={isResizing} />}
     * ```
     *
     * The content is purely visual (it never receives touches) and is centered on the
     * pane boundary within `resizeHandleHitWidth`.
     */
    resizeHandle?: ReactNode | ((state: SplitViewResizeHandleState) => ReactNode);
    /**
     * Width in dp of the touch target of the handle, centered on the pane boundary
     * (it overlaps both panes by half its width each). Defaults to 24.
     */
    resizeHandleHitWidth?: number;
    /**
     * Style override for the handle's touch target (for example `{ backgroundColor: '#0001' }`
     * to see it while designing).
     */
    resizeHandleStyle?: StyleProp<ViewStyle>;
    /**
     * Whether a double tap on the handle restores `masterListDefaultWidth`. Defaults to `true`.
     */
    resetWidthOnDoubleTap?: boolean;
    /**
     * Called once when the user starts dragging the handle, with the width at the start.
     */
    onMasterListResizeStart?: (width: number) => void;
    /**
     * Called whenever the pane width changes (continuously while dragging, and for
     * `setWidth` / `reset`), with the new width in whole dp. Fires only when the value changes.
     * Do not persist from here unless you debounce: use `onMasterListResizeEnd` instead.
     */
    onMasterListResize?: (width: number) => void;
    /**
     * Called when a resize is complete: when the user lifts their finger, and after a
     * programmatic `setWidth` / `reset` that changed the width. This is the callback to use
     * for persisting the width.
     */
    onMasterListResizeEnd?: (width: number) => void;
    /**
     * When `true`, the left pane (master list and left header) is unmounted on phone
     * screens instead of being kept mounted but hidden.
     *
     * By default the master list is mounted twice on phones: once hidden in the left pane
     * and once by `<SplitView.Placeholder>` inside the stack, so its effects, subscriptions
     * and data fetching run twice. Enabling this removes the hidden copy.
     *
     * Trade-off: state held by the sidebar copy of the master list (scroll position,
     * search text, etc.) is lost when the layout crosses the tablet breakpoint
     * (for example on rotation or window resize), because the pane remounts when it
     * becomes visible again.
     *
     * Defaults to `false` (previous behavior).
     */
    unmountMasterOnPhone?: boolean;
    /**
     * Minimum screen width (in points) for tablet layout. Defaults to 768.
     *
     * This is the only place the breakpoint is configured: `SplitView.Placeholder`,
     * `useSplitView` and `useDetailScreenBack` rendered inside this `SplitView` read it
     * automatically. (Outside a `SplitView` they fall back to 768.)
     */
    tabletBreakpoint?: number;
    /**
     * Where the left sidebar back button (and the phone placeholder) go when the
     * hosting screen has no previous route, for example after a browser reload or
     * a direct URL load.
     *
     * Defaults to the inferred parent of the host layout. When the host is the app
     * root there is no parent, so no back button is shown.
     */
    fallbackRoute?: Href;
    /**
     * Style override for the outermost container view.
     */
    containerStyle?: StyleProp<ViewStyle>;
    /**
     * Custom master (left) pane style.
     */
    masterStyle?: StyleProp<ViewStyle>;
    /**
     * Custom detail (right) pane style.
     */
    detailStyle?: StyleProp<ViewStyle>;
    /**
     * Screen options for the auto-rendered `<Stack />` when `children` is not provided.
     * They are merged over the built-in defaults (`headerShown: true` and the
     * `unstable_nativeProps.headerConfig` inset flags); your values take precedence.
     */
    stackScreenOptions?: NativeStackNavigationOptions;
    /**
     * Which safe-area edges `SplitView` should consume via `SafeAreaView`.
     *
     * - `'left'`   – clears the camera cutout in landscape (shifts the master pane right). ✅ default
     * - `'right'`  – clears the trailing cutout / rounded corner in landscape. ✅ default
     * - `'bottom'` – clears the home indicator / Android navigation bar. ✅ default
     * - `'top'`    – clears the status bar / Dynamic Island. ⚠️ **NOT included by default.**
     *
     * `'top'` is intentionally excluded from the default because `expo-router`'s `<Stack>`
     * already calls `useSafeAreaInsets()` internally to position its header below the status bar.
     * Including `'top'` here would cause the status-bar height to be applied **twice**,
     * creating a large blank gap above every screen header.
     *
     * Only add `'top'` if you are using `headerShown: false` on **all** screens and are
     * managing the header yourself, or if `SplitView` is not wrapping a `<Stack>`.
     *
     * Pass an empty array `[]` to opt out entirely when a parent already handles all edges.
     */
    safeAreaEdges?: ('top' | 'left' | 'right' | 'bottom')[];
    /**
     * Left pane header.
     * - `false` (default): no header.
     * - `true`: built-in header with a back button.
     * - function: render your own header; `goBack` is already bound to the correct navigator.
     */
    leftHeader?: boolean | ((ctx: SplitViewLeftHeaderValueProps) => ReactNode);
    /** Title text for the built-in left sidebar header. */
    leftHeaderTitle?: string;
    /** Custom back icon renderer for the built-in left sidebar header. */
    renderBackIcon?: () => ReactNode;
    /**
     * Height in dp of the left sidebar header (excluding safe-area top inset).
     * Defaults to 50 on iPad (44 on iPhone portrait, 32 in landscape), and 64 on Android tablets (56 on Android phones).
     */
    leftHeaderHeight?: number;
    /** Tint color for the built-in left sidebar header back icon. */
    leftHeaderBackIconColor?: ColorValue;
    /**
     * Title alignment for the built-in sidebar header.
     * Defaults to 'center' on iOS, and 'left' on Android and Web.
     */
    leftHeaderTitleAlign?: 'left' | 'center';
    /**
     * Style override for the built-in sidebar header title.
     */
    leftHeaderTitleStyle?: StyleProp<TextStyle>;
    /**
     * Style override for the built-in sidebar header container.
     */
    leftHeaderStyle?: StyleProp<ViewStyle>;
}

export interface SplitViewPlaceholderProps {
    /**
     * The master list component or element to render on phone screens.
     */
    masterList: ReactNode;
    /**
     * Optional custom placeholder element to render on tablet screens before an item is selected.
     */
    placeholder?: ReactNode;
    /**
     * Text for the default placeholder on tablet screens.
     * Defaults to 'Select an item from the left pane'.
     */
    placeholderText?: string;
    /**
     * Style override for the tablet placeholder container.
     */
    placeholderContainerStyle?: StyleProp<ViewStyle>;
    /**
     * Style override for the placeholder text.
     */
    placeholderTextStyle?: StyleProp<TextStyle>;
    /**
     * Extra native-stack screen options for the placeholder shown in the right pane
     * on tablets, like `stackScreenOptions` on `<SplitView>`. They are merged over the
     * built-in options, so values you pass take precedence (`headerTitle`,
     * `headerStyle`, `headerRight`, …).
     *
     * Only applies to the tablet placeholder; the phone master-list screen is left
     * untouched.
     */
    placeholderStackOptions?: NativeStackNavigationOptions;
    /**
     * Hide the stack header above the placeholder in the right pane on tablets.
     * Defaults to `false`.
     *
     * Shorthand for `placeholderStackOptions={{ headerShown: false }}`; when both
     * are set, `placeholderStackOptions` wins. The phone master-list header is left
     * untouched so back navigation stays available.
     */
    hidePlaceholderHeader?: boolean;
}

export interface UseDetailScreenBackOptions {
    /**
     * Route to navigate back to when there is no previous route in this stack.
     * If omitted, it resolves to the parent of `usePathname()` (route groups stripped,
     * dynamic params resolved). Search params are not preserved.
     */
    fallbackRoute?: Href;
    /**
     * Optional screen title to set on the header.
     */
    title?: string;
    /**
     * Text label next to back chevron on iOS (defaults to "Back"). Pass empty string `""` or `null` to hide.
     */
    backTitle?: string | null;
    /**
     * Whether to automatically inject the custom header back button when needed. Defaults to true.
     */
    showHeaderButton?: boolean;
    /**
     * Custom tint color for the back button, chevron, and title text.
     * Defaults to black in light mode and white in dark mode.
     */
    tintColor?: ColorValue;
    /**
     * Name of the master list route to search for in navigation history. Defaults to 'index'.
     */
    masterRouteName?: string;
    /**
     * Custom predicate to determine whether a route name corresponds to the master list.
     */
    isMasterRoute?: (routeName: string) => boolean;
    /**
     * Optional custom fallback action called instead of `router.dismissTo(targetFallback)`.
     * Useful for custom navigators, bottom sheets, or custom modal dismissals.
     */
    onFallback?: () => void;
    /**
     * Whether to disable edge-swipe back gesture handling. Defaults to false.
     */
    disableEdgeSwipeGesture?: boolean;
    /**
     * Custom back icon renderer. Defaults to platform-adaptive back icon.
     */
    renderBackIcon?: (props: { color?: ColorValue }) => ReactNode;
}

export interface UseDetailBackResult {
    /**
     * Whether the custom back handling is active: this stack has no previous route, but the
     * screen has a logical parent (reload / direct URL). Applies to phone and tablet.
     */
    showCustomBack: boolean;
    /**
     * Phone-only alias of `showCustomBack`. Kept for backwards compatibility.
     */
    showCustomMobileBack: boolean;
    /**
     * Function that executes the safe back action.
     */
    handleBack: () => void;
    /**
     * Touch handlers to attach to your root container: `<View {...panHandlers}>`.
     */
    panHandlers: GestureResponderHandlers;
    /**
     * Whether the current screen is in tablet layout.
     */
    isTablet: boolean;
    /**
     * Whether the master list route is present in the stack's navigation history.
     * Dynamic routes such as `[id]/index` are not treated as the master list. This no
     * longer gates the back handling; use `showCustomBack`.
     */
    hasIndexInHistory: boolean;
    /**
     * Whether the current screen is on a tablet and at the root of the navigation stack
     * (i.e. the detail was opened via router.replace and there is nothing to pop).
     * Back is intercepted in this state to return to the placeholder/fallback instead of exiting the app.
     */
    isTabletAtRoot: boolean;
}

export interface SplitViewDetailProps {
    children: ReactNode;
    /**
     * Optional custom container style.
     */
    style?: StyleProp<ViewStyle>;
    /**
     * Optional configuration options for the back button and gesture handler.
     */
    backOptions?: UseDetailScreenBackOptions;
}

export interface UseSplitViewResult {
    /**
     * Whether the current screen is in tablet mode.
     */
    isTablet: boolean;
    /**
     * Current screen width in dp.
     */
    width: number;
    /**
     * Navigates to a detail route:
     * - On tablet: keeps the placeholder as the pane root, replaces the current first-level
     *   detail with `href`, and dismisses any subpage above it. If the pane was opened
     *   directly on a detail/subpage, that stack is dropped first so Back never returns to
     *   the previously viewed item's screens.
     * - On phone: calls `router.push(href)` to push onto the stack natively.
     */
    navigate: (href: Href) => void;
}

export interface UseSplitViewResizeResult {
    /** Whether the enclosing `<SplitView>` has `resizable` enabled. */
    resizable: boolean;
    /** Current master pane width in dp. Updates live while dragging. */
    width: number;
    /** Configured lower bound in dp. */
    minWidth: number;
    /** Configured upper bound in dp. */
    maxWidth: number;
    /** True while the user is dragging the handle. */
    isResizing: boolean;
    /**
     * Sets the master pane width programmatically. The value is clamped to the allowed range
     * and fires `onMasterListResize` and `onMasterListResizeEnd` if it changed.
     * No-op when `resizable` is false.
     */
    setWidth: (width: number) => void;
    /** Restores `masterListDefaultWidth`. Same callbacks as `setWidth`. */
    reset: () => void;
}