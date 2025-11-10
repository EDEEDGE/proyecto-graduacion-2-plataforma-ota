/*
  Warnings:

  - You are about to drop the column `uploadedById` on the `Firmware` table. All the data in the column will be lost.

*/
-- DropForeignKey
ALTER TABLE "Firmware" DROP CONSTRAINT "Firmware_uploadedById_fkey";

-- AlterTable
ALTER TABLE "Firmware" DROP COLUMN "uploadedById",
ADD COLUMN     "roomId" INTEGER;

-- AddForeignKey
ALTER TABLE "Firmware" ADD CONSTRAINT "Firmware_roomId_fkey" FOREIGN KEY ("roomId") REFERENCES "Room"("id") ON DELETE SET NULL ON UPDATE CASCADE;
