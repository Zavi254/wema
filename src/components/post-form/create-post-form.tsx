'use client';

import { useState, useTransition } from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { toast } from 'sonner';
import type { Block } from '@blocknote/core';
import { Button } from '@/components/ui/button';
import { PostEditor } from '@/components/post-form/post-editor';
import { CategoryPicker } from '@/components/post-form/category-picker';
import { TagInput } from '@/components/post-form/tag-input';
import { ImageUploadGrid } from '@/components/post-form/image-upload-grid';
import { createPost } from '@/server/actions/post';
import {
  TITLE_MAX_LENGTH,
  TITLE_MIN_LENGTH,
  CONTENT_MIN_LENGTH,
  type PostCategory,
} from '@/lib/validators/post';

export function CreatePostForm() {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<PostCategory | null>(null);
  const [content, setContent] = useState<Block[]>([]);
  const [contentText, setContentText] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [imageUrls, setImageUrls] = useState<string[]>([]);
  const [isPending, startTransition] = useTransition();

  const canPublish =
    title.trim().length >= TITLE_MIN_LENGTH &&
    category !== null &&
    contentText.length >= CONTENT_MIN_LENGTH;

  function handlePublish() {
    if (!canPublish || isPending) return;

    startTransition(async () => {
      const result = await createPost({
        title: title.trim(),
        content,
        contentText,
        category,
        tags,
        imageUrls,
      });

      if (result?.error) {
        toast.error(typeof result.error === 'string' ? result.error : 'Could not publish your post');
      }
    });
  }

  return (
    <div className="mx-auto flex w-full max-w-[680px] flex-col gap-6 px-4 py-6">
      <div className="flex items-center justify-between">
        <Link href="/community" className="flex items-center gap-2 text-sm text-muted-foreground hover:opacity-80">
          <ArrowLeft size={18} />
          <span className="hidden sm:inline">Back</span>
        </Link>
        <h1 className="text-xl font-semibold text-foreground">Create Post</h1>
        <Button onClick={handlePublish} disabled={!canPublish || isPending}>
          {isPending ? 'Publishing...' : 'Publish'}
        </Button>
      </div>

      <div className="flex flex-col gap-6 rounded-xl border border-border bg-card p-6 sm:p-8">
        <div className="relative">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value.slice(0, TITLE_MAX_LENGTH))}
            maxLength={TITLE_MAX_LENGTH}
            placeholder="Give your post a title..."
            className="w-full border-0 border-b border-border bg-transparent py-2 text-xl font-semibold text-foreground outline-none placeholder:text-muted-foreground focus:border-primary"
          />
          <span className="absolute -bottom-5 right-0 text-xs text-muted-foreground">
            {title.length} / {TITLE_MAX_LENGTH}
          </span>
        </div>

        <div className="flex flex-col gap-2">
          <label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Category
          </label>
          <CategoryPicker value={category} onChange={setCategory} />
        </div>

        <div className="flex flex-col gap-2">
          <label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Content
          </label>
          <PostEditor
            onChange={(blocks, text) => {
              setContent(blocks);
              setContentText(text);
            }}
          />
        </div>

        <div className="flex flex-col gap-2">
          <label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Tags
          </label>
          <TagInput value={tags} onChange={setTags} />
        </div>

        <div className="flex flex-col gap-2">
          <label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Images
          </label>
          <ImageUploadGrid value={imageUrls} onChange={setImageUrls} />
        </div>
      </div>
    </div>
  );
}
