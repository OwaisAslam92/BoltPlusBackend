import { STATUS } from '_app/enums';

export interface Gift {
  _id?: string;
  name: string;
  image: string;
  price: number;
  status: STATUS;
  createdAt: Date;
  updatedAt: Date;
}
