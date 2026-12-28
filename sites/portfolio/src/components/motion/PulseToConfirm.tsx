import { useEffect, useState, type ReactNode } from 'react';
import { motion, type MotionStyle, type Variants } from 'motion/react';

/**
 * Pulse-to-confirm.
 *
 * Wraps a control and plays a single, restrained confirmation pulse the moment
 * `trigger` becomes true — scale 1 → 1.035 → 1 with a brief accent glow,
 * ~300ms. It is a *confirmation*, so it only fires after the operation has
 * actually succeeded (the caller passes the success state as the trigger); it
 * never shows a success animation beforehand.
 *
 * The wrapper is a plain motion span, so the real control inside keeps its
 * role, focus and keyboard behaviour. Under reduced motion the pulse collapses
 * to no movement (handled by `MotionConfig reducedMotion="user"`).
 */

const pulse: Variants = {
  rest: { scale: 1, boxShadow: '0 0 0 0 rgb(0 0 0 / 0)' },
  pulse: {
    scale: [1, 1.035, 1],
    boxShadow: [
      '0 0 0 0 rgb(0 0 0 / 0)',
      '0 0 0 6px var(--tw-accent-soft)',
      '0 0 0 0 rgb(0 0 0 / 0)',
    ],
    transition: { duration: 0.3, times: [0, 0.5, 1], ease: 'easeOut' },
  },
};

export function PulseToConfirm({
  children,
  trigger,
  className,
  style,
}: {
  children: ReactNode;
  /** Plays the pulse when this becomes true. */
  trigger: boolean;
  className?: string;
  style?: MotionStyle;
}) {
  const [pulsing, setPulsing] = useState(false);

  useEffect(() => {
    if (!trigger) return;
    setPulsing(true);
    const timer = window.setTimeout(() => setPulsing(false), 320);
    return () => window.clearTimeout(timer);
  }, [trigger]);

  return (
    <motion.span
      className={className}
      style={{ display: 'inline-flex', ...style }}
      variants={pulse}
      animate={pulsing ? 'pulse' : 'rest'}
    >
      {children}
    </motion.span>
  );
}
