import {
  Home,
  Users,
  MessageCircle,
  Video,
  Activity,
  Bell,
  Settings,
  PlusCircle,
  Bookmark,
  type LucideIcon,
} from 'lucide-react';

export type NavItem = {
  label: string;
  href: string;
  icon: LucideIcon;
};

export const NAV_ITEMS: readonly NavItem[] = [
  { label: 'Community', href: '/community', icon: Home },
  { label: 'Create Post', href: '/community/new', icon: PlusCircle },
  { label: 'Saved', href: '/community/saved', icon: Bookmark },
  { label: 'Members', href: '/members', icon: Users },
  { label: 'Messages', href: '/messages', icon: MessageCircle },
  { label: 'Circles', href: '/circles', icon: Video },
  { label: 'Track', href: '/track', icon: Activity },
  { label: 'Notifications', href: '/notifications', icon: Bell },
  { label: 'Settings', href: '/settings', icon: Settings },
] as const;
