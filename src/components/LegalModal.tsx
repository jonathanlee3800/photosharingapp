'use client';

import React, { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import LegalDocument from '@/components/LegalDocument';
import { termsDoc } from '@/content/legal/terms';
import { privacyDoc } from '@/content/legal/privacy';
import { LEGAL_OPEN_EVENT, LegalDocId, LegalOpenDetail } from '@/lib/legalModal';

const DOCS = { terms: termsDoc, privacy: privacyDoc };
const OTHER: Record<LegalDocId, LegalDocId> = { terms: 'privacy', privacy: 'terms' };

/**
 * The Terms of Service and Privacy & Security Policy in a popup: a sheet from the bottom on phones, a centred
 * card on larger screens. Mounted once in the root layout and opened by LegalLink / openLegal().
 */
export default function LegalModal() {
  const [open, setOpen] = useState<LegalOpenDetail | null>(null);
  // Changes on every open request, so asking for a section of the document already showing still scrolls to it
  const [request, setRequest] = useState(0);
  const scrollRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const returnFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const onOpen = (e: Event) => {
      const detail = (e as CustomEvent<LegalOpenDetail>).detail;
      if (!detail) return;
      setOpen((prev) => {
        if (!prev) returnFocusRef.current = document.activeElement as HTMLElement | null;
        return detail;
      });
      setRequest((n) => n + 1);
    };
    window.addEventListener(LEGAL_OPEN_EVENT, onOpen);
    return () => window.removeEventListener(LEGAL_OPEN_EVENT, onOpen);
  }, []);

  const isOpen = open !== null;

  // While open: no page scrolling behind it, Escape closes, focus moves into it and back out afterwards
  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(null);
    };
    window.addEventListener('keydown', onKey);
    closeRef.current?.focus({ preventScroll: true });
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
      returnFocusRef.current?.focus?.({ preventScroll: true });
    };
  }, [isOpen]);

  // Show the requested section, or the top when switching documents
  useEffect(() => {
    if (!open) return;
    const box = scrollRef.current;
    if (!box) return;
    const target = open.section ? box.querySelector<HTMLElement>(`[data-legal-section="${open.section}"]`) : null;
    if (target) {
      requestAnimationFrame(() => target.scrollIntoView({ block: 'start' }));
    } else {
      box.scrollTop = 0;
    }
  }, [open, request]);

  if (!open) return null;
  const docId = open.doc;

  return (
    <div className="fixed inset-0 z-[110] flex items-end sm:items-center justify-center sm:p-6" role="presentation">
      <div className="absolute inset-0 bg-[#1C2820]/45 backdrop-blur-[2px] animate-[fadeIn_200ms_ease-out_both]" onClick={() => setOpen(null)} aria-hidden="true" />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="legal-modal-title"
        className="relative w-full sm:max-w-2xl h-[92dvh] sm:h-auto sm:max-h-[86vh] flex flex-col bg-white rounded-t-[28px] sm:rounded-[28px] shadow-[0_24px_80px_rgba(28,40,32,0.28)] animate-fade-up overflow-hidden"
      >
        {/* Header: title, switch between the two documents, close */}
        <div className="shrink-0 border-b border-[#1C2820]/[0.08] px-5 sm:px-7 pt-3 sm:pt-5 pb-3">
          <div className="sm:hidden mx-auto mb-3 h-1 w-10 rounded-full bg-[#1C2820]/15" aria-hidden="true" />
          <div className="flex items-start justify-between gap-3">
            <h2 id="legal-modal-title" className="font-serif text-[26px] sm:text-[30px] leading-tight font-medium text-[#1C2820]">
              {DOCS[docId].title}
            </h2>
            <button
              ref={closeRef}
              type="button"
              onClick={() => setOpen(null)}
              aria-label="Close"
              className="shrink-0 -mr-1 w-10 h-10 rounded-full flex items-center justify-center text-[#1C2820]/60 hover:text-[#1C2820] hover:bg-[#1C2820]/[0.05] transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          <div role="tablist" aria-label="Legal documents" className="mt-3 inline-flex p-1 rounded-full bg-[#E9EFEA]">
            {(['terms', 'privacy'] as LegalDocId[]).map((id) => (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={id === docId}
                onClick={() => {
                  if (id === docId) return;
                  setOpen({ doc: id });
                  setRequest((n) => n + 1);
                }}
                className={`px-4 h-9 rounded-full text-[13px] font-semibold transition-colors ${
                  id === docId ? 'bg-white text-[#1C2820] shadow-sm' : 'text-[#2D4A3A]/75 hover:text-[#1C2820]'
                }`}
              >
                {id === 'terms' ? 'Terms' : 'Privacy & Security'}
              </button>
            ))}
          </div>
        </div>

        <div
          ref={scrollRef}
          className="flex-1 overflow-y-auto overscroll-contain px-5 sm:px-7 pt-5 pb-8"
          style={{ paddingBottom: 'max(2rem, env(safe-area-inset-bottom))' }}
        >
          <LegalDocument key={docId} doc={DOCS[docId]} variant="modal" other={OTHER[docId]} />
        </div>
      </div>
    </div>
  );
}
