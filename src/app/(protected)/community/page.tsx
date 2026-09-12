// Placeholder — the real community feed is Sprint 4 scope (S4-06). This
// file exists so (protected)/layout.tsx's onboarding-completion guard
// actually runs for this route: a URL with no page.tsx 404s without ever
// invoking its wrapping layout, which meant new users hitting this
// hardcoded post-auth redirect target never got sent to /onboarding.
export default function CommunityPage() {
  return (
    <main className="mx-auto max-w-[680px] p-8 text-center">
      <h1 className="text-xl font-semibold text-foreground">Community feed coming soon</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        We&apos;re still building this page — check back soon.
      </p>
    </main>
  );
}
