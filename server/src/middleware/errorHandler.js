import { sendError } from '../utils/response.js';

export function notFoundHandler(req, res) {
  return sendError(res, `Route not found: ${req.method} ${req.originalUrl}`, 404);
}

export function globalErrorHandler(err, req, res, _next) {
  if (err?.code === 'LIMIT_FILE_SIZE') {
    return sendError(res, 'Uploaded file exceeds the maximum allowed size (5 MB).', 413);
  }
  if (err?.message && err.message.includes('Invalid file type')) {
    return sendError(res, err.message, 400);
  }
  if (err?.code === 'SQLITE_CONSTRAINT_UNIQUE') {
    return sendError(res, 'A duplicate record already exists.', 409);
  }
  if (err?.code === 'SQLITE_CONSTRAINT_FOREIGNKEY') {
    return sendError(res, 'Referenced record was not found.', 400);
  }

  const status = err?.statusCode || 500;
  const message = status >= 500 ? 'Internal server error' : err.message;
  if (status >= 500) {
    console.error('[API Error]', err);
  }
  return sendError(res, message, status, err?.details || null);
}
