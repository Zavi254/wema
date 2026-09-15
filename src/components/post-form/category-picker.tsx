import { cn } from '@/lib/utils';
import type { PostCategory } from '@/lib/validators/post';
import { POST_CATEGORIES } from '@/lib/validators/post';

export const POST_CATEGORY_STYLES: Record<PostCategory, { bg: string; text: string; border: string }> = {
  question: { bg: '#EEF2FF', text: '#6366F1', border: '#6366F1' },
  experience: { bg: '#FDF2F8', text: '#EC4899', border: '#EC4899' },
  tip: { bg: '#F0FDFA', text: '#14B8A6', border: '#14B8A6' },
  support: { bg: '#FFF7ED', text: '#F97316', border: '#F97316' },
};

export const POST_CATEGORY_LABELS: Record<PostCategory, string> = {
  question: 'Question',
  experience: 'Experience',
  tip: 'Tip',
  support: 'Support',
};

export const POST_CATEGORY_FILTER_LABELS: Record<PostCategory, string> = {
  question: 'Questions',
  experience: 'Experiences',
  tip: 'Tips',
  support: 'Support',
};

export function CategoryPicker({
  value,
  onChange,
}: {
  value: PostCategory | null;
  onChange: (category: PostCategory) => void;
}) {
  return (
    <div role="radiogroup" aria-label="Post category" className="flex flex-wrap gap-2">
      {POST_CATEGORIES.map((category) => {
        const isSelected = value === category;
        const style = POST_CATEGORY_STYLES[category];

        return (
          <button
            key={category}
            type="button"
            role="radio"
            aria-checked={isSelected}
            onClick={() => onChange(category)}
            className={cn(
              'rounded-full border px-4 py-1.5 text-sm font-semibold transition-colors',
              !isSelected && 'border-border text-muted-foreground hover:bg-muted',
            )}
            style={
              isSelected
                ? { backgroundColor: style.bg, color: style.text, borderColor: style.border }
                : undefined
            }
          >
            {POST_CATEGORY_LABELS[category]}
          </button>
        );
      })}
    </div>
  );
}
