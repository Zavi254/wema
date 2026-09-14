'use client';

import { useState } from 'react';
import { X } from 'lucide-react';
import { MAX_TAG_LENGTH, MAX_TAGS } from '@/lib/validators/post';

export function TagInput({
  value,
  onChange,
}: {
  value: string[];
  onChange: (tags: string[]) => void;
}) {
  const [draft, setDraft] = useState('');

  function addTag() {
    const tag = draft.trim().toLowerCase().slice(0, MAX_TAG_LENGTH);
    if (!tag || value.includes(tag) || value.length >= MAX_TAGS) {
      setDraft('');
      return;
    }
    onChange([...value, tag]);
    setDraft('');
  }

  function removeTag(tag: string) {
    onChange(value.filter((t) => t !== tag));
  }

  return (
    <div className="flex flex-col gap-1">
      <div className="flex min-h-11 flex-wrap items-center gap-2 rounded-lg border border-border bg-card p-2">
        {value.map((tag) => (
          <span
            key={tag}
            className="flex items-center gap-1 rounded-full bg-secondary px-2 py-1 text-sm font-semibold text-secondary-foreground"
          >
            #{tag}
            <button
              type="button"
              onClick={() => removeTag(tag)}
              aria-label={`Remove tag ${tag}`}
              className="hover:opacity-70"
            >
              <X size={14} />
            </button>
          </span>
        ))}
        {value.length < MAX_TAGS && (
          <input
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                addTag();
              }
            }}
            placeholder="Add a tag..."
            className="min-w-[120px] flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
          />
        )}
      </div>
      <div className="flex justify-between px-1 text-xs text-muted-foreground">
        <span>
          {value.length} / {MAX_TAGS} tags
        </span>
        <span>Press Enter to add</span>
      </div>
    </div>
  );
}
