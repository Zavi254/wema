export function FieldError({ message }: { message?: string }) {
  if (!message) return null;

  return (
    <p role="alert" className="ml-1 text-xs text-destructive">
      {message}
    </p>
  );
}
