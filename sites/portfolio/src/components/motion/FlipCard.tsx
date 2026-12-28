import { motion } from 'motion/react';
import type { Project } from '@/types/project';
import { ProjectCard } from '@/components/project/ProjectCard';

/**
 * A project card wrapped for FLIP animation.
 *
 * `layout` makes the card animate from its previous position to its new one
 * when the directory reflows (filter, search, sort). The stable `layoutId`
 * (the slug) keeps the card's identity across reflows, so a card that stays
 * visible slides rather than re-mounting. Enter and exit are handled by the
 * surrounding `AnimatePresence`.
 *
 * The wrapper is a motion div — it does not change the card's semantics or the
 * `article`/link structure the tests rely on; it only translates.
 */
export function FlipCard({ project }: { project: Project }) {
  return (
    <motion.div
      layout
      layoutId={`card-${project.slug}`}
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ type: 'spring', stiffness: 260, damping: 30 }}
    >
      <ProjectCard project={project} />
    </motion.div>
  );
}
