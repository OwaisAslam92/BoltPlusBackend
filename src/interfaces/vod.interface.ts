export interface Vod {
  _id: string;
  rawFileUrl: string;
  hlsUrl: string;
  thumbnail: string;
  inProgress: boolean;
  folderPath: string;
  createdAt: Date;
  updatedAt: Date;
}
