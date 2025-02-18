import { STATUS } from '_app/enums';

export interface Blog {
  _id?: string;
  title: string;
  content: string;
  author: string;
  path: String;
  categories: string[];
  metaData: {
    title: String;
    description: String;
    image: String;
    path: String;
    keywords: String;
  };
  status: STATUS;
  createdAt: Date;
  updatedAt: Date;
}

export interface BlogCategory {
  _id?: string;
  name: string;
  coverImageUrl: string;
}

export interface BlogHashtag {
  name: string;
}
