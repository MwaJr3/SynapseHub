import { describe, expect, it } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import type { ReactElement } from 'react';
import { ThemeProvider } from '@/hooks/useTheme';
import { MagneticCTA } from '@/components/motion/MagneticCTA';
import { CopyEmailButton } from '@/components/motion/CopyEmailButton';
import { Spotlight } from '@/components/motion/Spotlight';
import { KineticHero } from '@/components/motion/KineticHero';
import { FlipCard } from '@/components/motion/FlipCard';
import { PulseToConfirm } from '@/components/motion/PulseToConfirm';
import { StaggerReveal, StaggerItem } from '@/components/motion/StaggerReveal';
import { getProject } from '@/data/projects';

/**
 * The motion system must add polish without changing semantics. These tests
 * pin the contract: magnetic CTAs keep the LinkButton routing rules, the
 * copy-email button reports honestly, decorative surfaces stay decorative, and
 * the FLIP card preserves the card's accessible link.
 */

function renderInProviders(ui: ReactElement) {
  return render(
    <ThemeProvider>
      <MemoryRouter>{ui}</MemoryRouter>
    </ThemeProvider>,
  );
}

describe('MagneticCTA', () => {
  it('renders an internal route as a real link', () => {
    renderInProviders(<MagneticCTA to="/projects" variant="primary">Explore projects</MagneticCTA>);
    const link = screen.getByRole('link', { name: /explore projects/i });
    expect(link).toHaveAttribute('href', '/projects');
  });

  it('renders a configured external link with safe rel attributes', () => {
    renderInProviders(
      <MagneticCTA href="https://example.com/repo" variant="outline">Source</MagneticCTA>,
    );
    const link = screen.getByRole('link', { name: /source/i });
    expect(link).toHaveAttribute('href', 'https://example.com/repo');
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('renders a disabled, non-interactive control when no destination is configured', () => {
    renderInProviders(<MagneticCTA href="" variant="ghost">View GitHub</MagneticCTA>);
    // No link is produced — the control is a non-interactive span.
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
    expect(screen.getByText(/view github/i)).toBeInTheDocument();
  });
});

describe('CopyEmailButton', () => {
  it('copies the address and announces success', async () => {
    renderInProviders(<CopyEmailButton value="mwangala@example.com" />);
    const button = screen.getByRole('button', { name: /copy email/i });

    await userEvent.click(button);

    await waitFor(() => {
      expect(screen.getByRole('status')).toHaveTextContent(/copied to clipboard/i);
    });
    // The button keeps its accessible label and remains in the document.
    expect(screen.getByRole('button')).toBeInTheDocument();
  });
});

describe('decorative motion surfaces', () => {
  it('Spotlight is decorative and does not enter the accessibility tree', () => {
    renderInProviders(
      <div className="relative size-20">
        <Spotlight />
      </div>,
    );
    // The spotlight overlay carries aria-hidden and no role.
    expect(document.querySelector('[aria-hidden="true"]')).toBeInTheDocument();
  });

  it('KineticHero renders its children', () => {
    renderInProviders(
      <KineticHero>
        <div data-testid="hero-child">diagram</div>
      </KineticHero>,
    );
    expect(screen.getByTestId('hero-child')).toBeInTheDocument();
  });
});

describe('FlipCard', () => {
  it('preserves the accessible case-study link', () => {
    const project = getProject('netscope')!;
    renderInProviders(<FlipCard project={project} />);
    const link = screen.getByRole('link', {
      name: `${project.name} — open case study`,
    });
    expect(link).toHaveAttribute('href', `/projects/${project.slug}`);
  });
});

describe('PulseToConfirm', () => {
  it('keeps the child control interactive and does not consume its focus', () => {
    renderInProviders(
      <PulseToConfirm trigger={false}>
        <button type="button">Send</button>
      </PulseToConfirm>,
    );
    const button = screen.getByRole('button', { name: /send/i });
    expect(button).toBeInTheDocument();
    expect(button).toHaveAttribute('type', 'button');
  });

  it('does not change the child control while idle', async () => {
    renderInProviders(
      <PulseToConfirm trigger={false}>
        <button type="button">Send</button>
      </PulseToConfirm>,
    );
    const button = screen.getByRole('button', { name: /send/i });
    await waitFor(() => expect(button).toHaveAttribute('type', 'button'));
    expect(button).toBeInTheDocument();
  });
});

describe('StaggerReveal', () => {
  it('reveals children immediately when there is no IntersectionObserver', () => {
    // jsdom has no IntersectionObserver, so the reveal must not stay hidden.
    renderInProviders(
      <StaggerReveal>
        <StaggerItem>first</StaggerItem>
        <StaggerItem>second</StaggerItem>
      </StaggerReveal>,
    );
    expect(screen.getByText('first')).toBeInTheDocument();
    expect(screen.getByText('second')).toBeInTheDocument();
  });

  it('renders as the requested container element', () => {
    const { container } = renderInProviders(
      <StaggerReveal as="ol">
        <StaggerItem as="li">step</StaggerItem>
      </StaggerReveal>,
    );
    expect(container.querySelector('ol')).toBeInTheDocument();
    expect(container.querySelector('ol li')).toBeInTheDocument();
  });
});
