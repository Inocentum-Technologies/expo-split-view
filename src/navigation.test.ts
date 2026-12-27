import { describe, expect, it } from 'vitest';
import { getHostBasePath, getParentHref, matchesRouteName } from './navigation';

describe('getParentHref', () => {
    it('drops the last segment', () => {
        expect(getParentHref('/a/b/c')).toBe('/a/b');
        expect(getParentHref('/a/b')).toBe('/a');
    });

    it('returns the root for a single segment', () => {
        expect(getParentHref('/a')).toBe('/');
    });

    it('has no parent at the root', () => {
        expect(getParentHref('/')).toBeNull();
    });
});

describe('matchesRouteName', () => {
    it('matches the exact target', () => {
        expect(matchesRouteName('index', 'index')).toBe(true);
    });

    it('ignores route groups', () => {
        expect(matchesRouteName('(home)/index', 'index')).toBe(true);
    });

    it('never matches a dynamic segment', () => {
        expect(matchesRouteName('[id]/index', 'index')).toBe(false);
        expect(matchesRouteName('(home)/[id]', 'index')).toBe(false);
    });

    it('rejects a different last segment', () => {
        expect(matchesRouteName('(home)/subpage', 'index')).toBe(false);
    });

    it('rejects a missing route name', () => {
        expect(matchesRouteName(undefined, 'index')).toBe(false);
        expect(matchesRouteName('', 'index')).toBe(false);
    });

    it('ignores a query or hash', () => {
        expect(matchesRouteName('index?x=1', 'index')).toBe(true);
    });
});

describe('getHostBasePath', () => {
    it('takes as many leading segments as the host route contributes', () => {
        expect(getHostBasePath('/employees/42', 'employees')).toBe('/employees');
        expect(getHostBasePath('/employees/42/leave', 'employees')).toBe('/employees');
    });

    it('counts a route group as zero segments', () => {
        expect(getHostBasePath('/subpage', '(home)')).toBe('/');
    });

    it('ignores a trailing index in the host route name', () => {
        expect(getHostBasePath('/a/b', 'a/index')).toBe('/a');
    });

    it('returns the root without a host route name', () => {
        expect(getHostBasePath('/a/b', undefined)).toBe('/');
    });
});
