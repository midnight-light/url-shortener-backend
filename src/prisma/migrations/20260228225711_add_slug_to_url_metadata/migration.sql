/*
  Warnings:

  - You are about to drop the column `shortenedUrl` on the `url_open_graph_metadata` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[slug]` on the table `url_open_graph_metadata` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `slug` to the `url_open_graph_metadata` table without a default value. This is not possible if the table is not empty.

*/
-- DropIndex
DROP INDEX "url_open_graph_metadata_url_idx";

-- AlterTable
ALTER TABLE "url_open_graph_metadata" DROP COLUMN "shortenedUrl",
ADD COLUMN     "slug" TEXT NOT NULL;

-- Fill existing rows with unique values
UPDATE "url_open_graph_metadata"
SET "slug" = LEFT(REPLACE(gen_random_uuid()::text, '-', ''), 8)
WHERE "slug" IS NULL;

ALTER TABLE "url_open_graph_metadata" ALTER COLUMN "slug" SET NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "url_open_graph_metadata_slug_key" ON "url_open_graph_metadata"("slug");
