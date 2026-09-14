import { PostCard, type PostCardPost } from '@/components/PostCard';

const basePost: Omit<PostCardPost, 'id' | 'imageUrls' | 'author' | 'title' | 'category'> = {
  contentText:
    'I thought it was supposed to start tapering off soon but it is only getting more intense. Any advice on gentle electrolytes or remedies that actually worked for you? Would love to hear real experiences, not just generic tips I keep reading everywhere.',
  likesCount: 24,
  commentsCount: 12,
  createdAt: new Date(Date.now() - 1000 * 60 * 60 * 3),
};

export default function TestScaffoldPage() {
  return (
    <main className="mx-auto flex max-w-[680px] flex-col gap-4 p-8">
      <PostCard
        post={{
          ...basePost,
          id: 'test-1',
          title: 'Has anyone experienced intense morning sickness in week 8?',
          category: 'question',
          imageUrls: [],
          author: { displayAlias: 'Amara K', image: null, pregnancyStage: 'trimester2' },
        }}
        isLiked={true}
        isBookmarked={false}
      />
      <PostCard
        post={{
          ...basePost,
          id: 'test-2',
          title: 'My IVF egg retrieval experience',
          category: 'experience',
          imageUrls: [
            'https://nmdoxefiwynnfdbrttjn.storage.supabase.co/storage/v1/object/public/mamacircle-uploads/posts/C0RFupOb8j6TyZ1JDme7suu9uzq8WY1u/0891b968-2bbf-4a8b-8ef5-733fed623362.jpg',
          ],
          author: { displayAlias: 'Wanjiru M', image: null, pregnancyStage: 'fertility_treatment' },
        }}
        isLiked={false}
        isBookmarked={true}
      />
      <PostCard
        post={{
          ...basePost,
          id: 'test-3',
          title: 'The kick counter method that finally worked for me',
          category: 'tip',
          imageUrls: [],
          author: { displayAlias: 'Grace O', image: null, pregnancyStage: null },
        }}
        isLiked={false}
        isBookmarked={false}
      />
      <PostCard
        post={{
          ...basePost,
          id: 'test-4',
          title: 'Feeling really alone on this TTC journey',
          category: 'support',
          imageUrls: [
            'https://nmdoxefiwynnfdbrttjn.storage.supabase.co/storage/v1/object/public/mamacircle-uploads/posts/C0RFupOb8j6TyZ1JDme7suu9uzq8WY1u/0891b968-2bbf-4a8b-8ef5-733fed623362.jpg',
          ],
          author: { displayAlias: 'Fatima A', image: null, pregnancyStage: 'trying_naturally' },
        }}
        isLiked={true}
        isBookmarked={false}
      />
    </main>
  );
}
