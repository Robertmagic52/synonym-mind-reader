'use client';

import React, { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import {
  AppSettings,
  loadSettings,
  sampleTopStripColor,
  saveSettings,
} from '@/lib/settings';
import { findNaturalSynonym } from '@/lib/synonymEngine';
import { useSpeechTrigger } from '@/lib/useSpeechTrigger';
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
        // Use keepalive so the request completes even during immediate Safari navigation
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
        // Launch immediately into real Safari (x-safari-https://) or in-app Safari (https://)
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

  const handleLaunchGoogle = useCallback(() => {
    setTriggeredSynonym(null);
    // Must be called synchronously inside the user tap for iOS Safari mic permission
    startListening();
    setMode('google');
  }, [startListening]);

  const handleExitToHome = useCallback(() => {
    stopListening();
    setTriggeredSynonym(null);
    setMode('homescreen');
  }, [stopListening]);

  const handleOpenSettings = useCallback(() => {
    stopListening();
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

  if (mode === 'settings') {
    return (
      <SettingsView
        settings={settings}
        onChange={handleSettingsChange}
        onDone={() => setMode('homescreen')}
      />
    );
  }

  if (mode === 'google') {
    return (
      <div
        className="pwa-fullbleed"
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onTouchCancel={handleTouchEnd}
      >
        <FakeGoogleView
          micStatus={status}
          stealthDot={settings.stealthDot}
          googleTheme={settings.googleTheme}
          safariLaunchMode={settings.safariLaunchMode}
          triggeredSynonym={triggeredSynonym}
          onExitToHome={handleExitToHome}
        />
      </div>
    );
  }

  return (
    <div
      className="pwa-fullbleed"
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      onTouchCancel={handleTouchEnd}
    >
      <HomeScreenView
        settings={settings}
        onLaunchGoogle={handleLaunchGoogle}
        onOpenSettings={handleOpenSettings}
      />
    </div>
  );
}
