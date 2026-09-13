'use client';

import Image from 'next/image';
import { motion, useReducedMotion, type Variants } from 'motion/react';

const FEATURES = [
  {
    tag: 'CAPABILITY 01',
    title: 'Weekly circles, matched to your stage',
    description:
      "Connect with a small group of women navigating the exact same week, treatment, or milestone — not a general forum, a room built for where you actually are right now.",
    image: '/images/landing/feature-1.jpg',
    alt: 'Two women laughing together on a sofa, deep in conversation',
    footerLeft: 'Stage-matched groups',
    footerRight: 'Small, focused circles',
  },
  {
    tag: 'CAPABILITY 02',
    title: 'Your privacy, your pace',
    description:
      "Show up as you are, or choose a name that's just yours. Your real identity stays with you — always. You decide what your community sees, and that can change any time you like.",
    image: '/images/landing/feature-2.jpg',
    alt: 'Woman writing in a personal journal by a sunlit window',
    footerLeft: 'Chosen display name',
    footerRight: 'Adjustable any time',
  },
  {
    tag: 'CAPABILITY 03',
    title: 'Real answers, real people',
    description:
      'Ask the question you have been sitting with. Get honest replies from women who have actually lived it — not generic advice, not a search engine, just people who understand.',
    image: '/images/landing/feature-2.jpg',
    alt: 'Woman writing in a personal journal by a sunlit window',
    footerLeft: 'Peer-led conversations',
    footerRight: 'No judgment, no noise',
  },
] as const;

const rowVariants: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' } },
};

export function FeatureRows() {
  const shouldReduceMotion = useReducedMotion();

  return (
    <div className="space-y-8">
      {FEATURES.map((feature, i) => (
        <motion.div
          key={feature.title}
          initial={shouldReduceMotion ? undefined : 'hidden'}
          whileInView={shouldReduceMotion ? undefined : 'visible'}
          viewport={{ once: true, amount: 0.3 }}
          variants={shouldReduceMotion ? undefined : rowVariants}
          className="grid grid-cols-1 items-center gap-8 rounded-xl border border-border bg-card p-6 lg:grid-cols-12 sm:p-8"
        >
          <div
            className={`relative aspect-[16/10] overflow-hidden rounded-lg border border-border lg:col-span-7 ${
              i % 2 === 1 ? 'lg:order-2' : ''
            }`}
          >
            <Image
              src={feature.image}
              alt={feature.alt}
              fill
              sizes="(min-width: 1024px) 58vw, 100vw"
              className="object-cover"
            />
          </div>
          <div className={`flex flex-col justify-center lg:col-span-5 ${i % 2 === 1 ? 'lg:order-1' : ''}`}>
            <span className="mb-2 text-xs font-bold tracking-wide text-muted-foreground">
              {feature.tag}
            </span>
            <h3 className="mb-3 text-2xl font-bold tracking-tight text-foreground">
              {feature.title}
            </h3>
            <p className="mb-6 text-sm leading-relaxed text-muted-foreground">
              {feature.description}
            </p>
            <div className="flex items-center justify-between border-t border-border pt-4 text-xs text-muted-foreground">
              <span>{feature.footerLeft}</span>
              <span className="font-semibold text-foreground">{feature.footerRight}</span>
            </div>
          </div>
        </motion.div>
      ))}
    </div>
  );
}
