import { LoggerFactory } from '_app/factories';

import NFTFeedController from './nftFeed.controller';
import StreamFeedController from './streamFeed.controller';
import StreamFeedCommentController from './streamFeedComment.controller';
import { V2NFTFeedController } from './v2nftFeed.controller';
import { V2NftFeedCommentController } from './v2nftFeedComment.controller';
import { V2StreamFeedController } from './v2streamFeed.controller';
import { V2StreamFeedCommentController } from './v2streamFeedComment.controller';

export const feedsControllers = (logger: LoggerFactory) => {
  return [
    new StreamFeedController(logger),
    new StreamFeedCommentController(logger),
    new NFTFeedController(logger),
    new V2StreamFeedController(logger),
    new V2StreamFeedCommentController(logger),
    new V2NFTFeedController(logger),
    new V2NftFeedCommentController(logger),
  ];
};
