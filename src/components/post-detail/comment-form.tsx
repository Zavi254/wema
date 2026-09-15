'use client';

import { useState, useTransition } from 'react';
import { toast } from 'sonner';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { createComment } from '@/server/actions/comment';
import { COMMENT_MAX_LENGTH } from '@/lib/validators/post';
import { initials } from '@/lib/utils';

export function CommentForm({
  postId,
  parentId,
  viewer,
  autoFocus,
  placeholder = 'Share your experience or offer some support...',
  onSuccess,
  onCancel,
}: {
  postId: string;
  parentId: string | null;
  viewer: { displayAlias: string; image: string | null };
  autoFocus?: boolean;
  placeholder?: string;
  onSuccess?: () => void;
  onCancel?: () => void;
}) {
  const [content, setContent] = useState('');
  const [isPending, startTransition] = useTransition();
  const trimmedLength = content.trim().length;

  function handleSubmit() {
    if (trimmedLength === 0 || trimmedLength > COMMENT_MAX_LENGTH) return;

    startTransition(async () => {
      const result = await createComment({ postId, parentId, content: content.trim() });
      if ('error' in result) {
        toast.error(typeof result.error === 'string' ? result.error : 'Could not post your comment');
        return;
      }
      setContent('');
      onSuccess?.();
    });
  }

  return (
    <div className="flex gap-3">
      <Avatar size="sm" className="shrink-0">
        <AvatarImage src={viewer.image ?? undefined} alt={viewer.displayAlias} />
        <AvatarFallback>{initials(viewer.displayAlias)}</AvatarFallback>
      </Avatar>
      <div className="flex flex-1 flex-col gap-2">
        <Textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder={placeholder}
          rows={3}
          autoFocus={autoFocus}
          maxLength={COMMENT_MAX_LENGTH}
        />
        <div className="flex items-center justify-between">
          <span className="text-xs text-muted-foreground">
            {trimmedLength}/{COMMENT_MAX_LENGTH}
          </span>
          <div className="flex gap-2">
            {onCancel && (
              <Button type="button" variant="ghost" size="sm" onClick={onCancel} disabled={isPending}>
                Cancel
              </Button>
            )}
            <Button
              type="button"
              size="sm"
              onClick={handleSubmit}
              disabled={isPending || trimmedLength === 0}
            >
              {parentId ? 'Reply' : 'Post'}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
