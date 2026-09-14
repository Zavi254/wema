import type { Block } from '@blocknote/core';

export function extractPlainText(blocks: Block[]): string {
  const parts: string[] = [];

  const walk = (bs: Block[]) => {
    for (const b of bs) {
      if (Array.isArray(b.content)) {
        for (const c of b.content) {
          if (c.type === 'text') parts.push(c.text);
        }
      }
      walk(b.children);
    }
  };

  walk(blocks);
  return parts.join(' ').replace(/\s+/g, ' ').trim();
}
