import { plainToClass } from 'class-transformer';
import { ValidationError, validate } from 'class-validator';

import { HttpException } from '_app/exceptions';

export async function check<T>(
  data: any,
  type: any,
  skipMissingProperties = false,
  whitelist = false,
): Promise<boolean> {
  return await new Promise((resolve, reject) => {
    validate(plainToClass(type, data), {
      skipMissingProperties,
      whitelist,
      forbidNonWhitelisted: true,
    }).then((errors: ValidationError[]) => {
      try {
        if (errors.length > 0) {
          const message = Object.values(errors[0].constraints)[0];
          reject({ message });
        }

        resolve(true);
      } catch (error) {
        try {
          const result = getTransformedError(errors[0]);
          reject({ message: (result[0] as string) || 'Bad request' });
        } catch (error) {
          reject({ message: 'Bad request' });
        }
      }
    });
  });
}

export function getTransformedError(object: any) {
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

export function isValidUrl(url: string) {
  try {
    new URL(url);
    return true;
  } catch (err) {
    return false;
  }
}

export function isBoltMemberEmail(email: string) {
  return email?.toLowerCase()?.endsWith('@bolt.global');
}
