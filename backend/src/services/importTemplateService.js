import ExcelJS from 'exceljs';

const HEADERS = [
  'Test Case ID', 'Story (Jira key)', 'Subtask (Jira key)', 'Scenario', 'Preconditions', 'Test Data',
  'Steps', 'Expected Result', 'Test Type', 'Priority', 'Automation Suitability', 'Automation Status',
];

// Builds a sample workbook with invented data.
export async function buildTemplate() {
  const wb = new ExcelJS.Workbook();
  const sheet = wb.addWorksheet('Test Cases');
  sheet.addRow(HEADERS).font = { bold: true };
  sheet.addRow([
    'TC-1', 'DEMO-101', '', 'Login with valid credentials', 'User account exists', 'user@example.com / Pass#1234',
    '1. Open the login page\n2. Enter a valid email and password\n3. Click Login',
    'User is taken to the dashboard', 'Positive', 'High', 'Suitable', 'Not automated',
  ]);
  sheet.addRow([
    'TC-2', 'DEMO-101', '', 'Login with a wrong password', 'User account exists', 'user@example.com / wrong',
    '1. Open the login page\n2. Enter a valid email and a wrong password\n3. Click Login',
    'An error message is shown and the user stays on the login page', 'Negative', 'High', 'Suitable', 'Not automated',
  ]);
  HEADERS.forEach((_, i) => { sheet.getColumn(i + 1).width = i === 6 || i === 7 || i === 3 ? 42 : 20; });
  sheet.eachRow((row) => row.eachCell((c) => { c.alignment = { wrapText: true, vertical: 'top' }; }));

  const help = wb.addWorksheet('How to use');
  [
    ['QA Trace test case import'],
    [''],
    ['Layout A (used here): one row per test case. Put all steps in the "Steps" cell, one per line.'],
    ['Layout B: one row per STEP. Fill the scenario only on the first row of each test case; leave it empty on the other rows.'],
    ['Column names can differ: you match them to QA Trace fields in the next screen.'],
    ['Test Type: Positive, Negative, Boundary Value, Validation, Functional, Security, Permission/Role-based, Error Handling, Integration, UI/UX'],
    ['Priority: Low, Medium, High, Critical'],
    ['Automation Suitability: Suitable, Partially suitable, Not suitable'],
    ['Automation Status: Not automated, Planned, Automated, Automation failed'],
    ['All imported test cases start as "Pending review".'],
    ['This sheet contains invented example data only.'],
  ].forEach((r) => help.addRow(r));
  help.getColumn(1).width = 120;
  help.getRow(1).font = { bold: true };

  return Buffer.from(await wb.xlsx.writeBuffer());
}
