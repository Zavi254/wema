import { cn } from '@/lib/utils';

export function MedicalDisclaimer({ className }: { className?: string }) {
  return (
    <div
      className={cn('rounded-r-lg border-l-[3px] px-4 py-3', className)}
      style={{ backgroundColor: '#FFFBEB', borderLeftColor: '#F59E0B' }}
    >
      <p className="text-sm text-muted-foreground">
        <span className="font-semibold text-foreground">This is peer support, not medical care.</span>{' '}
        What&apos;s shared here comes from lived experience, not clinical guidance — always check in
        with your healthcare provider about your own health.
      </p>
    </div>
  );
}
