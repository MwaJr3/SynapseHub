import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { PageHeader } from './PageHeader';
import { SpotlightCard } from '@/components/motion/SpotlightCard';
import { usePageMeta } from '@/hooks/usePageMeta';
import { contactConfig, links } from '@/config/site';

/** Publication date shared by every policy page. Update when content changes. */
export const LEGAL_UPDATED = '6 December 2026';

export interface LegalPageMeta {
  path: string;
  title: string;
  description: string;
}

export interface LegalSection {
  id: string;
  title: string;
  body: ReactNode;
}

export interface LegalSibling {
  to: string;
  label: string;
  note: string;
}

/** Every policy page, used for cross-links in asides and "read next" lists. */
export const LEGAL_SIBLINGS: LegalSibling[] = [
  {
    to: '/privacy',
    label: 'Privacy policy',
    note: 'What this site stores, what it never collects, and how to delete or unsubscribe.',
  },
  {
    to: '/terms',
    label: 'Terms of service',
    note: 'The ground rules for using this portfolio and its prototypes.',
  },
  {
    to: '/refund',
    label: 'Refund policy',
    note: 'Why there is nothing to refund today, and what would change if that ever shifted.',
  },
  {
    to: '/cookies',
    label: 'Cookie policy',
    note: 'No advertising cookies — local storage instead, and how to clear it.',
  },
];

interface LegalPageProps {
  meta: LegalPageMeta;
  eyebrow: string;
  heading: string;
  summary: ReactNode;
  sections: LegalSection[];
  /** The current page's path; it is filtered out of sibling lists. */
  currentPath: string;
}

/**
 * Shared shell for the four policy pages: header, "at a glance" aside,
 * sticky in-page table of contents (keyboard-focusable anchor links),
 * section column and cross-links. Keeping one layout guarantees consistent
 * heading hierarchy, focus behaviour and motion across all policies.
 */
export function LegalPage({
  meta,
  eyebrow,
  heading,
  summary,
  sections,
  currentPath,
}: LegalPageProps) {
  usePageMeta(meta);
  const siblings = LEGAL_SIBLINGS.filter((item) => item.to !== currentPath);

  return (
    <>
      <PageHeader
        eyebrow={eyebrow}
        title={heading}
        summary={summary}
        aside={
          <SpotlightCard className="legal-aside card p-6">
            <p className="eyebrow">At a glance</p>
            <dl className="mt-4">
              <div>
                <dt>Last updated</dt>
                <dd>{LEGAL_UPDATED}</dd>
              </div>
              <div>
                <dt>Applies to</dt>
                <dd>
                  This portfolio website, its local-first prototypes and any
                  optional workspace feature enabled on this domain.
                </dd>
              </div>
            </dl>
            <nav aria-label="Other policies" className="mt-6">
              <p className="eyebrow">Other policies</p>
              <ol>
                {siblings.map((item) => (
                  <li key={item.to}>
                    <Link to={item.to}>{item.label}</Link>
                  </li>
                ))}
              </ol>
            </nav>
          </SpotlightCard>
        }
      />

      <section className="shell section-pad">
        <div className="legal-layout">
          <nav className="legal-toc" aria-label="On this page">
            <p className="eyebrow">On this page</p>
            <ol>
              {sections.map((section) => (
                <li key={section.id}>
                  <a href={`#${section.id}`}>{section.title}</a>
                </li>
              ))}
            </ol>
          </nav>

          <article>
            {sections.map((section) => (
              <section
                key={section.id}
                id={section.id}
                className="legal-section"
                aria-labelledby={`${section.id}-heading`}
              >
                <h2 id={`${section.id}-heading`}>{section.title}</h2>
                {section.body}
              </section>
            ))}

            <div className="legal-note">
              <p>
                <strong>Questions about this policy?</strong>{' '}
                {links.mailto ? (
                  <a href={links.mailto}>
                    Email {contactConfig.email}
                  </a>
                ) : (
                  <>
                    No contact address is configured in this build, so nothing
                    on this site can reach you — and no message from you can
                    reach the site owner. Use the{' '}
                    <Link to="/contact">contact page</Link> once a channel is
                    configured.
                  </>
                )}
                . You can also review the{' '}
                <Link to="/privacy">privacy choices</Link> at any time.
              </p>
            </div>

            <nav aria-label="Read next" className="mt-10">
              <p className="eyebrow">Read next</p>
              <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                {siblings.map((item) => (
                  <li key={item.to} className="card p-5">
                    <Link
                      to={item.to}
                      className="text-sm font-semibold text-ink underline decoration-accent/40 underline-offset-4 hover:text-accent"
                    >
                      {item.label}
                    </Link>
                    <p className="prose-body mt-2 text-sm">{item.note}</p>
                  </li>
                ))}
              </ul>
            </nav>

            <p className="mono-meta mt-10">
              Last updated {LEGAL_UPDATED} ·{' '}
              <Link className="link-inline" to="/">
                Back to home
              </Link>
            </p>
          </article>
        </div>
      </section>
    </>
  );
}
