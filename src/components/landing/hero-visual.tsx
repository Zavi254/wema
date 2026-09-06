'use client';

import Image from 'next/image';
import { motion, useReducedMotion } from 'motion/react';

// Real photo (self-hosted under /public/images/landing — see DECISIONS.md's
// "Landing Page Images" entry for why these are downloaded rather than
// hotlinked) replaced the original Stitch export's abstract SVG blob per
// developer's explicit choice. Kept as a small client island only for a
// cheap, one-time entrance animation — no ongoing/ambient motion here, so
// there's very little for useReducedMotion() to skip, but included for
// consistency with the other landing islands.
export function HeroVisual() {
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.div
      className="relative aspect-square h-[400px] w-full overflow-hidden rounded-3xl lg:h-[500px]"
      initial={shouldReduceMotion ? undefined : { opacity: 0, scale: 0.97 }}
      animate={shouldReduceMotion ? undefined : { opacity: 1, scale: 1 }}
      transition={{ duration: 0.6, ease: 'easeOut' }}
    >
      <Image
        src="/images/landing/hero.jpg"
        alt="Women supporting each other through their fertility and pregnancy journeys"
        fill
        sizes="(min-width: 1024px) 50vw, 100vw"
        className="object-cover"
        priority
      />
    </motion.div>
  );
}
