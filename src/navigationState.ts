import { useCallback, useRef, useSyncExternalStore } from 'react';

export interface NavigatorRouteLike {
    readonly name: string;
    readonly state?: NavigatorStateLike | undefined;
}

export interface NavigatorStateLike {
    readonly type?: string | undefined;
    readonly index?: number | undefined;
    readonly routes?: ReadonlyArray<NavigatorRouteLike> | undefined;
}

/**
 * Minimal navigation surface used here. Declared with method syntax so expo-router's
 * generic `addListener` stays assignable without depending on @react-navigation/native.
 */
export interface NavigationStateSource {
    getState(): unknown;
    addListener(type: 'state' | 'focus', listener: () => void): () => void;
}

/** Narrows an unknown navigator state without copying it. */
export function toNavigatorState(state: unknown): NavigatorStateLike | undefined {
    return state && typeof state === 'object' ? (state as NavigatorStateLike) : undefined;
}

/**
 * Whether the state belongs to a stack navigator.
 * Expo Router 58's tree state can omit `type`, so a missing type is treated as a stack.
 */
export function isStackNavigatorState(state: unknown): boolean {
    const s = toNavigatorState(state);
    return !!s?.routes && (!s.type || s.type === 'stack');
}

/**
 * Whether this navigator is a stack with something to pop.
 *
 * Deliberately not `navigation.canGoBack()`: that also reports parent history, which after a
 * reload with anchors is true while the pane stack is still at its root.
 */
export function hasStackHistory(state: unknown): boolean {
    const s = toNavigatorState(state);
    return isStackNavigatorState(s) && (s?.index ?? 0) > 0;
}

export interface NavigatorStackState {
    /** `hasStackHistory(navigation.getState())` — this navigator only. */
    readonly canGoBack: boolean;
    /** `routes[index ?? 0]?.name ?? ''` — `''` when there is no state or no routes. */
    readonly focusedRouteName: string;
}

const EMPTY: NavigatorStackState = { canGoBack: false, focusedRouteName: '' };

export function readNavigatorStackState(state: unknown): NavigatorStackState {
    const s = toNavigatorState(state);
    return {
        canGoBack: hasStackHistory(s),
        focusedRouteName: s?.routes?.[s.index ?? 0]?.name ?? '',
    };
}

export type StackBackAction = 'pop' | 'fallback' | 'none';

export interface StackBackOptions {
    /** Overrides the default pane-only `hasStackHistory(state)` check. */
    hasHistory?: boolean | undefined;
    /** Whether a fallback target exists to navigate to. */
    hasFallback: boolean;
}

/**
 * Pure back decision. Call sites own the actions, so their semantics stay distinct.
 */
export function resolveStackBack(state: unknown, options: StackBackOptions): StackBackAction {
    const hasHistory = options.hasHistory ?? hasStackHistory(state);
    if (hasHistory) return 'pop';
    return options.hasFallback ? 'fallback' : 'none';
}

/**
 * Internal. One store per consumer (2 listeners: `state` + `focus`).
 *
 * The snapshot is cached in a ref and only replaced when one of the two derived fields
 * changes, so the store never re-renders the caller for navigation events that leave
 * `canGoBack` / `focusedRouteName` untouched.
 */
export function useNavigatorStackState(navigation: NavigationStateSource): NavigatorStackState {
    const cache = useRef<NavigatorStackState>(EMPTY);

    const getSnapshot = useCallback(() => {
        const next = readNavigatorStackState(navigation.getState());
        const prev = cache.current;
        if (
            prev.canGoBack === next.canGoBack &&
            prev.focusedRouteName === next.focusedRouteName
        ) {
            return prev;
        }
        cache.current = next;
        return next;
    }, [navigation]);

    const subscribe = useCallback(
        (notify: () => void) => {
            const offState = navigation.addListener('state', notify);
            const offFocus = navigation.addListener('focus', notify);
            return () => {
                offState();
                offFocus();
            };
        },
        [navigation]
    );

    return useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
}
