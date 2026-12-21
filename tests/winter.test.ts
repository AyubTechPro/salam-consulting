import { describe, expect, it } from 'vitest';
import { isWinterEditionActive } from '@/lib/winter';

describe('New Year 2027 Winter Edition Auto-Expiration', () => {
  it('is active throughout December and up to January 15 inclusive', () => {
    expect(isWinterEditionActive(new Date(2026, 11, 1), undefined)).toBe(true);
    expect(isWinterEditionActive(new Date(2026, 11, 21), undefined)).toBe(true);
    expect(isWinterEditionActive(new Date(2027, 0, 1), undefined)).toBe(true);
    expect(isWinterEditionActive(new Date(2027, 0, 15), undefined)).toBe(true);
  });

  it('auto-expires on January 16 and remains inactive off-season', () => {
    expect(isWinterEditionActive(new Date(2027, 0, 16), undefined)).toBe(false);
    expect(isWinterEditionActive(new Date(2027, 5, 10), undefined)).toBe(false);
    expect(isWinterEditionActive(new Date(2026, 10, 30), undefined)).toBe(false);
  });

  it('respects NEXT_PUBLIC_WINTER_THEME explicit overrides', () => {
    expect(isWinterEditionActive(new Date(2026, 11, 25), 'false')).toBe(false);
    expect(isWinterEditionActive(new Date(2027, 6, 1), 'true')).toBe(true);
  });
});
