import { IBaseModel } from './base.interface';

export interface IPartner extends IBaseModel {
  id: string;
  name: string;
  slug: string;
  description: string;
}
