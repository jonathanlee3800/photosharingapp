'use client';

import React, { ReactNode, useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Lock, ArrowRight, Loader2, ScrollText } from 'lucide-react';
import { useEvent } from '@/context/EventContext';
import { supabase, isSupabaseConfigured } from '@/lib/supabaseClient';
import { PENDING_TERMS_KEY, TERMS_UPDATED, TERMS_VERSION } from '@/lib/legal';
import TermsCheckbox from '@/components/TermsCheckbox';

// Hosts already known to have accepted the current terms in this tab, so moving between host pages doesn't re-check
const acceptedThisSession = new Set<string>();

type TermsState = 'checking' | 'accepted' | 'needed';

export default function HostAuthGuard({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { isHostLoggedIn, isAuthLoading, hostUser, logoutHost } = useEvent();
  const userId = hostUser?.id || '';
  const [terms, setTerms] = useState<TermsState>(() => (userId && acceptedThisSession.has(userId) ? 'accepted' : 'checking'));

  // Has this host accepted the current version of the terms? If they ticked the box when signing up,
  // record it now (their first signed-in visit). Otherwise ask them once, before the host area.
  useEffect(() => {
    if (!isHostLoggedIn) return;
    if (!userId || acceptedThisSession.has(userId) || !isSupabaseConfigured()) {
      setTerms('accepted');
      return;
    }
    let cancelled = false;
    (async () => {
      const { data, error } = await supabase
        .from('terms_acceptances')
        .select('id')
        .eq('user_id', userId)
        .eq('terms_version', TERMS_VERSION)
        .maybeSingle();
      if (cancelled) return;
      if (error) {
        // Never lock a host out of their event because this check failed (e.g. a bad connection mid-event)
        console.warn('Terms check failed:', error);
        setTerms('accepted');
        return;
      }
      if (data) {
        acceptedThisSession.add(userId);
        setTerms('accepted');
        return;
      }
      let pending: string | null = null;
      try {
        pending = localStorage.getItem(PENDING_TERMS_KEY);
      } catch (e) {}
      if (pending === TERMS_VERSION && (await recordAcceptance(userId))) {
        if (!cancelled) setTerms('accepted');
        return;
      }
      if (!cancelled) setTerms('needed');
    })();
    return () => {
      cancelled = true;
    };
  }, [isHostLoggedIn, userId]);

  // Wait for Supabase to restore the session before deciding
  if (isAuthLoading || (isHostLoggedIn && terms === 'checking')) {
    return (
      <div className="flex items-center justify-center py-24">
        <Loader2 className="w-6 h-6 animate-spin text-[#2D4A3A]" />
      </div>
    );
  }

  if (!isHostLoggedIn) {
    return (
      <div className="max-w-md mx-auto my-16 px-4">
        <div className="bg-white rounded-3xl p-8 border border-[#1C2820]/10 shadow-xl text-center space-y-6">
          <div className="w-14 h-14 rounded-2xl bg-[#E9EFEA] text-[#2D4A3A] mx-auto flex items-center justify-center shadow-inner">
            <Lock className="w-7 h-7" />
          </div>

          <div className="space-y-2">
            <h2 className="font-serif text-3xl font-medium text-[#1C2820]">
              Host Login Required
            </h2>
            <p className="text-xs sm:text-sm text-[#1C2820]/65 font-medium leading-relaxed">
              Please sign in to your host account to manage events, configure QR codes, and review moderation photos.
            </p>
          </div>

          <Link
            href={`/host/login?next=${encodeURIComponent(pathname || '/host/events')}`}
            className="w-full py-3.5 px-6 rounded-xl bg-gradient-to-r from-[#2D4A3A] to-[#1F3628] hover:from-[#1F3628] hover:to-[#16261E] text-white text-xs font-bold transition-all shadow-md flex items-center justify-center gap-2"
          >
            <span>Go to Host Sign In</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    );
  }

  if (terms === 'needed') {
    return <AcceptTerms userId={userId} onAccepted={() => setTerms('accepted')} onSignOut={logoutHost} />;
  }

  return <>{children}</>;
}

// Saves this host's acceptance of the current version (the server stamps the time). True if it's on record.
async function recordAcceptance(userId: string): Promise<boolean> {
  const { error } = await supabase.from('terms_acceptances').insert({ user_id: userId, terms_version: TERMS_VERSION });
  // 23505: already recorded (e.g. accepted in another tab), which is just as good
  if (error && error.code !== '23505') {
    console.warn('Could not record terms acceptance:', error);
    return false;
  }
  acceptedThisSession.add(userId);
  try {
    localStorage.removeItem(PENDING_TERMS_KEY);
  } catch (e) {}
  return true;
}

// Shown once to hosts who haven't accepted the current terms: Google sign-ups, and everyone after an update
function AcceptTerms({ userId, onAccepted, onSignOut }: { userId: string; onAccepted: () => void; onSignOut: () => void | Promise<void> }) {
  const [agreed, setAgreed] = useState(false);
  const [hint, setHint] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const accept = async () => {
    if (!agreed) {
      setHint(true);
      return;
    }
    setSaving(true);
    setError('');
    if (await recordAcceptance(userId)) {
      onAccepted();
    } else {
      setSaving(false);
      setError('We couldn’t save that. Please check your connection and try again.');
    }
  };

  return (
    <div className="max-w-md mx-auto my-12 sm:my-16 px-4">
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#1C2820]/10 shadow-xl space-y-5">
        <div className="text-center space-y-2">
          <div className="w-14 h-14 rounded-2xl bg-[#E9EFEA] text-[#2D4A3A] mx-auto flex items-center justify-center shadow-inner">
            <ScrollText className="w-7 h-7" />
          </div>
          <h2 className="font-serif text-3xl font-medium text-[#1C2820]">Before you continue</h2>
          <p className="text-xs sm:text-sm text-[#1C2820]/65 font-medium leading-relaxed">
            Please review and accept our Terms of Service and Privacy &amp; Security Policy (updated {TERMS_UPDATED}) to use the
            host area.
          </p>
        </div>

        <TermsCheckbox
          checked={agreed}
          highlight={hint}
          onChange={(v) => {
            setAgreed(v);
            if (v) setHint(false);
          }}
        />

        {error && <p className="text-xs font-medium text-red-700 text-center">{error}</p>}

        <button
          type="button"
          onClick={accept}
          disabled={saving}
          aria-disabled={!agreed}
          className={`w-full py-3.5 px-6 rounded-xl bg-gradient-to-r from-[#2D4A3A] to-[#1F3628] text-white text-xs sm:text-sm font-bold transition-all shadow-md flex items-center justify-center gap-2 disabled:opacity-60 ${
            agreed ? '' : 'opacity-50'
          }`}
        >
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <span>Accept and continue</span>}
        </button>

        <button
          type="button"
          onClick={() => onSignOut()}
          className="w-full text-xs font-semibold text-[#1C2820]/55 hover:text-[#1C2820] hover:underline"
        >
          Not now, sign out
        </button>
      </div>
    </div>
  );
}
