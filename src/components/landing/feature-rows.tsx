'use client';

import Image from 'next/image';
import { MessageCircle, ShieldCheck } from 'lucide-react';
import { motion, useReducedMotion, type Variants } from 'motion/react';

const HERO_FEATURE = {
  tag: 'CAPABILITY 01',
  title: 'Weekly circles, matched to your stage',
  description:
    "Connect with a small group of women navigating the exact same week, treatment, or milestone — not a general forum, a room built for where you actually are right now.",
  image: '/images/landing/feature-1.jpg',
  alt: 'Two women laughing together on a sofa, deep in conversation',
  footerLeft: 'Stage-matched groups',
  footerRight: 'Small, focused circles',
};

const SUPPORTING_FEATURES = [
  {
    icon: ShieldCheck,
    tag: 'CAPABILITY 02',
    title: 'Your privacy, your pace',
    description:
      "Show up as you are, or choose a name that's just yours. Your real identity stays with you — always. You decide what your community sees, and that can change any time you like.",
  },
  {
    icon: MessageCircle,
    tag: 'CAPABILITY 03',
    title: 'Real answers, real people',
    description:
      'Ask the question you have been sitting with. Get honest replies from women who have actually lived it — not generic advice, not a search engine, just people who understand.',
  },
] as const;

const cardVariants: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' } },
};

export function FeatureRows() {
  const shouldReduceMotion = useReducedMotion();

  return (
    <div className="space-y-6">
      <motion.div
        initial={shouldReduceMotion ? undefined : 'hidden'}
        whileInView={shouldReduceMotion ? undefined : 'visible'}
        viewport={{ once: true, amount: 0.3 }}
        variants={shouldReduceMotion ? undefined : cardVariants}
        className="grid grid-cols-1 items-center gap-8 rounded-xl border border-border bg-card p-6 lg:grid-cols-12 sm:p-8"
      >
        <div className="relative aspect-[16/10] overflow-hidden rounded-lg border border-border lg:col-span-7">
          <Image
            src={HERO_FEATURE.image}
            alt={HERO_FEATURE.alt}
            fill
            sizes="(min-width: 1024px) 58vw, 100vw"
            className="object-cover"
          />
        </div>
        <div className="flex flex-col justify-center lg:col-span-5">
          <span className="mb-2 text-xs font-bold tracking-wide text-muted-foreground">
            {HERO_FEATURE.tag}
          </span>
          <h3 className="mb-3 text-2xl font-bold tracking-tight text-foreground">
            {HERO_FEATURE.title}
          </h3>
          <p className="mb-6 text-sm leading-relaxed text-muted-foreground">
            {HERO_FEATURE.description}
          </p>
          <div className="flex items-center justify-between border-t border-border pt-4 text-xs text-muted-foreground">
            <span>{HERO_FEATURE.footerLeft}</span>
            <span className="font-semibold text-foreground">{HERO_FEATURE.footerRight}</span>
          </div>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {SUPPORTING_FEATURES.map(({ icon: Icon, tag, title, description }) => (
          <motion.div
            key={title}
            initial={shouldReduceMotion ? undefined : 'hidden'}
            whileInView={shouldReduceMotion ? undefined : 'visible'}
            viewport={{ once: true, amount: 0.3 }}
            variants={shouldReduceMotion ? undefined : cardVariants}
            className="rounded-xl border border-border bg-card p-6 sm:p-8"
          >
            <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-full border border-border">
              <Icon className="h-5 w-5 text-primary" strokeWidth={1.75} />
            </div>
            <span className="mb-2 block text-xs font-bold tracking-wide text-muted-foreground">
              {tag}
            </span>
            <h3 className="mb-3 text-xl font-bold tracking-tight text-foreground">{title}</h3>
            <p className="text-sm leading-relaxed text-muted-foreground">{description}</p>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
