// src/hooks/usePlayer.js
import { useState, useEffect, useCallback } from "react";

export function usePlayer(totalSteps, initialDelay = 650) {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [loop, setLoop] = useState(false);
  const lastIndex = Math.max(0, totalSteps - 1);
  // Without loop, playback stops by itself on the last step. With loop it wraps to step 0.
  const isPlaying = playing && totalSteps > 1 && (loop || index < lastIndex);
  const [delay, setDelay] = useState(initialDelay);

  const play = useCallback(() => {
    setIndex((prev) => (prev >= totalSteps - 1 ? 0 : prev));
    setPlaying(true);
  }, [totalSteps]);

  const pause = useCallback(() => {
    setPlaying(false);
  }, []);

  const togglePlay = useCallback(() => {
    if (isPlaying) {
      setPlaying(false);
      return;
    }
    if (index >= totalSteps - 1) setIndex(0);
    setPlaying(true);
  }, [isPlaying, index, totalSteps]);

  const seek = useCallback(
    (target) => {
      setPlaying(false);
      setIndex(Math.min(Math.max(0, target), Math.max(0, totalSteps - 1)));
    },
    [totalSteps]
  );

  const next = useCallback(() => {
    setPlaying(false);
    setIndex((prev) => Math.min(prev + 1, Math.max(0, totalSteps - 1)));
  }, [totalSteps]);

  const prev = useCallback(() => {
    setPlaying(false);
    setIndex((prev) => Math.max(prev - 1, 0));
  }, []);

  const reset = useCallback(() => {
    setPlaying(false);
    setIndex(0);
  }, []);

  useEffect(() => {
    if (!isPlaying) return;

    const timer = setTimeout(() => {
      setIndex((prev) => (prev >= lastIndex ? 0 : prev + 1));
    }, delay);

    return () => clearTimeout(timer);
  }, [isPlaying, index, delay, lastIndex]);

  return {
    index,
    isPlaying,
    delay,
    play,
    pause,
    next,
    prev,
    reset,
    togglePlay,
    seek,
    loop,
    setLoop,
    setDelay,
  };
}