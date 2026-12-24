import { HttpError } from './HttpError.js';

export function notFound(req, res, next) {
  const path = req.originalUrl.split('?')[0];
  next(new HttpError(404, `Cannot ${req.method} ${path}`));
}