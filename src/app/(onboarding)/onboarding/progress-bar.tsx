const STEP_LABELS = ['Profile', 'Your Journey', 'Interests'] as const;

export function ProgressBar({ step }: { step: 1 | 2 | 3 }) {
  return (
    <div className="mb-6 flex flex-col items-center">
      <div className="flex gap-1.5">
        {[1, 2, 3].map((segment) => (
          <div
            key={segment}
            className={`h-1.5 w-16 rounded-full sm:w-20 ${segment <= step ? 'bg-primary' : 'bg-border'
              }`}
          />
        ))}
      </div>
      <span className="mt-2 text-xs text-muted-foreground">
        Step {step} of 3 — {STEP_LABELS[step - 1]}
      </span>
    </div>
  );
}