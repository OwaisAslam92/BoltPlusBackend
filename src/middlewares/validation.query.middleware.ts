import { plainToClass } from 'class-transformer';
import { ValidationError, validate } from 'class-validator';
import { RequestHandler } from 'express';

import { HttpException } from '_app/exceptions';

function validationQueryMiddleware<T>(type: any, skipMissingProperties = false, whitelist = false): RequestHandler {
  return (req, res, next) => {
    validate(plainToClass(type, req.query), {
      skipMissingProperties,
      whitelist,
      forbidNonWhitelisted: true,
    }).then((errors: ValidationError[]) => {
      try {
        if (errors.length > 0) {
          // const message = errors.map((error: ValidationError) => Object.values(error.constraints));
          const msg = Object.values(errors[0].constraints)[0];
          next(new HttpException(400, msg));
        } else {
          next();
        }
      } catch (error) {
        try {
          const result = getTransformedError(errors[0]);
          next(new HttpException(400, (result[0] as string) || 'Bad request'));
        } catch (error) {
          next(new HttpException(400, 'Bad request'));
        }
      }
    });
  };
}

function getTransformedError(object: any) {
  let res: any = {};
  function searchItem(item: any, searchObjectKey: string) {
    Object.keys(item).forEach((key) => {
      if (typeof item[key] === 'object') {
        if (key === 'constraints') {
          res = Object.assign(item[key], res);
        }
        searchItem(item[key], searchObjectKey);
      }
    });
  }
  searchItem(object, 'constraints');
  return Object.values(res);
}

export default validationQueryMiddleware;
