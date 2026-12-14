import path from 'node:path';
import { Readable } from 'node:stream';
import ExcelJS from 'exceljs';
import { httpError } from '../lib/httpError.js';

const MAX_ROWS = 1000;
const MAX_COLUMNS = 50;

const norm = (s) => String(s).toLowerCase().replace(/[^a-z0-9]/g, '');

// Column header names we recognise (normalised: lowercase, letters and digits only).
const HEADER_SYNONYMS = {
  externalId: ['testcaseid', 'tcid', 'testid', 'id', 'caseid'],
  story: ['story', 'storykey', 'jirastory', 'storyid', 'jirakey', 'jiraissue', 'jiraid'],
  subtask: ['subtask', 'subtaskkey', 'jirasubtask', 'subtaskid'],
  scenario: ['scenario', 'testscenario', 'title', 'testcasetitle', 'testcasename', 'summary', 'name'],
  preconditions: ['precondition', 'preconditions', 'prerequisite', 'prerequisites'],
  testData: ['testdata', 'data', 'inputdata'],
  steps: ['steps', 'teststeps', 'procedure'],
  stepAction: ['step', 'stepaction', 'action', 'stepdescription', 'teststep'],
  stepExpected: ['stepexpected', 'stepexpectedresult', 'expectedatstep'],
  expectedResult: ['expectedresult', 'expected', 'expectedoutcome', 'expectedbehavior', 'expectedbehaviour', 'result'],
  testType: ['testtype', 'type', 'category'],
  priority: ['priority'],
  automationSuitability: ['automationsuitability', 'automatable', 'suitableforautomation', 'automationfeasibility'],
  automationStatus: ['automationstatus', 'automated'],
};

// Checks the file really looks like what its name says.
export function checkFileType(filename, buffer) {
  const ext = path.extname(filename || '').toLowerCase();
  if (ext !== '.xlsx' && ext !== '.csv') throw httpError(400, 'Only .xlsx and .csv files are supported.');
  if (ext === '.xlsx' && !(buffer[0] === 0x50 && buffer[1] === 0x4b)) {
    throw httpError(400, 'This file is not a valid .xlsx workbook.');
  }
  if (ext === '.csv' && buffer.subarray(0, 1024).includes(0)) {
    throw httpError(400, 'This file is not a valid text .csv file.');
  }
  return ext;
}

function cellText(cell) {
  // In merged cells only the top-left cell holds the value; the rest count as empty.
  if (cell.isMerged && cell.master && cell.master.address !== cell.address) return '';
  const text = cell.text;
  return text == null ? '' : String(text).replace(/\r\n/g, '\n').trim();
}

// Reads the first sheet. Row 1 (first non-empty row) holds the headers.
export async function parseSpreadsheet(buffer, filename) {
  const ext = checkFileType(filename, buffer);
  const workbook = new ExcelJS.Workbook();
  try {
    if (ext === '.csv') {
      // map: keep every value as plain text (so "001" does not turn into 1)
      await workbook.csv.read(Readable.from(buffer), { map: (value) => value });
    } else {
      await workbook.xlsx.load(buffer);
    }
  } catch {
    throw httpError(400, 'The file could not be read. Is it damaged or password protected?');
  }

  const sheet = workbook.worksheets[0];
  if (!sheet) throw httpError(400, 'The file has no worksheet.');
  const columnCount = Math.min(sheet.columnCount, MAX_COLUMNS);
  if (sheet.columnCount > MAX_COLUMNS) throw httpError(400, `The sheet has more than ${MAX_COLUMNS} columns.`);

  const lines = [];
  sheet.eachRow({ includeEmpty: false }, (row, rowNumber) => {
    const cells = [];
    for (let c = 1; c <= columnCount; c++) cells.push(cellText(row.getCell(c)));
    if (cells.some((v) => v !== '')) lines.push({ rowNumber, cells });
  });

  if (lines.length < 2) throw httpError(400, 'The file needs a header row and at least one data row.');
  if (lines.length - 1 > MAX_ROWS) throw httpError(400, `A file can have at most ${MAX_ROWS} data rows.`);

  const [headerRow, ...rows] = lines;
  const headers = headerRow.cells.map((h, i) => h || `Column ${i + 1}`);
  return { headers, rows, suggestedMapping: suggestMapping(headers) };
}

// Guesses which column is which, from the header names. Each column is used once.
export function suggestMapping(headers) {
  const mapping = {};
  const used = new Set();
  for (const [field, names] of Object.entries(HEADER_SYNONYMS)) {
    const index = headers.findIndex((h, i) => !used.has(i) && names.includes(norm(h)));
    mapping[field] = index === -1 ? null : index;
    if (index !== -1) used.add(index);
  }
  return mapping;
}
