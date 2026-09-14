'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from '@/components/ui/sidebar';
import { NAV_ITEMS } from '@/lib/navigation';

export function NavLinks() {
  const pathname = usePathname();

  return (
    <SidebarGroup>
      <SidebarGroupContent>
        <SidebarMenu className="gap-1">
          {NAV_ITEMS.map(({ label, href, icon: Icon }) => {
            const isActive = href !== '#' && (pathname === href || pathname.startsWith(`${href}/`));

            return (
              <SidebarMenuItem key={label}>
                <SidebarMenuButton
                  isActive={isActive}
                  tooltip={label}
                  size="lg"
                  className="border-l-[3px] border-transparent data-active:border-primary"
                  render={
                    <Link href={href}>
                      <Icon />
                      <span className="group-data-[collapsible=icon]:hidden">{label}</span>
                    </Link>
                  }
                />
              </SidebarMenuItem>
            );
          })}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  );
}
