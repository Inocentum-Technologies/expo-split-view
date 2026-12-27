import { MAX_MASTER_LIST_RATIO } from './constants';

/** Rounds to whole dp and keeps the value inside `[min, max]` (`max` never drops below `min`). */
export function clampWidth(value: number, min: number, max: number): number {
    return Math.round(Math.min(Math.max(value, min), Math.max(min, max)));
}

export interface ResolvePaneWidthOptions {
    /** When false the hook reports `widthProp` untouched. */
    enabled: boolean;
    /** Width coming from props, used when `enabled` is false. */
    widthProp: number;
    minWidth: number;
    maxWidth: number;
    windowWidth: number;
}

/**
 * Internal. Single source of truth for the pane width, used by both the render path and the
 * gesture handlers so they can never disagree.
 *
 * The pane never takes more than `MAX_MASTER_LIST_RATIO` of the window, whatever
 * `maxWidth` says, so the detail pane always stays usable.
 */
export function resolvePaneWidth(value: number, options: ResolvePaneWidthOptions): number {
    const { enabled, widthProp, minWidth, maxWidth, windowWidth } = options;
    if (!enabled) return widthProp;
    const cap = Math.min(maxWidth, windowWidth * MAX_MASTER_LIST_RATIO);
    return clampWidth(value, minWidth, cap);
}
