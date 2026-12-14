import { Router } from 'express';
import multer from 'multer';
import { asyncHandler } from '../lib/asyncHandler.js';
import * as c from '../controllers/testCaseImportController.js';

// The uploaded file stays in memory (never written to disk) and is limited to 5 MB.
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024, files: 1 } });

const router = Router();

router.get('/test-case-imports/template', asyncHandler(c.template));
router.post('/test-case-imports/parse', upload.single('file'), asyncHandler(c.parseFile));
router.post('/test-case-imports/preview', asyncHandler(c.preview));
router.post('/test-case-imports/commit', asyncHandler(c.commit));

export default router;
