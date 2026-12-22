'use client';

import React from 'react';
import Link from 'next/link';
import { Check } from 'lucide-react';
import { MIN_HOST_AGE } from '@/lib/legal';

/** "I agree to the Terms of Service and Privacy & Security Policy" tick box; the links open in a new tab */
export default function TermsCheckbox({
  checked,
  onChange,
  highlight = false,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  /** Draws attention when someone tries to continue without ticking it */
  highlight?: boolean;
}) {
  return (
    <label
      className={`flex items-start gap-3 p-3 rounded-xl border cursor-pointer select-none transition-colors ${
        highlight && !checked ? 'border-red-300 bg-red-50' : 'border-[#1C2820]/10 bg-[#FAF8F5]'
      }`}
    >
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="peer sr-only" />
      <span
        aria-hidden="true"
        className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-[#2D4A3A]/30 ${
          checked ? 'bg-[#2D4A3A] border-[#2D4A3A] text-white' : 'bg-white border-[#1C2820]/25'
        }`}
      >
        {checked && <Check className="w-3.5 h-3.5" strokeWidth={3} />}
      </span>
      <span className="text-xs leading-relaxed text-[#1C2820]/75">
        I am {MIN_HOST_AGE} or older and agree to the{' '}
        <Link href="/terms" target="_blank" rel="noopener" className="font-semibold text-[#2D4A3A] underline" onClick={(e) => e.stopPropagation()}>
          Terms of Service
        </Link>{' '}
        and{' '}
        <Link href="/privacy" target="_blank" rel="noopener" className="font-semibold text-[#2D4A3A] underline" onClick={(e) => e.stopPropagation()}>
          Privacy &amp; Security Policy
        </Link>
        , including that photos shared through the app could be exposed in a security breach.
      </span>
    </label>
  );
}
