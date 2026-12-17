'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Trophy, Heart, Clock } from 'lucide-react';
import { useEvent } from '@/context/EventContext';
import { formatPin } from '@/lib/pin';

// How long the "voting is open" announcement fills the screen before the slideshow comes back
const INTRO_MS = 9000;
// The last seconds are counted down in big numbers across the screen
const FINAL_SECONDS = 10;

const formatClock = (seconds: number) => {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  return h > 0 ? `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}` : `${m}:${String(s).padStart(2, '0')}`;
};

/**
 * The live contest on the big screen, from start to the end of voting:
 * 1. When the host opens voting: a full-screen announcement with the tag, the time left and how to vote.
 * 2. Then a countdown card stays on top of the slideshow (time left + votes so far).
 * 3. The last 10 seconds are counted down in big numbers; then ProjectorWinnerReveal takes over.
 * Click, tap or Esc closes the announcement early.
 */
export default function ProjectorRoundCountdown() {
  const { votingRound, currentEvent, getPrompt, eventsLoaded } = useEvent();
  const [introKey, setIntroKey] = useState<string | null>(null);
  const seenRef = useRef<{ ready: boolean; open: boolean; key: string }>({ ready: false, open: false, key: '' });

  const roundKey = `${votingRound.promptId}|${votingRound.endsAt || ''}`;
  const isOpen = votingRound.isOpen;

  // Announce a round that opens while this screen is showing (not one already running when it was opened)
  useEffect(() => {
    if (!eventsLoaded) return;
    const seen = seenRef.current;
    if (!seen.ready) {
      seenRef.current = { ready: true, open: isOpen, key: roundKey };
      return;
    }
    if (isOpen && (!seen.open || seen.key !== roundKey)) setIntroKey(roundKey);
    if (!isOpen) setIntroKey(null);
    seenRef.current = { ready: true, open: isOpen, key: roundKey };
  }, [eventsLoaded, isOpen, roundKey]);

  useEffect(() => {
    if (!introKey) return;
    const timer = setTimeout(() => setIntroKey(null), INTRO_MS);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIntroKey(null);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('keydown', onKey);
    };
  }, [introKey]);

  if (!isOpen) return null;

  const prompt = getPrompt(votingRound.promptId);
  const secondsLeft = votingRound.secondsLeft;
  const votes = currentEvent.roundVoteTotal ?? 0;
  const isFinal = secondsLeft !== null && secondsLeft > 0 && secondsLeft <= FINAL_SECONDS;
  const isUrgent = secondsLeft !== null && secondsLeft <= 60;
  const showIntro = introKey === roundKey && !isFinal;

  return (
    <>
      {/* 2. Countdown card, always on top of the slideshow while voting is open */}
      {!showIntro && (
        // The outer box centres it; the inner one animates (an animation's transform would undo the centring)
        <div className="absolute z-40 top-[52px] sm:top-[64px] inset-x-0 flex justify-center px-4 pointer-events-none">
          <div
            className={`animate-fade-up max-w-full flex items-center gap-[clamp(8px,1.4vmin,18px)] pl-[clamp(6px,1vmin,12px)] pr-[clamp(12px,2vmin,26px)] py-[clamp(6px,1vmin,12px)] rounded-full backdrop-blur-2xl border shadow-[0_14px_40px_rgba(28,40,32,0.16)] ${
              isUrgent ? 'bg-[#1C2820]/90 border-white/10 text-white' : 'bg-white/95 border-white/80 text-[#1C2820]'
            }`}
            role="status"
            aria-live="off"
          >
            <span className="w-[clamp(30px,5vmin,56px)] h-[clamp(30px,5vmin,56px)] rounded-full bg-[#E9EFEA] text-[#2D4A3A] flex items-center justify-center shrink-0">
              <Trophy className="w-1/2 h-1/2" />
            </span>
            <span className="min-w-0 max-w-[40vw]">
              <span className={`block text-[clamp(10px,1.4vmin,16px)] font-semibold uppercase tracking-[0.12em] ${isUrgent ? 'text-white/60' : 'text-[#2D4A3A]/70'}`}>
                Vote now
              </span>
              <span className="block text-[clamp(13px,2vmin,24px)] font-semibold truncate leading-tight">
                {prompt.icon} {prompt.label}
              </span>
            </span>
            {secondsLeft !== null && (
              <span
                className={`font-semibold tabular-nums leading-none text-[clamp(22px,4.4vmin,56px)] ${isUrgent ? 'text-[#9BC4A8] animate-pulse' : 'text-[#2D4A3A]'}`}
              >
                {formatClock(secondsLeft)}
              </span>
            )}
            <span className={`flex items-center gap-1 text-[clamp(12px,1.8vmin,22px)] font-semibold tabular-nums ${isUrgent ? 'text-white/80' : 'text-[#1C2820]/60'}`}>
              <Heart className="w-[1em] h-[1em]" fill="currentColor" /> {votes}
            </span>
          </div>
        </div>
      )}

      {/* 1. Announcement when voting opens */}
      {showIntro && (
        <div
          className="fixed inset-0 z-[140] overflow-hidden bg-[#FAF8F5] text-[#1C2820] cursor-pointer animate-fade-up"
          style={{ animationDuration: '500ms' }}
          onClick={() => setIntroKey(null)}
          role="dialog"
          aria-modal="true"
          aria-label="Live photo contest is open"
        >
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(116,168,134,0.20),transparent_65%)] pointer-events-none" />
          <div className="relative h-full flex flex-col items-center justify-center text-center px-[6vw]">
            <span className="inline-flex items-center gap-[1vmin] h-[5.5vmin] min-h-8 px-[2.4vmin] rounded-full bg-[#2D4A3A] text-white text-[clamp(13px,2.2vmin,26px)] font-bold animate-fade-up">
              <Trophy className="w-[2.6vmin] h-[2.6vmin] min-w-4 min-h-4" /> Live photo contest
            </span>
            <h1
              className="mt-[3.5vmin] font-serif text-[clamp(34px,8.5vmin,120px)] leading-[1.04] font-medium tracking-tight max-w-[88vw] animate-fade-up"
              style={{ animationDelay: '200ms' }}
            >
              {prompt.icon} {prompt.label}
            </h1>
            <p
              className="mt-[3vmin] text-[clamp(18px,3.6vmin,46px)] font-medium text-[#2D4A3A] animate-fade-up"
              style={{ animationDelay: '500ms' }}
            >
              Voting is open. Vote for your favourite on your phone!
            </p>
            {secondsLeft !== null && (
              <div className="mt-[4vmin] flex flex-col items-center animate-fade-up" style={{ animationDelay: '800ms' }}>
                <span className="text-[clamp(12px,1.8vmin,22px)] font-semibold uppercase tracking-[0.16em] text-[#1C2820]/50 flex items-center gap-[0.8vmin]">
                  <Clock className="w-[1.1em] h-[1.1em]" /> Time left
                </span>
                <span className="mt-[1vmin] font-semibold tabular-nums leading-none text-[clamp(56px,16vmin,220px)] text-[#1C2820]">
                  {formatClock(secondsLeft)}
                </span>
              </div>
            )}
            <p
              className="mt-[4vmin] text-[clamp(14px,2.4vmin,30px)] text-[#1C2820]/60 animate-fade-up"
              style={{ animationDelay: '1100ms' }}
            >
              memorieaisle.com/join · PIN{' '}
              <span className="font-semibold text-[#2D4A3A] tabular-nums">{formatPin(currentEvent.code)}</span>
            </p>
          </div>
        </div>
      )}

      {/* 3. The final seconds, big across the screen */}
      {isFinal && (
        <div className="fixed inset-0 z-[140] pointer-events-none flex flex-col items-center justify-center bg-[#FAF8F5]/55 backdrop-blur-[2px]">
          <span className="text-[clamp(14px,2.6vmin,32px)] font-semibold uppercase tracking-[0.18em] text-[#2D4A3A]">
            Last chance to vote
          </span>
          <span
            key={secondsLeft}
            className="mt-[1vmin] font-serif font-medium tabular-nums leading-none text-[clamp(120px,40vmin,520px)] text-[#1C2820] drop-shadow-[0_10px_40px_rgba(45,74,58,0.25)] animate-countdown-pop"
          >
            {secondsLeft}
          </span>
        </div>
      )}
    </>
  );
}
