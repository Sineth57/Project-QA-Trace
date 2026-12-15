-- CreateTable
CREATE TABLE "TestCaseMapping" (
    "id" SERIAL NOT NULL,
    "acceptanceCriteriaId" INTEGER NOT NULL,
    "testCaseId" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "TestCaseMapping_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "TestCaseMapping_testCaseId_idx" ON "TestCaseMapping"("testCaseId");

-- CreateIndex
CREATE UNIQUE INDEX "TestCaseMapping_acceptanceCriteriaId_testCaseId_key" ON "TestCaseMapping"("acceptanceCriteriaId", "testCaseId");

-- AddForeignKey
ALTER TABLE "TestCaseMapping" ADD CONSTRAINT "TestCaseMapping_acceptanceCriteriaId_fkey" FOREIGN KEY ("acceptanceCriteriaId") REFERENCES "AcceptanceCriteria"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TestCaseMapping" ADD CONSTRAINT "TestCaseMapping_testCaseId_fkey" FOREIGN KEY ("testCaseId") REFERENCES "TestCase"("id") ON DELETE CASCADE ON UPDATE CASCADE;
