import { MFA_TYPE, PRODUCTS } from '_app/enums';

export interface DataStoredInToken {
  _id: string;
  isAdmin?: boolean;
  products?: Array<PRODUCTS>;
  isRegisterToken?: boolean;
  otpVerified?: boolean;
}

export interface DataStoreInMFAToken {
  _id: string;
  type: MFA_TYPE;
}

export interface DataStoredInWithdrawToken {
  expiresIn: number;
  id: string;
}
