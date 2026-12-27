import { type Href, useNavigation, usePathname, useRouter } from 'expo-router';
import { useCallback, useMemo } from 'react';
import { getHostBasePath, getParentHref } from './navigation';
import { resolveStackBack, useNavigatorStackState } from './navigationState';

interface SplitViewHostBack {
    /** True when the host can leave: the outer stack has history, or a fallback parent exists. */
    canGoBack: boolean;
    /** Pops the host when possible, otherwise navigates to the resolved fallback. */
    goBack: () => void;
    /** Resolved fallback for the hosting screen. `null` when the host is the app root. */
    fallbackRoute: Href | null;
}

/**
 * Back state for the screen hosting a `<SplitView>`.
 *
 * On web, a reload rebuilds navigation state from the URL alone, so the outer stack
 * may have no history even though the host is not the app root. In that case the
 * sidebar back button targets the host's logical parent.
 */
export function useSplitViewHostBack(fallbackRoute?: Href): SplitViewHostBack {
    const navigation = useNavigation();
    const router = useRouter();
    const pathname = usePathname();

    const { canGoBack: hasHistory, focusedRouteName: hostRouteName } =
        useNavigatorStackState(navigation);

    const inferredFallback = useMemo(
        () => getParentHref(getHostBasePath(pathname, hostRouteName)),
        [pathname, hostRouteName]
    );
    const resolvedFallback = fallbackRoute ?? inferredFallback;

    const goBack = useCallback(() => {
        // Read at call time so the handler never acts on a stale state.
        const action = resolveStackBack(navigation.getState(), {
            hasFallback: resolvedFallback !== null,
        });
        if (action === 'pop') {
            navigation.goBack();
        } else if (action === 'fallback' && resolvedFallback) {
            router.dismissTo(resolvedFallback);
        }
    }, [navigation, router, resolvedFallback]);

    return useMemo(
        () => ({
            canGoBack: hasHistory || resolvedFallback !== null,
            goBack,
            fallbackRoute: resolvedFallback,
        }),
        [hasHistory, resolvedFallback, goBack]
    );
}
