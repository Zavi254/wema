// One-off verification helper for S4-09's stage filter. Creates 1 post per
// author, with authorStageAtPost correctly set from each author's CURRENT
// pregnancyStage — legitimate here because these are brand-new fabricated
// posts being created right now, not real historical content being
// retroactively relabeled (see DECISIONS.md's authorStageAtPost entry for
// why backfilling existing posts is never acceptable, unlike this).
// NOT wired into package.json's prisma.seed — same standalone pattern as
// seed-preview-posts.ts.
//
// Usage:
//   npx tsx scripts/seed-stage-filter-test-posts.ts --dry-run
//   npx tsx scripts/seed-stage-filter-test-posts.ts
//   npx tsx scripts/seed-stage-filter-test-posts.ts --cleanup

import { config } from 'dotenv';
config({ path: '.env.local' });

const AUTHOR_IDS = [
  'TtHfulCq5kVw10Qny6YhbhArujMkGwA5', // fertility_treatment
  'PoHENFkcePiJrgfi1w3Z6ShDpWGSwjMX', // trimester2 (Jack from Nairobi)
  'C0RFupOb8j6TyZ1JDme7suu9uzq8WY1u', // supporter (Saru Ke)
];

const TEST_TAG = 'stage-filter-test';

type TestPost = {
  title: string;
  category: 'question' | 'experience' | 'tip' | 'support';
  body: string;
};

// Keyed by actual PregnancyStage, not position — so content always matches
// whatever stage each account genuinely holds at run time, even if that
// drifts between when this script was written and when it's run.
const POST_BY_STAGE: Record<string, TestPost> = {
  trying_naturally: {
    title: 'Month eight of trying, still holding onto hope',
    category: 'support',
    body: 'Some cycles feel easier to sit with than others. This one has been harder, but writing it down here helps more than I expected it to.',
  },
  fertility_treatment: {
    title: 'Checking in from the middle of a fertility treatment cycle',
    category: 'experience',
    body: 'Just wanted to share where things stand this week — the daily injections are routine now, though the waiting between appointments still feels long. Grateful for this space to say that out loud.',
  },
  trimester1: {
    title: 'Keeping this pregnancy quiet for now, but needed somewhere to say it',
    category: 'experience',
    body: 'Eight weeks along and telling almost no one yet. The exhaustion is real in a way I was not prepared for, but so is the quiet relief of finally being here.',
  },
  trimester2: {
    title: 'Second trimester energy is finally showing up',
    category: 'experience',
    body: 'After a rough first stretch, this week has felt noticeably different — more energy, less nausea, actually looking forward to appointments instead of dreading them. Wanted to note it somewhere.',
  },
  trimester3: {
    title: 'Counting down the weeks and trying to rest when I can',
    category: 'tip',
    body: 'Sleep is harder to come by these days, but propping myself up with an extra pillow has genuinely helped. Sharing in case it helps someone else this close to the end.',
  },
  postpartum: {
    title: 'Six weeks in and still figuring out what recovery actually looks like',
    category: 'support',
    body: 'Everyone asks about the baby. Wanted to write something here that is just about how I am doing, which still feels like a strange thing to prioritize.',
  },
  supporter: {
    title: 'Some thoughts from a supporter still learning how to help',
    category: 'tip',
    body: 'I used to guess at what would help and often got it wrong. Asking directly, even when it feels awkward, has made a real difference in how useful I can actually be day to day.',
  },
};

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
        where: { tags: { has: TEST_TAG } },
        select: { id: true },
      });
      const ids = toDelete.map((p) => p.id);
      console.log(`Found ${ids.length} stage-filter-test posts to remove.`);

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
      console.log(`Deleted ${ids.length} stage-filter-test posts.`);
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

    const userById = new Map(users.map((u) => [u.id, u]));

    const skipped: string[] = [];
    const postsToCreate = AUTHOR_IDS.flatMap((authorId) => {
      const user = userById.get(authorId);
      if (!user) throw new Error('Unreachable: already validated above');

      if (!user.pregnancyStage) {
        skipped.push(user.displayAlias ?? authorId);
        return [];
      }

      const seedPost = POST_BY_STAGE[user.pregnancyStage];
      if (!seedPost) {
        skipped.push(`${user.displayAlias ?? authorId} (unrecognized stage: ${user.pregnancyStage})`);
        return [];
      }

      return [
        {
          authorId,
          title: seedPost.title,
          content: buildContent(seedPost.body),
          contentText: seedPost.body,
          category: seedPost.category,
          tags: [TEST_TAG],
          imageUrls: [],
          authorStageAtPost: user.pregnancyStage,
        },
      ];
    });

    if (skipped.length > 0) {
      console.log('Skipped (no usable pregnancyStage):', skipped.join(', '));
    }

    console.log(
      'Authors:',
      postsToCreate
        .map((p) => `${userById.get(p.authorId)?.displayAlias ?? p.authorId} → authorStageAtPost: ${p.authorStageAtPost}`)
        .join(', '),
    );

    if (isDryRun) {
      console.log(`Dry run — would create ${postsToCreate.length} posts:`);
      for (const p of postsToCreate) {
        console.log(`  [${p.category}] ${p.title} (stage: ${p.authorStageAtPost})`);
      }
      return;
    }

    const result = await db.post.createMany({ data: postsToCreate });

    console.log(`Created ${result.count} stage-filter-test posts.`);
  } finally {
    await db.$disconnect();
  }
}

main();
