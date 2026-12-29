import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Wordmark } from '@/components/layout/Wordmark';

describe('MWANGALA brand identity', () => {
  it('renders the selected raven + M monogram as the portfolio mark', () => {
    const { container } = render(<Wordmark />);
    const mark = screen.getByTestId('mwangala-raven-m-mark');

    expect(mark.tagName.toLowerCase()).toBe('svg');
    expect(mark).toHaveAttribute('viewBox', '0 0 230 220');
    expect(container.querySelector('svg circle')).toBeNull();
    expect(container.querySelector('svg path')).toBeInTheDocument();
  });

  it('renders the approved uppercase wordmark and full tagline', () => {
    render(<Wordmark />);

    expect(screen.getByText('MWANGALA')).toBeInTheDocument();
    expect(screen.getByText('BUILDING SOFTWARE. EXPLORING SECURITY.')).toBeInTheDocument();
    expect(screen.getByText('SOLVING REAL PROBLEMS.')).toBeInTheDocument();
  });
});
