/*
  Warnings:

  - A unique constraint covering the columns `[code]` on the table `courses` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `code` to the `courses` table without a default value. This is not possible if the table is not empty.
  - Added the required column `credits` to the `courses` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "courses" ADD COLUMN     "code" TEXT NOT NULL,
ADD COLUMN     "credits" INTEGER NOT NULL,
ALTER COLUMN "year" DROP NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "courses_code_key" ON "courses"("code");
