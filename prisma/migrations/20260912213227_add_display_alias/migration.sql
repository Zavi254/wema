/*
  Warnings:

  - A unique constraint covering the columns `[displayAliasLower]` on the table `User` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "User" ADD COLUMN     "displayAlias" TEXT,
ADD COLUMN     "displayAliasLower" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "User_displayAliasLower_key" ON "User"("displayAliasLower");
