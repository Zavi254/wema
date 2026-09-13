'use client';

import { motion, useReducedMotion, type Variants } from 'motion/react';

const STEPS = [
  {
    number: '01',
    label: 'Step One',
    title: 'Share where you are',
    description: 'Tell us your stage — trying, treatment, pregnancy, or postpartum — in under a minute.',
  },
  {
    number: '02',
    label: 'Step Two',
    title: 'Find your circle',
    description: 'Get matched with women at your exact stage, ready to talk when you are.',
  },
  {
    number: '03',
    label: 'Step Three',
    title: 'Show up as you are',
    description: 'Ask questions, share what you are going through, and hear from women who understand.',
  },
] as const;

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
      className="grid grid-cols-1 divide-y divide-border rounded-xl border border-border bg-card md:grid-cols-3 md:divide-x md:divide-y-0"
      variants={shouldReduceMotion ? undefined : containerVariants}
      initial={shouldReduceMotion ? undefined : 'hidden'}
      whileInView={shouldReduceMotion ? undefined : 'visible'}
      viewport={{ once: true, amount: 0.3 }}
    >
      {STEPS.map((step) => (
        <motion.div
          key={step.number}
          variants={shouldReduceMotion ? undefined : stepVariants}
          className="flex flex-col justify-between p-8"
        >
          <div>
            <div className="mb-6 flex items-center justify-between">
              <span className="flex h-8 w-8 items-center justify-center rounded-full border border-border bg-background text-xs font-bold text-foreground">
                {step.number}
              </span>
              <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                {step.label}
              </span>
            </div>
            <h3 className="mb-2 text-base font-bold text-foreground">{step.title}</h3>
            <p className="text-sm leading-relaxed text-muted-foreground">{step.description}</p>
          </div>
        </motion.div>
      ))}
    </motion.div>
  );
}
