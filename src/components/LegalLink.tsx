'use client';

import React, { ReactNode } from 'react';
import { openLegal, LegalDocId } from '@/lib/legalModal';

/**
 * A link to the Terms or Privacy policy that opens them in a popup, so nobody loses what they were doing
 * (a half-filled sign-up form, photos waiting to post). It is still a real link to /terms or /privacy,
 * so opening it in a new tab, or with JavaScript off, goes to the full page.
 */
export default function LegalLink({
  doc,
  section,
  className,
  children,
}: {
  doc: LegalDocId;
  section?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <a
      href={`/${doc}${section ? `#${section}` : ''}`}
      className={className ?? 'text-[#2D4A3A] underline'}
      onClick={(e) => {
        // Let ctrl/cmd/shift/middle-click open the full page in a new tab as usual
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
        e.preventDefault();
        // Inside a <label> (the terms tick box) the click must not also tick the box
        e.stopPropagation();
        openLegal(doc, section);
      }}
    >
      {children}
    </a>
  );
}
