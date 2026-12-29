import { type ReactNode } from 'react';
import { motion, type Variants } from 'motion/react';

/**
 * Staggered content reveal.
 *
 * Wraps a group of children and reveals them in sequence as the container
 * enters the viewport — a short stagger (60ms between items) with a gentle
 * fade-up. Used for lists, grids and section content so new content feels
 * composed rather than appearing as a block.
 *
 * Follows the same defensive pattern as the `decor` reveals: when
 * `IntersectionObserver` is unavailable (as in jsdom / non-browser render) the
 * group reveals immediately instead of waiting for a viewport event, so
 * content is never stuck invisible. `MotionConfig reducedMotion="user"`
 * collapses every child to its final state for visitors who prefer reduced
 * motion.
 */

const container: Variants = {
  hidden: {},
  show: {
    transition: { staggerChildren: 0.06, delayChildren: 0.05 },
  },
};

const item: Variants = {
  hidden: { opacity: 0, y: 24 },
  show: {
    opacity: 1,
    y: 0,
    transition: { type: 'spring', stiffness: 220, damping: 22, mass: 0.5 },
  },
};

/** True when the environment can observe viewport intersection. */
const hasObserver = typeof IntersectionObserver !== 'undefined';

export function StaggerReveal({
  children,
  className,
  as = 'div',
  once = true,
}: {
  children: ReactNode;
  className?: string;
  /** Element to render as the container. */
  as?: 'div' | 'ul' | 'ol' | 'section';
  /** Reveal only once (default) or re-reveal each time it enters. */
  once?: boolean;
}) {
  const MotionTag = motion[as];
  return (
    <MotionTag
      className={className}
      variants={container}
      initial="hidden"
      {...(hasObserver
        ? { whileInView: 'show', viewport: { once, margin: '-8% 0px' } }
        : { animate: 'show' })}
    >
      {children}
    </MotionTag>
  );
}

/** Individual staggered item — pair with `StaggerReveal`. */
export function StaggerItem({
  children,
  className,
  as = 'div',
}: {
  children: ReactNode;
  className?: string;
  as?: 'div' | 'li' | 'article';
}) {
  const MotionTag = motion[as];
  return (
    <MotionTag className={className} variants={item}>
      {children}
    </MotionTag>
  );
}
