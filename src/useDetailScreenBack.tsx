import {
    type Href,
    useFocusEffect,
    useNavigation,
    usePathname,
    useRouter,
} from 'expo-router';
import {
    useCallback,
    useLayoutEffect,
    useMemo,
    useRef,
} from 'react';
import { BackHandler, PanResponder } from 'react-native';
import type { UseDetailScreenBackOptions, UseDetailBackResult } from './types';
import { HeaderBackButton } from './HeaderBackButton';
import { useIsTablet } from './SplitViewBreakpointContext';
import { getParentHref } from './navigation';
import { resolveStackBack, useNavigatorStackState } from './navigationState';

/**
 * Custom hook to handle back navigation and gestures in master-detail split layouts.
 *
 * Works flexibly across bottom tabs, top tabs, stacks, drawers, and bottom sheets.
 * Solves the edge case where `router.replace` is used in Tablet UI, and subsequent rotation
 * or transition to Mobile View leaves the stack without a master list route in its history,
 * which normally causes back presses to bounce to another tab, exit the navigator, or do nothing.
 */
export function useDetailScreenBack(
    options: UseDetailScreenBackOptions = {}
): UseDetailBackResult {
    const {
        fallbackRoute,
        title,
        backTitle = 'Back',
        showHeaderButton = true,
        renderBackIcon,
        tintColor,
        onFallback,
        disableEdgeSwipeGesture = false,
    } = options;

    const router = useRouter();
    const navigation = useNavigation();
    // The real URL: route groups stripped and dynamic params resolved, unlike useSegments().
    const pathname = usePathname();
    // The breakpoint is configured once, on the parent <SplitView>.
    // Re-renders only when the window width crosses it, not on every resize tick.
    const isTablet = useIsTablet();

    // `onFallback` is only invoked from event handlers, never during render, so the latest
    // value can live in a ref. This keeps `handleBack` stable even when the consumer passes
    // an inline function (which would otherwise rebuild the PanResponder, re-run the
    // header `setOptions` effect and re-subscribe BackHandler on every render).
    const onFallbackRef = useRef(onFallback);
    useLayoutEffect(() => {
        onFallbackRef.current = onFallback;
    });

    // Infer the parent from the resolved pathname (e.g. dropping the active child segment).
    const { defaultFallback, hasLogicalParent } = useMemo(() => {
        const parent = getParentHref(pathname);
        return { defaultFallback: parent ?? ('/' as Href), hasLogicalParent: parent !== null };
    }, [pathname]);

    const targetFallback = fallbackRoute ?? defaultFallback;

    // Only this navigator's stack matters. `navigation.canGoBack()` would also report
    // parent history, which after a reload with anchors is true while the pane stack is
    // still at its root and the native header shows no back arrow.
    const { canGoBack } = useNavigatorStackState(navigation);

    // Intervene whenever this stack has nothing to pop but the screen has a logical
    // parent: reload / direct URL, on phone and tablet alike.
    const showCustomBack = hasLogicalParent && !canGoBack;

    // On tablet, router.replace() is used to swap detail screens, so the placeholder is no longer
    // in history. When the user presses back at the root of a detail screen, the native stack has
    // nothing to pop and would exit the app. Intercept to return to the placeholder/fallback.
    const isTabletAtRoot = isTablet && !canGoBack;

    // The left-edge swipe is a phone affordance; on tablet the pane is always visible.
    const showPhoneEdgeSwipe = showCustomBack && !isTablet;

    const handleBack = useCallback(() => {
        if (resolveStackBack(navigation.getState(), { hasFallback: true }) === 'pop') {
            router.back();
        } else if (onFallbackRef.current) {
            onFallbackRef.current();
        } else {
            router.dismissTo(targetFallback);
        }
    }, [navigation, router, targetFallback]);

    // 1. Header Back Button
    useLayoutEffect(() => {
        if (!showHeaderButton) return;

        navigation.setOptions({
            ...(title !== undefined ? { title } : {}),
            // When native history exists, keep the default native back behavior.
            headerBackVisible: !showCustomBack,
            headerLeft: showCustomBack
                ? () => (
                    <HeaderBackButton
                        onPress={handleBack}
                        tintColor={tintColor}
                        backTitle={backTitle}
                        renderBackIcon={renderBackIcon}
                    />
                )
                : undefined,
        });
    }, [
        navigation,
        showHeaderButton,
        title,
        showCustomBack,
        tintColor,
        backTitle,
        handleBack,
        renderBackIcon,
    ]);

    // 2. Android Hardware Back Button & System Back Gesture
    useFocusEffect(
        useCallback(() => {
            // Intercept back when the custom back is active, OR when on tablet at the stack
            // root (detail was opened via router.replace so there is nothing native to pop).
            if (!showCustomBack && !isTabletAtRoot) return;

            const onHardwareBack = () => {
                handleBack();
                return true;
            };

            const subscription = BackHandler.addEventListener(
                'hardwareBackPress',
                onHardwareBack
            );
            return () => subscription.remove();
        }, [showCustomBack, isTabletAtRoot, handleBack])
    );

    // 3. Mobile Edge-Swipe Back Gesture
    const panResponder = useMemo(
        () =>
            PanResponder.create({
                onStartShouldSetPanResponder: () => false,
                onMoveShouldSetPanResponder: (evt, gestureState) => {
                    if (!showPhoneEdgeSwipe || disableEdgeSwipeGesture) return false;
                    // Only intercept gestures beginning near the left edge (< 45px)
                    const isNearLeftEdge = evt.nativeEvent.pageX < 45;
                    // Must be a rightward drag that is predominantly horizontal
                    const isSwipingRight =
                        gestureState.dx > 15 &&
                        Math.abs(gestureState.dx) > Math.abs(gestureState.dy) * 1.5;
                    return isNearLeftEdge && isSwipingRight;
                },
                onPanResponderRelease: (_, gestureState) => {
                    if (disableEdgeSwipeGesture) return;
                    if (gestureState.dx > 50 || (gestureState.dx > 20 && gestureState.vx > 0.3)) {
                        handleBack();
                    }
                },
            }),
        [showPhoneEdgeSwipe, disableEdgeSwipeGesture, handleBack]
    );

    const { panHandlers } = panResponder;

    // Stable reference between renders so consumers can safely use the result in dependency arrays.
    return useMemo(
        () => ({
            showCustomBack,
            handleBack,
            panHandlers,
            isTablet,
            isTabletAtRoot,
        }),
        [showCustomBack, handleBack, panHandlers, isTablet, isTabletAtRoot]
    );
}
