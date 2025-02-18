import { nanoid } from 'nanoid';

export const generateRandomString = (length: number) => {
  let result = '';
  const characters = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const charactersLength = characters.length;
  for (let i = 0; i < length; i++) {
    result += characters.charAt(Math.floor(Math.random() * charactersLength));
  }
  return result;
};

export const generateRandomNumber = (length: number = 6) => {
  let code = '';
  for (let i = 0; i < length; i++) {
    code += Math.floor(Math.random() * 10).toString();
  }
  return code;
};

export const generateMFABackupCode = () => {
  const code: string[] = [];
  for (let i = 0; i < 15; i++) {
    code.push(generateRandomNumber());
  }
  return code;
};

export const getNanoId = (size: number = 7) => {
  return nanoid(size);
};
