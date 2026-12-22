import type { Metadata } from 'next';
import Link from 'next/link';
import LegalPage, { LegalSection } from '@/components/LegalPage';
import { BUSINESS_NAME, CONTACT_EMAIL, COUNTRY, RETENTION_TEXT } from '@/lib/legal';

export const metadata: Metadata = {
  title: `Privacy & Security · ${BUSINESS_NAME}`,
  description: `How ${BUSINESS_NAME} collects, uses, stores and protects your photos and personal data.`,
};

const sections: LegalSection[] = [
  {
    id: 'scope',
    title: 'Who we are and what this covers',
    body: (
      <>
        <p>
          This policy explains how {BUSINESS_NAME} (&ldquo;we&rdquo;, &ldquo;us&rdquo;) collects, uses, shares and protects
          personal data when you use our website and app as a Host or a Guest. We handle personal data in line with the
          Personal Data Protection Act 2012 of {COUNTRY} (&ldquo;PDPA&rdquo;). We give the same protections to everyone who
          uses the Service, wherever they live.
        </p>
        <p>
          It should be read together with our <Link href="/terms">Terms of Service</Link>.
        </p>
      </>
    ),
  },
  {
    id: 'collect',
    title: 'What we collect',
    body: (
      <>
        <p><strong>From Hosts</strong></p>
        <ul>
          <li>Your name and email address, and a password (stored only in scrambled, hashed form by our sign-in provider).</li>
          <li>If you sign in with Google: your name, email address and profile picture as provided by Google.</li>
          <li>Event details you enter, such as the event title, date, cover photo and photo tags.</li>
          <li>A record of when you accepted our Terms of Service and this policy, and which version.</li>
        </ul>
        <p><strong>From Guests</strong></p>
        <ul>
          <li>The name you enter when joining an event.</li>
          <li>Photos, videos, captions and photo tags you share, and whether you marked them private.</li>
          <li>Your votes in photo contests.</li>
          <li>
            A random identifier created on your device. It lets you vote once per photo and delete your own photos, and is not
            linked to your real-world identity.
          </li>
        </ul>
        <p>
          Emoji reactions are sent live to the event&rsquo;s big screen and are not stored. Photos and videos can contain
          information added by your camera, such as the date taken or location.
        </p>
        <p><strong>Technical information</strong></p>
        <p>
          Our hosting and infrastructure providers automatically process technical information such as IP addresses, browser
          type and request logs, to deliver the Service and protect it from abuse. We do not use advertising or analytics
          trackers.
        </p>
      </>
    ),
  },
  {
    id: 'use',
    title: 'How we use it',
    body: (
      <>
        <p>We use personal data only to:</p>
        <ul>
          <li>run the Service: show photos in the event gallery and on screens, run contests, and let Hosts manage their events;</li>
          <li>create and secure Host accounts, and keep a record of acceptance of our terms;</li>
          <li>keep the Service safe, prevent misuse, and fix problems;</li>
          <li>respond to your questions and requests;</li>
          <li>meet our legal obligations.</li>
        </ul>
        <p>We do not sell personal data, and we do not use your photos or personal data for advertising.</p>
      </>
    ),
  },
  {
    id: 'sharing',
    title: 'Who can see your content',
    body: (
      <>
        <ul>
          <li>
            <strong>Public photos and videos</strong> are visible to the event&rsquo;s Hosts and to anyone who joins the event
            with its QR code, link or PIN. They may appear on a projector or screen at the event, and Hosts can download them.
          </li>
          <li>
            <strong>Private photos and videos</strong> are visible in the app only to the person who uploaded them and the
            event&rsquo;s Hosts. Please read <a href="#security">section 7</a> for what this does and does not protect against.
          </li>
          <li>Guest names and captions are shown alongside the photos they belong to.</li>
        </ul>
      </>
    ),
  },
  {
    id: 'providers',
    title: 'Service providers and overseas storage',
    body: (
      <>
        <p>We use trusted providers to run the Service. They process data on our behalf, under contracts that require them to protect it:</p>
        <ul>
          <li><strong>Supabase</strong>: database, sign-in and live updates;</li>
          <li><strong>Cloudflare</strong>: storage and delivery of photos and videos;</li>
          <li><strong>Vercel</strong>: website hosting;</li>
          <li><strong>Google</strong>: sign-in, if you choose to sign in with Google.</li>
        </ul>
        <p>
          These providers may store or process data outside {COUNTRY}, including in South Korea and the United States. Where data
          is transferred overseas, we take steps to ensure it receives a standard of protection comparable to that under the
          PDPA, as the PDPA requires.
        </p>
        <p>We may also disclose personal data where required by law, or to protect the rights and safety of users or the public.</p>
      </>
    ),
  },
  {
    id: 'retention',
    title: 'How long we keep data',
    body: (
      <>
        <ul>
          <li>
            <strong>Event photos, videos, captions, guest names and votes</strong> are kept for {RETENTION_TEXT} after the event
            date, and are then deleted.
          </li>
          <li>
            <strong>Host account details</strong> are kept while the account is open, and deleted when the account is closed,
            unless we must keep something to meet a legal obligation.
          </li>
          <li>Hosts can delete any photo, or a whole event, at any time. Guests can delete their own photos at any time.</li>
        </ul>
        <p>
          When content is deleted it is removed from our database and storage. Copies that other people have already downloaded
          or captured cannot be recalled.
        </p>
      </>
    ),
  },
  {
    id: 'security',
    title: 'How we protect your data',
    body: (
      <>
        <p>We use reasonable security arrangements to protect personal data, including:</p>
        <ul>
          <li>encryption of all data sent between your device and the Service (HTTPS);</li>
          <li>encryption of stored data by our database and storage providers;</li>
          <li>
            database access rules that limit each person to what they are allowed to see: other Guests cannot see private photos
            in the app, and only an event&rsquo;s Hosts can manage it;
          </li>
          <li>Host accounts protected by password or Google sign-in;</li>
          <li>photo and video files stored at long, randomly generated web addresses that cannot practically be guessed.</li>
        </ul>
        <p><strong>What these measures do not protect against</strong></p>
        <ul>
          <li>
            An event&rsquo;s QR code, link or PIN works like an invitation, not a password. Anyone who has it can join the event
            and see its public photos.
          </li>
          <li>
            Anyone who has the exact web address of a photo or video file can open it. &ldquo;Private&rdquo; hides content
            inside the app, but if the file&rsquo;s address is copied and shared, the file can be viewed.
          </li>
          <li>Hosts and Guests can download, save or screenshot content they can see, and share it further.</li>
        </ul>
        <p>We recommend that you do not upload sensitive, intimate or confidential material.</p>
      </>
    ),
  },
  {
    id: 'breach',
    title: 'If a data breach happens',
    body: (
      <>
        <p>
          No method of storing or transmitting data over the internet is completely secure, and we cannot guarantee that a
          security incident will never occur.{' '}
          <strong>
            If a breach happens, photos, videos, guest names, captions and Host account details could be accessed or disclosed
            without authorisation.
          </strong>
        </p>
        <p>If we become aware of a breach, we will:</p>
        <ul>
          <li>act promptly to contain it and limit any harm;</li>
          <li>assess whether it is a notifiable data breach under the PDPA;</li>
          <li>
            where it is, notify the Personal Data Protection Commission within 3 calendar days of that assessment, and notify
            affected individuals as required;
          </li>
          <li>tell affected Hosts what happened, what data was involved and what steps they can take.</li>
        </ul>
      </>
    ),
  },
  {
    id: 'rights',
    title: 'Your choices and rights',
    body: (
      <>
        <p>Under the PDPA, you can:</p>
        <ul>
          <li>ask to access the personal data we hold about you, and how it has been used or disclosed;</li>
          <li>ask us to correct personal data that is inaccurate;</li>
          <li>withdraw consent to our use of your personal data, for example by deleting your photos or asking us to close your account.</li>
        </ul>
        <p>
          To make a request, email <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>. We will respond as soon as reasonably
          possible, and within 30 days. Withdrawing consent may mean we can no longer provide some or all of the Service to you.
        </p>
      </>
    ),
  },
  {
    id: 'device',
    title: 'Cookies and device storage',
    body: (
      <p>
        We use essential cookies to keep Hosts signed in, and your browser&rsquo;s local storage to remember your guest name,
        your device&rsquo;s random identifier and recently viewed event data, so you don&rsquo;t have to re-enter them. We do
        not use advertising or tracking cookies. Clearing your browser data removes this information from your device, after
        which you will no longer be able to delete photos you previously uploaded from that device.
      </p>
    ),
  },
  {
    id: 'children',
    title: 'Children',
    body: (
      <p>
        Host accounts are for adults. Guests under 18 should use the Service with a parent or guardian&rsquo;s permission. Hosts
        are responsible for obtaining consent before photos of children are shared at their event. If you believe a child&rsquo;s
        data has been shared without appropriate consent, email us and we will help remove it.
      </p>
    ),
  },
  {
    id: 'changes',
    title: 'Changes to this policy',
    body: (
      <p>
        We may update this policy from time to time. The date at the top of this page shows when it was last updated. If the
        changes are significant, Hosts will be asked to accept the updated policy before continuing to use the host area.
      </p>
    ),
  },
  {
    id: 'contact',
    title: 'Contact and Data Protection Officer',
    body: (
      <p>
        For questions, requests or complaints about personal data, or to report a security concern, contact our Data Protection
        Officer at <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>. If you are not satisfied with our response, you may
        contact the Personal Data Protection Commission of {COUNTRY}.
      </p>
    ),
  },
];

export default function PrivacyPage() {
  return (
    <LegalPage
      eyebrow="Legal"
      title="Privacy & Security"
      intro={
        <p>
          Your wedding photos are personal. This page explains, in plain terms, what we collect, who can see it, how long we keep
          it, how we protect it, and what happens if something goes wrong.
        </p>
      }
      summary={[
        'We collect only what we need to run your event: host account details, guest names, and the photos, videos, captions and votes you share.',
        'Anyone with the event’s QR code, link or PIN can see its public photos. “Private” photos are hidden from other guests in the app.',
        `Event content is kept for ${RETENTION_TEXT} after the event date, then deleted. You can delete your own photos at any time.`,
        'Data is encrypted in transit and at rest, but no system is completely secure. In a breach, photos and names could be exposed. We would notify you and the PDPC as the law requires.',
        'We never sell your data or use it for advertising.',
      ]}
      sections={sections}
      other={{ href: '/terms', label: 'Terms of Service' }}
    />
  );
}
