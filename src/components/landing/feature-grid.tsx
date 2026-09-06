'use client';

import { motion, useReducedMotion, type Variants } from 'motion/react';
import { MessageCircle, Video, Users } from 'lucide-react';

const FEATURES = [
  {
    icon: MessageCircle,
    title: 'Share Your Story',
    description:
      "Post questions, share experiences, and get advice from women who've been there.",
  },
  {
    icon: Video,
    title: 'Circle Sessions',
    description: 'Join live group video calls with women at your stage. Real faces, real support.',
  },
  {
    icon: Users,
    title: 'Find Your People',
    description:
      'Get matched with women at similar stages who share your interests and experiences.',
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
      {FEATURES.map(({ icon: Icon, title, description }) => (
        <motion.div
          key={title}
          variants={shouldReduceMotion ? undefined : cardVariants}
          whileHover={shouldReduceMotion ? undefined : { y: -4 }}
          transition={{ duration: 0.2 }}
          className="flex flex-col items-center rounded-xl border border-border bg-card p-8 text-center"
        >
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-accent">
            <Icon className="h-7 w-7 text-primary" strokeWidth={1.75} />
          </div>
          <h3 className="mb-3 text-xl font-semibold text-foreground">{title}</h3>
          <p className="text-sm leading-relaxed text-muted-foreground">{description}</p>
        </motion.div>
      ))}
    </motion.div>
  );
}
