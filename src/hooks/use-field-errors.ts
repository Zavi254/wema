import { useState } from 'react';
import type { z } from 'zod';

export function useFieldErrors<T extends Record<string, unknown>>() {
  const [errors, setErrors] = useState<Partial<Record<keyof T, string>>>({});

  function applyResult(result: z.ZodSafeParseResult<T>) {
    if (result.success) {
      setErrors({});
      return true;
    }

    const next: Partial<Record<keyof T, string>> = {};
    for (const issue of result.error.issues) {
      const key = issue.path[0] as keyof T | undefined;
      if (key && !next[key]) {
        next[key] = issue.message;
      }
    }
    setErrors(next);
    return false;
  }

  function clearField(field: keyof T) {
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  }

  return { errors, applyResult, clearField };
}
