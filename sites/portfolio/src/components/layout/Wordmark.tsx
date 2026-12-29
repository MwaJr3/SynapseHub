import { cn } from '@/lib/cn';
import { MwangalaMark } from '@/components/brand/MwangalaMark';

/**
 * MWANGALA personal identity: the approved raven + M monogram, uppercase
 * spaced wordmark, and the original two-line positioning statement.
 * SynapseHub's company shell intentionally uses its own typographic identity.
 */
export function Wordmark({ className, size = 38 }: { className?: string; size?: number }) {
  return (
    <span
      data-testid="mwangala-wordmark"
      className={cn('inline-flex min-w-0 items-center gap-2.5', className)}
    >
      <MwangalaMark size={size} />
      <span className="flex min-w-0 flex-col leading-none">
        <span className="truncate text-[0.94rem] font-semibold tracking-[0.14em] text-fg">
          MWANGALA
        </span>
        <span className="mt-1 truncate font-mono text-[0.46rem] uppercase tracking-[0.105em] text-fg-muted sm:text-[0.48rem]">
          BUILDING SOFTWARE. EXPLORING SECURITY.
        </span>
        <span className="mt-0.5 truncate font-mono text-[0.46rem] uppercase tracking-[0.14em] text-[var(--brand-mw-mark-color)] sm:text-[0.48rem]">
          SOLVING REAL PROBLEMS.
        </span>
      </span>
    </span>
  );
}
