import { NextFunction, RequestHandler, Response } from 'express';

import { BOLT_APPS } from '_app/config';
import { PRODUCTS } from '_app/enums';
import { AuthenticationTokenMissingException, WrongAuthenticationTokenException } from '_app/exceptions';
import { RequestWithUser } from '_app/interfaces';

function productsMiddleware<T>(products: PRODUCTS[] = []): RequestHandler {
  return async (request: RequestWithUser, response: Response, next: NextFunction) => {
    const productToken = request.headers['product-token'];
    const validProducts = BOLT_APPS.PRODUCT_TOKENS.filter(({ name }) =>
      products.length > 0 ? products.includes(name as PRODUCTS) : true,
    );
    if (productToken) {
      if (validProducts.find((item) => item.token === productToken)) {
        next();
      } else {
        next(new WrongAuthenticationTokenException());
      }
    } else {
      next(new AuthenticationTokenMissingException());
    }
  };
}

export default productsMiddleware;
