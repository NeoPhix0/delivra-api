-- AlterTable
ALTER TABLE "Delivery"
ADD COLUMN "categoryId" INTEGER,
ADD COLUMN "pickupPhone" TEXT,
ADD COLUMN "deliveryPhone" TEXT,
ADD COLUMN "weight" DOUBLE PRECISION,
ADD COLUMN "distanceKm" DOUBLE PRECISION,
ADD COLUMN "pricePerKm" DOUBLE PRECISION,
ADD COLUMN "totalPrice" DOUBLE PRECISION;

-- CreateIndex
CREATE INDEX "Delivery_categoryId_idx" ON "Delivery"("categoryId");