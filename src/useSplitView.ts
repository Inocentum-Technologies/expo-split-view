import { type Href, useNavigation, usePathname, useRouter } from 'expo-router';
import { useCallback, useContext, useMemo } from 'react';
import { useWindowDimensions } from 'react-native';
import { SplitViewLocationContext } from './SplitViewLocationContext';
import { useIsTablet } from './SplitViewBreakpointContext';
import { getHostBasePath, matchesRouteName } from './navigation';
import { isStackNavigatorState, toNavigatorState } from './navigationState';
import type { UseSplitViewResult } from './types';

/** The placeholder is the layout's index screen. */
function isPaneRootRoute(routeName: string | undefined): boolean {
    return matchesRouteName(routeName, 'index');
}

export function useSplitView(): UseSplitViewResult {
    const router = useRouter();
    const navigation = useNavigation();
    const pathname = usePathname();
    const location = useContext(SplitViewLocationContext);
    // Public and live: consumers lay out from it, so it re-renders on every resize tick.
    const { width } = useWindowDimensions();
    // The breakpoint is configured once, on the parent <SplitView>.
    const isTablet = useIsTablet();

    const navigate = useCallback(
        (href: Href) => {
            if (!isTablet) {
                router.push(href);
                return;
            }

            // Read inside the callback so the state is never stale.
            const state = toNavigatorState(navigation.getState());
            const pane = toNavigatorState(
                location === 'sidebar'
                    ? state?.routes?.[state.index ?? 0]?.state // pane Stack, child of the hosting route
                    : state // already inside the pane
            );
            const paneRoutes = pane?.routes;

            // Pane not mounted yet, or not a stack: push never destroys history.
            if (!paneRoutes || !isStackNavigatorState(pane)) {
                router.push(href);
                return;
            }

            const depth = paneRoutes.length - 1; // screens above the pane root (index / placeholder)
            const paneRootIsPlaceholder = isPaneRootRoute(paneRoutes[0]?.name);

            if (depth === 0 && paneRootIsPlaceholder) {
                // Normal case: the pane shows the placeholder. Push so Back returns to it.
                const outerState =
                    location === 'sidebar'
                        ? state
                        : toNavigatorState(navigation.getParent()?.getState());
                const focusedRoute = outerState?.routes?.[outerState.index ?? 0];
                const atHostBase = getHostBasePath(pathname, focusedRoute?.name) === pathname;
                if (atHostBase) {
                    router.push(href);
                    return;
                }
            }

            if (!paneRootIsPlaceholder) {
                // The pane root is a directly loaded detail/subpage, not the placeholder.
                // Drop the whole stack so the new item does not inherit that history.
                if (depth > 0) router.dismiss(depth);
                router.replace(href);
                return;
            }

            // Keep the placeholder at the root, replace the first-level detail with the new
            // item, and drop any sub-page above it.
            // The pane is the deepest focused navigator, so these act on it, not the outer stack.
            if (depth >= 2) router.dismiss(depth - 1);
            router.replace(href);
        },
        [isTablet, router, navigation, location, pathname]
    );

    // Stable reference between renders so consumers can safely use the result in dependency arrays.
    return useMemo(() => ({ isTablet, width, navigate }), [isTablet, width, navigate]);
}
