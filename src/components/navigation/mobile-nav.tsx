'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, Plus } from 'lucide-react';
import { Button, buttonVariants } from '@/components/ui/button';
import { useSidebar } from '@/components/ui/sidebar';
import { cn } from '@/lib/utils';
import { NAV_ITEMS } from '@/lib/navigation';

const TAB_LABELS = ['Community', 'Members', 'Messages', 'Track'] as const;
const TAB_ITEMS = NAV_ITEMS.filter((item) =>
  (TAB_LABELS as readonly string[]).includes(item.label),
);

export function MobileTopBar() {
  const { toggleSidebar } = useSidebar();

  return (
    <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-border bg-background px-4 md:hidden">
      <Button variant="ghost" size="icon-sm" onClick={toggleSidebar}>
        <Menu />
        <span className="sr-only">Open navigation</span>
      </Button>
      <span className="text-lg font-bold text-primary">MamaCircle</span>
    </header>
  );
}

export function MobileTabBar() {
  const pathname = usePathname();
  const firstHalf = TAB_ITEMS.slice(0, 2);
  const secondHalf = TAB_ITEMS.slice(2);

  return (
    <nav
      aria-label="Primary"
      className="fixed inset-x-0 bottom-0 z-30 flex h-16 items-center justify-around border-t border-border bg-background pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      {firstHalf.map((item) => (
        <TabLink key={item.label} item={item} pathname={pathname} />
      ))}

      <Link
        href="/community/new"
        className={cn(
          buttonVariants({ size: 'icon' }),
          'size-14 -translate-y-4 rounded-full',
        )}
      >
        <Plus className="size-6" />
        <span className="sr-only">Create post</span>
      </Link>

      {secondHalf.map((item) => (
        <TabLink key={item.label} item={item} pathname={pathname} />
      ))}
    </nav>
  );
}

function TabLink({
  item,
  pathname,
}: {
  item: (typeof TAB_ITEMS)[number];
  pathname: string;
}) {
  const { label, href, icon: Icon } = item;
  const hasExactMatch = TAB_ITEMS.some((tabItem) => tabItem.href === pathname);
  const isActive =
    href !== '#' && (pathname === href || (!hasExactMatch && pathname.startsWith(`${href}/`)));

  return (
    <Link
      href={href}
      aria-current={isActive ? 'page' : undefined}
      className={cn(
        'flex flex-col items-center gap-0.5 text-xs',
        isActive ? 'text-primary' : 'text-muted-foreground',
      )}
    >
      <Icon className="size-5" />
      {label}
    </Link>
  );
}
