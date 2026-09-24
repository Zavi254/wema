import { notFound } from 'next/navigation';
import type { Block } from '@blocknote/core';
import { requireAuth } from '@/lib/auth';
import { getOwnPostForEdit } from '@/server/queries/post';
import { PostForm } from '@/components/post-form/post-form';

export default async function EditPostPage({
  params,
}: {
  params: Promise<{ postId: string }>;
}) {
  const user = await requireAuth();
  const { postId } = await params;
  const post = await getOwnPostForEdit(postId, user.id);

  if (!post) notFound();

  return (
    <PostForm
      mode="edit"
      postId={postId}
      initialValues={{
        title: post.title,
        category: post.category,
        content: post.content as Block[],
        tags: post.tags,
        imageUrls: post.imageUrls,
      }}
    />
  );
}
