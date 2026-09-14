'use client';

import { useEffect, useRef } from 'react';
import type { Block } from '@blocknote/core';
import { useCreateBlockNote } from '@blocknote/react';
import { BlockNoteView } from '@blocknote/shadcn';
import '@blocknote/shadcn/style.css';
import { postEditorSchema } from '@/lib/blocknote-schema';
import { extractPlainText } from '@/lib/blocknote-text';
import { CONTENT_MIN_LENGTH } from '@/lib/validators/post';

export function PostEditor({
  onChange,
}: {
  onChange: (content: Block[], contentText: string) => void;
}) {
  const editor = useCreateBlockNote({ schema: postEditorSchema });
  const charCount = useRef(0);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => {
    return () => clearTimeout(debounceRef.current);
  }, []);

  function handleChange() {
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      const text = extractPlainText(editor.document);
      charCount.current = text.length;
      onChange(editor.document, text);
    }, 200);
  }

  return (
    <div className="flex flex-col gap-1">
      <div className="rounded-lg border border-border bg-card [&_.bn-editor]:min-h-[220px]">
        <BlockNoteView
          editor={editor}
          theme="light"
          emojiPicker={false}
          filePanel={false}
          onChange={handleChange}
        />
      </div>
      <p className="text-xs text-muted-foreground">
        Minimum {CONTENT_MIN_LENGTH} characters to publish
      </p>
    </div>
  );
}
