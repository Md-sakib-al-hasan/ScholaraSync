/*
  Warnings:

  - Added the required column `year` to the `results` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "admins" ADD COLUMN     "designation" TEXT,
ADD COLUMN     "gender" TEXT;

-- AlterTable
ALTER TABLE "results" ADD COLUMN     "year" INTEGER NOT NULL;

-- AlterTable
ALTER TABLE "students" ADD COLUMN     "contactNumber" TEXT,
ADD COLUMN     "gender" TEXT;

-- AlterTable
ALTER TABLE "teachers" ADD COLUMN     "designation" TEXT,
ADD COLUMN     "gender" TEXT;
