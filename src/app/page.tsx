import Link from 'next/link';
import { buttonVariants } from '@/components/ui/button';
import { JourneyBadge } from '@/components/JourneyBadge';
import { HeroVisual } from '@/components/landing/hero-visual';
import { AvatarStack } from '@/components/landing/avatar-stack';
import { FeatureGrid } from '@/components/landing/feature-grid';
import { HowItWorks } from '@/components/landing/how-it-works';
import { PREGNANCY_STAGES } from '@/lib/validators/profile';

// Server Component — only the 3 landing islands (hero visual entrance,
// feature-grid stagger, how-it-works connector) are 'use client'. Keeping
// this shell server-rendered matters specifically here: this is the one
// page reachable by anyone, unauthenticated, and will carry the highest
// raw traffic of any route in the app (per senior-consultant review,
// S3-11b) — the badge strip, CTA, and footer below ship as static HTML,
// not client JS.
//
// Note: this project's globals.css (Tailwind v4 CSS-first config) defines
// NO custom spacing scale — no `lg`/`xl`/`4xl` spacing tokens exist here,
// unlike PRD.md's folder-structure doc or Stitch's per-export
// `tailwind.config` blocks, which invent their own. Using plain numeric
// Tailwind spacing (p-4, gap-8, py-16, etc.) throughout, same fix already
// applied to text-h2/bg-primary-subtle in earlier sprints.
export default function Home() {
  return (
    <div className="flex flex-col">
      {/* Top nav */}
      <header className="sticky top-0 z-50 border-b border-border bg-background/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between px-4">
          <span className="text-xl font-bold text-primary">MamaCircle</span>
          <div className="flex items-center gap-3">
            <Link href="/sign-in" className={buttonVariants({ variant: 'ghost', size: 'md' })}>
              Log in
            </Link>
            <Link href="/sign-up" className={buttonVariants({ size: 'md' })}>
              Join Now
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="bg-muted py-16">
        <div className="mx-auto grid max-w-[1280px] grid-cols-1 items-center gap-16 px-4 lg:grid-cols-2">
          <div className="space-y-6">
            <h1 className="text-4xl font-bold leading-tight text-foreground">
              No one nearby who gets it? We do.
            </h1>
            <p className="max-w-[520px] text-lg text-muted-foreground">
              Connect with women at your exact stage — trying, treatment, pregnancy,
              postpartum — who understand what you&apos;re going through, even when family
              and community aren&apos;t close enough to lean on.
            </p>
            <div className="flex flex-col gap-3 pt-3 sm:flex-row">
              <Link href="/sign-up" className={buttonVariants({ size: 'lg' })}>
                Join MamaCircle
              </Link>
              <Link
                href="/sign-in"
                className={buttonVariants({ variant: 'outline', size: 'lg' })}
              >
                Explore Community
              </Link>
            </div>
            <div className="pt-4">
              <AvatarStack />
            </div>
          </div>
          <HeroVisual />
        </div>
      </section>

      {/* Features */}
      <section className="bg-card py-16">
        <div className="mx-auto max-w-[1280px] px-4">
          <h2 className="mb-12 text-center text-3xl font-bold text-foreground">
            Everything you need on your journey
          </h2>
          <FeatureGrid />
        </div>
      </section>

      {/* How it works */}
      <section className="bg-muted py-16">
        <div className="mx-auto max-w-[1280px] px-4">
          <h2 className="mb-16 text-center text-3xl font-bold text-foreground">
            Getting started is simple
          </h2>
          <HowItWorks />
        </div>
      </section>

      {/* Journey stages strip */}
      <section className="bg-muted py-12">
        <div className="mx-auto max-w-[1280px] px-4">
          <h2 className="mb-4 text-center text-sm font-semibold uppercase tracking-wider text-muted-foreground">
            A community for every stage
          </h2>
          <div className="flex flex-wrap justify-center gap-3">
            {PREGNANCY_STAGES.map((stage) => (
              <JourneyBadge key={stage} pregnancyStage={stage} className="px-4 py-1.5 text-sm" />
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="border-y border-secondary bg-secondary/10 py-16">
        <div className="mx-auto grid max-w-[1280px] grid-cols-1 items-center gap-12 px-4 lg:grid-cols-2">
          <div>
            <h2 className="mb-4 text-3xl font-bold text-foreground">
              You don&apos;t have to do this without support nearby.
            </h2>
            <p className="mb-6 max-w-lg text-lg text-muted-foreground">
              MamaCircle is here for the calls you can&apos;t make at 2am and the questions
              you&apos;re carrying alone. Join women who understand — free, and closer than
              you think.
            </p>
            <Link href="/sign-up" className={buttonVariants({ size: 'lg' })}>
              Join Free Today
            </Link>
          </div>
          <div className="flex justify-center lg:justify-end">
            <AvatarStack size="lg" />
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border bg-muted py-16">
        <div className="mx-auto max-w-[1280px] px-4">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div>
              <span className="text-xl font-bold text-primary">MamaCircle</span>
              <p className="mt-3 max-w-xs text-sm text-muted-foreground">
                A safe space for your journey. Connecting women through pregnancy, fertility, and
                beyond.
              </p>
            </div>
            <div className="flex flex-col justify-between gap-4 md:items-end">
              <div className="flex flex-wrap gap-4">
                {/* /guidelines (S10-01) and /privacy (PROJECT-MANAGER.md
                    backlog: "Terms of Service + Privacy Policy pages")
                    don't exist yet — linking to either would be a dead
                    404 on this page's very first launch. Placeholder
                    text instead of a broken link until those ship. */}
                <span className="text-sm text-muted-foreground/60">
                  Community Guidelines (coming soon)
                </span>
                <span className="text-sm text-muted-foreground/60">
                  Privacy Policy (coming soon)
                </span>
              </div>
              <span className="text-sm italic text-secondary-foreground">
                Built with love for women everywhere
              </span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
