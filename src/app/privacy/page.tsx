import type { Metadata } from 'next';
import LegalDocument from '@/components/LegalDocument';
import { privacyDoc } from '@/content/legal/privacy';
import { BUSINESS_NAME } from '@/lib/legal';

export const metadata: Metadata = {
  title: `Privacy & Security · ${BUSINESS_NAME}`,
  description: `How ${BUSINESS_NAME} collects, uses, stores and protects your photos and personal data.`,
};

// Full-page version, for direct links and search engines. Links in the app open the same text in a popup (LegalModal).
export default function PrivacyPage() {
  return (
    <div className="w-full bg-[#FAF8F5]">
      <article className="max-w-3xl mx-auto px-5 sm:px-8 pt-10 sm:pt-16 pb-24">
        <LegalDocument doc={privacyDoc} variant="page" other="terms" />
      </article>
    </div>
  );
}
