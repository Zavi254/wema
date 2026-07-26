import { config } from 'dotenv';
import { defineConfig } from 'prisma/config';

config({ path: '.env.local' });

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    // Migrate needs a direct (non-pooled) connection — PgBouncer's transaction
    // pooler hangs on the DDL/advisory-lock operations migrations perform.
    // The running app still connects via the pooled DATABASE_URL, through the
    // separate PrismaPg adapter instantiated directly in src/lib/db.ts.
    url: process.env['DIRECT_URL'],
  },
});
