import * as crypto from 'crypto';

export const generateBinancePaySignature = (payload: string, key: string) => {
  const hmac = crypto.createHmac('sha512', key);
  const data = hmac.update(payload);
  return data.digest('hex').toUpperCase();
};
