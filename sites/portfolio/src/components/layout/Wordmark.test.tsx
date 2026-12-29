import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Wordmark } from '@/components/layout/Wordmark';

describe('Mwangala brand wordmark', () => {
  it('uses the approved raven-and-M monogram instead of the node diagram', () => {
    const { container } = render(<Wordmark />);
    const mark = screen.getByTestId('mwangala-raven-m-mark');

    expect(mark.tagName.toLowerCase()).toBe('svg');
    expect(mark).toHaveAttribute('viewBox', '0 0 230 220');
    expect(container.querySelector('svg circle')).toBeNull();
    expect(container.querySelector('svg path')).toBeInTheDocument();
  });

  it('uses the approved uppercase wordmark and full brand tagline', () => {
    render(<Wordmark />);

    expect(screen.getByText('MWANGALA')).toBeInTheDocument();
    expect(screen.getByText('BUILDING SOFTWARE. EXPLORING SECURITY.')).toBeInTheDocument();
    expect(screen.getByText('SOLVING REAL PROBLEMS.')).toBeInTheDocument();
  });
});
