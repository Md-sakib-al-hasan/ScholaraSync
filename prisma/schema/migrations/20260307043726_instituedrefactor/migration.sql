/*
  Warnings:

  - A unique constraint covering the columns `[email]` on the table `institutes` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `email` to the `institutes` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "institutes" ADD COLUMN     "contactNumber" TEXT,
ADD COLUMN     "email" TEXT NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "institutes_email_key" ON "institutes"("email");
