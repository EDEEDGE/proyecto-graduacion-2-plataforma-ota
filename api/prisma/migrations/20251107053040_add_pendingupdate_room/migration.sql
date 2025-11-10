-- AlterTable
ALTER TABLE "Room" ADD COLUMN     "firmwareId" INTEGER,
ADD COLUMN     "pendingUpdate" BOOLEAN NOT NULL DEFAULT false;

-- AddForeignKey
ALTER TABLE "Room" ADD CONSTRAINT "Room_firmwareId_fkey" FOREIGN KEY ("firmwareId") REFERENCES "Firmware"("id") ON DELETE SET NULL ON UPDATE CASCADE;
