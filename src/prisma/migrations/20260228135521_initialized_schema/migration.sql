-- CreateTable
CREATE TABLE "url_open_graph_metadata" (
    "id" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "imageUrl" TEXT,
    "shortenedUrl" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "url_open_graph_metadata_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "url_open_graph_metadata_url_key" ON "url_open_graph_metadata"("url");

-- CreateIndex
CREATE INDEX "url_open_graph_metadata_url_idx" ON "url_open_graph_metadata"("url");
