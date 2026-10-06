import { Users } from 'lucide-react';
import { ComingSoon } from '@/components/ComingSoon';

export default function MembersPage() {
  return (
    <ComingSoon
      icon={Users}
      title="Members is on its way"
      description="Soon you'll be able to browse and connect with others at your exact stage. We're building it now."
    />
  );
}
