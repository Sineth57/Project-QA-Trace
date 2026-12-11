-- CreateEnum
CREATE TYPE "WorkItemStatus" AS ENUM ('TO_DO', 'IN_PROGRESS', 'IN_REVIEW', 'DONE');

-- CreateEnum
CREATE TYPE "Priority" AS ENUM ('LOW', 'MEDIUM', 'HIGH', 'CRITICAL');

-- CreateEnum
CREATE TYPE "CriteriaReviewStatus" AS ENUM ('PENDING_REVIEW', 'REVIEWED', 'NEEDS_CLARIFICATION');

-- CreateEnum
CREATE TYPE "TestType" AS ENUM ('POSITIVE', 'NEGATIVE', 'BOUNDARY_VALUE', 'VALIDATION', 'FUNCTIONAL', 'SECURITY', 'PERMISSION_ROLE_BASED', 'ERROR_HANDLING', 'INTEGRATION', 'UI_UX');

-- CreateEnum
CREATE TYPE "TestReviewStatus" AS ENUM ('PENDING_REVIEW', 'APPROVED', 'NEEDS_MODIFICATION', 'REJECTED');

-- CreateEnum
CREATE TYPE "AutomationStatus" AS ENUM ('NOT_AUTOMATED', 'PLANNED', 'AUTOMATED', 'AUTOMATION_FAILED');

-- CreateEnum
CREATE TYPE "AutomationSuitability" AS ENUM ('SUITABLE', 'PARTIALLY_SUITABLE', 'NOT_SUITABLE');

-- CreateTable
CREATE TABLE "Story" (
    "id" SERIAL NOT NULL,
    "projectId" INTEGER NOT NULL,
    "jiraKey" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "userStory" TEXT,
    "scope" TEXT,
    "status" "WorkItemStatus" NOT NULL DEFAULT 'TO_DO',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Story_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Subtask" (
    "id" SERIAL NOT NULL,
    "storyId" INTEGER NOT NULL,
    "jiraKey" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "status" "WorkItemStatus" NOT NULL DEFAULT 'TO_DO',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Subtask_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AcceptanceCriteria" (
    "id" SERIAL NOT NULL,
    "storyId" INTEGER NOT NULL,
    "code" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "expectedBehavior" TEXT,
    "priority" "Priority" NOT NULL DEFAULT 'MEDIUM',
    "reviewStatus" "CriteriaReviewStatus" NOT NULL DEFAULT 'PENDING_REVIEW',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AcceptanceCriteria_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TestCase" (
    "id" SERIAL NOT NULL,
    "projectId" INTEGER NOT NULL,
    "storyId" INTEGER NOT NULL,
    "subtaskId" INTEGER,
    "code" TEXT NOT NULL,
    "scenario" TEXT NOT NULL,
    "preconditions" TEXT,
    "testData" TEXT,
    "expectedResult" TEXT NOT NULL,
    "testType" "TestType" NOT NULL DEFAULT 'FUNCTIONAL',
    "priority" "Priority" NOT NULL DEFAULT 'MEDIUM',
    "automationSuitability" "AutomationSuitability" NOT NULL DEFAULT 'SUITABLE',
    "automationStatus" "AutomationStatus" NOT NULL DEFAULT 'NOT_AUTOMATED',
    "reviewStatus" "TestReviewStatus" NOT NULL DEFAULT 'PENDING_REVIEW',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "TestCase_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TestCaseStep" (
    "id" SERIAL NOT NULL,
    "testCaseId" INTEGER NOT NULL,
    "stepNumber" INTEGER NOT NULL,
    "action" TEXT NOT NULL,
    "expectedResult" TEXT,

    CONSTRAINT "TestCaseStep_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Story_projectId_idx" ON "Story"("projectId");

-- CreateIndex
CREATE UNIQUE INDEX "Story_projectId_jiraKey_key" ON "Story"("projectId", "jiraKey");

-- CreateIndex
CREATE INDEX "Subtask_storyId_idx" ON "Subtask"("storyId");

-- CreateIndex
CREATE UNIQUE INDEX "Subtask_storyId_jiraKey_key" ON "Subtask"("storyId", "jiraKey");

-- CreateIndex
CREATE INDEX "AcceptanceCriteria_storyId_idx" ON "AcceptanceCriteria"("storyId");

-- CreateIndex
CREATE UNIQUE INDEX "AcceptanceCriteria_storyId_code_key" ON "AcceptanceCriteria"("storyId", "code");

-- CreateIndex
CREATE INDEX "TestCase_storyId_idx" ON "TestCase"("storyId");

-- CreateIndex
CREATE INDEX "TestCase_subtaskId_idx" ON "TestCase"("subtaskId");

-- CreateIndex
CREATE UNIQUE INDEX "TestCase_projectId_code_key" ON "TestCase"("projectId", "code");

-- CreateIndex
CREATE UNIQUE INDEX "TestCaseStep_testCaseId_stepNumber_key" ON "TestCaseStep"("testCaseId", "stepNumber");

-- AddForeignKey
ALTER TABLE "Story" ADD CONSTRAINT "Story_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Subtask" ADD CONSTRAINT "Subtask_storyId_fkey" FOREIGN KEY ("storyId") REFERENCES "Story"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AcceptanceCriteria" ADD CONSTRAINT "AcceptanceCriteria_storyId_fkey" FOREIGN KEY ("storyId") REFERENCES "Story"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TestCase" ADD CONSTRAINT "TestCase_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TestCase" ADD CONSTRAINT "TestCase_storyId_fkey" FOREIGN KEY ("storyId") REFERENCES "Story"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TestCase" ADD CONSTRAINT "TestCase_subtaskId_fkey" FOREIGN KEY ("subtaskId") REFERENCES "Subtask"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TestCaseStep" ADD CONSTRAINT "TestCaseStep_testCaseId_fkey" FOREIGN KEY ("testCaseId") REFERENCES "TestCase"("id") ON DELETE CASCADE ON UPDATE CASCADE;
