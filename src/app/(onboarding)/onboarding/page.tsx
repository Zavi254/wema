import { requireAuth } from '@/lib/auth';
import { requireNotOnboarded } from '@/lib/onboarding-guard';
import { OnboardingFlow } from './onboarding-flow';

function clampStep(raw: string | undefined): 1 | 2 | 3 {
  const parsed = Number.parseInt(raw ?? '1', 10);
  if (parsed === 2 || parsed === 3) return parsed;
  return 1;
}

export default async function OnboardingPage({
  searchParams,
}: {
  searchParams: Promise<{ step?: string }>;
}) {
  const user = await requireAuth();
  await requireNotOnboarded(user.id);
  const { step: rawStep } = await searchParams;
  const step = clampStep(rawStep);

  return <OnboardingFlow step={step} initialName={user.name} />;
}