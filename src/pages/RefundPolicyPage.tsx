import { Link } from 'react-router-dom';
import { LegalPage } from '@/components/layout/LegalPage';

/**
 * Refund policy. This site currently sells nothing, so the policy states that
 * plainly instead of inventing a refund process that could never apply.
 */
export default function RefundPolicyPage() {
  return (
    <LegalPage
      currentPath="/refund"
      meta={{
        path: '/refund',
        title: 'Refund policy',
        description:
          'This portfolio processes no payments, so there is nothing to refund — plus what would change if paid options ever appeared, and how third-party purchases are handled.',
      }}
      eyebrow="Legal"
      heading="Refund policy"
      summary={
        <>
          This portfolio charges nothing: no prices, no subscriptions, no
          orders and no checkout. That makes the refund story simple — there
          is no payment on this site that could be refunded.
        </>
      }
      sections={[
        {
          id: 'no-payments',
          title: '1. This site processes no payments',
          body: (
            <>
              <p>
                Everything on this site — the case studies, the notes and all
                60 interactive prototypes — is free to use. The site does not
                sell products or services, does not run subscriptions, does
                not take orders, and does not collect payment details through
                any form on this domain.
              </p>
              <p>
                Because no money changes hands here, there are no purchases to
                refund and no refund requests to process. Nothing on this site
                will ever ask you for a payment.
              </p>
            </>
          ),
        },
        {
          id: 'third-party',
          title: '2. Purchases made elsewhere',
          body: (
            <p>
              Some case studies link to external stores, tools or services
              (for example a commerce prototype that references a real
              retailer). Any purchase you make on those sites is a transaction
              with them, not with this portfolio. Refunds, cancellations and
              returns for those purchases are governed by that seller’s own
              refund policy — contact the seller directly.
            </p>
          ),
        },
        {
          id: 'future',
          title: '3. If paid options ever appear',
          body: (
            <p>
              Should this site ever offer something paid, the price, what is
              included and a clear refund window will be published on this
              page <em>before</em> any purchase can be made. Any change to
              this policy will be reflected in the “last updated” date at the
              top of the page, and existing purchases will be honoured under
              the terms that applied when they were made.
            </p>
          ),
        },
        {
          id: 'contact',
          title: '4. Questions',
          body: (
            <p>
              If you believe you were charged by mistake, or you have a
              billing question about something that claims to be connected to
              this site, use the <Link to="/contact">contact page</Link> —
              genuine charges against this site should not exist, and I want
              to know if one appears. See also the{' '}
              <Link to="/terms">terms of service</Link> and the{' '}
              <Link to="/privacy">privacy policy</Link>.
            </p>
          ),
        },
      ]}
    />
  );
}
