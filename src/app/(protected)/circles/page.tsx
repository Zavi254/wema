import { Video } from 'lucide-react';
import { ComingSoon } from '@/components/ComingSoon';

export default function CirclesPage() {
  return (
    <ComingSoon
      icon={Video}
      title="Circles is on its way"
      description="Live group video sessions with others on a similar path are coming soon."
    />
  );
}
