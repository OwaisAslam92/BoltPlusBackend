import { STATUS } from '_app/enums';

export interface RadioStation {
  _id?: string;
  title: string;
  logo: string;
  description?: string;
  languages: string[];
  creator: string;
  status: STATUS;
  categories: string[];
  tags: string[];
  restrictedCountries: string[];
  availableCountries: string[];
  tvBackgroundColor: string;
  createdAt: Date;
  updatedAt: Date;
  url: string;
  cmsId?: string;
}

export interface RadioStationFollow {
  _id: string;
  user: string;
  radioStation: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface TrendingRadioStation {
  id: string;
  radioStation: string;
  status: STATUS;
  order?: number;
  createdAt?: Date;
  updatedAt?: Date;
}
