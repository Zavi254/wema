-- DropIndex
DROP INDEX "Post_category_idx";

-- CreateIndex
CREATE INDEX "Post_isPublished_category_createdAt_id_idx" ON "Post"("isPublished", "category", "createdAt" DESC, "id" DESC);
