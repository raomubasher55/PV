import { RequestHandler } from 'express';

// Wrap async route handlers to forward errors to Express error middleware
export class AsyncHandler {
  static wrap(handler: (...args: Parameters<RequestHandler>) => Promise<unknown>): RequestHandler {
    return (req, res, next) => {
      Promise.resolve(handler(req, res, next)).catch(next);
    };
  }
}
