'use client';

import React, { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import {
  AppSettings,
  loadSettings,
  sampleTopStripColor,
  saveSettings,
} from '@/lib/settings';
import {
  extractBetweenTriggers,
  findNaturalSynonym,
  hasPendingStartTrigger,
} from '@/lib/synonymEngine';
import { MicStatus, useSpeechTrigger } from '@/lib/useSpeechTrigger';
import { HomeScreenView } from '@/components/HomeScreenView';
import {
  buildSafariSearchUrl,
  FakeGoogleView,
} from '@/components/FakeGoogleView';
import { SettingsView } from '@/components/SettingsView';

type AppMode = 'homescreen' | 'google' | 'settings';

const emptySubscribe = () => () => {};

export default function Page() {
  const hydrated = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const [settings, setSettings] = useState<AppSettings>(() => loadSettings());
  const [mode, setMode] = useState<AppMode>('homescreen');
  const [triggeredSynonym, setTriggeredSynonym] = useState<string | null>(null);
  const [keyboardStatus, setKeyboardStatus] = useState<MicStatus>('idle');

  const keyboardInputRef = useRef<HTMLInputElement | null>(null);
  const keyboardTriggeredRef = useRef<boolean>(false);
  const twoFingerStartYRef = useRef<number | null>(null);
  const twoFingerFiredRef = useRef<boolean>(false);

  // Auto-sample top color if an older screenshot was saved before screenshotTopColor existed
  useEffect(() => {
    if (
      settings.screenshotDataUrl &&
      (!settings.screenshotTopColor || settings.screenshotTopColor === '#000000')
    ) {
      sampleTopStripColor(settings.screenshotDataUrl).then((color) => {
        if (color && color !== '#000000') {
          setSettings((prev) => {
            const next = { ...prev, screenshotTopColor: color };
            saveSettings(next);
            return next;
          });
        }
      });
    }
  }, [settings.screenshotDataUrl, settings.screenshotTopColor]);

  // Drive iOS 26/27 zero-blur #sbar status bar color dynamically per view
  useEffect(() => {
    let sbarColor = settings.screenshotTopColor || '#000000';
    if (mode === 'google') {
      const systemDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      const isDark =
        settings.googleTheme === 'dark' ||
        (settings.googleTheme === 'auto' && systemDark);
      sbarColor = isDark ? '#202124' : '#ffffff';
    } else if (mode === 'settings') {
      sbarColor = '#09090b';
    }

    document.documentElement.style.setProperty('--sbar', sbarColor);
    document.documentElement.style.backgroundColor = sbarColor;
    document.body.style.backgroundColor = sbarColor;
  }, [mode, settings.googleTheme, settings.screenshotTopColor]);

  const handleSettingsChange = useCallback((next: AppSettings) => {
    setSettings(next);
    saveSettings(next);
  }, []);

  const handleTrigger = useCallback(
    async (capturedText: string) => {
      const { synonym } = await findNaturalSynonym(capturedText);
      if (!synonym) return;

      setTriggeredSynonym(synonym);

      if (settings.injectEnabled && settings.injectId.trim()) {
        fetch('/api/inject', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          keepalive: true,
          body: JSON.stringify({
            injectId: settings.injectId.trim(),
            word: synonym,
            format: settings.injectFormat,
          }),
        }).catch(() => {
          // Ignore background errors during navigation
        });
      }

      if (settings.openInSafari) {
        window.location.href = buildSafariSearchUrl(
          synonym,
          settings.safariLaunchMode
        );
      }
    },
    [settings]
  );

  const { status, startListening, stopListening } = useSpeechTrigger({
    startWord: settings.startWord,
    endWord: settings.endWord,
    countdownSeconds: settings.countdownSeconds,
    constantMonitoring: settings.constantMonitoring,
    stopMicOnTrigger: settings.stopMicOnTrigger,
    onTrigger: handleTrigger,
  });

  // Check dictated text from the uncontrolled native iOS input
  const checkDictationValue = useCallback(
    (rawText: string) => {
      if (keyboardTriggeredRef.current || mode !== 'google') return;
      if (!rawText) return;

      const captured = extractBetweenTriggers(
        rawText,
        settings.startWord,
        settings.endWord
      );
      if (captured) {
        keyboardTriggeredRef.current = true;
        setKeyboardStatus('triggered');
        if (keyboardInputRef.current) {
          keyboardInputRef.current.blur();
          keyboardInputRef.current.value = '';
        }
        handleTrigger(captured);
        return;
      }

      if (hasPendingStartTrigger(rawText, settings.startWord, settings.endWord)) {
        setKeyboardStatus('pending_end');
      } else {
        setKeyboardStatus('listening');
      }
    },
    [mode, settings.startWord, settings.endWord, handleTrigger]
  );

  // Poll el.value every 150ms while in keyboard-mic mode so iOS IME dictation is NEVER missed
  useEffect(() => {
    if (mode !== 'google' || settings.micInputMode !== 'keyboard-mic') return;
    const id = setInterval(() => {
      const val = keyboardInputRef.current?.value;
      if (val) checkDictationValue(val);
    }, 150);
    return () => clearInterval(id);
  }, [mode, settings.micInputMode, checkDictationValue]);

  const focusKeyboardMic = useCallback(() => {
    const el = keyboardInputRef.current;
    if (el) {
      el.focus();
    }
  }, []);

  const handleLaunchGoogle = useCallback(() => {
    setTriggeredSynonym(null);
    if (settings.micInputMode === 'keyboard-mic') {
      keyboardTriggeredRef.current = false;
      setKeyboardStatus('listening');
      const el = keyboardInputRef.current;
      if (el) {
        el.value = '';
        // Focus synchronously inside the tap handler; input stays mounted across mode switch
        el.focus();
      }
    } else {
      startListening();
    }
    setMode('google');
  }, [settings.micInputMode, startListening]);

  const handleExitToHome = useCallback(() => {
    stopListening();
    if (keyboardInputRef.current) {
      keyboardInputRef.current.blur();
      keyboardInputRef.current.value = '';
    }
    setKeyboardStatus('idle');
    setTriggeredSynonym(null);
    setMode('homescreen');
  }, [stopListening]);

  const handleOpenSettings = useCallback(() => {
    stopListening();
    if (keyboardInputRef.current) {
      keyboardInputRef.current.blur();
      keyboardInputRef.current.value = '';
    }
    setKeyboardStatus('idle');
    setTriggeredSynonym(null);
    setMode('settings');
  }, [stopListening]);

  // Two-finger swipe down anywhere (on Home Screen or Fake Google) opens Settings
  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    if (e.touches.length === 2) {
      twoFingerStartYRef.current =
        (e.touches[0].clientY + e.touches[1].clientY) / 2;
      twoFingerFiredRef.current = false;
    } else {
      twoFingerStartYRef.current = null;
    }
  }, []);

  const handleTouchMove = useCallback(
    (e: React.TouchEvent) => {
      if (
        e.touches.length === 2 &&
        twoFingerStartYRef.current !== null &&
        !twoFingerFiredRef.current
      ) {
        const currentY = (e.touches[0].clientY + e.touches[1].clientY) / 2;
        if (currentY - twoFingerStartYRef.current >= 70) {
          twoFingerFiredRef.current = true;
          twoFingerStartYRef.current = null;
          handleOpenSettings();
        }
      }
    },
    [handleOpenSettings]
  );

  const handleTouchEnd = useCallback((e: React.TouchEvent) => {
    if (e.touches.length < 2) {
      twoFingerStartYRef.current = null;
      twoFingerFiredRef.current = false;
    }
  }, []);

  if (!hydrated) {
    return <div className="pwa-fullbleed bg-black" />;
  }

  const activeMicStatus =
    settings.micInputMode === 'keyboard-mic' ? keyboardStatus : status;
  const isKeyboardMode = settings.micInputMode === 'keyboard-mic';

  return (
    <div
      className="pwa-fullbleed"
      onTouchStart={mode !== 'settings' ? handleTouchStart : undefined}
      onTouchMove={mode !== 'settings' ? handleTouchMove : undefined}
      onTouchEnd={mode !== 'settings' ? handleTouchEnd : undefined}
      onTouchCancel={mode !== 'settings' ? handleTouchEnd : undefined}
    >
      {/* Persistent uncontrolled input so iOS focus & keyboard dictation NEVER drop across view switches */}
      {isKeyboardMode && (
        <input
          ref={keyboardInputRef}
          type="text"
          inputMode="text"
          enterKeyHint="search"
          aria-hidden="true"
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="none"
          spellCheck={false}
          onInput={(e) => checkDictationValue(e.currentTarget.value)}
          onCompositionUpdate={(e) => checkDictationValue(e.currentTarget.value)}
          onCompositionEnd={(e) => checkDictationValue(e.currentTarget.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              checkDictationValue(e.currentTarget.value);
            }
          }}
          style={{
            position: 'fixed',
            top: mode === 'google' ? '145px' : '-100px',
            left: '10%',
            width: '80%',
            height: '44px',
            fontSize: '16px',
            color: 'transparent',
            caretColor: 'transparent',
            background: 'transparent',
            border: 0,
            outline: 'none',
            zIndex: mode === 'google' ? 25 : -1,
            pointerEvents: mode === 'google' ? 'auto' : 'none',
          }}
        />
      )}

      {mode === 'settings' && (
        <SettingsView
          settings={settings}
          onChange={handleSettingsChange}
          onDone={() => setMode('homescreen')}
        />
      )}

      {mode === 'google' && (
        <FakeGoogleView
          micStatus={activeMicStatus}
          stealthDot={settings.stealthDot}
          googleTheme={settings.googleTheme}
          safariLaunchMode={settings.safariLaunchMode}
          keyboardMicMode={isKeyboardMode}
          onFocusKeyboardMic={focusKeyboardMic}
          triggeredSynonym={triggeredSynonym}
          onExitToHome={handleExitToHome}
        />
      )}

      {mode === 'homescreen' && (
        <HomeScreenView
          settings={settings}
          onLaunchGoogle={handleLaunchGoogle}
          onOpenSettings={handleOpenSettings}
        />
      )}
    </div>
  );
}
