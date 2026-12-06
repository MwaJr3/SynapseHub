import { useRef, type PointerEvent, type ReactNode } from 'react';
import { cn } from '@/lib/cn';
import './motion.css';

interface SpotlightCardProps {
  children: ReactNode;
  className?: string;
}

/**
 * Wraps a card in a pointer-tracked spotlight: a soft accent glow follows the
 * cursor and appears centred when a keyboard user focuses anything inside.
 *
 * Pattern adapted from open-source spotlight cards (Aceternity / Magic UI),
 * rebuilt dependency-free. The glow is decorative (`aria-hidden`), does not
 * capture pointer events, and holds still under reduced motion — it only fades.
 */
export function SpotlightCard({ children, className }: SpotlightCardProps) {
  const ref = useRef<HTMLDivElement | null>(null);

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const node = ref.current;
    if (!node) return;
    const rect = node.getBoundingClientRect();
    node.style.setProperty('--spot-x', `${event.clientX - rect.left}px`);
    node.style.setProperty('--spot-y', `${event.clientY - rect.top}px`);
  };

  return (
    <div
      ref={ref}
      className={cn('spotlight-card', className)}
      onPointerMove={onPointerMove}
    >
      <span className="spotlight-card__glow" aria-hidden="true" />
      <div className="spotlight-card__content">{children}</div>
    </div>
  );
}
