import { PRODUCTS, STATUS } from '_app/enums';

export interface UserTrackObjects {
  _id?: string;
  name: string;
  code: string;
  product: PRODUCTS;
  status: STATUS;
  createdAt?: string;
  updatedAt?: string;
}
