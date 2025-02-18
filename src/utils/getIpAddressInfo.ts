import { Request } from 'express';

import { Env } from '_app/config';

const ipToCountry = require('@risan/ip-to-country');

export const getIpAddressInfo = async (ip: string) => {
  try {
    return await ipToCountry(ip);
  } catch (error) {
    return {
      code: '',
      name: '',
    };
  }
};

export const getIpAddress = (req: Request) => {
  let ipAddress = '';
  if (Env.IS_DEV || Env.IS_TESTING) {
    ipAddress = '52.221.175.195';
  } else {
    const ipAddresses = req.headers['x-forwarded-for'];
    if (typeof ipAddresses === 'string') {
      ipAddress = ipAddresses.split(',')[0];
    } else {
      ipAddress = ipAddresses ? ipAddresses[0] : 'unknown';
    }
  }
  return ipAddress;
};
