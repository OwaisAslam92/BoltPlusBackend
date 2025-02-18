import { LoggerFactory } from '_app/factories';

import { AnalyticsController } from './analytics.controller';
import BlogController from './blog.controller';
import CarouselController from './carousel.controller';
import CurrencyController from './currency.controller';
import { DiscoverController } from './discover.controller';
import EntityController from './entity.controller';
import { FlashbackController } from './flashback.controller';
import { KucoinController } from './kucoin.controller';
import { LinkController } from './link.controller';
import { LiveController } from './live.controller';
import MintController from './mint.controller';
import OpeanseaController from './opeansea.controller';
import ReportController from './report.controller';
import ScrapingController from './scraping.controller';
import SearchController from './search.controller';
import SubscribeController from './subscribe.controller';
import TestController from './test.controller';
import TrackingController from './tracking.controller';
import TrendingController from './trending.controller';
import TwitterController from './twitter.controller';
import UnsubscribeController from './unsubscribe.controller';
import UploadController from './upload.controller';
import { V2LiveController } from './v2.live.controller';
import V2PaymentController from './v2payment.controller';

export const commonControllers = (logger: LoggerFactory) => {
  return [
    new TestController(logger),
    new CurrencyController(logger),
    new TrackingController(logger),
    new UploadController(logger),
    new CarouselController(logger),
    new SubscribeController(logger),
    new ScrapingController(logger),
    new OpeanseaController(logger),
    new EntityController(logger),
    new TwitterController(logger),
    new TrendingController(logger),
    new SearchController(logger),
    new BlogController(logger),
    new MintController(logger),
    new UnsubscribeController(logger),
    new ReportController(logger),
    new V2PaymentController(logger),
    new KucoinController(logger),
    new LiveController(logger),
    new FlashbackController(logger),
    new LinkController(logger),
    new DiscoverController(logger),
    new V2LiveController(logger),
    new AnalyticsController(logger),
  ];
};
