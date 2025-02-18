import { LoggerFactory } from '_app/factories';

import AdminUserController from './adminUser.controller';
import AdvertisementController from './advertisement.controller';
import { ApiTokenController } from './apiToken.controller';
import BlogController from './blog.controller';
import { CacheController } from './cache.controller';
import CampaignController from './campaign.controller';
import CarouselController from './carousel.controller';
import CategoryController from './category.controller';
import { CdnController } from './cdn.controller';
import ChannelController from './channel.controller';
import DashboardController from './dashboard.controller';
import EpgController from './epg.controller';
import FeedController from './feed.controller';
import GiftController from './gift.controller';
import { ManagementController } from './management.controller';
import NftCreatorController from './nftCreator.controller';
import { PermissionController } from './permission.controller';
import RadioStationController from './radioStation.controller';
import { RoleController } from './role.controller';
import TagController from './tag.controller';
import TokenController from './token.controller';
import UploadController from './upload.controller';
import UserController from './user.controller';
import UserTrackController from './userTrack.controller';
import { V2CategoryController } from './v2/category.controller';
import { V2SubCategoryController } from './v2/subCategory.controller';
import WhitelistTokenController from './whitelistToken.controller';

export const adminControllers = (logger: LoggerFactory) => {
  return [
    new UserController(logger),
    new DashboardController(logger),
    new CampaignController(logger),
    new CategoryController(logger),
    new ChannelController(logger),
    new TagController(logger),
    new UploadController(logger),
    new GiftController(logger),
    new EpgController(logger),
    new RadioStationController(logger),
    new NftCreatorController(logger),
    new AdvertisementController(logger),
    new UserTrackController(logger),
    new TokenController(logger),
    new AdminUserController(logger),
    new CarouselController(logger),
    new BlogController(logger),
    new FeedController(logger),
    new ApiTokenController(logger),
    new CdnController(logger),
    new PermissionController(logger),
    new RoleController(logger),
    new V2CategoryController(logger),
    new V2SubCategoryController(logger),
    new ManagementController(logger),
    new CacheController(logger),
  ];
};
