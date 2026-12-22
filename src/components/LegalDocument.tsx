'use client';

import React, { ReactNode, useRef } from 'react';
import Link from 'next/link';
import LegalLink from '@/components/LegalLink';
import { BUSINESS_NAME, CONTACT_EMAIL, TERMS_UPDATED } from '@/lib/legal';
import type { LegalDocId } from '@/lib/legalModal';

export interface LegalSection {
  id: string;
  title: string;
  body: ReactNode;
}

export interface LegalDoc {
  eyebrow: string;
  title: string;
  intro: ReactNode;
  /** Plain-English key points shown in a box before the full text */
  summary: string[];
  sections: LegalSection[];
}

export const LEGAL_TITLES: Record<LegalDocId, string> = {
  terms: 'Terms of Service',
  privacy: 'Privacy & Security Policy',
};

/**
 * The Terms of Service / Privacy & Security text: title, last-updated date, a short summary, contents, then
 * numbered sections. Used both by the full pages (/terms, /privacy) and by the popup (LegalModal).
 */
export default function LegalDocument({ doc, variant, other }: { doc: LegalDoc; variant: 'page' | 'modal'; other: LegalDocId }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const isPage = variant === 'page';

  // Contents links scroll within whatever holds the text: the page, or the popup
  const scrollTo = (id: string) => {
    rootRef.current?.querySelector(`[data-legal-section="${id}"]`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div ref={rootRef} className="text-[#1C2820]">
      <header className="space-y-3">
        {isPage && <p className="text-[12px] uppercase tracking-[0.16em] font-semibold text-[#2D4A3A]/80">{doc.eyebrow}</p>}
        {isPage ? (
          <h1 className="font-serif text-[38px] sm:text-[52px] leading-[1.05] font-medium tracking-tight">{doc.title}</h1>
        ) : null}
        <p className="text-[14px] text-[#1C2820]/55">Last updated {TERMS_UPDATED}</p>
        <div className="text-[16px] leading-relaxed text-[#1C2820]/75 pt-1">{doc.intro}</div>
      </header>

      {/* The key points in plain English */}
      <section
        aria-label="Summary"
        className={`mt-7 rounded-[24px] border border-[#1C2820]/[0.07] p-5 sm:p-7 ${isPage ? 'bg-white shadow-[0_8px_30px_rgba(28,40,32,0.05)]' : 'bg-[#FAF8F5]'}`}
      >
        <h2 className="text-[12px] uppercase tracking-[0.14em] font-semibold text-[#2D4A3A]">The short version</h2>
        <ul className="mt-3 space-y-2.5">
          {doc.summary.map((point) => (
            <li key={point} className="flex gap-3 text-[15px] leading-relaxed text-[#1C2820]/80">
              <span className="mt-[9px] w-1.5 h-1.5 rounded-full bg-[#74A886] shrink-0" />
              <span>{point}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* Contents */}
      <nav aria-label="Contents" className="mt-8">
        <h2 className="text-[12px] uppercase tracking-[0.14em] font-semibold text-[#1C2820]/50">Contents</h2>
        <ol className="mt-3 grid sm:grid-cols-2 gap-x-6 gap-y-1.5 text-[14px]">
          {doc.sections.map((s, i) => (
            <li key={s.id}>
              <a
                href={`#${s.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  scrollTo(s.id);
                }}
                className="text-[#2D4A3A] hover:underline"
              >
                {i + 1}. {s.title}
              </a>
            </li>
          ))}
        </ol>
      </nav>

      <div className="mt-10 space-y-10">
        {doc.sections.map((s, i) => (
          <section
            key={s.id}
            id={isPage ? s.id : undefined}
            data-legal-section={s.id}
            className={isPage ? 'scroll-mt-24' : 'scroll-mt-4'}
          >
            <h2 className="font-serif text-[26px] sm:text-[30px] leading-tight font-medium">
              {i + 1}. {s.title}
            </h2>
            <div className="mt-3 space-y-3 text-[15px] leading-[1.75] text-[#1C2820]/80 [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:space-y-1.5 [&_strong]:text-[#1C2820] [&_strong]:font-semibold [&_a]:text-[#2D4A3A] [&_a]:underline">
              {s.body}
            </div>
          </section>
        ))}
      </div>

      <footer className="mt-14 pt-6 border-t border-[#1C2820]/[0.08] flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between text-[14px] text-[#1C2820]/60">
        <p>
          Questions? Email{' '}
          <a href={`mailto:${CONTACT_EMAIL}`} className="text-[#2D4A3A] font-semibold hover:underline">
            {CONTACT_EMAIL}
          </a>
        </p>
        <div className="flex gap-4">
          <LegalLink doc={other} className="text-[#2D4A3A] font-semibold hover:underline">
            {LEGAL_TITLES[other]}
          </LegalLink>
          {isPage && (
            <Link href="/" className="hover:underline">
              {BUSINESS_NAME} home
            </Link>
          )}
        </div>
      </footer>
    </div>
  );
}
