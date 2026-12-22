/*
  Warnings:

  - You are about to drop the column `coverCharge` on the `shows` table. All the data in the column will be lost.

*/
-- CreateEnum
CREATE TYPE "PriceType" AS ENUM ('ENTRY', 'COVER');

-- AlterTable
ALTER TABLE "shows" DROP COLUMN "coverCharge",
ADD COLUMN     "priceType" "PriceType" NOT NULL DEFAULT 'ENTRY';
