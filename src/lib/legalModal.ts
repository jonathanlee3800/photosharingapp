// Opens the Terms / Privacy popup from anywhere (it is mounted once in the root layout: LegalModal)
export type LegalDocId = 'terms' | 'privacy';

export const LEGAL_OPEN_EVENT = 'memorieaisle:open-legal';

export interface LegalOpenDetail {
  doc: LegalDocId;
  /** Optional section id to scroll to */
  section?: string;
}

export function openLegal(doc: LegalDocId, section?: string) {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent<LegalOpenDetail>(LEGAL_OPEN_EVENT, { detail: { doc, section } }));
}
