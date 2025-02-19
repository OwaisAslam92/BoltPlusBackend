// import 'dotenv/config';
// import dotenv from 'dotenv';
import * as dotenv from "dotenv";
dotenv.config(); // Ensure dotenv is initialized

// console.log("DEBUG - ENV FILE LOADED");
// console.log("DEBUG - REDIS_URL:", process.env.REDIS_URL);

import * as http from 'http';
import * as JSONBigInt from 'json-bigint';
import 'reflect-metadata';

import { adminControllers } from '_app/controllers/admin';
import LinkControler from '_app/controllers/link/link.controller';
import { usersControllers } from '_app/controllers/users';
import { BoltLogger, validateEnv } from '_app/utils';

import App from './app';
import { authenticationControllers } from './controllers/authentication';
import { boltxControllers } from './controllers/boltx';
import { categoryControllers } from './controllers/categories';
import { channelsControllers } from './controllers/channels';
import { commonControllers } from './controllers/common';
import { feedsControllers } from './controllers/feeds';
import { giftControllers } from './controllers/gifts';
import { liveStreamControllers } from './controllers/liveStreams';
import { nftCreatorControllers } from './controllers/nftCreator';
import { notificationControllers } from './controllers/notifications';
import { openControllers } from './controllers/open';
import { partnerControllers } from './controllers/partners';
import { radioStationControllers } from './controllers/radioStations';
import { tagsControllers } from './controllers/tags';
import { webhookControllers } from './controllers/webhooks';
import { initSocketConnect } from './socket';

console.log(`Environment = ${process.env.APP_ENV}`);

if (process.env.APP_ENV !== 'testing') {
  // skip env vailidation on testing mode
  validateEnv();
}

JSON.parse = JSONBigInt.parse; // Override prototype method
JSON.stringify = JSONBigInt.stringify; // Override prototype method

const PORT = process.env.PORT || 5000;

const loggerFactory = BoltLogger;

const AuthenticationControllers = authenticationControllers(loggerFactory);
const UserControllers = usersControllers(loggerFactory);
const AdminControllers = adminControllers(loggerFactory);
const ChannelsControllers = channelsControllers(loggerFactory);
const CommonControllers = commonControllers(loggerFactory);
const GiftControllers = giftControllers(loggerFactory);
const LiveStreamControllers = liveStreamControllers(loggerFactory);
const WebhookControllers = webhookControllers(loggerFactory);
const FeedsControllers = feedsControllers(loggerFactory);
const RadioStationController = radioStationControllers(loggerFactory);
const NftCreatorController = nftCreatorControllers(loggerFactory);
const TagsController = tagsControllers(loggerFactory);
const BoltxControllers = boltxControllers(loggerFactory);
const NotificationControllers = notificationControllers(loggerFactory);
const OpenControllers = openControllers(loggerFactory);
const CategoryControllers = categoryControllers(loggerFactory);
const PartnerControllers = partnerControllers(loggerFactory);

const app = new App(loggerFactory, [
  ...AuthenticationControllers,
  new LinkControler(loggerFactory),
  ...CommonControllers,
  ...UserControllers,
  ...AdminControllers,
  ...ChannelsControllers,
  ...GiftControllers,
  ...LiveStreamControllers,
  ...WebhookControllers,
  ...FeedsControllers,
  ...RadioStationController,
  ...NftCreatorController,
  ...TagsController,
  ...BoltxControllers,
  ...NotificationControllers,
  ...OpenControllers,
  ...CategoryControllers,
  ...PartnerControllers,
]);

export const server = http.createServer(app.app);
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

initSocketConnect(server);
