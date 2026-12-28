import { type ReactNode } from 'react';
import { LayoutGroup } from 'motion/react';
import { cn } from '@/lib/cn';

/**
 * FLIP project grid.
 *
 * Wraps the directory in a `LayoutGroup` so that when the visible set changes —
 * a filter is picked, a search term typed, or the sort switched — each card
 * animates from its old position to its new one instead of simply appearing or
 * disappearing. This is the "FLIP" pattern: the grid reflows smoothly.
 *
 * Cards keep their identity via a stable `layoutId` (the project slug), so a
 * card that survives a filter change slides, and one that leaves fades out via
 * the `AnimatePresence` handled by the consumer. The wrapper adds no semantics —
 * it is a plain grid container.
 */
export function FlipGrid({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <LayoutGroup>
      <div className={cn('grid gap-5 sm:grid-cols-2 xl:grid-cols-3', className)}>
        {children}
      </div>
    </LayoutGroup>
  );
}
