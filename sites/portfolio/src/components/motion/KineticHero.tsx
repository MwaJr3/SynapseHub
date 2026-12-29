import { type ReactNode } from 'react';
import { motion, type Variants } from 'motion/react';

/**
 * Kinetic hero.
 *
 * Wraps the hero artwork in a staggered entrance — the surface fades and lifts
 * in, then settles into a slow, gentle float. The float is looped and subtle
 * so it reads as "alive" without drawing attention away from the content.
 *
 * `MotionConfig reducedMotion="user"` (set at the app root) collapses every
 * transition to its final state for visitors who prefer reduced motion, so the
 * entrance is a plain fade and the float is removed entirely.
 */

const container: Variants = {
  hidden: {},
  show: {
    transition: { staggerChildren: 0.08, delayChildren: 0.1 },
  },
};

const surface: Variants = {
  hidden: { opacity: 0, y: 28, filter: 'blur(10px)' },
  show: {
    opacity: 1,
    y: 0,
    filter: 'blur(0px)',
    transition: { type: 'spring', stiffness: 130, damping: 15, mass: 0.6 },
  },
};

export function KineticHero({
  children,
  float = true,
  className,
}: {
  children: ReactNode;
  float?: boolean;
  className?: string | undefined;
}) {
  return (
    <motion.div
      className={className}
      variants={container}
      initial="hidden"
      animate="show"
    >
      <motion.div
        variants={surface}
        {...(float
          ? {
              animate: { y: [0, -14, 0] },
              transition: { duration: 7, repeat: Infinity, ease: 'easeInOut' },
            }
          : {})}
      >
        {children}
      </motion.div>
    </motion.div>
  );
}
