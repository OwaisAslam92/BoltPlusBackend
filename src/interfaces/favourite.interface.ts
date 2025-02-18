import { Channel, RadioStation } from '.';

export interface Favourites {
  _id: string;
  user: string;
  channels: Array<Channel> | [];
  radioStations: Array<RadioStation> | [];
  createdAt: Date;
  updatedAt: Date;
}
