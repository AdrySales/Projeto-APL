-- AlterTable
ALTER TABLE "Chair" ADD COLUMN     "patronFullBio" TEXT NOT NULL DEFAULT '';

-- CreateTable
CREATE TABLE "Book" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "subtitle" TEXT NOT NULL DEFAULT '',
    "author" TEXT NOT NULL,
    "chairNumber" INTEGER,
    "year" TEXT NOT NULL DEFAULT '',
    "publisher" TEXT NOT NULL DEFAULT '',
    "coverId" TEXT,
    "synopsis" TEXT NOT NULL DEFAULT '',
    "orderInfo" TEXT NOT NULL DEFAULT '',
    "buyUrl" TEXT NOT NULL DEFAULT '',
    "pages" JSONB NOT NULL DEFAULT '[]',
    "featured" BOOLEAN NOT NULL DEFAULT false,
    "published" BOOLEAN NOT NULL DEFAULT true,
    "order" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Book_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Book_slug_key" ON "Book"("slug");

-- CreateIndex
CREATE INDEX "Book_order_idx" ON "Book"("order");

