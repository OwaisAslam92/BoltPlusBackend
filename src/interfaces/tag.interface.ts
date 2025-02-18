export interface Tag {
  _id: string;
  name: string;
}

export interface TrandingTag {
  _id: string;
  tag: string;
  order?: number;
}
