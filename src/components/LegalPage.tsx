import React, { ReactNode } from 'react';
import Link from 'next/link';
import { BUSINESS_NAME, CONTACT_EMAIL, TERMS_UPDATED } from '@/lib/legal';

export interface LegalSection {
  id: string;
  title: string;
  body: ReactNode;
}

/**
 * Shared layout for the Terms of Service and Privacy & Security pages:
 * title, last-updated date, a short summary, a contents list, then numbered sections.
 */
export default function LegalPage({
  eyebrow,
  title,
  intro,
  summary,
  sections,
  other,
}: {
  eyebrow: string;
  title: string;
  intro: ReactNode;
  /** Plain-English key points shown in a box before the full text */
  summary: string[];
  sections: LegalSection[];
  /** Link to the other legal page */
  other: { href: string; label: string };
}) {
  return (
    <div className="w-full bg-[#FAF8F5] text-[#1C2820]">
      <article className="max-w-3xl mx-auto px-5 sm:px-8 pt-10 sm:pt-16 pb-24">
        <header className="space-y-3">
          <p className="text-[12px] uppercase tracking-[0.16em] font-semibold text-[#2D4A3A]/80">{eyebrow}</p>
          <h1 className="font-serif text-[38px] sm:text-[52px] leading-[1.05] font-medium tracking-tight">{title}</h1>
          <p className="text-[14px] text-[#1C2820]/55">Last updated {TERMS_UPDATED}</p>
          <div className="text-[16px] leading-relaxed text-[#1C2820]/75 pt-2">{intro}</div>
        </header>

        {/* The key points in plain English */}
        <section aria-label="Summary" className="mt-8 rounded-[24px] bg-white border border-[#1C2820]/[0.07] p-5 sm:p-7 shadow-[0_8px_30px_rgba(28,40,32,0.05)]">
          <h2 className="text-[12px] uppercase tracking-[0.14em] font-semibold text-[#2D4A3A]">The short version</h2>
          <ul className="mt-3 space-y-2.5">
            {summary.map((point) => (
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
            {sections.map((s, i) => (
              <li key={s.id}>
                <a href={`#${s.id}`} className="text-[#2D4A3A] hover:underline">
                  {i + 1}. {s.title}
                </a>
              </li>
            ))}
          </ol>
        </nav>

        <div className="mt-10 space-y-10">
          {sections.map((s, i) => (
            <section key={s.id} id={s.id} className="scroll-mt-24">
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
            Questions? Email <a href={`mailto:${CONTACT_EMAIL}`} className="text-[#2D4A3A] font-semibold hover:underline">{CONTACT_EMAIL}</a>
          </p>
          <div className="flex gap-4">
            <Link href={other.href} className="text-[#2D4A3A] font-semibold hover:underline">
              {other.label}
            </Link>
            <Link href="/" className="hover:underline">
              {BUSINESS_NAME} home
            </Link>
          </div>
        </footer>
      </article>
    </div>
  );
}
