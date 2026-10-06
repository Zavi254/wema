import type { LucideIcon } from 'lucide-react';

export function ComingSoon({
  icon: Icon,
  title,
  description,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
}) {
  return (
    <div
      className="mx-auto flex max-w-[680px] flex-col items-center gap-4 px-4 py-24 text-center"
      role="status"
      aria-live="polite"
    >
      <div className="flex size-12 items-center justify-center rounded-full bg-muted text-border-strong">
        <Icon size={24} />
      </div>
      <div className="flex flex-col gap-1">
        <p className="text-lg font-semibold text-foreground">{title}</p>
        <p className="max-w-sm text-sm text-muted-foreground">{description}</p>
      </div>
    </div>
  );
}
