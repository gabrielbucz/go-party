/*
  Warnings:

  - You are about to drop the column `closingTime` on the `places` table. All the data in the column will be lost.
  - You are about to drop the column `openDays` on the `places` table. All the data in the column will be lost.
  - You are about to drop the column `openingTime` on the `places` table. All the data in the column will be lost.
  - You are about to drop the column `endsAt` on the `promotions` table. All the data in the column will be lost.
  - You are about to drop the column `startsAt` on the `promotions` table. All the data in the column will be lost.
  - You are about to drop the column `artist` on the `shows` table. All the data in the column will be lost.
  - You are about to drop the column `entryPrice` on the `shows` table. All the data in the column will be lost.
  - You are about to drop the column `priceType` on the `shows` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[cnpj]` on the table `places` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `city` to the `places` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "VerificationStatus" AS ENUM ('PENDING', 'VERIFIED', 'REJECTED');

-- CreateEnum
CREATE TYPE "AdmissionType" AS ENUM ('FREE', 'ENTRY', 'COVER');

-- AlterTable
ALTER TABLE "places" DROP COLUMN "closingTime",
DROP COLUMN "openDays",
DROP COLUMN "openingTime",
ADD COLUMN     "city" TEXT NOT NULL,
ADD COLUMN     "cnpj" TEXT,
ADD COLUMN     "description" TEXT,
ADD COLUMN     "imageUrl" TEXT,
ADD COLUMN     "instagram" TEXT,
ADD COLUMN     "openingDays" TEXT[],
ADD COLUMN     "openingHours" TEXT,
ADD COLUMN     "verificationCode" TEXT,
ADD COLUMN     "verificationStatus" "VerificationStatus" NOT NULL DEFAULT 'PENDING',
ADD COLUMN     "verifiedAt" TIMESTAMP(3),
ADD COLUMN     "whatsapp" TEXT,
ALTER COLUMN "neighborhood" DROP NOT NULL;

-- AlterTable
ALTER TABLE "promotions" DROP COLUMN "endsAt",
DROP COLUMN "startsAt",
ADD COLUMN     "showId" TEXT,
ADD COLUMN     "validUntil" TIMESTAMP(3);

-- AlterTable
ALTER TABLE "shows" DROP COLUMN "artist",
DROP COLUMN "entryPrice",
DROP COLUMN "priceType",
ADD COLUMN     "admissionPrice" DECIMAL(10,2),
ADD COLUMN     "admissionType" "AdmissionType" NOT NULL DEFAULT 'FREE',
ADD COLUMN     "genres" TEXT[],
ADD COLUMN     "imageUrl" TEXT;

-- AlterTable
ALTER TABLE "users" ALTER COLUMN "role" SET DEFAULT 'USER';

-- DropEnum
DROP TYPE "PriceType";

-- CreateTable
CREATE TABLE "favorites" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "placeId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "favorites_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "favorites_userId_idx" ON "favorites"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "favorites_userId_placeId_key" ON "favorites"("userId", "placeId");

-- CreateIndex
CREATE UNIQUE INDEX "places_cnpj_key" ON "places"("cnpj");

-- CreateIndex
CREATE INDEX "places_verificationStatus_idx" ON "places"("verificationStatus");

-- CreateIndex
CREATE INDEX "places_ownerId_idx" ON "places"("ownerId");

-- CreateIndex
CREATE INDEX "promotions_placeId_idx" ON "promotions"("placeId");

-- CreateIndex
CREATE INDEX "promotions_showId_idx" ON "promotions"("showId");

-- CreateIndex
CREATE INDEX "shows_placeId_idx" ON "shows"("placeId");

-- CreateIndex
CREATE INDEX "shows_startTime_endTime_idx" ON "shows"("startTime", "endTime");

-- AddForeignKey
ALTER TABLE "promotions" ADD CONSTRAINT "promotions_showId_fkey" FOREIGN KEY ("showId") REFERENCES "shows"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "favorites" ADD CONSTRAINT "favorites_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "favorites" ADD CONSTRAINT "favorites_placeId_fkey" FOREIGN KEY ("placeId") REFERENCES "places"("id") ON DELETE CASCADE ON UPDATE CASCADE;
