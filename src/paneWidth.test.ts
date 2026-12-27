import { describe, expect, it } from 'vitest';
import { clampWidth, resolvePaneWidth } from './paneWidth';

const base = { enabled: true, widthProp: 999, minWidth: 240, maxWidth: 480, windowWidth: 1000 };

describe('clampWidth', () => {
    it('keeps a value inside the range', () => {
        expect(clampWidth(320, 240, 480)).toBe(320);
    });

    it('clamps to both bounds', () => {
        expect(clampWidth(100, 240, 480)).toBe(240);
        expect(clampWidth(900, 240, 480)).toBe(480);
    });

    it('rounds to whole dp', () => {
        expect(clampWidth(320.4, 240, 480)).toBe(320);
        expect(clampWidth(320.6, 240, 480)).toBe(321);
    });

    it('never lets the upper bound drop below the lower bound', () => {
        expect(clampWidth(400, 240, 100)).toBe(240);
    });
});

describe('resolvePaneWidth', () => {
    it('returns the prop untouched when resizing is disabled', () => {
        expect(resolvePaneWidth(123, { ...base, enabled: false })).toBe(999);
    });

    it('clamps to the configured bounds', () => {
        expect(resolvePaneWidth(100, base)).toBe(240);
        expect(resolvePaneWidth(900, base)).toBe(480);
    });

    it('caps the pane to 60% of the window when that is narrower than maxWidth', () => {
        // 600 * 0.6 = 360, which is below maxWidth 480.
        expect(resolvePaneWidth(480, { ...base, windowWidth: 600 })).toBe(360);
    });

    it('uses maxWidth when the window is wide enough', () => {
        expect(resolvePaneWidth(480, { ...base, windowWidth: 2000 })).toBe(480);
    });

    it('keeps the minimum reachable in a very narrow window', () => {
        // 300 * 0.6 = 180, below minWidth 240: the minimum wins.
        expect(resolvePaneWidth(180, { ...base, windowWidth: 300 })).toBe(240);
    });

    it('rounds the capped value to whole dp', () => {
        // 700 * 0.6 = 420.00000000000006 before rounding.
        expect(resolvePaneWidth(480, { ...base, windowWidth: 700 })).toBe(420);
    });
});
