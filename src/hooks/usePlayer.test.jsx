// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { usePlayer } from './usePlayer';

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

const tick = (ms) => act(() => vi.advanceTimersByTime(ms));

describe('usePlayer', () => {
  it('starts paused on step 0', () => {
    const { result } = renderHook(() => usePlayer(5));
    expect(result.current.index).toBe(0);
    expect(result.current.isPlaying).toBe(false);
    expect(result.current.loop).toBe(false);
  });

  it('next and prev stay inside the range', () => {
    const { result } = renderHook(() => usePlayer(3));
    act(() => result.current.prev());
    expect(result.current.index).toBe(0);
    for (let i = 0; i < 5; i++) act(() => result.current.next());
    expect(result.current.index).toBe(2);
  });

  it('seek jumps and clamps, and pauses', () => {
    const { result } = renderHook(() => usePlayer(10));
    act(() => result.current.togglePlay());
    act(() => result.current.seek(7));
    expect(result.current.index).toBe(7);
    expect(result.current.isPlaying).toBe(false);
    act(() => result.current.seek(99));
    expect(result.current.index).toBe(9);
    act(() => result.current.seek(-4));
    expect(result.current.index).toBe(0);
  });

  it('plays one step per delay and stops on the last step', () => {
    const { result } = renderHook(() => usePlayer(4, 100));
    act(() => result.current.togglePlay());
    expect(result.current.isPlaying).toBe(true);

    tick(100);
    expect(result.current.index).toBe(1);
    tick(100);
    expect(result.current.index).toBe(2);
    tick(100);
    expect(result.current.index).toBe(3);
    expect(result.current.isPlaying).toBe(false);

    tick(1000);
    expect(result.current.index).toBe(3);
  });

  it('pressing play on the last step starts again from step 0', () => {
    const { result } = renderHook(() => usePlayer(3, 100));
    act(() => result.current.seek(2));
    act(() => result.current.togglePlay());
    expect(result.current.index).toBe(0);
    expect(result.current.isPlaying).toBe(true);
  });

  it('pause stops further steps', () => {
    const { result } = renderHook(() => usePlayer(10, 100));
    act(() => result.current.togglePlay());
    tick(100);
    act(() => result.current.togglePlay());
    const stopped = result.current.index;
    tick(1000);
    expect(result.current.index).toBe(stopped);
  });

  it('changing the delay changes the pace', () => {
    const { result } = renderHook(() => usePlayer(20, 500));
    act(() => result.current.setDelay(50));
    act(() => result.current.togglePlay());
    for (let i = 0; i < 5; i++) tick(50); // React re-schedules the timer after each render
    expect(result.current.index).toBe(5);

    // At the old 500 ms pace the same 250 ms would not have moved a single step
    const slow = renderHook(() => usePlayer(20, 500));
    act(() => slow.result.current.togglePlay());
    for (let i = 0; i < 5; i++) tick(50);
    expect(slow.result.current.index).toBe(0);
  });

  it('loop wraps back to step 0 instead of stopping', () => {
    const { result } = renderHook(() => usePlayer(3, 100));
    act(() => result.current.setLoop(true));
    act(() => result.current.togglePlay());
    tick(100);
    tick(100);
    expect(result.current.index).toBe(2);
    expect(result.current.isPlaying).toBe(true);
    tick(100);
    expect(result.current.index).toBe(0);
    expect(result.current.isPlaying).toBe(true);
  });

  it('turning loop off lets playback end normally', () => {
    const { result } = renderHook(() => usePlayer(3, 100));
    act(() => result.current.setLoop(true));
    act(() => result.current.togglePlay());
    tick(300);
    act(() => result.current.setLoop(false));
    tick(300);
    expect(result.current.index).toBe(2);
    expect(result.current.isPlaying).toBe(false);
  });

  it('never plays when there is only one step', () => {
    const { result } = renderHook(() => usePlayer(1, 100));
    act(() => result.current.togglePlay());
    expect(result.current.isPlaying).toBe(false);
  });

  it('reset returns to step 0 and pauses', () => {
    const { result } = renderHook(() => usePlayer(6, 100));
    act(() => result.current.togglePlay());
    tick(300);
    act(() => result.current.reset());
    expect(result.current.index).toBe(0);
    expect(result.current.isPlaying).toBe(false);
  });
});
