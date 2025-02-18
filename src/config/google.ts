import Env from './env';

export const WEB_CLIENT_ID = {
  dev: '618969509084-5c832ffdgi1qu2jh3317l0trmdurh612.apps.googleusercontent.com',
  testing: '618969509084-5c832ffdgi1qu2jh3317l0trmdurh612.apps.googleusercontent.com',
  staging: '744777520501-pdbso5e2bk9k743rkcmv69ectkngob94.apps.googleusercontent.com',
  prod: '286761658-5r6ek1dvrippidl4ta5o1oo4g6raqcbm.apps.googleusercontent.com',
}[Env.APP_ENV];
