-- CreateTable
CREATE TABLE "Vote" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "videoId" TEXT NOT NULL,
    "cookieId" TEXT NOT NULL,
    "direction" INTEGER NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Vote_videoId_fkey" FOREIGN KEY ("videoId") REFERENCES "Video" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE INDEX "Vote_cookieId_idx" ON "Vote"("cookieId");

-- CreateIndex
CREATE UNIQUE INDEX "Vote_videoId_cookieId_key" ON "Vote"("videoId", "cookieId");
