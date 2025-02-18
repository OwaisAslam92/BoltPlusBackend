import { NextFunction, Request, Response } from 'express';

import { CampaignActionDto } from '_app/dtos';
import { LoggerFactory } from '_app/factories';
import { Controller } from '_app/interfaces';
import { authMiddleware, validationMiddleware } from '_app/middlewares';
import { campaignClickModel } from '_app/models';

class CampaignController extends Controller {
  private campaignClick = campaignClickModel;

  constructor(loggerFactory: LoggerFactory) {
    super('/campaigns', loggerFactory.getNamedLogger('campaign-controller'));
    this.initializeRoutes();
  }

  private initializeRoutes() {
    this.router.patch(
      `${this.path}/click/:id`,
      validationMiddleware(CampaignActionDto),
      authMiddleware(),
      this.updateCampaignClick,
    );
    this.router.patch(`${this.path}/temp/click/:id`, this.updateCampaignClick);
  }

  private updateCampaignClick = async (request: any, response: Response, next: NextFunction) => {
    try {
      const cid = request.params.id;
      const { action, user } = request.body;
      try {
        const click = await this.campaignClick.findById(cid);
        // if (!click.action && !click.user) {
        //   await click.updateOne({ user, action });
        // }

        // Temporary used FirebaseUID
        if (!click.action && !click.firebaseUid) {
          await click.updateOne({ firebaseUid: user, action });
        }
      } catch (error) {
        this.logger.error(error);
      }
      response.send({ status: 'success' });
    } catch (error) {
      next(error);
    }
  };
}

export default CampaignController;
