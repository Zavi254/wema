'use client';

import type { Block } from '@blocknote/core';
import { useCreateBlockNote } from '@blocknote/react';
import { BlockNoteView } from '@blocknote/shadcn';
import '@blocknote/shadcn/style.css';
import { postEditorSchema } from '@/lib/blocknote-schema';

export function PostContentViewer({ content }: { content: unknown }) {
  const editor = useCreateBlockNote({
    schema: postEditorSchema,
    initialContent: content as Block[],
  });

  return (
    <div className="[&_.bn-editor]:px-0 [&_.bn-editor]:py-0 [&_.bn-block-content]:text-center">
      <BlockNoteView
        editor={editor}
        editable={false}
        theme="light"
        formattingToolbar={false}
        linkToolbar={false}
        slashMenu={false}
        emojiPicker={false}
        sideMenu={false}
        filePanel={false}
        tableHandles={false}
      />
    </div>
  );
}
