import type { Metadata } from 'next';
import LegalDocument from '@/components/LegalDocument';
import { termsDoc } from '@/content/legal/terms';
import { BUSINESS_NAME } from '@/lib/legal';

export const metadata: Metadata = {
  title: `Terms of Service · ${BUSINESS_NAME}`,
  description: `The terms for using ${BUSINESS_NAME}, the wedding photo sharing app.`,
};

// Full-page version, for direct links and search engines. Links in the app open the same text in a popup (LegalModal).
export default function TermsPage() {
  return (
    <div className="w-full bg-[#FAF8F5]">
      <article className="max-w-3xl mx-auto px-5 sm:px-8 pt-10 sm:pt-16 pb-24">
        <LegalDocument doc={termsDoc} variant="page" other="privacy" />
      </article>
    </div>
  );
}
