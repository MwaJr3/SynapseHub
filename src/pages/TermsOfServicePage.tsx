import { Link } from 'react-router-dom';
import { LegalPage } from '@/components/layout/LegalPage';

/** Terms of service for the portfolio: honest scope, no invented entities. */
export default function TermsOfServicePage() {
  return (
    <LegalPage
      currentPath="/terms"
      meta={{
        path: '/terms',
        title: 'Terms of service',
        description:
          'The ground rules for using this portfolio, its case studies and its local-first prototypes — including acceptable use, ownership and disclaimers.',
      }}
      eyebrow="Legal"
      heading="Terms of service"
      summary={
        <>
          Plain terms for a plain site: this portfolio is free to browse, the
          prototypes run in your browser, and everything here is offered as-is
          by an independent developer.
        </>
      }
      sections={[
        {
          id: 'acceptance',
          title: '1. Acceptance of these terms',
          body: (
            <p>
              By accessing or using this website you agree to these terms of
              service and to the accompanying{' '}
              <Link to="/privacy">privacy policy</Link> and{' '}
              <Link to="/cookies">cookie policy</Link>. If you do not agree,
              please do not use the site.
            </p>
          ),
        },
        {
          id: 'service',
          title: '2. What this site is',
          body: (
            <>
              <p>
                This site is a personal portfolio: case studies, notes and a
                collection of local-first interface prototypes built for
                practice. It is not a service-level product, a business, or an
                official channel of any company.
              </p>
              <p>
                The site may change, move or disappear without notice. Nothing
                here is guaranteed to be available at any particular time or
                free of errors.
              </p>
            </>
          ),
        },
        {
          id: 'accounts',
          title: '3. Optional accounts',
          body: (
            <p>
              Most of the site needs no account. If an optional workspace
              feature is enabled on this domain, you are responsible for
              keeping your sign-in credentials secure and for the activity
              under your account. You can ask for an account and its data to
              be deleted at any time through the{' '}
              <Link to="/privacy#your-choices">privacy choices</Link>.
            </p>
          ),
        },
        {
          id: 'ownership',
          title: '4. Ownership and intellectual property',
          body: (
            <>
              <p>
                Unless a linked repository states otherwise, the original
                writing, design and code published in this portfolio belong to
                Mwangala. You are welcome to read it, learn from it and link to
                it; republishing it as your own work is not permitted.
              </p>
              <p>
                Challenge briefs referenced in the catalogue belong to their
                original authors — the challenge records are inspired by
                Frontend Mentor briefs. This site is independent, is not
                affiliated with, endorsed by or sponsored by Frontend Mentor,
                and is not an official solution provider for any brief.
              </p>
              <p>
                Third-party open-source components used in the build keep their
                own licenses; nothing here overrides those licenses.
              </p>
            </>
          ),
        },
        {
          id: 'acceptable-use',
          title: '5. Acceptable use',
          body: (
            <ul>
              <li>
                Do not attempt to disrupt, overload or gain unauthorised access
                to the site or its infrastructure.
              </li>
              <li>
                Do not scrape the site at scale, bypass rate limits, or
                distribute malware through anything you submit.
              </li>
              <li>
                Do not present this portfolio or its work as your own, or imply
                an endorsement or affiliation that does not exist.
              </li>
              <li>
                Do not use the contact channels for spam, harassment or
                unlawful content.
              </li>
            </ul>
          ),
        },
        {
          id: 'external-links',
          title: '6. External links',
          body: (
            <p>
              The site links to other websites — repositories, references and
              profile pages. Those destinations are outside my control; their
              content, availability and privacy practices are their own
              responsibility. A link is a reference, not an endorsement.
            </p>
          ),
        },
        {
          id: 'no-warranty',
          title: '7. No warranty',
          body: (
            <p>
              The site and everything on it are provided “as is” and “as
              available”, without warranties of any kind — express or implied —
              including merchantability, fitness for a particular purpose and
              non-infringement. Prototypes are demonstrations of interface
              practice, not production systems, and should not be relied on
              for real-world decisions.
            </p>
          ),
        },
        {
          id: 'liability',
          title: '8. Limitation of liability',
          body: (
            <p>
              To the fullest extent permitted by law, the operator of this site
              is not liable for any indirect, incidental or consequential
              damages — or any loss of data or goodwill — arising from your
              use of, or inability to use, the site. Your sole remedy is to
              stop using the site.
            </p>
          ),
        },
        {
          id: 'changes',
          title: '9. Changes to these terms',
          body: (
            <p>
              These terms may be updated as the site evolves. The “last
              updated” date shown on this page reflects the current version.
              Continued use of the site after a change means you accept the
              updated terms.
            </p>
          ),
        },
        {
          id: 'contact',
          title: '10. Contact',
          body: (
            <p>
              Questions about these terms go through the{' '}
              <Link to="/contact">contact page</Link>. See also the{' '}
              <Link to="/privacy">privacy policy</Link> and the{' '}
              <Link to="/refund">refund policy</Link>.
            </p>
          ),
        },
      ]}
    />
  );
}
