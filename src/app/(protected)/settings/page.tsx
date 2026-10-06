import { Settings } from 'lucide-react';
import { ComingSoon } from '@/components/ComingSoon';

export default function SettingsPage() {
  return (
    <ComingSoon
      icon={Settings}
      title="Settings is on its way"
      description="Account and notification settings are coming soon. For now, head to your profile to update your details."
    />
  );
}
