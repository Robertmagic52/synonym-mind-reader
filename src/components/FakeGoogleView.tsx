'use client';

import React, { useRef, useState } from 'react';
import { MicStatus } from '@/lib/useSpeechTrigger';

interface FakeGoogleViewProps {
  micStatus: MicStatus;
  stealthDot: boolean;
  onExitToHome: () => void;
  onOpenSettings: () => void;
}

export function FakeGoogleView({
  micStatus,
  stealthDot,
  onExitToHome,
  onOpenSettings,
}: FakeGoogleViewProps) {
  const [query, setQuery] = useState('');
  const logoTapRef = useRef(0);
  const logoTapTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const longPressTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleLogoTap = () => {
    logoTapRef.current += 1;
    if (logoTapTimerRef.current) clearTimeout(logoTapTimerRef.current);
    if (logoTapRef.current >= 3) {
      logoTapRef.current = 0;
      onExitToHome();
      return;
    }
    logoTapTimerRef.current = setTimeout(() => {
      logoTapRef.current = 0;
    }, 600);
  };

  const handleCornerDown = () => {
    longPressTimerRef.current = setTimeout(() => {
      onOpenSettings();
    }, 850);
  };

  const handleCornerUp = () => {
    if (longPressTimerRef.current) {
      clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;
    window.location.href = `https://www.google.com/search?q=${encodeURIComponent(trimmed)}`;
  };

  const dotColor =
    micStatus === 'countdown'
      ? 'bg-amber-400/70'
      : micStatus === 'listening'
        ? 'bg-zinc-400/50'
        : micStatus === 'pending_end'
          ? 'bg-blue-500/80'
          : micStatus === 'triggered'
            ? 'bg-emerald-500/80'
            : micStatus === 'error'
              ? 'bg-red-500/80'
              : 'bg-transparent';

  return (
    <div className="pwa-fullbleed bg-white text-[#202124] flex flex-col">
      {/* Top mobile Google bar (respects status bar cleanly without dark shade) */}
      <div className="pt-[max(env(safe-area-inset-top),12px)] px-4 pb-2 flex items-center justify-between text-xs font-medium text-[#5f6368]">
        <div className="flex items-center gap-5">
          <span className="text-[#1a73e8] border-b-2 border-[#1a73e8] pb-1.5">
            ALL
          </span>
          <span className="pb-1.5">IMAGES</span>
        </div>
        <div
          onPointerDown={handleCornerDown}
          onPointerUp={handleCornerUp}
          onPointerCancel={handleCornerUp}
          onPointerLeave={handleCornerUp}
          className="w-8 h-8 rounded-full bg-[#1a73e8] text-white flex items-center justify-center text-sm font-medium select-none"
        >
          G
        </div>
      </div>

      {/* Main centered Google search area */}
      <div className="flex-1 flex flex-col items-center pt-[16vh] px-5">
        {/* Authentic Google Wordmark */}
        <div
          onClick={handleLogoTap}
          className="text-[48px] font-medium tracking-[-1.5px] mb-7 select-none leading-none"
          style={{ fontFamily: 'Product Sans, Arial, sans-serif' }}
        >
          <span className="text-[#4285F4]">G</span>
          <span className="text-[#EA4335]">o</span>
          <span className="text-[#FBBC05]">o</span>
          <span className="text-[#4285F4]">g</span>
          <span className="text-[#34A853]">l</span>
          <span className="text-[#EA4335]">e</span>
        </div>

        {/* Search Pill */}
        <form
          onSubmit={handleSearchSubmit}
          className="w-full max-w-[440px] h-12 rounded-full border border-[#dfe1e5] shadow-[0_1px_6px_rgba(32,33,36,0.08)] flex items-center px-4 gap-3 bg-white"
        >
          <svg
            className="w-5 h-5 text-[#9aa0a6] shrink-0"
            viewBox="0 0 24 24"
            fill="currentColor"
          >
            <path d="M15.5 14h-.79l-.28-.27A6.471 6.471 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z" />
          </svg>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search or type URL"
            className="flex-1 bg-transparent text-[16px] text-[#202124] placeholder:text-[#9aa0a6] focus:outline-none select-text"
          />
          {/* Mic icon */}
          <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24">
            <path
              fill="#4285F4"
              d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3z"
            />
            <path
              fill="#34A853"
              d="M11 18.92h2V22h-2z"
            />
            <path
              fill="#FBBC05"
              d="M7 11H5c0 3.53 2.61 6.43 6 6.92v-2.08c-2.28-.46-4-2.48-4-4.84z"
            />
            <path
              fill="#EA4335"
              d="M17 11h2c0 3.53-2.61 6.43-6 6.92v-2.08c2.28-.46 4-2.48 4-4.84z"
            />
          </svg>
        </form>
      </div>

      {/* Subtle 3px performer status dot (optional, bottom-left) */}
      {stealthDot && (
        <div
          className={`absolute bottom-2 left-2 w-[3px] h-[3px] rounded-full transition-colors duration-200 ${dotColor}`}
        />
      )}
    </div>
  );
}
