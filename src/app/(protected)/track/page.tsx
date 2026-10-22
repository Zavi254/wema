import { Activity } from 'lucide-react';
import { ComingSoon } from '@/components/ComingSoon';

export default function TrackPage() {
  return (
    <ComingSoon
      icon={Activity}
      title="Track is on its way"
      description="Health tracking tools for your stage are coming soon — symptoms, weight, and more."
    />
  );
}
