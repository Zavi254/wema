import { MessageCircle } from 'lucide-react';
import { ComingSoon } from '@/components/ComingSoon';

export default function MessagesPage() {
  return (
    <ComingSoon
      icon={MessageCircle}
      title="Messages is on its way"
      description="Direct messaging is coming soon, so you can talk one-on-one with people you connect with here."
    />
  );
}
