import { describe, expect, it } from 'vitest';
import {
    hasStackHistory,
    isStackNavigatorState,
    readNavigatorStackState,
    resolveStackBack,
    toNavigatorState,
} from './navigationState';

const stackState = (index: number | undefined, names = ['index', 'detail']) => ({
    type: 'stack',
    index,
    routes: names.map((name) => ({ name })),
});

describe('toNavigatorState', () => {
    it('rejects anything that is not an object', () => {
        expect(toNavigatorState(undefined)).toBeUndefined();
        expect(toNavigatorState(null)).toBeUndefined();
        expect(toNavigatorState('stack')).toBeUndefined();
        expect(toNavigatorState(0)).toBeUndefined();
    });

    it('passes objects through untouched', () => {
        const state = stackState(0);
        expect(toNavigatorState(state)).toBe(state);
    });
});

describe('isStackNavigatorState', () => {
    it('requires routes', () => {
        expect(isStackNavigatorState({ type: 'stack', index: 1 })).toBe(false);
        expect(isStackNavigatorState(undefined)).toBe(false);
    });

    it('accepts a stack type', () => {
        expect(isStackNavigatorState(stackState(0))).toBe(true);
    });

    it("treats a missing type as a stack, because Expo Router 58's tree state can omit it", () => {
        expect(isStackNavigatorState({ index: 0, routes: [{ name: 'index' }] })).toBe(true);
    });

    it('rejects other navigator types', () => {
        expect(isStackNavigatorState({ type: 'tab', index: 1, routes: [{ name: 'a' }] })).toBe(false);
    });
});

describe('hasStackHistory', () => {
    it('is false at the root of a stack', () => {
        expect(hasStackHistory(stackState(0))).toBe(false);
    });

    it('is true once something was pushed', () => {
        expect(hasStackHistory(stackState(1))).toBe(true);
    });

    it('is false without an index', () => {
        expect(hasStackHistory(stackState(undefined))).toBe(false);
    });

    it('is false for a non-stack navigator', () => {
        expect(hasStackHistory({ type: 'tab', index: 1, routes: [{ name: 'a' }] })).toBe(false);
    });

    it('is false without routes', () => {
        expect(hasStackHistory({ type: 'stack', index: 1 })).toBe(false);
        expect(hasStackHistory(undefined)).toBe(false);
    });
});

describe('readNavigatorStackState', () => {
    it('reports pane-only history and the focused route name', () => {
        expect(readNavigatorStackState(stackState(1))).toEqual({
            canGoBack: true,
            focusedRouteName: 'detail',
        });
    });

    it('falls back to an empty route name when there is no state', () => {
        expect(readNavigatorStackState(undefined)).toEqual({
            canGoBack: false,
            focusedRouteName: '',
        });
        expect(readNavigatorStackState({ type: 'stack' })).toEqual({
            canGoBack: false,
            focusedRouteName: '',
        });
    });

    it('reads index 0 when the index is missing', () => {
        expect(readNavigatorStackState(stackState(undefined)).focusedRouteName).toBe('index');
    });
});

describe('resolveStackBack', () => {
    it('pops when the pane stack has history', () => {
        expect(resolveStackBack(stackState(1), { hasFallback: true })).toBe('pop');
    });

    it('falls back when the pane stack is at its root and a fallback exists', () => {
        expect(resolveStackBack(stackState(0), { hasFallback: true })).toBe('fallback');
    });

    it('does nothing when there is no history and no fallback', () => {
        expect(resolveStackBack(stackState(0), { hasFallback: false })).toBe('none');
    });

    it('honours a parent-inclusive history override', () => {
        // The phone placeholder passes navigation.canGoBack(): parent history counts.
        expect(resolveStackBack(stackState(0), { hasHistory: true, hasFallback: false })).toBe('pop');
        expect(resolveStackBack(stackState(1), { hasHistory: false, hasFallback: true })).toBe(
            'fallback'
        );
    });
});
