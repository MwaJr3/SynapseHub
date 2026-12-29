import { usePageMeta } from '@/lib/seo';
import { portfolioPath } from '@/config/site';

import { Container, Section } from '@/components/ui/Layout';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { Panel } from '@/components/ui/Panel';
import { Icon } from '@/components/ui/Icon';
import { LinkButton } from '@/components/ui/Button';
import { Markdown } from '@/components/ui/Markdown';
import { StaggerReveal, StaggerItem } from '@/components/motion/StaggerReveal';

// Genuine documentation lives on disk as markdown. Loaded as raw text so the
// rendered page shows the real content, not a summary — and the files remain
// the source of truth for the engineering record.
import prdSource from '../../docs/PRD.md?raw';
import interactionSource from '../../docs/INTERACTION_DESIGN.md?raw';
import deploymentSource from '../../docs/DEPLOYMENT.md?raw';
import brandSource from '../../docs/BRAND_IDENTITY.md?raw';

interface DocEntry {
  id: string;
  title: string;
  eyebrow: string;
  summary: string;
  source: string;
}

const documents: DocEntry[] = [
  {
    id: 'prd',
    title: 'Product Requirements',
    eyebrow: 'PRD',
    summary:
      'Goals, scope, non-goals, success criteria and risks for this portfolio evolution — the product definition behind the motion system, dark default, Lucide iconography and documentation.',
    source: prdSource,
  },
  {
    id: 'interaction',
    title: 'Interaction Design System',
    eyebrow: 'INTERACTION_DESIGN',
    summary:
      'The motion language: primitives, the patterns they implement, the accessibility guardrails, the composition map and reduced-motion behaviour.',
    source: interactionSource,
  },
  {
    id: 'brand',
    title: 'Brand Identity',
    eyebrow: 'BRAND_IDENTITY',
    summary: 'The approved MWANGALA raven–M identity, its palette and the boundaries between the personal brand and SynapseHub.',
    source: brandSource,
  },
  {
    id: 'deployment',
    title: 'Deployment Guide',
    eyebrow: 'DEPLOYMENT',
    summary:
      'Host-by-host deployment instructions, the shipped config-only Vercel setup, sub-path handling and the SPA rewrite for deep links.',
    source: deploymentSource,
  },
];

export default function DocsPage() {
  usePageMeta({
    title: 'Documentation — Mwangala',
    description:
      'The portfolio\'s engineering documentation: product requirements, the interaction design system and the deployment guide.',
    path: portfolioPath('/docs'),
  });

  return (
    <>
      <Section tone="light" className="border-b border-line">
        <Container className="section-rhythm">
          <SectionHeading
            eyebrow="Documentation"
            title="The engineering record"
            description="The documents behind this site, presented as they are written — product requirements, the interaction design system and the deployment guide. Each is the genuine source file, not a summary."
            action={
              <LinkButton to="/" variant="outline" size="sm" icon="arrow-right" iconPosition="end">
                Back to home
              </LinkButton>
            }
          />
        </Container>
      </Section>

      <Section tone="light">
        <Container>
          <StaggerReveal className="mt-10 gap-8 lg:mt-14">
            {documents.map((doc) => (
              <StaggerItem key={doc.id} as="article">
                <Panel id={doc.id} className="scroll-mt-24">
                  <header className="mb-6 flex flex-wrap items-center gap-3 border-b border-line pb-5">
                    <span className="rounded-md border border-accent-line bg-accent-soft px-2.5 py-1 font-mono text-[0.7rem] uppercase tracking-[0.12em] text-accent">
                      {doc.eyebrow}
                    </span>
                    <h2 className="display-heading text-2xl sm:text-3xl">{doc.title}</h2>
                  </header>
                  <p className="mb-6 text-base leading-relaxed text-fg-muted">{doc.summary}</p>
                  <Markdown source={doc.source} />
                </Panel>
              </StaggerItem>
            ))}
          </StaggerReveal>

          <div className="mt-12 rounded-xl border border-line bg-surface-sunken p-6">
            <div className="flex flex-wrap items-start gap-3">
              <Icon name="info" size={20} className="mt-0.5 shrink-0 text-accent" aria-hidden />
              <div>
                <h3 className="text-sm font-semibold text-fg">Honesty about what is configured</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-fg-muted">
                  These documents describe the portfolio as it is built and verified. Where a feature,
                  link or integration is not yet configured — contact backend, profile URLs, live demos,
                  source repositories — the site says so explicitly rather than presenting a placeholder
                  as functional. The documentation reflects that same standard.
                </p>
              </div>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <LinkButton to="/projects" variant="primary" size="md" icon="arrow-right" iconPosition="end">
              Browse the projects
            </LinkButton>
            <LinkButton to="/approach" variant="outline" size="md">
              Engineering approach
            </LinkButton>
          </div>
        </Container>
      </Section>
    </>
  );
}
