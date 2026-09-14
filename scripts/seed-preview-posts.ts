// Manual preview-data helper, NOT the real launch seed (that's S11-05's job:
// 20 users/50 posts/200 comments/10 circles/health logs, a separate future
// script). Deliberately kept out of package.json's `prisma.seed` config so
// `prisma migrate reset` never runs this by accident.
//
// Usage:
//   npx tsx scripts/seed-preview-posts.ts --dry-run
//   npx tsx scripts/seed-preview-posts.ts
//   npx tsx scripts/seed-preview-posts.ts --cleanup

import { config } from 'dotenv';
config({ path: '.env.local' });

const AUTHOR_IDS = [
  'TtHfulCq5kVw10Qny6YhbhArujMkGwA5', // fertility_treatment
  'PoHENFkcePiJrgfi1w3Z6ShDpWGSwjMX', // trimester2 (Jack from Nairobi)
  'C0RFupOb8j6TyZ1JDme7suu9uzq8WY1u', // supporter (Saru Ke)
];

const SEED_TAG = 'seed-preview';

const REAL_IMAGE_URL =
  'https://nmdoxefiwynnfdbrttjn.storage.supabase.co/storage/v1/object/public/mamacircle-uploads/posts/C0RFupOb8j6TyZ1JDme7suu9uzq8WY1u/0891b968-2bbf-4a8b-8ef5-733fed623362.jpg';

type SeedPost = {
  title: string;
  category: 'question' | 'experience' | 'tip' | 'support';
  body: string;
  hasImage?: boolean;
};

// FEMTECH-EXPERT.md tone: no "just relax", no "at least...", "healthcare
// provider" not "doctor". Plausible-but-generic — not a real personal
// disclosure attached to a real account.
const POSTS: SeedPost[] = [
  {
    title: 'Has anyone found a gentle way to manage nausea in the mornings?',
    category: 'question',
    body: 'Plain crackers stopped working for me a week ago and I am struggling to keep breakfast down most days. Would love to hear what actually helped you, not just the generic advice I keep seeing everywhere.',
  },
  {
    title: 'Two-week wait update: trying to stay busy instead of symptom-spotting',
    category: 'experience',
    body: 'Day 9 post-transfer and I have caught myself Googling every twinge more times than I would like to admit. Keeping my hands busy with a small craft project has helped more than I expected — sharing in case it helps someone else in the wait.',
  },
  {
    title: 'A small trick that helped me track kicks without the anxiety spiral',
    category: 'tip',
    hasImage: true,
    body: 'I used to panic every time I could not immediately feel movement. My midwife suggested a specific quiet evening window instead of checking all day, and it made a real difference to my stress levels. Sharing the exact routine below.',
  },
  {
    title: 'Feeling like the only one still waiting for a positive test',
    category: 'support',
    body: 'Month eleven and another negative this week. Everyone around me seems to be announcing pregnancies lately and I just needed a space to say that out loud to people who actually understand what this waiting feels like.',
  },
  {
    title: 'Injection site bruising — is this normal or should I mention it?',
    category: 'question',
    body: 'My stomach is looking pretty bruised after this week of stims. Nurse said it is expected but I wanted to hear from others who have been through a cycle whether this matches what you experienced too.',
  },
  {
    title: 'What actually helped with the back pain in the third trimester',
    category: 'tip',
    body: 'A warm compress before bed and switching to a firmer pillow between my knees made a bigger difference than I expected. Small changes, but worth sharing since this stage can be genuinely uncomfortable.',
  },
  {
    title: 'My retrieval day, in case it helps someone preparing for their first',
    category: 'experience',
    hasImage: true,
    body: 'Went in anxious and came out relieved it was over quicker than I braced for. Wanted to write down the honest version of the day, sedation and all, for anyone who is where I was a few weeks ago.',
  },
  {
    title: 'Struggling with how invisible postpartum recovery feels',
    category: 'support',
    body: 'Everyone asks about the baby. Almost no one asks how I am actually doing, six weeks out from a C-section and running on fragments of sleep. Just needed to name that somewhere today.',
  },
  {
    title: 'Best snacks for the two-week wait that are not just plain crackers?',
    category: 'question',
    body: 'Looking for something with a bit more staying power that does not upset an already-anxious stomach. What has worked for you during this stretch?',
  },
  {
    title: 'Quickening at 19 weeks — the moment felt bigger than I expected',
    category: 'experience',
    body: 'I had read that first movements can feel like flutters and almost missed it entirely. Once I recognized what it was, it genuinely changed how real this all felt. Curious when others first noticed theirs.',
  },
  {
    title: 'A short breathing exercise that helped during contractions prep',
    category: 'tip',
    body: 'Nothing fancy — four counts in, hold, six counts out — but practicing it ahead of time meant it was already familiar when I actually needed it. Sharing in case it is useful for anyone getting closer to their date.',
  },
  {
    title: 'Cycle cancelled this month and I am struggling to process it',
    category: 'support',
    body: 'Bloodwork came back lower than expected and my clinic recommended we stop this cycle before it went further. Trying to give myself space to feel disappointed before deciding on next steps.',
  },
  {
    title: 'How do you explain secondary infertility to people who assume it is easy the second time?',
    category: 'question',
    body: 'I keep getting some version of "but you already have one" and it never lands the way people probably intend. Curious how others have handled these conversations.',
  },
  {
    title: 'Finally felt like myself again around week 14',
    category: 'experience',
    body: 'The first trimester exhaustion genuinely felt like nothing I had experienced before. Energy started coming back this week and I wanted to note it somewhere, mostly for my own reassurance that it does shift.',
  },
  {
    title: 'A simple way to organize prenatal appointment questions',
    category: 'tip',
    body: 'I kept forgetting half of what I wanted to ask once I was actually in the room. Keeping a running note on my phone between appointments has made a real difference in feeling heard during the short visit windows.',
  },
  {
    title: 'Feeling far from family while navigating this alone most days',
    category: 'support',
    body: 'My closest relatives are a long flight away and most of my week is just me figuring things out solo. Grateful for spaces like this one where distance does not matter as much.',
  },
  {
    title: 'Does anyone else get sent home from early scans not knowing much yet?',
    category: 'question',
    body: 'Six-week scan showed a heartbeat but the tech could not tell me much else, and the wait until the next appointment feels long. Wondering if that is standard or if I should be asking for more information.',
  },
  {
    title: 'What helped me feel prepared as a supporter, not just a bystander',
    category: 'tip',
    body: 'I felt fairly useless early on until I started asking directly what would actually help that day, rather than guessing. Small shift, but it changed how involved I felt able to be.',
  },
];

function buildContent(body: string) {
  return [
    {
      id: crypto.randomUUID(),
      type: 'paragraph',
      props: { textColor: 'default', backgroundColor: 'default', textAlignment: 'left' },
      content: [{ type: 'text', text: body, styles: {} }],
      children: [],
    },
  ];
}

async function main() {
  const args = process.argv.slice(2);
  const isDryRun = args.includes('--dry-run');
  const isCleanup = args.includes('--cleanup');

  const { PrismaClient } = await import('../src/generated/prisma/client');
  const { PrismaPg } = await import('@prisma/adapter-pg');

  const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
  const db = new PrismaClient({ adapter });

  try {
    if (isCleanup) {
      const toDelete = await db.post.findMany({
        where: { tags: { has: SEED_TAG } },
        select: { id: true },
      });
      const ids = toDelete.map((p) => p.id);
      console.log(`Found ${ids.length} seed-preview posts to remove.`);

      if (isDryRun) {
        console.log('Dry run — nothing deleted.');
        return;
      }

      if (ids.length === 0) return;

      await db.$transaction([
        db.like.deleteMany({ where: { postId: { in: ids } } }),
        db.bookmark.deleteMany({ where: { postId: { in: ids } } }),
        db.comment.deleteMany({ where: { postId: { in: ids } } }),
        db.post.deleteMany({ where: { id: { in: ids } } }),
      ]);
      console.log(`Deleted ${ids.length} seed-preview posts.`);
      return;
    }

    const users = await db.user.findMany({
      where: { id: { in: AUTHOR_IDS } },
      select: { id: true, displayAlias: true, pregnancyStage: true },
    });

    if (users.length !== AUTHOR_IDS.length) {
      const found = new Set(users.map((u) => u.id));
      const missing = AUTHOR_IDS.filter((id) => !found.has(id));
      console.error(`Aborting — could not find user id(s): ${missing.join(', ')}`);
      process.exitCode = 1;
      return;
    }

    console.log('Authors:', users.map((u) => `${u.displayAlias ?? u.id} (${u.pregnancyStage})`).join(', '));

    const now = Date.now();
    const postsToCreate = POSTS.map((seedPost, index) => {
      const authorId = AUTHOR_IDS[index % AUTHOR_IDS.length];
      if (!authorId) throw new Error('Unreachable: index modulo AUTHOR_IDS.length is always in range');
      const daysAgo = index * 0.8;
      const createdAt = new Date(now - daysAgo * 24 * 60 * 60 * 1000);

      return {
        authorId,
        title: seedPost.title,
        content: buildContent(seedPost.body),
        contentText: seedPost.body,
        category: seedPost.category,
        tags: [SEED_TAG],
        imageUrls: seedPost.hasImage ? [REAL_IMAGE_URL] : [],
        likesCount: Math.floor(Math.random() * 40) + 1,
        commentsCount: Math.floor(Math.random() * 15),
        createdAt,
      };
    });

    if (isDryRun) {
      console.log(`Dry run — would create ${postsToCreate.length} posts:`);
      for (const p of postsToCreate) {
        console.log(`  [${p.category}] ${p.title}`);
      }
      return;
    }

    const result = await db.post.createMany({ data: postsToCreate });

    console.log(`Created ${result.count} seed-preview posts.`);
  } finally {
    await db.$disconnect();
  }
}

main();
