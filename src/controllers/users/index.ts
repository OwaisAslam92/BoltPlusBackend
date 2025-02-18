import { LoggerFactory } from '_app/factories';

import AnalyticsController from './analytics.controller';
import CampaignController from './campaign.controller';
import DashboardController from './dashboard.user.controller';
import NewsController from './news.controller';
import PaymentController from './payment.controller';
import UserController from './user.controller';
import { UserTransactionsController } from './user.transactions.controller';
import V2UserController from './v2user.controller';
import { VideoRecordsController } from './videoRecords.controller';
import { WithdrawController } from './withdraw.controller';

export const usersControllers = (logger: LoggerFactory) => {
  return [
    new UserTransactionsController(logger),
    new AnalyticsController(logger),
    new UserController(logger),
    new NewsController(logger),
    new CampaignController(logger),
    new PaymentController(logger),
    new DashboardController(logger),
    new V2UserController(logger),
    new WithdrawController(logger),
    new VideoRecordsController(logger),
  ];
};
