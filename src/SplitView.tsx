import { Stack, useTheme, type NativeStackNavigationOptions } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StyleSheet, View, type ColorValue } from 'react-native';
import type { SplitViewProps, SplitViewResizeHandleState, UseSplitViewResizeResult } from './types';
import { SplitViewLocationContext } from './SplitViewLocationContext';
import { useCallback, useMemo } from 'react';
import { SplitViewSidebarHeader } from './SplitViewSidebarHeader';
import { SplitViewLeftHeaderContext } from './SplitViewLeftHeaderContext';
import { SplitViewFallbackContext } from './SplitViewFallbackContext';
import { useSplitViewHostBack } from './useSplitViewHostBack';
import { SplitViewBreakpointContext, useIsWideWindow } from './SplitViewBreakpointContext';
import { SplitViewResizeContext } from './SplitViewResizeContext';
import { SplitViewResizeHandle } from './SplitViewResizeHandle';
import { useMasterListResize } from './useMasterListResize';
import {
    DEFAULT_MASTER_LIST_MAX_WIDTH,
    DEFAULT_MASTER_LIST_MIN_WIDTH,
    DEFAULT_MASTER_LIST_WIDTH,
    DEFAULT_RESIZE_HANDLE_HIT_WIDTH,
    DEFAULT_TABLET_BREAKPOINT,
    MAX_MASTER_LIST_RATIO,
} from './constants';

// Stable default references so they are not re-created on every render.
const DEFAULT_STACK_SCREEN_OPTIONS: NativeStackNavigationOptions = {
    headerShown: true,
    unstable_nativeProps: {
        headerConfig: {
            disableLeftInsetApplication: true,
            disableRightInsetApplication: true,
            disableBottomInsetApplication: true,
        },
    },
};
const DEFAULT_SAFE_AREA_EDGES: NonNullable<SplitViewProps['safeAreaEdges']> = ['left', 'right', 'bottom'];
// The pane is also capped to a share of the window so the detail pane stays usable.
const MAX_PANE_WIDTH_PERCENT = `${MAX_MASTER_LIST_RATIO * 100}%` as const;

export function SplitView({
    masterList,
    children,
    masterListDefaultWidth = DEFAULT_MASTER_LIST_WIDTH,
    masterListWidth = masterListDefaultWidth,
    unmountMasterOnPhone = false,
    tabletBreakpoint = DEFAULT_TABLET_BREAKPOINT,
    containerStyle,
    masterStyle,
    detailStyle,
    stackScreenOptions = DEFAULT_STACK_SCREEN_OPTIONS,
    safeAreaEdges = DEFAULT_SAFE_AREA_EDGES,
    leftHeader = false,
    leftHeaderTitle,
    renderBackIcon,
    leftHeaderHeight,
    leftHeaderBackIconColor,
    leftHeaderTitleAlign,
    leftHeaderTitleStyle,
    leftHeaderStyle,
    resizable = false,
    masterListMinWidth = DEFAULT_MASTER_LIST_MIN_WIDTH,
    masterListMaxWidth = DEFAULT_MASTER_LIST_MAX_WIDTH,
    resizeHandle,
    resizeHandleHitWidth = DEFAULT_RESIZE_HANDLE_HIT_WIDTH,
    resizeHandleStyle,
    resetWidthOnDoubleTap = true,
    onMasterListResizeStart,
    onMasterListResize,
    onMasterListResizeEnd,
    fallbackRoute,
}: SplitViewProps) {
    const theme = useTheme();
    // Re-renders only when the window width crosses the breakpoint, not on every resize tick.
    const isTablet = useIsWideWindow(tabletBreakpoint);

    // By default the left pane stays mounted (hidden) on phones to preserve its state.
    // With `unmountMasterOnPhone` it is removed entirely, so the master list is only
    // mounted once (by SplitView.Placeholder inside the stack).
    const showLeftPane = isTablet || !unmountMasterOnPhone;

    // Owns the pane width. The width survives phone <-> tablet transitions because the
    // state lives here, not in the (possibly unmounted) left pane.
    const resize = useMasterListResize({
        enabled: resizable,
        width: masterListWidth,
        defaultWidth: masterListDefaultWidth,
        minWidth: masterListMinWidth,
        maxWidth: masterListMaxWidth,
        resetOnDoubleTap: resetWidthOnDoubleTap,
        onResizeStart: onMasterListResizeStart,
        onResize: onMasterListResize,
        onResizeEnd: onMasterListResizeEnd,
    });
    const leftPaneWidth = resize.width;
    const isResizing = resize.isResizing && isTablet;
    const { setWidth: setPaneWidth, reset: resetPaneWidth } = resize;

    const resizeContextValue = useMemo<UseSplitViewResizeResult>(
        () => ({
            resizable,
            width: leftPaneWidth,
            minWidth: masterListMinWidth,
            maxWidth: masterListMaxWidth,
            isResizing,
            setWidth: setPaneWidth,
            reset: resetPaneWidth,
        }),
        [resizable, leftPaneWidth, masterListMinWidth, masterListMaxWidth, isResizing, setPaneWidth, resetPaneWidth]
    );

    const handleState = useMemo<SplitViewResizeHandleState>(
        () => ({
            width: leftPaneWidth,
            minWidth: masterListMinWidth,
            maxWidth: masterListMaxWidth,
            isResizing,
        }),
        [leftPaneWidth, masterListMinWidth, masterListMaxWidth, isResizing]
    );

    const nudgeWidth = useCallback(
        (delta: number) => setPaneWidth(leftPaneWidth + delta),
        [setPaneWidth, leftPaneWidth]
    );

    // Fill all safe-area padding gutters (status-bar strip, camera-cutout gap,
    // home-indicator strip) with the theme background so they never show a
    // jarring white/default colour in dark mode.
    const gutterBg = (theme?.colors?.background ?? '#ffffff') as ColorValue;

    // Back state for the screen hosting this SplitView. When the outer stack has no
    // history (reload / direct URL), this falls back to the host's logical parent.
    const {
        canGoBack,
        goBack,
        fallbackRoute: resolvedFallbackRoute,
    } = useSplitViewHostBack(fallbackRoute);

    // after canGoBack and goBack are defined
    const leftHeaderValue = useMemo(() => ({ canGoBack, goBack }), [canGoBack, goBack]);

    const resolvedStackScreenOptions = useMemo(() => {
        // Nothing custom passed: reuse the constant instead of building a merged copy.
        if (stackScreenOptions === DEFAULT_STACK_SCREEN_OPTIONS) return DEFAULT_STACK_SCREEN_OPTIONS;
        return {
            ...DEFAULT_STACK_SCREEN_OPTIONS,
            ...stackScreenOptions,
            unstable_nativeProps: {
                ...DEFAULT_STACK_SCREEN_OPTIONS.unstable_nativeProps,
                ...stackScreenOptions.unstable_nativeProps,
                headerConfig: {
                    ...DEFAULT_STACK_SCREEN_OPTIONS.unstable_nativeProps?.headerConfig,
                    ...stackScreenOptions.unstable_nativeProps?.headerConfig,
                },
            },
        };
    }, [stackScreenOptions]);

    const customHandle =
        typeof resizeHandle === 'function' ? resizeHandle(handleState) : resizeHandle;

    return (
        // SafeAreaView applies the correct platform insets for the requested edges
        // automatically — no manual useSafeAreaInsets math required.
        // Developers can limit which edges are consumed via the safeAreaEdges prop
        // (e.g. ['left', 'right'] when a parent already handles top/bottom).
        <SafeAreaView
            edges={safeAreaEdges}
            style={[styles.container, { backgroundColor: gutterBg }, containerStyle]}
        >
            {/*
                The breakpoint context wraps BOTH panes so SplitView.Placeholder, useSplitView
                and useDetailScreenBack (rendered inside the stack) inherit `tabletBreakpoint`
                without it being passed again.
            */}
            <SplitViewBreakpointContext.Provider value={tabletBreakpoint}>
                {/* Lets any descendant read the live pane width via `useSplitViewResize()`. */}
                <SplitViewResizeContext.Provider value={resizeContextValue}>
                    {/*
                        Back state is provided to BOTH panes. On phones the master list is rendered
                        by SplitView.Placeholder inside the detail pane, so wrapping only the left
                        pane would make useCustomLeftHeader() a no-op there.
                    */}
                    <SplitViewLeftHeaderContext.Provider value={leftHeaderValue}>
                        {/*
                            The Master pane stays mounted at all times to preserve component states
                            (unless `unmountMasterOnPhone` is set).
                            On tablet, it sits on the left with the current (resizable) width.
                            On phone, it is hidden with display: 'none' and width: 0.
                            SafeAreaView's left-edge inset pushes the entire row, so the left
                            pane naturally starts after the camera cutout — no width math needed.
                        */}
                        {showLeftPane && (
                            <View
                                style={[
                                    styles.leftPane,
                                    {
                                        borderColor: (theme?.colors?.border ?? '#e0e0e0') as ColorValue,
                                        backgroundColor: (theme?.colors?.card ?? '#ffffff') as ColorValue,
                                        width: leftPaneWidth,
                                    },
                                    resizable && { maxWidth: MAX_PANE_WIDTH_PERCENT },
                                    !isTablet && styles.hiddenPane,
                                    masterStyle,
                                ]}
                            >
                                <SplitViewLocationContext.Provider value="sidebar">
                                    {leftHeader === true && (
                                        <SplitViewSidebarHeader
                                            title={leftHeaderTitle}
                                            renderBackIcon={renderBackIcon}
                                            backIconColor={leftHeaderBackIconColor}
                                            height={leftHeaderHeight}
                                            canGoBack={canGoBack}
                                            onBack={goBack}
                                            titleAlign={leftHeaderTitleAlign}
                                            titleStyle={leftHeaderTitleStyle}
                                            headerStyle={leftHeaderStyle}
                                        />
                                    )}
                                    {typeof leftHeader === 'function' && leftHeader({ canGoBack, goBack })}
                                    {masterList}
                                </SplitViewLocationContext.Provider>
                            </View>
                        )}

                        {/*
                            Drag handle on the pane boundary. Only on tablet layouts, where both panes
                            are visible. It takes no layout space and floats above both panes.
                        */}
                        {resizable && isTablet && (
                            <SplitViewResizeHandle
                                state={handleState}
                                hitWidth={resizeHandleHitWidth}
                                panHandlers={resize.panHandlers}
                                content={customHandle}
                                style={resizeHandleStyle}
                                onNudge={nudgeWidth}
                            />
                        )}

                        {/*
                            The Detail pane holds the active screens.
                            When rotating, the stack stays mounted so user inputs and scroll states persist.
                        */}
                        <View
                            style={[
                                styles.rightPane,
                                { backgroundColor: (theme?.colors?.background ?? '#ffffff') as ColorValue },
                                detailStyle,
                            ]}
                        >
                            {/* Shares the host fallback with the phone placeholder. */}
                            <SplitViewFallbackContext.Provider value={resolvedFallbackRoute}>
                                {children ?? <Stack screenOptions={resolvedStackScreenOptions} />}
                            </SplitViewFallbackContext.Provider>
                        </View>
                    </SplitViewLeftHeaderContext.Provider>
                </SplitViewResizeContext.Provider>
            </SplitViewBreakpointContext.Provider>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        flexDirection: 'row',
    },
    leftPane: {
        borderRightWidth: 1,
        borderColor: '#e0e0e0',
        backgroundColor: '#fff',
    },
    rightPane: {
        flex: 1,
    },
    hiddenPane: {
        display: 'none',
        width: 0,
    },
});