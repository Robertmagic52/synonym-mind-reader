'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  extractBeforeTrigger,
  extractBetweenTriggers,
  hasPendingStartTrigger,
} from './synonymEngine';
import { TriggerMode } from './settings';

export type MicStatus =
  | 'idle'
  | 'countdown'
  | 'listening'
  | 'pending_end'
  | 'triggered'
  | 'error';

interface UseSpeechTriggerOptions {
  triggerMode: TriggerMode;
  startWord: string;
  endWord: string;
  countdownSeconds: number;
  constantMonitoring: boolean;
  stopMicOnTrigger: boolean;
  onTrigger: (capturedText: string) => void;
}

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  length: number;
  [index: number]: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: {
    length: number;
    [index: number]: SpeechRecognitionResultLike;
  };
}

interface SpeechRecognitionLike {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((e: SpeechRecognitionEventLike) => void) | null;
  onerror: ((e: { error?: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

function getSpeechRecognitionCtor(): (new () => SpeechRecognitionLike) | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as Record<string, unknown>;
  return (w.SpeechRecognition || w.webkitSpeechRecognition || null) as
    | (new () => SpeechRecognitionLike)
    | null;
}

export function useSpeechTrigger({
  triggerMode,
  startWord,
  endWord,
  countdownSeconds,
  constantMonitoring,
  stopMicOnTrigger,
  onTrigger,
}: UseSpeechTriggerOptions) {
  const [status, setStatus] = useState<MicStatus>('idle');
  const [countdownLeft, setCountdownLeft] = useState<number>(0);
  const [lastTranscript, setLastTranscript] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const activeRef = useRef<boolean>(false);
  const armedRef = useRef<boolean>(false);
  const triggeredRef = useRef<boolean>(false);
  const rollingBufferRef = useRef<string>('');
  const currentSessionRef = useRef<string>('');
  const restartTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const countdownTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const optionsRef = useRef({
    triggerMode,
    startWord,
    endWord,
    countdownSeconds,
    constantMonitoring,
    stopMicOnTrigger,
    onTrigger,
  });

  useEffect(() => {
    optionsRef.current = {
      triggerMode,
      startWord,
      endWord,
      countdownSeconds,
      constantMonitoring,
      stopMicOnTrigger,
      onTrigger,
    };
  }, [
    triggerMode,
    startWord,
    endWord,
    countdownSeconds,
    constantMonitoring,
    stopMicOnTrigger,
    onTrigger,
  ]);

  const clearTimers = useCallback(() => {
    if (restartTimerRef.current) {
      clearTimeout(restartTimerRef.current);
      restartTimerRef.current = null;
    }
    if (countdownTimerRef.current) {
      clearInterval(countdownTimerRef.current);
      countdownTimerRef.current = null;
    }
  }, []);

  const stopListening = useCallback(() => {
    activeRef.current = false;
    armedRef.current = false;
    clearTimers();
    if (recognitionRef.current) {
      try {
        recognitionRef.current.onend = null;
        recognitionRef.current.stop();
      } catch {
        // Ignore already-stopped errors
      }
      recognitionRef.current = null;
    }
    setStatus('idle');
    setCountdownLeft(0);
  }, [clearTimers]);

  const startListening = useCallback(() => {
    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) {
      setStatus('error');
      setErrorMsg('Speech recognition is not supported in this browser.');
      return;
    }

    // Reset state
    clearTimers();
    if (recognitionRef.current) {
      try {
        recognitionRef.current.onend = null;
        recognitionRef.current.abort();
      } catch {
        // Ignore
      }
    }

    activeRef.current = true;
    triggeredRef.current = false;
    rollingBufferRef.current = '';
    currentSessionRef.current = '';
    setErrorMsg(null);
    setLastTranscript('');

    const cd = Math.max(0, optionsRef.current.countdownSeconds);
    if (cd > 0) {
      armedRef.current = false;
      setStatus('countdown');
      setCountdownLeft(cd);
      const startedAt = Date.now();
      countdownTimerRef.current = setInterval(() => {
        const elapsed = Math.floor((Date.now() - startedAt) / 1000);
        const remaining = cd - elapsed;
        if (remaining <= 0) {
          if (countdownTimerRef.current) {
            clearInterval(countdownTimerRef.current);
            countdownTimerRef.current = null;
          }
          armedRef.current = true;
          setCountdownLeft(0);
          if (activeRef.current && !triggeredRef.current) {
            setStatus('listening');
          }
        } else {
          setCountdownLeft(remaining);
        }
      }, 250);
    } else {
      armedRef.current = true;
      setCountdownLeft(0);
      setStatus('listening');
    }

    const spawnRecognizer = () => {
      if (!activeRef.current || triggeredRef.current) return;

      const rec = new Ctor();
      rec.continuous = true;
      rec.interimResults = true;
      rec.lang = 'en-US';

      rec.onresult = (event: SpeechRecognitionEventLike) => {
        if (!activeRef.current || triggeredRef.current) return;
        // Ignore speech during silent countdown
        if (!armedRef.current) return;

        let sessionText = '';
        for (let i = 0; i < event.results.length; i++) {
          sessionText += event.results[i][0].transcript + ' ';
        }
        currentSessionRef.current = sessionText.trim();
        const combined = `${rollingBufferRef.current} ${currentSessionRef.current}`.trim();
        setLastTranscript(combined);

        const {
          triggerMode: tMode,
          startWord: sw,
          endWord: ew,
          stopMicOnTrigger: stopOnHit,
          onTrigger: cb,
        } = optionsRef.current;

        const captured =
          tMode === 'end-only'
            ? extractBeforeTrigger(combined, ew)
            : extractBetweenTriggers(combined, sw, ew);
        if (captured) {
          triggeredRef.current = true;
          setStatus('triggered');
          if (stopOnHit) {
            activeRef.current = false;
            clearTimers();
            try {
              rec.onend = null;
              rec.stop();
            } catch {
              // Ignore
            }
          }
          cb(captured);
          return;
        }

        if (tMode === 'start-end' && hasPendingStartTrigger(combined, sw, ew)) {
          setStatus('pending_end');
        } else {
          setStatus('listening');
        }
      };

      rec.onerror = (e: { error?: string }) => {
        const err = e?.error || 'unknown';
        // 'no-speech' and 'aborted' are normal on iOS Safari pauses
        if (err === 'not-allowed' || err === 'service-not-allowed') {
          activeRef.current = false;
          setStatus('error');
          setErrorMsg('Microphone permission denied.');
        }
      };

      rec.onend = () => {
        if (!activeRef.current || triggeredRef.current) return;
        // Preserve recent spoken words across iOS Safari auto-restarts
        if (currentSessionRef.current) {
          const merged = `${rollingBufferRef.current} ${currentSessionRef.current}`
            .trim()
            .split(/\s+/)
            .slice(-30)
            .join(' ');
          rollingBufferRef.current = merged;
          currentSessionRef.current = '';
        }
        if (optionsRef.current.constantMonitoring) {
          restartTimerRef.current = setTimeout(() => {
            spawnRecognizer();
          }, 120);
        } else {
          activeRef.current = false;
          setStatus('idle');
        }
      };

      recognitionRef.current = rec;
      try {
        rec.start();
      } catch (err) {
        setStatus('error');
        setErrorMsg(err instanceof Error ? err.message : 'Failed to start mic');
      }
    };

    // Start immediately inside the user gesture!
    spawnRecognizer();
  }, [clearTimers]);

  useEffect(() => {
    return () => {
      activeRef.current = false;
      clearTimers();
      if (recognitionRef.current) {
        try {
          recognitionRef.current.onend = null;
          recognitionRef.current.abort();
        } catch {
          // Ignore
        }
      }
    };
  }, [clearTimers]);

  return {
    status,
    countdownLeft,
    lastTranscript,
    errorMsg,
    startListening,
    stopListening,
  };
}
