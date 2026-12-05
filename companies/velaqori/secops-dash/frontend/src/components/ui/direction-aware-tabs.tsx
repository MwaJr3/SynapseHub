// Adapted from cult-ui (MIT): https://github.com/MwaJr3/cult-ui — direction-aware-tabs.
// Changes: reduced-motion support, ARIA tab roles, keyboard (arrow) navigation, onChange(index).
import { useRef, type KeyboardEvent, type ReactNode } from 'react';
import { AnimatePresence, motion, MotionConfig, useReducedMotion } from 'motion/react';
import { cn } from '../../lib/cn';

export type TabDef = { id: string; label: string; content: ReactNode };

export function DirectionAwareTabs({
  tabs, active, onChange, className,
}: { tabs: TabDef[]; active: string; onChange: (id: string) => void; className?: string }) {
  const reduced = useReducedMotion();
  const prevIndex = useRef(0);
  const index = Math.max(0, tabs.findIndex((t) => t.id === active));
  const direction = index >= prevIndex.current ? 1 : -1;
  prevIndex.current = index;

  const onKey = (e: KeyboardEvent<HTMLButtonElement>) => {
    const step = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const next = tabs[(index + step + tabs.length) % tabs.length];
    if (next) onChange(next.id);
  };

  const current = tabs[index];
  return (
    <MotionConfig transition={reduced ? { duration: 0 } : { type: 'spring', bounce: 0.1, duration: 0.4 }}>
      <div className={className}>
        <div role="tablist" aria-label="Sections" className="mb-4 flex gap-1 rounded-xl border border-slate-800 bg-slate-900 p-1">
          {tabs.map((t) => (
            <button
              key={t.id} role="tab" id={`tab-${t.id}`} aria-selected={t.id === active} aria-controls={`panel-${t.id}`}
              tabIndex={t.id === active ? 0 : -1} onClick={() => onChange(t.id)} onKeyDown={onKey}
              className={cn('relative min-h-8 rounded-lg px-4 py-1.5 text-sm font-medium transition-colors',
                t.id === active ? 'text-white' : 'text-slate-400 hover:text-slate-200')}
            >
              {t.id === active && (
                <motion.span layoutId="tab-bubble" className="absolute inset-0 rounded-lg bg-slate-700" style={{ borderRadius: 8 }} />
              )}
              <span className="relative z-10">{t.label}</span>
            </button>
          ))}
        </div>
        <AnimatePresence mode="wait" initial={false} custom={direction}>
          <motion.div
            key={current?.id} role="tabpanel" id={`panel-${current?.id}`} aria-labelledby={`tab-${current?.id}`}
            initial={reduced ? false : { opacity: 0, x: 24 * direction }} animate={{ opacity: 1, x: 0 }}
            exit={reduced ? undefined : { opacity: 0, x: -24 * direction }}
          >
            {current?.content}
          </motion.div>
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}
