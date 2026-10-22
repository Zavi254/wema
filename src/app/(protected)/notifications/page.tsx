import { Bell } from 'lucide-react';
import { ComingSoon } from '@/components/ComingSoon';

export default function NotificationsPage() {
  return (
    <ComingSoon
      icon={Bell}
      title="Notifications is on its way"
      description="You'll be notified about comments, likes, and more right here. Coming soon."
    />
  );
}
