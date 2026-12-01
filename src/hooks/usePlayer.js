// src/hooks/usePlayer.js
import { useState, useEffect, useCallback } from "react";

export function usePlayer(totalSteps, initialDelay = 650) {
  const [index, setIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [delay, setDelay] = useState(initialDelay);

  const play = useCallback(() => {
    setIndex((prev) => (prev >= totalSteps - 1 ? 0 : prev));
    setIsPlaying(true);
  }, [totalSteps]);

  const pause = useCallback(() => {
    setIsPlaying(false);
  }, []);

  const togglePlay = useCallback(() => {
    setIsPlaying((prev) => {
      if (!prev && index >= totalSteps - 1) {
        setIndex(0);
      }
      return !prev;
    });
  }, [index, totalSteps]);

  const next = useCallback(() => {
    setIsPlaying(false);
    setIndex((prev) => Math.min(prev + 1, Math.max(0, totalSteps - 1)));
  }, [totalSteps]);

  const prev = useCallback(() => {
    setIsPlaying(false);
    setIndex((prev) => Math.max(prev - 1, 0));
  }, []);

  const reset = useCallback(() => {
    setIsPlaying(false);
    setIndex(0);
  }, []);

  useEffect(() => {
    if (!isPlaying) return;
    if (index >= totalSteps - 1) {
      setIsPlaying(false);
      return;
    }

    const timer = setTimeout(() => {
      setIndex((prev) => prev + 1);
    }, delay);

    return () => clearTimeout(timer);
  }, [isPlaying, index, totalSteps, delay]);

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
    setDelay,
  };
}