import { useEffect, useRef } from 'react';
import './motion.css';

/**
 * A thin reading-progress bar for the top of the viewport.
 *
 * Adapted from the open-source "scroll progress" pattern (Magic UI and
 * similar) and rebuilt without dependencies. Purely decorative: the bar is
 * `aria-hidden`, hidden entirely under prefers-reduced-motion, and never
 * communicates information that is not already available by scrolling.
 */
export function ScrollProgress() {
  const barRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let frame = 0;

    const update = () => {
      frame = 0;
      const bar = barRef.current;
      if (!bar) return;
      const doc = document.documentElement;
      const scrollable = doc.scrollHeight - window.innerHeight;
      const progress = scrollable > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollable)) : 0;
      bar.style.setProperty('--motion-progress', String(progress));
    };

    const schedule = () => {
      if (frame === 0) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });
    return () => {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      if (frame !== 0) cancelAnimationFrame(frame);
    };
  }, []);

  return <div ref={barRef} className="motion-progress" aria-hidden="true" />;
}
