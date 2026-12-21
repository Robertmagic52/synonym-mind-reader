'use client';

import React, { useRef } from 'react';
import { AppSettings } from '@/lib/settings';
import { Settings } from 'lucide-react';

interface HomeScreenViewProps {
  settings: AppSettings;
  onLaunchGoogle: () => void;
  onOpenSettings: () => void;
}

export function HomeScreenView({
  settings,
  onLaunchGoogle,
  onOpenSettings,
}: HomeScreenViewProps) {
  const tapCountRef = useRef(0);
  const tapTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const longPressTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleSecretCornerTap = () => {
    tapCountRef.current += 1;
    if (tapTimerRef.current) clearTimeout(tapTimerRef.current);
    if (tapCountRef.current >= 3) {
      tapCountRef.current = 0;
      onOpenSettings();
      return;
    }
    tapTimerRef.current = setTimeout(() => {
      tapCountRef.current = 0;
    }, 600);
  };

  const handleCornerPointerDown = () => {
    longPressTimerRef.current = setTimeout(() => {
      tapCountRef.current = 0;
      onOpenSettings();
    }, 850);
  };

  const handleCornerPointerUp = () => {
    if (longPressTimerRef.current) {
      clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }
  };

  return (
    <div className="pwa-fullbleed bg-black">
      {settings.screenshotDataUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={settings.screenshotDataUrl}
          alt=""
          draggable={false}
          className="w-full h-full object-cover object-center pointer-events-none select-none"
        />
      ) : (
        <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-b from-zinc-900 via-zinc-950 to-black text-white px-6 text-center">
          <div className="w-16 h-16 rounded-2xl bg-white/10 border border-white/15 flex items-center justify-center mb-4">
            <Settings className="w-8 h-8 text-white/80" />
          </div>
          <h1 className="text-xl font-semibold tracking-tight mb-2">
            Synonym Mind Reader
          </h1>
          <p className="text-sm text-zinc-400 max-w-xs mb-6">
            Upload your iPhone home screen screenshot and position the Google icon hotspot in Settings.
          </p>
          <button
            type="button"
            onClick={onOpenSettings}
            className="px-5 py-3 rounded-xl bg-blue-600 active:bg-blue-700 text-white text-sm font-medium shadow-lg"
          >
            Open Settings
          </button>
          <button
            type="button"
            onClick={onLaunchGoogle}
            className="mt-3 px-4 py-2 text-xs text-zinc-400 underline"
          >
            Test Fake Google Now
          </button>
        </div>
      )}

      {/* Invisible Google Icon Tap Hotspot */}
      {settings.screenshotDataUrl && (
        <button
          type="button"
          aria-label="Open Google"
          onClick={onLaunchGoogle}
          style={{
            left: `${settings.hotspot.x}%`,
            top: `${settings.hotspot.y}%`,
            width: `${settings.hotspot.width}%`,
            height: `${settings.hotspot.height}%`,
          }}
          className="absolute bg-transparent border-0 p-0 m-0 focus:outline-none"
        />
      )}

      {/* Secret Settings Trigger: Triple-tap or 850ms long-press top-right corner */}
      <div
        onClick={handleSecretCornerTap}
        onPointerDown={handleCornerPointerDown}
        onPointerUp={handleCornerPointerUp}
        onPointerCancel={handleCornerPointerUp}
        onPointerLeave={handleCornerPointerUp}
        className="absolute top-0 right-0 w-20 h-20 z-20"
      />
    </div>
  );
}
