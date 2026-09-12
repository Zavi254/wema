'use client';

import { motion, useReducedMotion, type Variants } from 'motion/react';
import { UserCircle, Compass, Video } from 'lucide-react';

// Same tinted-card treatment as FeatureGrid, reusing the Post Category
// palette — turns 3 identical coral circles into visually distinct steps.
const STEPS = [
  {
    icon: UserCircle,
    title: 'Create your profile',
    description: 'Set your journey stage and interests so we can personalize your experience.',
    bg: '#EEF2FF',
    iconColor: '#6366F1',
  },
  {
    icon: Compass,
    title: 'Browse & connect',
    description: 'Find posts, members, and circles relevant to your stage and questions.',
    bg: '#FDF2F8',
    iconColor: '#EC4899',
  },
  {
    icon: Video,
    title: 'Join a circle',
    description: 'Hop into a live video support session with women who truly understand.',
    bg: '#F0FDFA',
    iconColor: '#14B8A6',
  },
];

const containerVariants: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.15 } },
};

const stepVariants: Variants = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' } },
};

export function HowItWorks() {
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.div
      className="relative flex flex-col justify-between gap-6 md:flex-row"
      variants={shouldReduceMotion ? undefined : containerVariants}
      initial={shouldReduceMotion ? undefined : 'hidden'}
      whileInView={shouldReduceMotion ? undefined : 'visible'}
      viewport={{ once: true, amount: 0.3 }}
    >
      <motion.div
        aria-hidden="true"
        className="absolute top-7 left-1/4 right-1/4 hidden h-px md:block"
        style={{
          backgroundImage: 'linear-gradient(to right, #D14D72 50%, transparent 50%)',
          backgroundSize: '8px 1px',
          backgroundRepeat: 'repeat-x',
          transformOrigin: 'left',
        }}
        initial={shouldReduceMotion ? undefined : { scaleX: 0 }}
        whileInView={shouldReduceMotion ? undefined : { scaleX: 1 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.8, ease: 'easeOut', delay: 0.2 }}
      />

      {STEPS.map(({ icon: Icon, title, description, bg, iconColor }) => (
        <motion.div
          key={title}
          variants={shouldReduceMotion ? undefined : stepVariants}
          className="relative z-10 flex flex-1 flex-col items-center rounded-xl border border-border p-6 text-center"
          style={{ backgroundColor: bg }}
        >
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-white">
            <Icon className="h-7 w-7" style={{ color: iconColor }} strokeWidth={1.75} />
          </div>
          <h3 className="mb-2 text-base font-semibold text-foreground">{title}</h3>
          <p className="max-w-[280px] text-sm text-muted-foreground">{description}</p>
        </motion.div>
      ))}
    </motion.div>
  );
}
