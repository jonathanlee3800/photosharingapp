import type { Metadata } from 'next';
import Link from 'next/link';
import LegalPage, { LegalSection } from '@/components/LegalPage';
import { BUSINESS_NAME, CONTACT_EMAIL, COUNTRY, MIN_HOST_AGE, RETENTION_TEXT, SITE_URL } from '@/lib/legal';

export const metadata: Metadata = {
  title: `Terms of Service · ${BUSINESS_NAME}`,
  description: `The terms for using ${BUSINESS_NAME}, the wedding photo sharing app.`,
};

const sections: LegalSection[] = [
  {
    id: 'about',
    title: 'About these terms',
    body: (
      <>
        <p>
          These Terms of Service (the &ldquo;Terms&rdquo;) are an agreement between you and {BUSINESS_NAME} (&ldquo;we&rdquo;,
          &ldquo;us&rdquo;, &ldquo;our&rdquo;) and govern your use of the {BUSINESS_NAME} website and app at {SITE_URL}
          (the &ldquo;Service&rdquo;).
        </p>
        <p>
          By creating a host account, joining an event, or uploading, viewing or voting on photos or videos, you agree to these
          Terms and to our <Link href="/privacy">Privacy &amp; Security Policy</Link>. If you do not agree, please do not use the
          Service.
        </p>
      </>
    ),
  },
  {
    id: 'service',
    title: 'The Service',
    body: (
      <>
        <p>
          {BUSINESS_NAME} lets couples and event organisers (&ldquo;Hosts&rdquo;) create a private online space for an event.
          People they invite (&ldquo;Guests&rdquo;) can join with the event&rsquo;s QR code, link or PIN, share photos, videos and
          messages, react, and vote in live photo contests. Shared content can appear in the event gallery, on a projector or
          big screen at the event, and in downloads made by the Hosts.
        </p>
        <p>
          We may improve, change or stop parts of the Service over time. We will try to give reasonable notice of changes that
          significantly affect an upcoming event.
        </p>
      </>
    ),
  },
  {
    id: 'eligibility',
    title: 'Who can use the Service',
    body: (
      <>
        <ul>
          <li>
            <strong>Hosts</strong> must be at least {MIN_HOST_AGE} years old and able to enter into a binding agreement. You are
            responsible for keeping your login details secure and for all activity in your account.
          </li>
          <li>
            <strong>Guests</strong> do not need an account. Guests under {MIN_HOST_AGE} should only use the Service with the
            permission of a parent or guardian.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: 'hosts',
    title: 'Host responsibilities',
    body: (
      <>
        <p>As a Host, you agree to:</p>
        <ul>
          <li>
            keep your sign-in details secure and not share your host account; you are responsible for what is done through it;
          </li>
          <li>share your event&rsquo;s QR code, link and PIN only with people you want to have access to the event;</li>
          <li>
            let your Guests know that photos they share may be shown in the gallery and on screens at the event, and obtain any
            consent needed from people who appear in photos or videos, including parents or guardians of children;
          </li>
          <li>remove content that should not be shared, using the tools in the host area;</li>
          <li>download any photos and videos you wish to keep before they are deleted (see section 8).</li>
        </ul>
        <p>
          Anyone who has your event&rsquo;s QR code, link or PIN can join the event and see its public photos. The PIN is a
          convenient way in, not a password, so please treat it accordingly.
        </p>
      </>
    ),
  },
  {
    id: 'content',
    title: 'Your content',
    body: (
      <>
        <p>
          <strong>You keep ownership</strong> of the photos, videos, captions and other content you upload (&ldquo;Content&rdquo;).
        </p>
        <p>
          By uploading Content, you give {BUSINESS_NAME} a non-exclusive, worldwide, royalty-free licence to store, copy,
          resize, compress, convert and display it, solely to operate the Service for the event it was shared to. You also allow
          the Hosts of that event, and other Guests of that event, to view it, and the Hosts to download, keep and share it for
          personal, non-commercial purposes. We do not sell your Content or use it for advertising.
        </p>
        <p>
          You confirm that you have the right to share your Content, and that sharing it does not infringe anyone&rsquo;s
          copyright, privacy or other rights.
        </p>
        <p>
          Content marked <strong>private</strong> is hidden from other Guests in the app and is visible only to the uploader
          and the Hosts. See our <Link href="/privacy#security">Privacy &amp; Security Policy</Link> for what
          &ldquo;private&rdquo; does and does not protect against.
        </p>
      </>
    ),
  },
  {
    id: 'acceptable-use',
    title: 'Acceptable use',
    body: (
      <>
        <p>You must not use the Service to upload or share content, or behave in a way, that:</p>
        <ul>
          <li>is unlawful, harassing, hateful, threatening, defamatory or obscene;</li>
          <li>contains nudity or sexual content, or any content that sexualises or endangers a child;</li>
          <li>shares another person&rsquo;s private information, or intimate images, without their consent;</li>
          <li>infringes someone else&rsquo;s intellectual property or privacy rights;</li>
          <li>contains malware, or attempts to access accounts, events or data you are not authorised to access;</li>
          <li>disrupts, overloads or reverse-engineers the Service, or uses automated tools to scrape it.</li>
        </ul>
        <p>
          Hosts can remove any content from their event. We may also remove content, or suspend or close an account or event,
          if we reasonably believe these Terms have been breached or where required by law.
        </p>
      </>
    ),
  },
  {
    id: 'deleting',
    title: 'Deleting content',
    body: (
      <>
        <ul>
          <li>Guests can delete photos and videos they uploaded, from the same device they used to upload them.</li>
          <li>Hosts can delete any photo or video in their event, or delete the whole event.</li>
        </ul>
        <p>
          Deleted content is removed from the Service and from our storage. We cannot recall copies that other people have
          already downloaded, saved or captured from a screen.
        </p>
      </>
    ),
  },
  {
    id: 'retention',
    title: 'How long content is kept',
    body: (
      <p>
        Photos, videos and other event content are kept for <strong>{RETENTION_TEXT} after the event date</strong>, after which
        they are deleted. Hosts should download anything they wish to keep before then. Host account details are kept while the
        account is open. More detail is in our <Link href="/privacy#retention">Privacy &amp; Security Policy</Link>.
      </p>
    ),
  },
  {
    id: 'security',
    title: 'Security and data breaches',
    body: (
      <>
        <p>
          We take reasonable security measures to protect the Service and your Content, as described in our{' '}
          <Link href="/privacy#security">Privacy &amp; Security Policy</Link>. However, no method of storing or transmitting data
          over the internet is completely secure, and we cannot guarantee that Content will never be accessed, disclosed or
          lost without authorisation.
        </p>
        <p>
          <strong>
            In the event of a security breach, photos, videos, names, captions and other information shared through the Service
            could be exposed to people they were not intended for.
          </strong>{' '}
          Please do not upload anything you would not be comfortable being seen by others, including sensitive, intimate or
          confidential material.
        </p>
        <p>
          If a breach affects your information, we will act promptly to contain it, and notify affected users and the Personal
          Data Protection Commission where required by the Personal Data Protection Act 2012 of {COUNTRY}.
        </p>
      </>
    ),
  },
  {
    id: 'disclaimers',
    title: 'Disclaimers',
    body: (
      <>
        <p>
          The Service is provided &ldquo;as is&rdquo; and &ldquo;as available&rdquo;. To the extent permitted by law, we make no
          warranties that the Service will be uninterrupted, error-free or available at any particular time, including during
          your event, or that content will never be lost. We recommend that Hosts keep their own copies of important photos and
          videos.
        </p>
        <p>
          We are not responsible for content uploaded by Hosts or Guests, or for how other people use content they have viewed
          or downloaded.
        </p>
      </>
    ),
  },
  {
    id: 'liability',
    title: 'Limitation of liability',
    body: (
      <>
        <p>To the fullest extent permitted by law:</p>
        <ul>
          <li>
            we are not liable for any indirect, incidental, special or consequential loss, or for any loss of data, content,
            goodwill or enjoyment, arising from your use of, or inability to use, the Service, including loss or exposure of
            content resulting from a security breach that occurred despite our reasonable security measures;
          </li>
          <li>
            our total liability to you for any claim relating to the Service is limited to the greater of the amount you paid us
            for the Service in the 12 months before the claim, or SGD 100.
          </li>
        </ul>
        <p>Nothing in these Terms limits liability that cannot be limited under the law of {COUNTRY}.</p>
      </>
    ),
  },
  {
    id: 'indemnity',
    title: 'Your responsibility for misuse',
    body: (
      <p>
        You agree to compensate {BUSINESS_NAME} for reasonable losses and costs arising from claims brought by others because
        Content you uploaded, or your use of the Service, breached these Terms or someone else&rsquo;s rights.
      </p>
    ),
  },
  {
    id: 'ending',
    title: 'Closing your account',
    body: (
      <p>
        You can stop using the Service at any time. Hosts can delete their events at any time, and can ask us to close their
        account and delete its data by emailing <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>. Sections 5, 9, 10, 11,
        12 and 15 continue to apply after your use of the Service ends.
      </p>
    ),
  },
  {
    id: 'changes',
    title: 'Changes to these terms',
    body: (
      <p>
        We may update these Terms from time to time. We will show the date of the latest version at the top of this page, and
        if the changes are significant, Hosts will be asked to accept the new Terms before continuing to use the host area.
        Continuing to use the Service after an update means you accept the updated Terms.
      </p>
    ),
  },
  {
    id: 'law',
    title: 'Governing law',
    body: (
      <p>
        These Terms are governed by the laws of {COUNTRY}. Any dispute that cannot be resolved informally will be subject to the
        exclusive jurisdiction of the courts of {COUNTRY}.
      </p>
    ),
  },
  {
    id: 'contact',
    title: 'Contact us',
    body: (
      <p>
        For questions about these Terms, or to report content that breaches them, email{' '}
        <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
      </p>
    ),
  },
];

export default function TermsPage() {
  return (
    <LegalPage
      eyebrow="Legal"
      title="Terms of Service"
      intro={
        <p>
          Please read these terms before using {BUSINESS_NAME}. They explain what you can expect from us, and what we expect from
          Hosts and Guests.
        </p>
      }
      summary={[
        'You keep ownership of everything you upload. We only use it to run your event: we never sell it or use it for ads.',
        'Anyone with your event’s QR code, link or PIN can join and see its public photos, so only share it with your guests.',
        `Photos and videos are kept for ${RETENTION_TEXT} after the event, then deleted. Hosts should download what they want to keep.`,
        'No online service is completely secure. In a security breach, shared photos could be exposed, so please don’t upload anything sensitive or intimate.',
        `These terms are governed by the laws of ${COUNTRY}.`,
      ]}
      sections={sections}
      other={{ href: '/privacy', label: 'Privacy & Security Policy' }}
    />
  );
}
