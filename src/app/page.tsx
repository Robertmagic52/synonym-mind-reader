'use client';

import React, { useCallback, useEffect, useState, useSyncExternalStore } from 'react';
import {
  AppSettings,
  loadSettings,
  saveSettings,
} from '@/lib/settings';
import { findNaturalSynonym } from '@/lib/synonymEngine';
import { useSpeechTrigger } from '@/lib/useSpeechTrigger';
import { HomeScreenView } from '@/components/HomeScreenView';
import { FakeGoogleView } from '@/components/FakeGoogleView';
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

  // Sync Safari theme-color cleanly per view so there is never a mismatched dark top bar
  useEffect(() => {
    let meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    if (mode === 'homescreen') {
      if (meta) meta.remove();
      return;
    }
    if (!meta) {
      meta = document.createElement('meta');
      meta.name = 'theme-color';
      document.head.appendChild(meta);
    }
    meta.content = mode === 'google' ? '#ffffff' : '#09090b';
  }, [mode]);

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
        // Use keepalive so the request finishes even if Safari immediately navigates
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
          // Ignore background errors if navigating
        });
      }

      if (settings.openInSafari) {
        // Brief yield allows keepalive fetch to queue & search bar to show synonym cleanly
        setTimeout(() => {
          window.location.href = `https://www.google.com/search?q=${encodeURIComponent(
            synonym
          )}`;
        }, 120);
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
      <FakeGoogleView
        micStatus={status}
        stealthDot={settings.stealthDot}
        triggeredSynonym={triggeredSynonym}
        onExitToHome={handleExitToHome}
        onOpenSettings={handleOpenSettings}
      />
    );
  }

  return (
    <HomeScreenView
      settings={settings}
      onLaunchGoogle={handleLaunchGoogle}
      onOpenSettings={handleOpenSettings}
    />
  );
}
