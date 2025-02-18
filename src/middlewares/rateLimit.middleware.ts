import { RequestHandler } from 'express';
import rateLimit, { Options } from 'express-rate-limit';

interface MiddlewareParams extends Partial<Options> {}

export function rateLimitMiddleware<T>(options: MiddlewareParams = undefined): RequestHandler {
  return rateLimit({ windowMs: 60 * 60 * 1000, limit: 200, ...options });
}
