'use client';

import React, { useRef, useState } from 'react';
import {
  AppSettings,
  compressImageFile,
  GoogleThemeMode,
  InjectFormat,
  MicInputMode,
  SafariLaunchMode,
  sampleTopStripColor,
  TriggerMode,
} from '@/lib/settings';
import { buildSafariSearchUrl } from '@/components/FakeGoogleView';
import {
  DICTIONARY_WORD_COUNT,
  extractBeforeTrigger,
  extractBetweenTriggers,
  findNaturalSynonym,
} from '@/lib/synonymEngine';
import {
  ArrowLeft,
  CheckCircle2,
  ImagePlus,
  Mic,
  Play,
  Send,
  Sparkles,
  Trash2,
} from 'lucide-react';

interface SettingsViewProps {
  settings: AppSettings;
  onChange: (next: AppSettings) => void;
  onDone: () => void;
}

export function SettingsView({ settings, onChange, onDone }: SettingsViewProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const previewRef = useRef<HTMLDivElement | null>(null);
  const draggingRef = useRef<{
    startX: number;
    startY: number;
    origX: number;
    origY: number;
  } | null>(null);

  const [uploadError, setUploadError] = useState<string | null>(null);
  const [testPhrase, setTestPhrase] = useState('a remote now');
  const [testResult, setTestResult] = useState<{
    captured: string | null;
    synonym: string | null;
    candidates: string[];
  } | null>(null);
  const [injectStatus, setInjectStatus] = useState<string | null>(null);
  const [testingInject, setTestingInject] = useState(false);

  const update = (patch: Partial<AppSettings>) => {
    onChange({ ...settings, ...patch });
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError(null);
    try {
      const dataUrl = await compressImageFile(file);
      const topColor = await sampleTopStripColor(dataUrl);
      update({ screenshotDataUrl: dataUrl, screenshotTopColor: topColor });
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Failed to load image');
    }
  };

  const handleHotspotPointerDown = (e: React.PointerEvent) => {
    e.preventDefault();
    e.stopPropagation();
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    draggingRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      origX: settings.hotspot.x,
      origY: settings.hotspot.y,
    };
  };

  const handleHotspotPointerMove = (e: React.PointerEvent) => {
    if (!draggingRef.current || !previewRef.current) return;
    const rect = previewRef.current.getBoundingClientRect();
    const dxPct = ((e.clientX - draggingRef.current.startX) / rect.width) * 100;
    const dyPct = ((e.clientY - draggingRef.current.startY) / rect.height) * 100;

    const nextX = Math.max(
      0,
      Math.min(100 - settings.hotspot.width, draggingRef.current.origX + dxPct)
    );
    const nextY = Math.max(
      0,
      Math.min(100 - settings.hotspot.height, draggingRef.current.origY + dyPct)
    );

    update({
      hotspot: {
        ...settings.hotspot,
        x: Math.round(nextX * 10) / 10,
        y: Math.round(nextY * 10) / 10,
      },
    });
  };

  const handleHotspotPointerUp = () => {
    draggingRef.current = null;
  };

  const runDryTest = async () => {
    const captured =
      settings.triggerMode === 'end-only'
        ? extractBeforeTrigger(testPhrase, settings.endWord)
        : extractBetweenTriggers(
            testPhrase,
            settings.startWord,
            settings.endWord
          );
    if (!captured) {
      setTestResult({ captured: null, synonym: null, candidates: [] });
      return;
    }
    const res = await findNaturalSynonym(captured);
    setTestResult({
      captured: res.original,
      synonym: res.synonym,
      candidates: res.candidates,
    });
  };

  const runInjectTest = async () => {
    if (!settings.injectId.trim()) {
      setInjectStatus('Enter an Inject ID first.');
      return;
    }
    setTestingInject(true);
    setInjectStatus(null);
    try {
      const res = await fetch('/api/inject', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          injectId: settings.injectId.trim(),
          word: 'ocean',
          format: settings.injectFormat,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        status?: number;
        error?: string;
      };
      if (data.ok) {
        setInjectStatus(`Success (${data.status}) — sent "ocean"`);
      } else {
        setInjectStatus(
          `Response ${data.status || 'error'}: ${data.error || 'Check ID/format'}`
        );
      }
    } catch (err) {
      setInjectStatus(err instanceof Error ? err.message : 'Test failed');
    } finally {
      setTestingInject(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-zinc-950 text-zinc-100 overflow-y-auto overscroll-contain">
      <div className="max-w-lg mx-auto px-4 pt-[max(env(safe-area-inset-top),16px)] pb-24 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between sticky top-0 bg-zinc-950/95 py-3 z-20 border-b border-zinc-800/80">
          <button
            type="button"
            onClick={onDone}
            className="flex items-center gap-1.5 text-sm font-medium text-blue-400 active:text-blue-300"
          >
            <ArrowLeft className="w-4 h-4" />
            Home Screen
          </button>
          <span className="text-xs text-zinc-400">
            {DICTIONARY_WORD_COUNT.toLocaleString()} words loaded
          </span>
        </div>

        {/* 1. Home Screen Screenshot & Hotspot */}
        <section className="bg-zinc-900/90 border border-zinc-800 rounded-2xl p-4 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold">Home Screen Screenshot</h2>
              <p className="text-xs text-zinc-400">
                Upload your iPhone home screen & drag the box over your Google icon.
              </p>
            </div>
            {settings.screenshotDataUrl && (
              <button
                type="button"
                onClick={() => update({ screenshotDataUrl: null })}
                className="p-2 text-zinc-400 hover:text-red-400"
                title="Remove screenshot"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="hidden"
          />

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="w-full py-2.5 px-4 rounded-xl bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-sm font-medium flex items-center justify-center gap-2"
          >
            <ImagePlus className="w-4 h-4 text-blue-400" />
            {settings.screenshotDataUrl ? 'Replace Screenshot' : 'Upload Screenshot'}
          </button>

          {uploadError && (
            <p className="text-xs text-red-400">{uploadError}</p>
          )}

          {settings.screenshotDataUrl && (
            <div className="space-y-3">
              <div
                ref={previewRef}
                className="relative w-56 mx-auto aspect-[9/19.5] rounded-2xl overflow-hidden border border-zinc-700 bg-black touch-none"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={settings.screenshotDataUrl}
                  alt="Home screen preview"
                  draggable={false}
                  className="w-full h-full object-cover object-center pointer-events-none select-none"
                />
                <div
                  onPointerDown={handleHotspotPointerDown}
                  onPointerMove={handleHotspotPointerMove}
                  onPointerUp={handleHotspotPointerUp}
                  onPointerCancel={handleHotspotPointerUp}
                  style={{
                    left: `${settings.hotspot.x}%`,
                    top: `${settings.hotspot.y}%`,
                    width: `${settings.hotspot.width}%`,
                    height: `${settings.hotspot.height}%`,
                  }}
                  className="absolute border-2 border-blue-400 bg-blue-500/35 rounded-xl cursor-move flex items-center justify-center text-[10px] font-bold text-white shadow"
                >
                  TAP
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <label className="space-y-1">
                  <span className="text-zinc-400">Width ({settings.hotspot.width}%)</span>
                  <input
                    type="range"
                    min={8}
                    max={45}
                    value={settings.hotspot.width}
                    onChange={(e) =>
                      update({
                        hotspot: { ...settings.hotspot, width: Number(e.target.value) },
                      })
                    }
                    className="w-full accent-blue-500"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-zinc-400">Height ({settings.hotspot.height}%)</span>
                  <input
                    type="range"
                    min={5}
                    max={30}
                    value={settings.hotspot.height}
                    onChange={(e) =>
                      update({
                        hotspot: { ...settings.hotspot, height: Number(e.target.value) },
                      })
                    }
                    className="w-full accent-blue-500"
                  />
                </label>
              </div>
            </div>
          )}
        </section>

        {/* 2. Trigger Words */}
        <section className="bg-zinc-900/90 border border-zinc-800 rounded-2xl p-4 space-y-4">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-blue-400" />
            <h2 className="text-base font-semibold">Trigger Words</h2>
          </div>

          <label className="block space-y-1">
            <span className="text-xs text-zinc-400">Trigger Mode</span>
            <select
              value={settings.triggerMode}
              onChange={(e) =>
                update({ triggerMode: e.target.value as TriggerMode })
              }
              className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-700 text-sm focus:outline-none focus:border-blue-500"
            >
              <option value="end-only">Word Before Trigger (Single Trigger)</option>
              <option value="start-end">Word Between Start &amp; End</option>
            </select>
            <p className="text-[11px] text-zinc-500">
              {settings.triggerMode === 'end-only'
                ? 'Say any object followed by your trigger word (e.g. "remote now") — grabs the object word right before it.'
                : 'Grabs the first object word spoken between your Start and End trigger words.'}
            </p>
          </label>

          {settings.triggerMode === 'end-only' ? (
            <label className="block space-y-1">
              <span className="text-xs text-zinc-400">Trigger Word (spoken after the object)</span>
              <input
                type="text"
                value={settings.endWord}
                onChange={(e) => update({ endWord: e.target.value })}
                placeholder="now"
                className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-700 text-sm focus:outline-none focus:border-blue-500"
              />
            </label>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              <label className="space-y-1">
                <span className="text-xs text-zinc-400">Start Trigger</span>
                <input
                  type="text"
                  value={settings.startWord}
                  onChange={(e) => update({ startWord: e.target.value })}
                  placeholder="imagine"
                  className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-700 text-sm focus:outline-none focus:border-blue-500"
                />
              </label>
              <label className="space-y-1">
                <span className="text-xs text-zinc-400">End Trigger</span>
                <input
                  type="text"
                  value={settings.endWord}
                  onChange={(e) => update({ endWord: e.target.value })}
                  placeholder="now"
                  className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-700 text-sm focus:outline-none focus:border-blue-500"
                />
              </label>
            </div>
          )}

          {/* Dry Test Box */}
          <div className="pt-2 border-t border-zinc-800 space-y-2">
            <span className="text-xs text-zinc-400">Test Trigger & Synonym Engine</span>
            <div className="flex gap-2">
              <input
                type="text"
                value={testPhrase}
                onChange={(e) => setTestPhrase(e.target.value)}
                className="flex-1 px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-700 text-xs focus:outline-none focus:border-blue-500"
              />
              <button
                type="button"
                onClick={runDryTest}
                className="px-3 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-xs font-medium"
              >
                Test
              </button>
            </div>
            {testResult && (
              <div className="text-xs rounded-xl bg-zinc-950 border border-zinc-800 p-2.5">
                {testResult.captured ? (
                  <div className="space-y-1">
                    <div>
                      Captured: <span className="text-zinc-200 font-medium">{testResult.captured}</span>
                      {' → '}
                      Synonym: <span className="text-emerald-400 font-semibold">{testResult.synonym}</span>
                    </div>
                    {testResult.candidates.length > 1 && (
                      <div className="text-zinc-500">
                        Other matches: {testResult.candidates.slice(1).join(', ')}
                      </div>
                    )}
                  </div>
                ) : (
                  <span className="text-amber-400">
                    No match found between &ldquo;{settings.startWord}&rdquo; and &ldquo;{settings.endWord}&rdquo;.
                  </span>
                )}
              </div>
            )}
          </div>
        </section>

        {/* 3. Mic & Timing */}
        <section className="bg-zinc-900/90 border border-zinc-800 rounded-2xl p-4 space-y-4">
          <div className="flex items-center gap-2">
            <Mic className="w-4 h-4 text-blue-400" />
            <h2 className="text-base font-semibold">Mic & Timing</h2>
          </div>

          <label className="block space-y-1">
            <span className="text-xs text-zinc-400">Speech Input Mode</span>
            <select
              value={settings.micInputMode}
              onChange={(e) =>
                update({ micInputMode: e.target.value as MicInputMode })
              }
              className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-700 text-sm focus:outline-none focus:border-blue-500"
            >
              <option value="web-speech">Web Speech (Auto Mic)</option>
              <option value="keyboard-mic">iOS Keyboard Mic (Dictation)</option>
            </select>
            <p className="text-[11px] text-zinc-500">
              {settings.micInputMode === 'keyboard-mic'
                ? 'Opens the iOS keyboard silently on Fake Google—tap the keyboard mic button to dictate stealthily with Apple on-device dictation.'
                : 'Starts Safari speech recognition automatically when you tap the Google icon.'}
            </p>
          </label>

          {settings.micInputMode === 'web-speech' && (
            <>
              <label className="block space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-zinc-300">Countdown before arming</span>
                  <span className="text-blue-400 font-medium">
                    {settings.countdownSeconds === 0
                      ? 'Instant (0s)'
                      : `${settings.countdownSeconds}s`}
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={20}
                  value={settings.countdownSeconds}
                  onChange={(e) => update({ countdownSeconds: Number(e.target.value) })}
                  className="w-full accent-blue-500"
                />
                <p className="text-[11px] text-zinc-500">
                  Mic starts on home-screen tap (required by iOS), but ignores speech until countdown ends.
                </p>
              </label>

              <label className="flex items-center justify-between text-sm">
                <span>Constant mic monitoring (auto-restart)</span>
                <input
                  type="checkbox"
                  checked={settings.constantMonitoring}
                  onChange={(e) => update({ constantMonitoring: e.target.checked })}
                  className="w-4 h-4 accent-blue-500"
                />
              </label>

              <label className="flex items-center justify-between text-sm">
                <span>Stop mic immediately after trigger</span>
                <input
                  type="checkbox"
                  checked={settings.stopMicOnTrigger}
                  onChange={(e) => update({ stopMicOnTrigger: e.target.checked })}
                  className="w-4 h-4 accent-blue-500"
                />
              </label>
            </>
          )}

          <label className="flex items-center justify-between text-sm">
            <span>Stealth 3px status dot (bottom-left)</span>
            <input
              type="checkbox"
              checked={settings.stealthDot}
              onChange={(e) => update({ stealthDot: e.target.checked })}
              className="w-4 h-4 accent-blue-500"
            />
          </label>

          <label className="flex items-center justify-between text-sm">
            <span>Debug transcript bar (for testing)</span>
            <input
              type="checkbox"
              checked={settings.debugOverlay}
              onChange={(e) => update({ debugOverlay: e.target.checked })}
              className="w-4 h-4 accent-blue-500"
            />
          </label>
        </section>

        {/* 4. Output & Inject */}
        <section className="bg-zinc-900/90 border border-zinc-800 rounded-2xl p-4 space-y-4">
          <div className="flex items-center gap-2">
            <Send className="w-4 h-4 text-blue-400" />
            <h2 className="text-base font-semibold">Safari & Inject Output</h2>
          </div>

          <label className="flex items-center justify-between text-sm">
            <span>Open synonym search in real Safari</span>
            <input
              type="checkbox"
              checked={settings.openInSafari}
              onChange={(e) => update({ openInSafari: e.target.checked })}
              className="w-4 h-4 accent-blue-500"
            />
          </label>

          {settings.openInSafari && (
            <div className="space-y-2.5 pl-1">
              <label className="block space-y-1">
                <span className="text-xs text-zinc-400">Safari Launch Method</span>
                <select
                  value={settings.safariLaunchMode}
                  onChange={(e) =>
                    update({ safariLaunchMode: e.target.value as SafariLaunchMode })
                  }
                  className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-700 text-sm focus:outline-none focus:border-blue-500"
                >
                  <option value="x-safari">Real Safari App (x-safari-https://)</option>
                  <option value="https">In-App Safari Sheet (https://)</option>
                </select>
              </label>

              <button
                type="button"
                onClick={() => {
                  window.location.href = buildSafariSearchUrl(
                    'ocean',
                    settings.safariLaunchMode
                  );
                }}
                className="px-3.5 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-xs font-medium"
              >
                Test Safari Launch (&ldquo;ocean&rdquo;)
              </button>
            </div>
          )}

          <label className="block space-y-1 pt-2 border-t border-zinc-800">
            <span className="text-xs text-zinc-400">Fake Google Theme</span>
            <select
              value={settings.googleTheme}
              onChange={(e) =>
                update({ googleTheme: e.target.value as GoogleThemeMode })
              }
              className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-700 text-sm focus:outline-none focus:border-blue-500"
            >
              <option value="auto">Auto (match iPhone Light/Dark)</option>
              <option value="dark">Dark Mode</option>
              <option value="light">Light Mode</option>
            </select>
          </label>

          <div className="pt-2 border-t border-zinc-800 space-y-3">
            <label className="flex items-center justify-between text-sm">
              <span>Push synonym to Inject (11z.co)</span>
              <input
                type="checkbox"
                checked={settings.injectEnabled}
                onChange={(e) => update({ injectEnabled: e.target.checked })}
                className="w-4 h-4 accent-blue-500"
              />
            </label>

            {settings.injectEnabled && (
              <div className="space-y-3">
                <label className="block space-y-1">
                  <span className="text-xs text-zinc-400">Inject ID</span>
                  <input
                    type="text"
                    value={settings.injectId}
                    onChange={(e) => update({ injectId: e.target.value })}
                    placeholder="19470"
                    className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-700 text-sm focus:outline-none focus:border-blue-500"
                  />
                  <p className="text-[11px] text-zinc-500 truncate">
                    Endpoint: https://11z.co/_w/{settings.injectId || 'ID'}/selection
                  </p>
                </label>

                <label className="block space-y-1">
                  <span className="text-xs text-zinc-400">Request Format</span>
                  <select
                    value={settings.injectFormat}
                    onChange={(e) =>
                      update({ injectFormat: e.target.value as InjectFormat })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-700 text-sm focus:outline-none focus:border-blue-500"
                  >
                    <option value="get-value">GET (?value=synonym)</option>
                    <option value="get-word">GET (?word=synonym)</option>
                    <option value="post-json">POST JSON (&#123; value: synonym &#125;)</option>
                    <option value="post-form">POST Form (value=synonym)</option>
                  </select>
                </label>

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    disabled={testingInject}
                    onClick={runInjectTest}
                    className="px-3.5 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 disabled:opacity-50 text-xs font-medium"
                  >
                    {testingInject ? 'Testing...' : 'Test Inject'}
                  </button>
                  {injectStatus && (
                    <span className="text-xs text-zinc-300 flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      {injectStatus}
                    </span>
                  )}
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Launch Button */}
        <button
          type="button"
          onClick={onDone}
          className="w-full py-3.5 rounded-2xl bg-blue-600 active:bg-blue-700 text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-lg"
        >
          <Play className="w-4 h-4 fill-current" />
          Launch Performance Mode
        </button>

        <p className="text-[11px] text-center text-zinc-500 pb-4">
          Gestures: Two-finger swipe down anywhere opens Settings. Hold any corner on Fake Google to return to the Home Screen.
        </p>
      </div>
    </div>
  );
}
