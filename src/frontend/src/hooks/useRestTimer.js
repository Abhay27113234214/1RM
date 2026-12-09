import { useCallback, useEffect, useRef, useState } from 'react';
import { fmtRest } from '../utils/workoutMetadata';

export const REST_PRESETS = [
  { sec: 45, label: '0:45' },
  { sec: 90, label: '1:30' },
  { sec: 120, label: '2:00' },
  { sec: 180, label: '3:00' },
];

/**
 * Manages the bottom Rest Timer Dock: preset picker, live countdown bar,
 * +15s extension, skip, and completion auto-hide.
 */
export function useRestTimer() {
  const [isOpen, setIsOpen] = useState(false);
  const [visible, setVisible] = useState(false);
  const [mode, setMode] = useState('pick'); // 'pick' | 'live' | 'done'
  const [selectedSec, setSelectedSec] = useState(90);
  const [subtitle, setSubtitle] = useState('breathe ✱ reset');
  const [timeText, setTimeText] = useState('1:30');
  const [progressPct, setProgressPct] = useState(100);

  const restEndRef = useRef(0);
  const restTotalRef = useRef(90);
  const tickRef = useRef(null);
  const hideTimerRef = useRef(null);
  const closeAnimTimerRef = useRef(null);

  const stopTick = useCallback(() => {
    if (tickRef.current) {
      clearInterval(tickRef.current);
      tickRef.current = null;
    }
  }, []);

  const clearTimers = useCallback(() => {
    stopTick();
    if (hideTimerRef.current) {
      clearTimeout(hideTimerRef.current);
      hideTimerRef.current = null;
    }
    if (closeAnimTimerRef.current) {
      clearTimeout(closeAnimTimerRef.current);
      closeAnimTimerRef.current = null;
    }
  }, [stopTick]);

  const closeDock = useCallback(() => {
    stopTick();
    if (hideTimerRef.current) {
      clearTimeout(hideTimerRef.current);
      hideTimerRef.current = null;
    }
    setIsOpen(false);
    closeAnimTimerRef.current = setTimeout(() => {
      setVisible(false);
    }, 450);
  }, [stopTick]);

  const finishRest = useCallback(() => {
    stopTick();
    setMode('done');
    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      navigator.vibrate([160, 70, 160]);
    }
    if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
    hideTimerRef.current = setTimeout(() => {
      closeDock();
    }, 3200);
  }, [closeDock, stopTick]);

  const tickRest = useCallback(() => {
    const left = Math.max(0, restEndRef.current - Date.now());
    setTimeText(fmtRest(Math.ceil(left / 1000)));
    const totalMs = Math.max(1000, restTotalRef.current * 1000);
    setProgressPct((left / totalMs) * 100);
    if (left <= 0) {
      finishRest();
    }
  }, [finishRest]);

  const openDock = useCallback(
    (sub) => {
      clearTimers();
      setMode('pick');
      if (sub) setSubtitle(sub);
      setVisible(true);
      requestAnimationFrame(() => {
        setIsOpen(true);
      });
    },
    [clearTimers]
  );

  const startRest = useCallback(
    (sec = selectedSec, sub) => {
      clearTimers();
      restTotalRef.current = sec;
      restEndRef.current = Date.now() + sec * 1000;
      setSelectedSec(sec);
      if (sub) setSubtitle(sub);
      setMode('live');
      setVisible(true);
      setIsOpen(true);

      tickRest();
      tickRef.current = setInterval(tickRest, 200);
    },
    [clearTimers, selectedSec, tickRest]
  );

  const addSeconds = useCallback(
    (deltaSec = 15) => {
      restEndRef.current += deltaSec * 1000;
      restTotalRef.current += deltaSec;
      tickRest();
    },
    [tickRest]
  );

  useEffect(() => {
    return () => clearTimers();
  }, [clearTimers]);

  return {
    visible,
    isOpen,
    mode,
    selectedSec,
    subtitle,
    timeText,
    progressPct,
    openDock,
    closeDock,
    startRest,
    addSeconds,
    skipRest: finishRest,
  };
}
