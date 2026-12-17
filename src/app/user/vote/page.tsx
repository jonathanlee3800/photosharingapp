'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Heart,
  Trophy,
  Clock,
  Lock,
  Camera,
  Check,
  Sparkles,
  Image as ImageIcon,
} from 'lucide-react';
import { useEvent } from '@/context/EventContext';
import confetti from 'canvas-confetti';
import PhotoFrame from '@/components/PhotoFrame';

const formatCountdown = (seconds: number) => {
  const hrs = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;
  if (hrs > 0) {
    return `${hrs}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
};

// A stable pseudo-random rank for a photo, so the shuffle doesn't change on every re-render
const shuffleRank = (seed: string, id: string) => {
  let h = 2166136261;
  const s = seed + id;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
};

export default function VotePage() {
  const { currentEvent, publicMemories, votingRound, getPrompt, toggleVote, prompts, refreshPosts } = useEvent();

  const activePrompt = getPrompt(votingRound.promptId);

  // Each phone gets its own shuffle when it opens the page, so older photos aren't always last.
  // It stays fixed while the page is open (photos don't jump around while people vote),
  // and new entries land at random places instead of all at the top.
  const [shuffleSeed] = useState(() => Math.random().toString(36).slice(2));
  const contenders = publicMemories
    .filter((m) => m.promptId === votingRound.promptId)
    .sort((a, b) => shuffleRank(shuffleSeed, a.id) - shuffleRank(shuffleSeed, b.id));

  // When a round ends, load the final votes (they're hidden while voting is open)
  const closedAt = votingRound.closedAt;
  useEffect(() => {
    if (!votingRound.isOpen && closedAt) refreshPosts();
  }, [votingRound.isOpen, closedAt, refreshPosts]);

  // Results of the contests so far: every tag that has votes, the latest round first
  const results = prompts
    .map((p) => ({
      prompt: p,
      ranked: publicMemories.filter((m) => m.promptId === p.id && m.votes > 0).sort((a, b) => b.votes - a.votes),
    }))
    .filter((r) => r.ranked.length > 0)
    .sort((a, b) => Number(b.prompt.id === votingRound.promptId) - Number(a.prompt.id === votingRound.promptId));

  const handleVoteClick = (id: string, alreadyVoted?: boolean) => {
    toggleVote(id);
    if (alreadyVoted) return;
    try {
      confetti({
        particleCount: 40,
        spread: 70,
        origin: { y: 0.7 },
        colors: ['#2D4A3A', '#74A886', '#E9EFEA', '#9BC4A8'],
      });
    } catch (e) {}
  };

  // No round running, but earlier contests have results: show them
  if (!votingRound.isOpen && results.length > 0) {
    return (
      <div className="w-full max-w-4xl mx-auto px-4 md:px-8 pt-6 md:pt-10 pb-8 md:pb-16 space-y-8">
        <header className="space-y-2 animate-fade-up">
          <p className="text-[12px] uppercase tracking-[0.16em] font-semibold text-[#2D4A3A]/80 flex items-center gap-1.5">
            <Trophy className="w-3.5 h-3.5" /> Contest results
          </p>
          <h1 className="font-serif text-[34px] md:text-[48px] leading-[1.05] font-medium tracking-tight text-[#1C2820]">
            {results.length === 1 ? 'And the winner is…' : 'The winners so far'}
          </h1>
          <p className="text-[14px] md:text-[15px] text-[#1C2820]/55 flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-[#74A886] shrink-0" />
            The next contest opens right here when the hosts start it.
          </p>
        </header>

        {results.map(({ prompt, ranked }, sectionIndex) => {
          const top = ranked[0].votes;
          const winners = ranked.filter((m) => m.votes === top);
          const others = ranked.filter((m) => m.votes < top).slice(0, 9);
          return (
            <section
              key={prompt.id}
              className="space-y-3 animate-fade-up"
              style={{ animationDelay: `${sectionIndex * 120}ms` }}
              aria-label={`Results for ${prompt.label}`}
            >
              <h2 className="text-[18px] md:text-[20px] font-semibold text-[#1C2820] leading-snug">
                {prompt.icon} {prompt.label}
              </h2>

              {/* Winner (or tied winners) */}
              <div className={`grid gap-3 ${winners.length > 1 ? 'grid-cols-2' : 'grid-cols-1'}`}>
                {winners.map((w) => (
                  <article
                    key={w.id}
                    className="rounded-[22px] overflow-hidden bg-white border-2 border-[#2D4A3A] shadow-[0_12px_36px_rgba(45,74,58,0.22)]"
                  >
                    <div className={`relative bg-black/5 ${winners.length > 1 ? 'aspect-[4/5]' : 'aspect-[4/3] md:aspect-[16/10]'}`}>
                      {w.type === 'video' ? (
                        <video src={w.url} muted playsInline preload="metadata" controls className="absolute inset-0 w-full h-full object-contain bg-black" />
                      ) : (
                        <PhotoFrame src={w.url} alt={w.caption} />
                      )}
                      <span className="absolute top-2.5 left-2.5 h-8 px-3 rounded-full bg-[#2D4A3A] text-white text-[13px] font-bold flex items-center gap-1.5 shadow-sm">
                        🏆 {winners.length > 1 ? 'Tied winner' : 'Winner'}
                      </span>
                    </div>
                    <div className="p-3 md:p-4 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-[15px] md:text-[17px] font-semibold text-[#1C2820] truncate">{w.guestName}</p>
                        {w.caption && <p className="text-[13px] text-[#1C2820]/55 line-clamp-1">“{w.caption}”</p>}
                      </div>
                      <span className="shrink-0 flex items-center gap-1 text-[15px] font-semibold text-[#2D4A3A] tabular-nums">
                        <Heart className="w-4 h-4" fill="currentColor" /> {w.votes}
                      </span>
                    </div>
                  </article>
                ))}
              </div>

              {/* Everyone else with votes */}
              {others.length > 0 && (
                <ol className="rounded-[20px] bg-white border border-[#1C2820]/[0.06] divide-y divide-[#1C2820]/[0.06] overflow-hidden">
                  {others.map((m) => {
                    const place = ranked.filter((r) => r.votes > m.votes).length + 1;
                    return (
                      <li key={m.id} className="flex items-center gap-3 p-2.5 pr-4">
                        <span className="w-7 text-center text-[14px] font-semibold text-[#1C2820]/50 tabular-nums shrink-0">
                          {place === 2 ? '🥈' : place === 3 ? '🥉' : place}
                        </span>
                        {m.type === 'video' ? (
                          <video src={m.url} muted playsInline preload="metadata" className="w-12 h-12 rounded-xl object-cover bg-black shrink-0" />
                        ) : (
                          <img src={m.url} alt="" loading="lazy" className="w-12 h-12 rounded-xl object-cover bg-black/5 shrink-0" />
                        )}
                        <p className="flex-1 min-w-0 text-[14px] font-medium text-[#1C2820] truncate">{m.guestName}</p>
                        <span className="shrink-0 flex items-center gap-1 text-[14px] font-semibold text-[#2D4A3A] tabular-nums">
                          <Heart className="w-3.5 h-3.5" fill="currentColor" /> {m.votes}
                        </span>
                      </li>
                    );
                  })}
                </ol>
              )}
            </section>
          );
        })}

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <Link
            href={`/user/${currentEvent.id}/upload`}
            className="w-full sm:w-auto h-12 px-6 rounded-2xl bg-[#2D4A3A] text-white text-[15px] font-semibold flex items-center justify-center gap-2 press"
          >
            <Camera className="w-4 h-4" /> Share a photo
          </Link>
          <Link
            href={`/user/${currentEvent.id}/gallery`}
            className="w-full sm:w-auto h-12 px-6 rounded-2xl bg-white border border-[#1C2820]/[0.10] text-[#1C2820] text-[15px] font-semibold flex items-center justify-center gap-2 press"
          >
            <ImageIcon className="w-4 h-4 text-[#1C2820]/60" /> Browse gallery
          </Link>
        </div>
      </div>
    );
  }

  // No round running and no results yet: explanatory waiting state following Apple UI guidelines
  if (!votingRound.isOpen) {
    return (
      <div className="min-h-[calc(100dvh-4rem)] flex flex-col items-center justify-center px-4 sm:px-6 py-12 sm:py-16 text-center animate-fade-up max-w-xl mx-auto">
        {/* Live status badge */}
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#E9EFEA] border border-[#2D4A3A]/10 text-[12px] font-semibold text-[#2D4A3A] mb-5 shadow-xs">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#2D4A3A] opacity-60" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-[#2D4A3A]" />
          </span>
          <span>Live Photo Contest • Waiting to start</span>
        </div>

        {/* Apple-style hero icon container */}
        <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-[28px] bg-gradient-to-b from-[#E9EFEA] to-[#DCE8DF] text-[#2D4A3A] flex items-center justify-center shadow-[0_12px_36px_rgba(45,74,58,0.14)] ring-1 ring-black/[0.04] mb-5">
          <Trophy className="w-10 h-10 sm:w-11 sm:h-11 text-[#2D4A3A]" strokeWidth={1.75} />
        </div>

        {/* Editorial Heading & Subtitle */}
        <h1 className="font-serif text-[30px] sm:text-[40px] leading-[1.1] font-medium tracking-tight text-[#1C2820]">
          The photo contest hasn’t started yet
        </h1>
        <p className="text-[15px] sm:text-[16px] leading-relaxed text-[#1C2820]/65 mt-3 max-w-md mx-auto">
          During the celebration, the hosts will launch live photo contests where everyone votes for their favourite wedding moments in real time.
        </p>

        {/* Apple-style "What to expect" informational card */}
        <div className="w-full mt-7 p-5 sm:p-6 rounded-[24px] bg-white border border-[#1C2820]/[0.06] shadow-[0_8px_30px_rgba(28,40,32,0.05)] text-left space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[#1C2820]/[0.06]">
            <span className="text-[11px] uppercase tracking-[0.14em] font-semibold text-[#2D4A3A] flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" /> How it works
            </span>
            <span className="text-[12px] text-[#1C2820]/45 font-medium">3 quick steps</span>
          </div>

          <div className="grid grid-cols-1 gap-3.5 pt-0.5">
            {/* Step 1 */}
            <div className="flex items-start gap-3.5">
              <div className="w-9 h-9 rounded-xl bg-[#E9EFEA] text-[#2D4A3A] flex items-center justify-center shrink-0 mt-0.5">
                <Camera className="w-4 h-4" />
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="text-[14px] font-semibold text-[#1C2820] leading-snug">
                  1. Snap & share candid moments
                </h3>
                <p className="text-[13px] text-[#1C2820]/60 leading-normal mt-0.5">
                  Upload your best shots to the event gallery under the tag prompts.
                </p>
              </div>
            </div>

            {/* Step 2 */}
            <div className="flex items-start gap-3.5">
              <div className="w-9 h-9 rounded-xl bg-[#E9EFEA] text-[#2D4A3A] flex items-center justify-center shrink-0 mt-0.5">
                <Heart className="w-4 h-4" />
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="text-[14px] font-semibold text-[#1C2820] leading-snug">
                  2. Vote live on your phone
                </h3>
                <p className="text-[13px] text-[#1C2820]/60 leading-normal mt-0.5">
                  When the hosts open voting, tap your favourite contender right here.
                </p>
              </div>
            </div>

            {/* Step 3 */}
            <div className="flex items-start gap-3.5">
              <div className="w-9 h-9 rounded-xl bg-[#E9EFEA] text-[#2D4A3A] flex items-center justify-center shrink-0 mt-0.5">
                <Trophy className="w-4 h-4" />
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="text-[14px] font-semibold text-[#1C2820] leading-snug">
                  3. Watch the live big screen
                </h3>
                <p className="text-[13px] text-[#1C2820]/60 leading-normal mt-0.5">
                  Live scores light up the projector and the winning photo is crowned!
                </p>
              </div>
            </div>
          </div>

          {/* Automatic update reassurance */}
          <div className="pt-3 border-t border-[#1C2820]/[0.06] flex items-center gap-2 text-[12px] text-[#1C2820]/55">
            <span className="w-1.5 h-1.5 rounded-full bg-[#74A886] shrink-0" />
            <span>No need to refresh — this screen will automatically activate the moment voting opens.</span>
          </div>
        </div>

        {/* Clear Call-To-Action buttons */}
        <div className="w-full mt-6 flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link
            href={`/user/${currentEvent.id}/upload`}
            className="w-full sm:w-auto h-12 px-6 rounded-2xl bg-[#2D4A3A] text-white text-[15px] font-semibold flex items-center justify-center gap-2 shadow-[0_8px_25px_rgba(45,74,58,0.20)] press hover:bg-[#233a2e] transition-colors"
          >
            <Camera className="w-4 h-4" /> Share a photo now
          </Link>
          <Link
            href={`/user/${currentEvent.id}/gallery`}
            className="w-full sm:w-auto h-12 px-6 rounded-2xl bg-white border border-[#1C2820]/[0.10] text-[#1C2820] text-[15px] font-semibold flex items-center justify-center gap-2 press hover:bg-[#FAF8F5] transition-colors"
          >
            <ImageIcon className="w-4 h-4 text-[#1C2820]/60" /> Browse gallery
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-6xl mx-auto px-4 md:px-8 pt-6 md:pt-10 pb-8 md:pb-16 space-y-6">
      {/* Header */}
      <header className="space-y-3 animate-fade-up">
        <p className="text-[12px] uppercase tracking-[0.16em] font-semibold text-[#2D4A3A]/80 flex items-center gap-1.5">
          <Trophy className="w-3.5 h-3.5" /> Live photo contest
        </p>
        <h1 className="font-serif text-[38px] md:text-[56px] leading-[1.02] font-medium tracking-tight text-[#1C2820]">
          {activePrompt.icon} {activePrompt.label}
        </h1>
        <p className="text-[15px] text-[#1C2820]/55">
          {votingRound.isActive
            ? 'You have one vote — tap your favourite. Tap another photo to move your vote.'
            : 'Voting for this contest has ended. The hosts will reveal the winner shortly.'}
        </p>
      </header>

      {/* Status pill */}
      <div className="sticky z-30 top-[calc(3.5rem+env(safe-area-inset-top)+0.5rem)] md:top-20 flex justify-center pointer-events-none">
        {votingRound.isActive ? (
          <div className="pointer-events-auto glass border border-[#1C2820]/[0.08] shadow-[0_6px_24px_rgba(28,40,32,0.1)] rounded-full h-11 px-4 flex items-center gap-3 text-[14px]">
            <span className="flex items-center gap-2 font-semibold text-[#2D4A3A]">
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#2D4A3A] opacity-60" />
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#2D4A3A]" />
              </span>
              Voting open
            </span>
            {votingRound.secondsLeft !== null && (
              <span className="flex items-center gap-1 font-semibold text-[#1C2820] tabular-nums">
                <Clock className="w-4 h-4 text-[#1C2820]/50" />
                {formatCountdown(votingRound.secondsLeft)}
              </span>
            )}
            <span className="text-[#1C2820]/50">{contenders.length} photos</span>
          </div>
        ) : (
          <div className="pointer-events-auto glass border border-[#1C2820]/[0.08] rounded-full h-11 px-4 flex items-center gap-2 text-[14px] font-semibold text-[#1C2820]/70">
            <Lock className="w-4 h-4" /> Time’s up
          </div>
        )}
      </div>

      {/* Candidates */}
      {contenders.length === 0 ? (
        <div className="py-14 text-center flex flex-col items-center gap-3">
          <p className="font-serif text-[26px] text-[#1C2820]">No photos entered for this contest yet</p>
          <p className="text-[15px] text-[#1C2820]/60 max-w-sm">Share a photo under this tag to enter this round!</p>
          <Link
            href={`/user/${currentEvent.id}/upload`}
            className="mt-1 h-12 px-6 rounded-2xl bg-[#2D4A3A] text-white text-[15px] font-semibold flex items-center gap-2 press"
          >
            <Camera className="w-5 h-5" /> Share a photo
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5 md:gap-5">
          {contenders.map((item) => (
            <article
              key={item.id}
              className="flex flex-col rounded-[18px] md:rounded-[24px] overflow-hidden bg-white border border-[#1C2820]/[0.06] shadow-[0_6px_24px_rgba(28,40,32,0.06)]"
            >
              <div className="relative aspect-[4/5] bg-black/5">
                {item.type === 'video' ? (
                  <video src={item.url} muted playsInline preload="metadata" className="absolute inset-0 w-full h-full object-contain bg-black" />
                ) : (
                  <PhotoFrame src={item.url} alt={item.caption} />
                )}
              </div>

              <div className="p-2.5 md:p-3.5 flex flex-col gap-2 flex-1">
                <div className="flex-1 min-w-0">
                  <p className="text-[13px] md:text-[14px] font-semibold text-[#1C2820] truncate">{item.guestName}</p>
                  {item.caption && (
                    <p className="text-[12px] md:text-[13px] text-[#1C2820]/55 leading-snug line-clamp-2 mt-0.5">“{item.caption}”</p>
                  )}
                </div>

                {votingRound.isActive ? (
                  <button
                    type="button"
                    onClick={() => handleVoteClick(item.id, item.votedByMe)}
                    aria-pressed={item.votedByMe}
                    className={`w-full h-10 md:h-11 rounded-xl md:rounded-2xl text-[14px] md:text-[15px] font-semibold flex items-center justify-center gap-1.5 transition-colors press ${
                      item.votedByMe ? 'bg-[#2D4A3A] text-white' : 'bg-[#E9EFEA] text-[#2D4A3A]'
                    }`}
                  >
                    {item.votedByMe ? <Check className="w-4 h-4 md:w-5 md:h-5" /> : <Heart className="w-4 h-4 md:w-5 md:h-5" />}
                    {item.votedByMe ? 'Voted' : 'Vote'}
                  </button>
                ) : (
                  <div className="w-full h-10 md:h-11 rounded-xl md:rounded-2xl bg-[#1C2820]/[0.04] text-[#1C2820]/45 text-[13px] md:text-[14px] font-medium flex items-center justify-center gap-1.5">
                    <Lock className="w-4 h-4" /> {item.votedByMe ? 'You voted' : 'Voting closed'}
                  </div>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
