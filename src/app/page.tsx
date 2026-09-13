import Link from 'next/link';
import Image from 'next/image';
import { buttonVariants } from '@/components/ui/button';
import { JourneyBadge } from '@/components/JourneyBadge';
import { HeroVisual } from '@/components/landing/hero-visual';
import { AvatarStack } from '@/components/landing/avatar-stack';
import { FeatureRows } from '@/components/landing/feature-rows';
import { HowItWorks } from '@/components/landing/how-it-works';
import { PREGNANCY_STAGES } from '@/lib/validators/profile';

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
              Get started
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="border-b border-border bg-background py-16">
        <div className="mx-auto grid max-w-[1280px] grid-cols-1 items-center gap-12 px-4 lg:grid-cols-2">
          <div className="space-y-6">
            <div className="inline-flex w-fit items-center gap-2 rounded border border-border bg-card px-2.5 py-1 text-xs font-semibold text-foreground">
              <span className="h-1.5 w-1.5 rounded-full bg-primary" />
              Private peer circles now live
            </div>
            <h1 className="text-4xl font-bold leading-tight tracking-tight text-foreground">
              Real peer support when you need it most.
            </h1>
            <p className="max-w-[520px] text-lg leading-relaxed text-muted-foreground">
              Join under a name that&apos;s yours to choose. Connect with women at your
              exact stage — you&apos;re always in control of what you share, and with
              whom.
            </p>
            <div className="flex flex-col gap-3 pt-3 sm:flex-row">
              <Link href="/sign-up" className={buttonVariants({ size: 'lg' })}>
                Find your circle
              </Link>
              <Link
                href="/sign-in"
                className={buttonVariants({ variant: 'outline', size: 'lg' })}
              >
                Explore the platform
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
      <section className="border-b border-border bg-muted py-16">
        <div className="mx-auto max-w-[1280px] px-4">
          <div className="mb-12 max-w-[640px]">
            <p className="mb-3 text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Capabilities
            </p>
            <h2 className="mb-4 text-3xl font-bold tracking-tight text-foreground">
              Built for clarity at every stage.
            </h2>
            <p className="text-base leading-relaxed text-muted-foreground">
              Structured spaces and stage-matched circles designed to remove
              isolation — not another feed to scroll.
            </p>
          </div>
          <FeatureRows />
        </div>
      </section>

      {/* How it works */}
      <section className="border-b border-border bg-background py-16">
        <div className="mx-auto max-w-[1280px] px-4">
          <div className="mb-12 max-w-[640px]">
            <p className="mb-3 text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Workflow
            </p>
            <h2 className="mb-4 text-3xl font-bold tracking-tight text-foreground">
              How it works.
            </h2>
            <p className="text-base leading-relaxed text-muted-foreground">
              Three simple steps to find women who understand exactly where you
              are.
            </p>
          </div>
          <HowItWorks />
        </div>
      </section>

      {/* Journey stages strip */}
      <section className="border-b border-border bg-muted py-12">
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
      <section className="bg-background py-16">
        <div className="mx-auto max-w-[1280px] px-4">
          <div className="grid grid-cols-1 items-stretch overflow-hidden rounded-xl border border-border bg-card lg:grid-cols-12">
            <div className="flex flex-col justify-center p-8 lg:col-span-6 md:p-12 lg:p-16">
              <p className="mb-3 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Get connected
              </p>
              <h2 className="mb-4 text-3xl font-bold leading-tight tracking-tight text-foreground md:text-4xl">
                Find peers who understand your journey today.
              </h2>
              <p className="mb-8 max-w-[480px] text-base leading-relaxed text-muted-foreground">
                Free to join. Your real identity stays with you — always.
              </p>
              <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
                <Link href="/sign-up" className={buttonVariants({ size: 'lg' })}>
                  Create free account
                </Link>
                <span className="text-xs text-muted-foreground">
                  No credit card required
                </span>
              </div>
            </div>
            <div className="relative min-h-[280px] border-t border-border lg:col-span-6 lg:min-h-full lg:border-l lg:border-t-0">
              <Image
                src="/images/landing/feature-1.jpg"
                alt="Two women laughing together, deep in conversation"
                fill
                sizes="(min-width: 1024px) 50vw, 100vw"
                className="object-cover"
              />
            </div>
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
