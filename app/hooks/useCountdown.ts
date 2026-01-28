import { useState, useCallback, useRef, useEffect } from 'react';

export function useCountdown(onComplete: () => void) {
  const [countdown, setCountdown] = useState(60);
  const [isActive, setIsActive] = useState(false);
  const [isWaitingForIdle, setIsWaitingForIdle] = useState(false);
  const countdownTimerRef = useRef<NodeJS.Timeout>();
  const idleTimerRef = useRef<NodeJS.Timeout>();
  const lastTypingTimeRef = useRef<number>(0);

  const startCountdown = useCallback(() => {
    if (isActive || isWaitingForIdle) return;

    setCountdown(60);
    setIsActive(true);

    countdownTimerRef.current = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          setIsActive(false);
          setIsWaitingForIdle(true);
          if (countdownTimerRef.current)
            clearInterval(countdownTimerRef.current);
          checkForIdle();
          return 60;
        }
        return prev - 1;
      });
    }, 1000);
  }, [isActive, isWaitingForIdle]);

  const checkForIdle = useCallback(() => {
    const timeSinceLastTyping = Date.now() - lastTypingTimeRef.current;

    if (timeSinceLastTyping >= 5000) {
      setIsWaitingForIdle(false);
      onComplete();
    } else {
      idleTimerRef.current = setTimeout(checkForIdle, 1000);
    }
  }, [onComplete]);

  const updateTypingTime = useCallback(() => {
    lastTypingTimeRef.current = Date.now();
  }, []);

  const stopCountdown = useCallback(() => {
    if (countdownTimerRef.current) clearInterval(countdownTimerRef.current);
    if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
    setIsActive(false);
    setIsWaitingForIdle(false);
    setCountdown(60);
  }, []);

  useEffect(() => {
    return () => {
      if (countdownTimerRef.current) clearInterval(countdownTimerRef.current);
      if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
    };
  }, []);

  return {
    countdown,
    isActive,
    isWaitingForIdle,
    startCountdown,
    stopCountdown,
    updateTypingTime,
  };
}
