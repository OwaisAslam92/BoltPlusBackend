import { NextFunction, Request, Response } from 'express';

import { CampaignDto } from '_app/dtos/campaign.dto';
import { ADMIN_ENDPOINT } from '_app/enums';
import { LoggerFactory } from '_app/factories';
import { adminAuthMiddleware, validationMiddleware } from '_app/middlewares';
import { getPaginator } from '_app/utils';

import { AdminBaseController } from './adminBase.controller';

class CampaignController extends AdminBaseController {
  constructor(loggerFactory: LoggerFactory) {
    super(loggerFactory, ADMIN_ENDPOINT.CAMPAIGNS);
    this.initializeRoutes();
  }

  private initializeRoutes() {
    this.router.get(`${this.path}/`, adminAuthMiddleware(), this.getCampaigns);
    this.router.post(`${this.path}/`, adminAuthMiddleware(), validationMiddleware(CampaignDto), this.createCampaign);
  }

  private getCampaigns = async (request: Request, response: Response, next: NextFunction) => {
    try {
      const { page, skip, limit, query } = getPaginator(request);
      const { orderBy = '' } = request.query;
      const data = await this._campaignService.getCampaigns(limit, page, skip, query, orderBy.toString());
      response.send(data);
    } catch (error) {
      next(error);
    }
  };

  private createCampaign = async (request: Request, response: Response, next: NextFunction) => {
    const campaignData: CampaignDto = request.body;
    try {
      const data = await this._campaignService.createCampaign(campaignData);
      response.send(data);
    } catch (error) {
      next(error);
    }
  };
}

export default CampaignController;
