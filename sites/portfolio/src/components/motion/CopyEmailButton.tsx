import { motion, AnimatePresence } from 'motion/react';
import { useCopy } from '@/hooks/useUi';
import { cn } from '@/lib/cn';
import { Icon } from '@/components/ui/Icon';
import { Magnetic } from './Magnetic';

/**
 * Copy-email button.
 *
 * A control that copies the contact email address with a springy icon swap and
 * a transient "copied" state. The magnetic pull is decorative; the copy itself
 * uses the shared clipboard hook (which reports failure honestly rather than
 * faking success). Screen-reader users hear the status through a polite live
 * region, so the state is never conveyed by the icon alone.
 */
export function CopyEmailButton({
  value,
  label,
  className,
}: {
  value: string;
  label?: string;
  className?: string;
}) {
  const { copy, copied, error } = useCopy();
  const resolvedLabel = label ?? `Copy email address ${value}`;

  return (
    <Magnetic strength={0.3} className={className}>
      <motion.button
        type="button"
        onClick={() => void copy(value)}
        aria-label={resolvedLabel}
        whileTap={{ scale: 0.94 }}
        className={cn(
          'inline-flex h-10 items-center gap-2 rounded-lg border px-4 text-sm font-medium transition-colors',
          copied
            ? 'border-success/50 bg-success-soft text-success'
            : 'border-line-strong bg-surface text-fg hover:border-accent-line hover:bg-surface-sunken',
        )}
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={copied ? 'check' : 'copy'}
            initial={{ scale: 0.4, opacity: 0, y: 4, filter: 'blur(3px)' }}
            animate={{ scale: 1, opacity: 1, y: 0, filter: 'blur(0px)' }}
            exit={{ scale: 0.4, opacity: 0, y: -4, filter: 'blur(3px)' }}
            transition={{ type: 'spring', stiffness: 400, damping: 22, filter: { duration: 0.18 } }}
            className="inline-flex"
          >
            <Icon name={copied ? 'check' : 'copy'} size={15} aria-hidden />
          </motion.span>
        </AnimatePresence>
        <span>{copied ? 'Copied' : 'Copy email'}</span>
      </motion.button>
      <span className="sr-only" role="status" aria-live="polite">
        {copied ? 'Email address copied to clipboard' : error ?? ''}
      </span>
    </Magnetic>
  );
}
