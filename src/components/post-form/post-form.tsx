'use client';

import { useState, useTransition } from 'react';
import Link from 'next/link';
import { useQueryClient } from '@tanstack/react-query';
import { ArrowLeft } from 'lucide-react';
import { toast } from 'sonner';
import type { Block } from '@blocknote/core';
import { Button } from '@/components/ui/button';
import { PostEditor } from '@/components/post-form/post-editor';
import { CategoryPicker } from '@/components/post-form/category-picker';
import { TagInput } from '@/components/post-form/tag-input';
import { ImageUploadGrid } from '@/components/post-form/image-upload-grid';
import { createPost, updatePost } from '@/server/actions/post';
import { extractPlainText } from '@/lib/blocknote-text';
import {
  TITLE_MAX_LENGTH,
  TITLE_MIN_LENGTH,
  CONTENT_MIN_LENGTH,
  type PostCategory,
} from '@/lib/validators/post';

export type PostFormValues = {
  title: string;
  category: PostCategory;
  content: Block[];
  tags: string[];
  imageUrls: string[];
};

type PostFormProps =
  | { mode: 'create' }
  | { mode: 'edit'; postId: string; initialValues: PostFormValues };

export function PostForm(props: PostFormProps) {
  const initialValues = props.mode === 'edit' ? props.initialValues : undefined;

  const [title, setTitle] = useState(initialValues?.title ?? '');
  const [category, setCategory] = useState<PostCategory | null>(initialValues?.category ?? null);
  const [content, setContent] = useState<Block[]>(initialValues?.content ?? []);
  const [contentText, setContentText] = useState(() =>
    initialValues ? extractPlainText(initialValues.content) : '',
  );
  const [tags, setTags] = useState<string[]>(initialValues?.tags ?? []);
  const [imageUrls, setImageUrls] = useState<string[]>(initialValues?.imageUrls ?? []);
  const [isPending, startTransition] = useTransition();
  const queryClient = useQueryClient();

  const canPublish =
    title.trim().length >= TITLE_MIN_LENGTH &&
    category !== null &&
    contentText.length >= CONTENT_MIN_LENGTH;

  function handleSubmit() {
    if (!canPublish || isPending) return;

    queryClient.removeQueries({ queryKey: ['feed'] });
    queryClient.removeQueries({ queryKey: ['saved'] });

    const payload = { title: title.trim(), content, contentText, category, tags, imageUrls };

    startTransition(async () => {
      const result =
        props.mode === 'edit'
          ? await updatePost({ postId: props.postId, ...payload })
          : await createPost(payload);

      if (result?.error) {
        toast.error(
          typeof result.error === 'string'
            ? result.error
            : props.mode === 'edit'
              ? 'Could not save your changes'
              : 'Could not publish your post',
        );
      }
    });
  }

  const backHref = props.mode === 'edit' ? `/community/${props.postId}` : '/community';
  const heading = props.mode === 'edit' ? 'Edit Post' : 'Create Post';
  const submitLabel = isPending
    ? props.mode === 'edit'
      ? 'Saving...'
      : 'Publishing...'
    : props.mode === 'edit'
      ? 'Save'
      : 'Publish';

  return (
    <div className="mx-auto flex w-full max-w-[680px] flex-col gap-6 px-4 py-6">
      <div className="flex items-center justify-between">
        <Link href={backHref} className="flex items-center gap-2 text-sm text-muted-foreground hover:opacity-80">
          <ArrowLeft size={18} />
          <span className="hidden sm:inline">Back</span>
        </Link>
        <h1 className="text-xl font-semibold text-foreground">{heading}</h1>
        <Button onClick={handleSubmit} disabled={!canPublish || isPending}>
          {submitLabel}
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
            initialContent={initialValues?.content}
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
