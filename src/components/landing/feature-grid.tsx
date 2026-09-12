'use client';

import { motion, useReducedMotion, type Variants } from 'motion/react';
import { MessageCircle, Video, Users } from 'lucide-react';

// Tints reuse the existing Post Category palette (UX-DESIGNER.md) — no
// new colors introduced, just applied here instead of a shared bg-accent
// circle, per UX review of the "flat/generic" feedback on this section.
const FEATURES = [
  {
    icon: MessageCircle,
    title: 'Share Your Story',
    description:
      "When there's no one in the room to talk to, there's always someone here. Ask the question you can't ask your mother-in-law. Say the thing you haven't said out loud yet.",
    bg: '#EEF2FF',
    iconColor: '#6366F1',
  },
  {
    icon: Video,
    title: 'Circle Sessions',
    description:
      'Real faces, real voices — even when your people are hours or an ocean away. Live video circles with women who are living exactly what you’re living, right now.',
    bg: '#FDF2F8',
    iconColor: '#EC4899',
  },
  {
    icon: Users,
    title: 'Find Your People',
    description:
      "Find the friend you'd have made at a baby shower or a family dinner — if you had one nearby. Matched by stage, not by zip code.",
    bg: '#F0FDFA',
    iconColor: '#14B8A6',
  },
];

const containerVariants: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.12 } },
};

const cardVariants: Variants = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' } },
};

export function FeatureGrid() {
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.div
      className="grid grid-cols-1 gap-6 md:grid-cols-3"
      variants={shouldReduceMotion ? undefined : containerVariants}
      initial={shouldReduceMotion ? undefined : 'hidden'}
      whileInView={shouldReduceMotion ? undefined : 'visible'}
      viewport={{ once: true, amount: 0.3 }}
    >
      {FEATURES.map(({ icon: Icon, title, description, bg, iconColor }) => (
        <motion.div
          key={title}
          variants={shouldReduceMotion ? undefined : cardVariants}
          whileHover={shouldReduceMotion ? undefined : { y: -4 }}
          transition={{ duration: 0.2 }}
          className="flex flex-col items-center rounded-xl border border-border p-8 text-center"
          style={{ backgroundColor: bg }}
        >
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-white">
            <Icon className="h-7 w-7" style={{ color: iconColor }} strokeWidth={1.75} />
          </div>
          <h3 className="mb-3 text-xl font-semibold text-foreground">{title}</h3>
          <p className="text-sm leading-relaxed text-muted-foreground">{description}</p>
        </motion.div>
      ))}
    </motion.div>
  );
}
