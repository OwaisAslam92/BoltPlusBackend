import { NextFunction, Request, RequestHandler, Response } from 'express';

import { Env } from '_app/config';
import { StripeService } from '_app/services/stripe.service';
import { BoltLogger } from '_app/utils';

interface StripeWebhookMiddlewareParams {}

export function stripeWebhookMiddleware<T>(_: StripeWebhookMiddlewareParams = undefined): RequestHandler {
  return async (request: Request, response: Response, next: NextFunction) => {
    try {
      const sig = request.headers['stripe-signature'];
      StripeService.getInstance().stripe.webhooks.constructEvent(
        (request as any).rawBody,
        sig,
        Env.STRIPE_WEBHOOK_SECRET,
      );
      next();
    } catch (error) {
      BoltLogger.getNamedLogger('stripe-webhook-middleware').debug(error);
      next(error);
    }
  };
}
