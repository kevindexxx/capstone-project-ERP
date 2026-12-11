const express = require('express');

const controller = require('../controllers/uploads.controller');
const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../utils/AppError');
const { uploadMockups, MAX_MOCKUP_FILES, MAX_MOCKUP_SIZE_BYTES } = require('../utils/mockupUpload');

const router = express.Router();

function handleMockupUpload(req, res, next) {
  const handler = uploadMockups.array('files', MAX_MOCKUP_FILES);
  handler(req, res, (error) => {
    if (!error) return next();

    if (error.code === 'LIMIT_FILE_SIZE') {
      return next(AppError.badRequest(`Ukuran file melebihi batas ${Math.floor(MAX_MOCKUP_SIZE_BYTES / (1024 * 1024))} MB per file.`, [
        { field: 'files', message: 'Ukuran file maksimal 5 MB.' }
      ]));
    }

    if (error.code === 'LIMIT_FILE_COUNT' || error.code === 'LIMIT_UNEXPECTED_FILE') {
      return next(AppError.badRequest(`Maksimal ${MAX_MOCKUP_FILES} file mockup per unggahan.`, [
        { field: 'files', message: `Maksimal ${MAX_MOCKUP_FILES} file.` }
      ]));
    }

    return next(error);
  });
}

router.post('/mockups', handleMockupUpload, asyncHandler(controller.uploadMockups));
router.delete('/mockups/:id', asyncHandler(controller.deleteMockup));

module.exports = router;
