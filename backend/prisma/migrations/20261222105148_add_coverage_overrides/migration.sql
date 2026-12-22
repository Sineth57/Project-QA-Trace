-- CreateEnum
CREATE TYPE "CoverageStatus" AS ENUM ('COVERED', 'PARTIALLY_COVERED', 'NOT_COVERED', 'NEEDS_CLARIFICATION', 'NOT_REVIEWED');

-- AlterTable
ALTER TABLE "AcceptanceCriteria" ADD COLUMN     "coverageOverride" "CoverageStatus",
ADD COLUMN     "coverageOverrideAt" TIMESTAMP(3),
ADD COLUMN     "coverageOverrideReason" TEXT;

-- CreateTable
CREATE TABLE "CoverageOverrideHistory" (
    "id" SERIAL NOT NULL,
    "acceptanceCriteriaId" INTEGER NOT NULL,
    "previousOverride" "CoverageStatus",
    "newOverride" "CoverageStatus",
    "calculatedStatus" "CoverageStatus" NOT NULL,
    "reason" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CoverageOverrideHistory_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "CoverageOverrideHistory_acceptanceCriteriaId_createdAt_idx" ON "CoverageOverrideHistory"("acceptanceCriteriaId", "createdAt");

-- AddForeignKey
ALTER TABLE "CoverageOverrideHistory" ADD CONSTRAINT "CoverageOverrideHistory_acceptanceCriteriaId_fkey" FOREIGN KEY ("acceptanceCriteriaId") REFERENCES "AcceptanceCriteria"("id") ON DELETE CASCADE ON UPDATE CASCADE;
