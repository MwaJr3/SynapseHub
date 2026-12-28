import { useRef } from 'react';
import { motion, useMotionValue, useMotionTemplate, useSpring, type MotionStyle } from 'motion/react';

/**
 * Spotlight border.
 *
 * A radial glow that travels along the element's border, tracking the pointer
 * while it is over the element and fading out when it leaves. Purely decorative
 * — it never changes the element's meaning, focus order or hit area, and it is
 * dormant (opacity 0) until a mouse pointer is actually present.
 */
export function Spotlight({
  radius = 140,
  color = 'var(--tw-accent)',
  opacity = 0.5,
  className,
  style,
}: {
  radius?: number;
  color?: string;
  opacity?: number;
  className?: string | undefined;
  style?: MotionStyle | undefined;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const x = useMotionValue(-radius);
  const y = useMotionValue(-radius);
  // A gentle spring smooths the tracking so the glow glides rather than snaps.
  const sx = useSpring(x, { stiffness: 250, damping: 22, mass: 0.3 });
  const sy = useSpring(y, { stiffness: 250, damping: 22, mass: 0.3 });

  const background = useMotionTemplate`radial-gradient(${radius}px circle at ${sx}px ${sy}px, ${color}, transparent 65%)`;

  const onMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const node = ref.current;
    if (!node) return;
    if (event.pointerType !== 'mouse') return;
    const rect = node.getBoundingClientRect();
    x.set(event.clientX - rect.left);
    y.set(event.clientY - rect.top);
  };

  const onLeave = () => {
    x.set(-radius);
    y.set(-radius);
  };

  return (
    <motion.div
      ref={ref}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      style={{
        opacity,
        background,
        // A mask keeps the glow on the border ring rather than flooding the card.
        WebkitMaskImage:
          'linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)',
        WebkitMaskComposite: 'xor',
        maskImage: 'linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)',
        maskComposite: 'exclude',
        padding: 1,
        borderRadius: 'inherit',
        pointerEvents: 'none',
        ...style,
      }}
      className={className}
      aria-hidden="true"
    />
  );
}
