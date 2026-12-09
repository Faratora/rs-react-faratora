import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { useLocalStorage } from './useLocalStorage';

describe('useLocalStorage', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('returns initialValue when storage is empty and persists updates', () => {
    const { result } = renderHook(() => useLocalStorage<string[]>('test-key', ['a']));
    expect(result.current[0]).toEqual(['a']);

    act(() => {
      result.current[1]((prev) => [...prev, 'b']);
    });

    expect(result.current[0]).toEqual(['a', 'b']);
    expect(JSON.parse(window.localStorage.getItem('test-key') ?? '[]')).toEqual(['a', 'b']);
  });

  it('reads existing JSON and falls back on malformed JSON', () => {
    window.localStorage.setItem('valid', JSON.stringify({ count: 42 }));
    const { result: validResult } = renderHook(() => useLocalStorage('valid', { count: 0 }));
    expect(validResult.current[0]).toEqual({ count: 42 });

    window.localStorage.setItem('broken', '{not-valid-json');
    const { result: brokenResult } = renderHook(() => useLocalStorage('broken', 'fallback'));
    expect(brokenResult.current[0]).toBe('fallback');
  });
});
