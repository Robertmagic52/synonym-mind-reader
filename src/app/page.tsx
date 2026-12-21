'use client';

import React, { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import {
  AppSettings,
  loadSettings,
  sampleTopStripColor,
  saveSettings,
} from '@/lib/settings';
import {
  extractBeforeTrigger,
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
  const [debugHeard, setDebugHeard] = useState<string>('');

  const dictationInputRef = useRef<HTMLInputElement | null>(null);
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
      setDebugHeard(`FIRED: "${capturedText}" -> "${synonym}"`);
      if (dictationInputRef.current) {
        dictationInputRef.current.value = synonym;
      }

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
        const primaryUrl = buildSafariSearchUrl(synonym, settings.safariLaunchMode);
        window.location.href = primaryUrl;

        // If x-safari-https:// is blocked by iOS in an async callback, fall back to https://
        if (settings.safariLaunchMode === 'x-safari') {
          setTimeout(() => {
            if (document.visibilityState === 'visible') {
              window.location.href = buildSafariSearchUrl(synonym, 'https');
            }
          }, 500);
        }
      }
    },
    [settings]
  );

  const { status, lastTranscript, startListening, stopListening } = useSpeechTrigger({
    triggerMode: settings.triggerMode,
    startWord: settings.startWord,
    endWord: settings.endWord,
    countdownSeconds: settings.countdownSeconds,
    constantMonitoring: settings.constantMonitoring,
    stopMicOnTrigger: settings.stopMicOnTrigger,
    onTrigger: handleTrigger,
  });

  // Check dictated text from the real uncontrolled <input> inside FakeGoogleView
  const checkDictationValue = useCallback(
    (rawText: string) => {
      if (keyboardTriggeredRef.current || mode !== 'google') return;
      setDebugHeard(rawText);
      if (!rawText) return;

      const captured =
        settings.triggerMode === 'end-only'
          ? extractBeforeTrigger(rawText, settings.endWord)
          : extractBetweenTriggers(rawText, settings.startWord, settings.endWord);
      if (captured) {
        keyboardTriggeredRef.current = true;
        setKeyboardStatus('triggered');
        dictationInputRef.current?.blur();
        handleTrigger(captured);
        return;
      }

      if (
        settings.triggerMode === 'start-end' &&
        hasPendingStartTrigger(rawText, settings.startWord, settings.endWord)
      ) {
        setKeyboardStatus('pending_end');
      } else {
        setKeyboardStatus('listening');
      }
    },
    [mode, settings.triggerMode, settings.startWord, settings.endWord, handleTrigger]
  );

  // Poll el.value every 120ms while in keyboard-mic mode so iOS IME dictation is NEVER missed
  useEffect(() => {
    if (mode !== 'google' || settings.micInputMode !== 'keyboard-mic') return;
    const id = setInterval(() => {
      const val = dictationInputRef.current?.value;
      if (val) checkDictationValue(val);
    }, 120);
    return () => clearInterval(id);
  }, [mode, settings.micInputMode, checkDictationValue]);

  const handleLaunchGoogle = useCallback(() => {
    setTriggeredSynonym(null);
    setDebugHeard('');
    if (settings.micInputMode === 'keyboard-mic') {
      keyboardTriggeredRef.current = false;
      setKeyboardStatus('listening');
      const el = dictationInputRef.current;
      if (el) {
        el.value = '';
        // Real input inside FakeGoogleView is already mounted on-screen beneath HomeScreenView
        el.focus();
      }
    } else {
      startListening();
    }
    setMode('google');
  }, [settings.micInputMode, startListening]);

  const handleExitToHome = useCallback(() => {
    stopListening();
    if (dictationInputRef.current) {
      dictationInputRef.current.blur();
      dictationInputRef.current.value = '';
    }
    setKeyboardStatus('idle');
    setTriggeredSynonym(null);
    setDebugHeard('');
    setMode('homescreen');
  }, [stopListening]);

  const handleOpenSettings = useCallback(() => {
    stopListening();
    if (dictationInputRef.current) {
      dictationInputRef.current.blur();
      dictationInputRef.current.value = '';
    }
    setKeyboardStatus('idle');
    setTriggeredSynonym(null);
    setDebugHeard('');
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

  const handleSearchBoxVoiceTrigger = useCallback(() => {
    if (settings.micInputMode === 'keyboard-mic') {
      keyboardTriggeredRef.current = false;
      setKeyboardStatus('listening');
      dictationInputRef.current?.focus();
    } else {
      startListening();
    }
  }, [settings.micInputMode, startListening]);

  if (!hydrated) {
    return <div className="pwa-fullbleed bg-black" />;
  }

  const isKeyboardMode = settings.micInputMode === 'keyboard-mic';
  const activeMicStatus = isKeyboardMode ? keyboardStatus : status;
  const triggerTag =
    settings.triggerMode === 'end-only'
      ? `before "${settings.endWord}"`
      : `"${settings.startWord}".."${settings.endWord}"`;
  const liveDebugText = isKeyboardMode
    ? `[kb:${activeMicStatus} | ${triggerTag}] ${debugHeard || '(tap search bar -> mic)'}`
    : `[web:${activeMicStatus} | ${triggerTag}] ${lastTranscript || '(listening...)'}`;

  return (
    <div
      className="pwa-fullbleed"
      onTouchStart={mode !== 'settings' ? handleTouchStart : undefined}
      onTouchMove={mode !== 'settings' ? handleTouchMove : undefined}
      onTouchEnd={mode !== 'settings' ? handleTouchEnd : undefined}
      onTouchCancel={mode !== 'settings' ? handleTouchEnd : undefined}
    >
      {mode === 'settings' ? (
        <SettingsView
          settings={settings}
          onChange={handleSettingsChange}
          onDone={() => setMode('homescreen')}
        />
      ) : (
        <>
          {/* Keep FakeGoogleView mounted underneath HomeScreenView so its real search <input>
              is always on-screen and can receive synchronous .focus() on iOS */}
          <div className="pwa-fullbleed z-10">
            <FakeGoogleView
              micStatus={activeMicStatus}
              stealthDot={settings.stealthDot}
              debugOverlay={settings.debugOverlay}
              debugInfo={liveDebugText}
              googleTheme={settings.googleTheme}
              safariLaunchMode={settings.safariLaunchMode}
              keyboardMicMode={isKeyboardMode}
              dictationInputRef={dictationInputRef}
              onDictationValue={checkDictationValue}
              onSearchBoxVoiceTrigger={handleSearchBoxVoiceTrigger}
              triggeredSynonym={triggeredSynonym}
              onExitToHome={handleExitToHome}
            />
          </div>

          {mode === 'homescreen' && (
            <div className="pwa-fullbleed z-20">
              <HomeScreenView
                settings={settings}
                onLaunchGoogle={handleLaunchGoogle}
                onOpenSettings={handleOpenSettings}
              />
            </div>
          )}
        </>
      )}
    </div>
  );
}
