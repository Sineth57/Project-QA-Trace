-- CreateTable
CREATE TABLE "CriterionScenarioCategory" (
    "id" SERIAL NOT NULL,
    "acceptanceCriteriaId" INTEGER NOT NULL,
    "testType" "TestType" NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CriterionScenarioCategory_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "CriterionScenarioCategory_acceptanceCriteriaId_testType_key" ON "CriterionScenarioCategory"("acceptanceCriteriaId", "testType");

-- AddForeignKey
ALTER TABLE "CriterionScenarioCategory" ADD CONSTRAINT "CriterionScenarioCategory_acceptanceCriteriaId_fkey" FOREIGN KEY ("acceptanceCriteriaId") REFERENCES "AcceptanceCriteria"("id") ON DELETE CASCADE ON UPDATE CASCADE;
