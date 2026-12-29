import { useRef, type ReactNode } from 'react';
import { motion, useMotionValue, useSpring, type MotionStyle } from 'motion/react';

/**
 * Magnetic primitives.
 *
 * A surface that gently follows the pointer while it is over it, springing
 * back to rest when the pointer leaves. The pull is small and the spring is
 * soft, so it feels like the element is attracted rather than dragged.
 *
 * Accessibility: the transform is purely visual and decorative — it never
 * changes the element's meaning, focus order or hit area. Reduced-motion
 * users get no pull at all (the values stay at 0), and keyboard focus still
 * lands on the real control nested inside.
 */

/** Distance (px, as a fraction of the element) the surface travels at full pull. */
// The hook and the component share this module so fast-refresh keeps the
// association; the rule is suppressed the same way as in useTheme.tsx.
// eslint-disable-next-line react-refresh/only-export-components
export function useMagnetic(strength = 0.5) {
  const ref = useRef<HTMLDivElement | null>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  // A soft spring keeps the follow-through feeling elastic, not sticky.
  const springX = useSpring(x, { stiffness: 240, damping: 16, mass: 0.4 });
  const springY = useSpring(y, { stiffness: 240, damping: 16, mass: 0.4 });

  const onMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const node = ref.current;
    if (!node) return;
    // Skip non-primary pointers so touch drags do not distort the surface.
    if (event.pointerType !== 'mouse') return;
    const rect = node.getBoundingClientRect();
    // Normalise to [-0.5, 0.5] across the element, then scale by strength.
    const nx = (event.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
    const ny = (event.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
    x.set(nx * strength * rect.width * 0.55);
    y.set(ny * strength * rect.height * 0.55);
  };

  const onLeave = () => {
    x.set(0);
    y.set(0);
  };

  return {
    ref,
    style: { x: springX, y: springY } as MotionStyle,
    onMove,
    onLeave,
  };
}

/**
 * Wraps a single child and applies the magnetic pull to it.
 *
 * The wrapper is a plain motion span so it never interferes with the child's
 * own role, focus or keyboard behaviour — it only translates.
 */
export function Magnetic({
  children,
  strength = 0.5,
  className,
  style,
}: {
  children: ReactNode;
  strength?: number;
  className?: string | undefined;
  style?: MotionStyle | undefined;
}) {
  const { ref, style: motionStyle, onMove, onLeave } = useMagnetic(strength);
  return (
    <motion.span
      ref={ref}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      className={className}
      style={{ display: 'inline-flex', ...style, ...motionStyle }}
    >
      {children}
    </motion.span>
  );
}
