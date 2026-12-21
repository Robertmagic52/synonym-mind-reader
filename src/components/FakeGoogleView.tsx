'use client';

import React, { useEffect, useRef, useState } from 'react';
import { GoogleThemeMode, SafariLaunchMode } from '@/lib/settings';
import { MicStatus } from '@/lib/useSpeechTrigger';

interface FakeGoogleViewProps {
  micStatus: MicStatus;
  stealthDot: boolean;
  debugOverlay?: boolean;
  debugInfo?: string;
  googleTheme: GoogleThemeMode;
  safariLaunchMode: SafariLaunchMode;
  keyboardMicMode: boolean;
  dictationInputRef?: React.RefObject<HTMLInputElement | null>;
  onDictationValue?: (value: string) => void;
  onSearchBoxVoiceTrigger?: () => void;
  triggeredSynonym?: string | null;
  onExitToHome: () => void;
}

const TRENDING_SEARCHES = [
  'weather today',
  'nba standings',
  'new york times connections',
  'movies playing near me',
  'wordle hints today',
  'coffee shops near me',
];

export function buildSafariSearchUrl(
  query: string,
  mode: SafariLaunchMode
): string {
  const encoded = encodeURIComponent(query.trim());
  const protocol = mode === 'x-safari' ? 'x-safari-https://' : 'https://';
  return `${protocol}www.google.com/search?q=${encoded}`;
}

export function FakeGoogleView({
  micStatus,
  stealthDot,
  debugOverlay,
  debugInfo,
  googleTheme,
  safariLaunchMode,
  keyboardMicMode,
  dictationInputRef,
  onDictationValue,
  onSearchBoxVoiceTrigger,
  triggeredSynonym,
  onExitToHome,
}: FakeGoogleViewProps) {
  const [query, setQuery] = useState('');
  const [systemDark, setSystemDark] = useState(false);
  const logoTapRef = useRef(0);
  const logoTapTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const longPressTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const sync = () => setSystemDark(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  const isDark =
    googleTheme === 'dark' || (googleTheme === 'auto' && systemDark);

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

  const handleCornerHoldStart = () => {
    if (longPressTimerRef.current) clearTimeout(longPressTimerRef.current);
    longPressTimerRef.current = setTimeout(() => {
      onExitToHome();
    }, 700);
  };

  const handleCornerHoldCancel = () => {
    if (longPressTimerRef.current) {
      clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }
  };

  const navigateToGoogle = (term: string) => {
    const trimmed = term.trim();
    if (!trimmed) return;
    window.location.href = buildSafariSearchUrl(trimmed, safariLaunchMode);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    navigateToGoogle(query);
  };

  const dotColor =
    micStatus === 'countdown'
      ? 'bg-amber-400/75'
      : micStatus === 'listening'
        ? isDark
          ? 'bg-zinc-500/50'
          : 'bg-zinc-400/50'
        : micStatus === 'pending_end'
          ? 'bg-blue-500/85'
          : micStatus === 'triggered'
            ? 'bg-emerald-500/85'
            : micStatus === 'error'
              ? 'bg-red-500/85'
              : 'bg-transparent';

  const displayQuery = triggeredSynonym || query;

  return (
    <div
      className={`pwa-fullbleed flex flex-col font-sans ${
        isDark ? 'bg-[#202124] text-[#e8eaed]' : 'bg-white text-[#202124]'
      }`}
    >
      {/* Authentic Mobile google.com Header (viewport already starts cleanly below iOS status bar) */}
      <header className="pt-2 px-4 pb-1 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-5">
          {/* Hamburger Menu Icon */}
          <svg
            className={`w-6 h-6 -ml-1 ${isDark ? 'text-[#9aa0a6]' : 'text-[#5f6368]'}`}
            viewBox="0 0 24 24"
            fill="currentColor"
          >
            <path d="M3 18h18v-2H3v2zm0-5h18v-2H3v2zm0-7v2h18V6H3z" />
          </svg>
          <span
            className={`text-[12px] font-semibold tracking-[0.04em] border-b-2 py-2.5 ${
              isDark
                ? 'text-[#8ab4f8] border-[#8ab4f8]'
                : 'text-[#1a73e8] border-[#1a73e8]'
            }`}
          >
            ALL
          </span>
          <span
            className={`text-[12px] font-semibold tracking-[0.04em] py-2.5 ${
              isDark ? 'text-[#9aa0a6]' : 'text-[#5f6368]'
            }`}
          >
            IMAGES
          </span>
        </div>

        <div className="flex items-center gap-4">
          {/* Google Apps 9-dot Grid */}
          <svg
            className={`w-5 h-5 ${isDark ? 'text-[#9aa0a6]' : 'text-[#5f6368]'}`}
            viewBox="0 0 24 24"
            fill="currentColor"
          >
            <path d="M6,8c1.1,0 2,-0.9 2,-2s-0.9,-2 -2,-2 -2,0.9 -2,2 0.9,2 2,2zM12,20c1.1,0 2,-0.9 2,-2s-0.9,-2 -2,-2 -2,0.9 -2,2 0.9,2 2,2zM6,20c1.1,0 2,-0.9 2,-2s-0.9,-2 -2,-2 -2,0.9 -2,2 0.9,2 2,2zM6,14c1.1,0 2,-0.9 2,-2s-0.9,-2 -2,-2 -2,0.9 -2,2 0.9,2 2,2zM12,14c1.1,0 2,-0.9 2,-2s-0.9,-2 -2,-2 -2,0.9 -2,2 0.9,2 2,2zM16,6c0,1.1 0.9,2 2,2s2,-0.9 2,-2 -0.9,-2 -2,-2 -2,0.9 -2,2zM12,8c1.1,0 2,-0.9 2,-2s-0.9,-2 -2,-2 -2,0.9 -2,2 0.9,2 2,2zM18,14c1.1,0 2,-0.9 2,-2s-0.9,-2 -2,-2 -2,0.9 -2,2 0.9,2 2,2zM18,20c1.1,0 2,-0.9 2,-2s-0.9,-2 -2,-2 -2,0.9 -2,2 0.9,2 2,2z" />
          </svg>

          {/* Profile Avatar */}
          <div className="w-8 h-8 rounded-full bg-[#1a73e8] text-white flex items-center justify-center text-sm font-medium select-none">
            R
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col items-center pt-[4vh] px-4 overflow-hidden">
        {/* Official Google Vector Wordmark */}
        <div
          onClick={handleLogoTap}
          className="mb-6 select-none cursor-default"
          aria-label="Google"
        >
          <svg
            width="160"
            height="54"
            viewBox="0 0 272 92"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              fill={isDark ? '#ffffff' : '#EA4335'}
              d="M115.75 47.18c0 12.77-9.99 22.18-22.25 22.18s-22.25-9.41-22.25-22.18C71.25 34.32 81.24 25 93.5 25s22.25 9.32 22.25 22.18zm-9.74 0c0-7.98-5.79-13.44-12.51-13.44S80.99 39.2 80.99 47.18c0 7.9 5.79 13.44 12.51 13.44s12.51-5.55 12.51-13.44z"
            />
            <path
              fill={isDark ? '#ffffff' : '#FBBC05'}
              d="M163.75 47.18c0 12.77-9.99 22.18-22.25 22.18s-22.25-9.41-22.25-22.18c0-12.85 9.99-22.18 22.25-22.18s22.25 9.32 22.25 22.18zm-9.74 0c0-7.98-5.79-13.44-12.51-13.44s-12.51 5.46-12.51 13.44c0 7.9 5.79 13.44 12.51 13.44s12.51-5.55 12.51-13.44z"
            />
            <path
              fill={isDark ? '#ffffff' : '#4285F4'}
              d="M209.75 26.34v39.82c0 16.38-9.66 23.07-21.08 23.07-10.75 0-17.22-7.19-19.66-13.07l8.48-3.53c1.51 3.61 5.21 7.87 11.17 7.87 7.31 0 11.84-4.51 11.84-13v-3.19h-.34c-2.18 2.69-6.38 5.04-11.68 5.04-11.09 0-21.25-9.66-21.25-22.09 0-12.52 10.16-22.26 21.25-22.26 5.29 0 9.49 2.35 11.68 4.96h.34v-3.61h9.25zm-8.56 20.92c0-7.81-5.21-13.52-11.84-13.52-6.72 0-12.35 5.71-12.35 13.52 0 7.73 5.63 13.36 12.35 13.36 6.63 0 11.84-5.63 11.84-13.36z"
            />
            <path fill={isDark ? '#ffffff' : '#34A853'} d="M225 3v65h-9.5V3h9.5z" />
            <path
              fill={isDark ? '#ffffff' : '#EA4335'}
              d="M262.02 54.48l7.56 5.04c-2.44 3.61-8.32 9.83-18.48 9.83-12.6 0-22.01-9.74-22.01-22.18 0-13.19 9.49-22.18 20.92-22.18 11.51 0 17.14 9.16 18.98 14.11l1.01 2.52-29.65 12.28c2.27 4.45 5.8 6.72 10.75 6.72 4.96 0 8.4-2.44 10.92-6.14zm-23.27-7.98l19.82-8.23c-1.09-2.77-4.37-4.7-8.23-4.7-4.95 0-11.84 4.37-11.59 12.93z"
            />
            <path
              fill={isDark ? '#ffffff' : '#4285F4'}
              d="M35.29 41.41V32H67c.31 1.64.47 3.58.47 5.68 0 7.06-1.93 15.79-8.15 22.01-6.05 6.3-13.78 9.66-24.02 9.66C16.32 69.35.36 53.89.36 34.91.36 15.93 16.32.47 35.3.47c10.5 0 17.98 4.12 23.6 9.49l-6.64 6.64c-4.03-3.78-9.49-6.72-16.97-6.72-13.86 0-24.7 11.17-24.7 25.03 0 13.86 10.84 25.03 24.7 25.03 8.99 0 14.11-3.61 17.39-6.89 2.66-2.66 4.41-6.46 5.1-11.65l-22.49.01z"
            />
          </svg>
        </div>

        {/* Authentic Mobile Google Search Pill — tapping search box also arms/re-arms voice input */}
        <form
          onSubmit={handleSearchSubmit}
          onClick={() => onSearchBoxVoiceTrigger?.()}
          className={`w-full max-w-[440px] h-[46px] rounded-full flex items-center px-3.5 gap-3 ${
            isDark
              ? 'bg-[#303134] border border-[#5f6368]/60 shadow-[0_1px_6px_rgba(0,0,0,0.35)]'
              : 'bg-white border border-[#dfe1e5] shadow-[0_1px_6px_rgba(32,33,36,0.12)]'
          }`}
        >
          <svg
            className="w-5 h-5 text-[#9aa0a6] shrink-0"
            viewBox="0 0 24 24"
            fill="currentColor"
          >
            <path d="M15.5 14h-.79l-.28-.27A6.471 6.471 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z" />
          </svg>
          {keyboardMicMode ? (
            <input
              ref={dictationInputRef}
              type="text"
              inputMode="text"
              enterKeyHint="search"
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="none"
              spellCheck={false}
              aria-label="Search"
              onInput={(e) => onDictationValue?.(e.currentTarget.value)}
              onCompositionUpdate={(e) => onDictationValue?.(e.currentTarget.value)}
              onCompositionEnd={(e) => onDictationValue?.(e.currentTarget.value)}
              className={`flex-1 bg-transparent text-[16px] focus:outline-none select-text ${
                triggeredSynonym
                  ? isDark
                    ? 'text-[#e8eaed]'
                    : 'text-[#202124]'
                  : 'text-transparent caret-transparent'
              }`}
            />
          ) : (
            <input
              type="search"
              value={displayQuery}
              onChange={(e) => setQuery(e.target.value)}
              aria-label="Search"
              className={`flex-1 bg-transparent text-[16px] focus:outline-none select-text ${
                isDark ? 'text-[#e8eaed]' : 'text-[#202124]'
              }`}
            />
          )}
          {/* Google Mic Icon */}
          <svg className="w-[22px] h-[22px] shrink-0" viewBox="0 0 24 24">
            <path
              fill="#4285F4"
              d="m12 15c1.66 0 3-1.31 3-2.97v-7.02c0-1.66-1.34-3.01-3-3.01s-3 1.34-3 3.01v7.02c0 1.66 1.34 2.97 3 2.97z"
            />
            <path fill="#34A853" d="m11 18.08h2v3.92h-2z" />
            <path
              fill="#FBBC05"
              d="m7.05 16.87c-1.27-1.33-2.05-2.83-2.05-4.87h2c0 1.45 0.56 2.42 1.47 3.38v0.32l-1.15 1.18z"
            />
            <path
              fill="#EA4335"
              d="m12 16.93a4.97 5.25 0 0 1 -3.54 -1.55l-1.41 1.49c1.26 1.34 3.02 2.13 4.95 2.13 3.87 0 6.99-2.92 6.99-7h-1.99c0 2.92-2.24 4.93-5 4.93z"
            />
          </svg>
          {/* Google Lens Icon */}
          <svg className="w-[22px] h-[22px] shrink-0" viewBox="0 0 192 192">
            <rect fill="none" height="192" width="192" />
            <g>
              <circle fill="#4285F4" cx="96" cy="104.15" r="28" />
              <path
                fill="#EA4335"
                d="M160,72v40.15V136c0,1.69-0.34,3.29-0.82,4.82v0v0c-1.57,4.92-5.43,8.78-10.35,10.35h0v0 c-1.53,0.49-3.13,0.82-4.82,0.82H66l16,16h50h12c4.42,0,8.63-0.9,12.46-2.51c3.83-1.62,7.28-3.96,10.17-6.86 c1.45-1.45,2.76-3.03,3.91-4.72c2.3-3.4,3.96-7.28,4.81-11.44c0.43-2.08,0.65-4.24,0.65-6.45v-12V96.15V84l-6-19l-10.82,2.18 C159.66,68.71,160,70.31,160,72z"
              />
              <path
                fill="#4285F4"
                d="M32,72c0-1.69,0.34-3.29,0.82-4.82c1.57-4.92,5.43-8.78,10.35-10.35C44.71,56.34,46.31,56,48,56 h96c1.69,0,3.29,0.34,4.82,0.82c0,0,0,0,0,0L149,45l-17-5l-16-16h-13.44H96h-6.56H76L60,40H48c-17.67,0-32,14.33-32,32v12v20l16,16 V72z"
              />
              <path
                fill="#34A853"
                d="M144,40h-12l16.83,16.83c1.23,0.39,2.39,0.93,3.47,1.59c2.16,1.32,3.97,3.13,5.29,5.29 c0.66,1.08,1.2,2.24,1.59,3.47v0L176,84V72C176,54.33,161.67,40,144,40z"
              />
              <path
                fill="#FBBC05"
                d="M48,168h39.89h16.11H124l-16-16H48c-8.82,0-16-7.18-16-16v-20l-16-16v24v12C16,153.67,30.33,168,48,168z"
              />
            </g>
          </svg>
        </form>

        {/* Optional Debug Transcript Box — positioned right below the search bar (ALWAYS above iOS keyboard) */}
        {debugOverlay && (
          <div className="w-full max-w-[440px] mt-3 rounded-2xl bg-zinc-950/95 border border-emerald-500/40 text-emerald-300 text-[13px] leading-snug font-mono p-3 shadow-xl whitespace-pre-wrap break-words">
            {debugInfo || `status: ${micStatus}`}
          </div>
        )}

        {/* Realistic Trending Searches Section */}
        <div className="w-full max-w-[440px] mt-7 px-1">
          <div className="flex items-center justify-between mb-2">
            <h2
              className={`text-[18px] font-normal ${
                isDark ? 'text-[#e8eaed]' : 'text-[#202124]'
              }`}
            >
              Trending searches
            </h2>
            <svg
              className={`w-5 h-5 ${isDark ? 'text-[#9aa0a6]' : 'text-[#70757a]'}`}
              viewBox="0 0 24 24"
              fill="currentColor"
            >
              <path d="M12 8c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm0 2c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0 6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z" />
            </svg>
          </div>
          <ul
            className={`divide-y ${
              isDark ? 'divide-[#3c4043]' : 'divide-[#dadce0]/70'
            }`}
          >
            {TRENDING_SEARCHES.map((item) => (
              <li key={item}>
                <button
                  type="button"
                  onClick={() => navigateToGoogle(item)}
                  className={`w-full py-3 flex items-center gap-3.5 text-left ${
                    isDark ? 'active:bg-[#303134]' : 'active:bg-zinc-100'
                  }`}
                >
                  <svg
                    className={`w-5 h-5 shrink-0 ${
                      isDark ? 'text-[#9aa0a6]' : 'text-[#70757a]'
                    }`}
                    viewBox="0 0 24 24"
                    fill="currentColor"
                  >
                    <path d="M16 6l2.29 2.29-4.88 4.88-4-4L2 16.59 3.41 18l6-6 4 4 6.3-6.29L22 12V6z" />
                  </svg>
                  <span
                    className={`text-[15px] ${
                      isDark ? 'text-[#e8eaed]' : 'text-[#202124]'
                    }`}
                  >
                    {item}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </main>

      {/* Authentic Mobile Google Footer */}
      <footer
        className={`shrink-0 px-4 pt-3 pb-[max(env(safe-area-inset-bottom),16px)] text-xs ${
          isDark
            ? 'bg-[#171717] text-[#9aa0a6] border-t border-[#3c4043]'
            : 'bg-[#f2f2f2] text-[#70757a] border-t border-[#dadce0]'
        }`}
      >
        <div className="mb-2 text-[13px]">United States</div>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-[12px]">
          <span>Dark theme: {isDark ? 'On' : 'Off'}</span>
          <span>Settings</span>
          <span>Privacy</span>
          <span>Terms</span>
        </div>
      </footer>

      {/* Hold any corner (700ms) to return to Home Screen */}
      {(['top-0 left-0', 'top-0 right-0', 'bottom-0 left-0', 'bottom-0 right-0'] as const).map(
        (pos) => (
          <div
            key={pos}
            onPointerDown={handleCornerHoldStart}
            onPointerUp={handleCornerHoldCancel}
            onPointerCancel={handleCornerHoldCancel}
            onPointerLeave={handleCornerHoldCancel}
            className={`absolute ${pos} w-16 h-16 z-30`}
          />
        )
      )}

      {/* Subtle 3px performer status dot (optional, bottom-left) */}
      {stealthDot && (
        <div
          className={`absolute bottom-2 left-2 w-[3px] h-[3px] rounded-full transition-colors duration-200 pointer-events-none z-40 ${dotColor}`}
        />
      )}
    </div>
  );
}
