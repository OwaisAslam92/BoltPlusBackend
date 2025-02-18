import { NextFunction, Request, Response } from 'express';

import { Env } from '_app/config';
import { ChannelFollowDto } from '_app/dtos';
import { NotFoundException } from '_app/exceptions';
import { LoggerFactory } from '_app/factories';
import { Controller, RequestWithUser, User } from '_app/interfaces';
import { authMiddleware, validationMiddleware } from '_app/middlewares';
import { getPaginator } from '_app/utils';

class ChannelController extends Controller {
  constructor(loggerFactory: LoggerFactory) {
    super('/channels', loggerFactory.getNamedLogger('channel-controller'));
    this.initializeRoutes();
  }

  private initializeRoutes() {
    this.router.get(`${this.path}/`, authMiddleware(), this.getChannels);
    this.router.get(`${this.path}/categories`, authMiddleware(), this.getCategories);
    this.router.get(`${this.path}/byCategory`, authMiddleware(), this.getChannelsByCategory);
    this.router.get(`${this.path}/getHomeChannels`, authMiddleware(), this.getHomeChannels);
    this.router.get(`${this.path}/getHomeChannelsV2`, authMiddleware(), this.getHomeChannelsV2);
    this.router.get(`${this.path}/:id/epg`, authMiddleware(), this.getEpg);
    this.router.get(`${this.path}/follow`, authMiddleware(), this.getFollowedChannels);
    this.router.get(`${this.path}/getMobileHomeChannels`, authMiddleware(), this.getMobileHomeChannels);
    this.router.get(`${this.path}/getTrendingChannels`, authMiddleware(), this.getTrendingChannels);
    this.router.get(`${this.path}/byCategory/:categoryId`, authMiddleware(), this.getChannelsByCategory);
    this.router.get(`${this.path}/:id`, authMiddleware(), this.getChannel);
    this.router.post(
      `${this.path}/follow/:id`,
      validationMiddleware(ChannelFollowDto),
      authMiddleware(),
      this.followChannel,
    );
  }

  private getChannels = async (request: Request, response: Response, next: NextFunction) => {
    try {
      const { page, skip, limit, query } = getPaginator(request);
      const result = await this._channelService.getChannels(limit, page, skip, query);
      response.send(result);
    } catch (error) {
      next(error);
    }
  };

  private getCategories = async (request: Request, response: Response, next: NextFunction) => {
    try {
      const { page, skip, limit, query } = getPaginator(request);
      const { orderBy = '' } = request.query;
      const data = await this._categoryService.getCategories(limit, page, skip, query, orderBy.toString());
      response.send(data);
    } catch (error) {
      next(error);
    }
  };

  private getChannelsByCategory = async (request: Request, response: Response, next: NextFunction) => {
    try {
      const categoryId = request.params.categoryId;
      const { parentalControl }  =  await request.query; // Extract parentalControl query parameter
      const parentalFilter =
      parentalControl === 'true' ? true : false;

      let result = {};
      if (categoryId) {
        result = await this._channelService.getChannelsByCategory(categoryId, parentalFilter);
      } else {
        result = await this._channelService.getHomeChannels();
      }
      response.send(result);
    } catch (error) {
      next(error);
    }
  };

  private getMobileHomeChannels = async (request: RequestWithUser, response: Response, next: NextFunction) => {
    try {
      const currentUser = request.user as User;
      const trendingChannels = await this._channelService.getTrendingChannels();
      const followedChannels = await this._channelService.getFollowedChannels(currentUser._id);
      response.send({
        trendingChannels,
        followedChannels,
      });
    } catch (error) {
      next(error);
    }
  };

  private getHomeChannels = async (request: Request, response: Response, next: NextFunction) => {
    try {
      const channels = await this._channelService.getHomeChannels();
      response.send(channels);
    } catch (error) {
      next(error);
    }
  };

  private getHomeChannelsV2 = async (request: Request, response: Response, next: NextFunction) => {
    try {
      const { country } = this._geoIpService.geoipByRequest(request);

      const { parentalControl }  =  await request.query; // Extract parentalControl query parameter
      
      const parentalFilter =
      parentalControl === 'true' ? true : false;

      const channels = await this._channelService.getHomeChannelsV2(country, parentalFilter);
      response.send(channels);
    } catch (error) {
      next(error);
    }
  };

  private getTrendingChannels = async (request: Request, response: Response, next: NextFunction) => {
    try {
      const result = await this._channelService.getTrendingChannels();
      response.send(result);
    } catch (error) {
      next(error);
    }
  };

  private getChannel = async (request: Request, response: Response, next: NextFunction) => {
    try {
      const channelId = request.params.id;
      const data = await this._channelService.getChannel(channelId, null);
      if (data) {
        let result = {};
        const geoBlocked = this._geoIpService.isGeoBlocked(request, data);
        if (geoBlocked) {
          result = {
            ...data,
            geoBlocked,
            message: 'Sorry, you cannot watch this channel from your country or region.',
            errorCode: 403,
          };
          response.status(403);
        } else {
          result = {
            ...data,
            geoBlocked,
          };
        }
        response.send(result);
      } else {
        next(new NotFoundException('Channel'));
      }
    } catch (error) {
      next(error);
    }
  };

  private getEpg = async (request: Request, response: Response, next: NextFunction) => {
    try {
      const { page, skip, limit, query } = getPaginator(request);
      const { orderBy = '' } = request.query;
      const channelId = request.params.id;
      const data = await this._epgService.getProgramsByChannelId(
        channelId,
        limit,
        page,
        skip,
        query,
        orderBy.toString(),
      );
      response.send(data);
    } catch (error) {
      next(error);
    }
  };

  private getFollowedChannels = async (request: RequestWithUser, response: Response, next: NextFunction) => {
    try {
      const currentUser = request.user as User;
      const channels = await this._channelService.getFollowedChannels(currentUser._id);
      response.send(channels);
    } catch (error) {
      next(error);
    }
  };

  private followChannel = async (request: RequestWithUser, response: Response, next: NextFunction) => {
    try {
      const currentUser = request.user as User;
      const { follow } = request.body as ChannelFollowDto;
      const channelId = request.params.id;
      const channel = await this._channelService.getChannel(channelId, null);
      if (channel) {
        await this._channelService.followChannel(follow, channel._id, currentUser._id);
        response.status(204).send();
      } else {
        next(new NotFoundException('Channel'));
      }
    } catch (error) {
      next(error);
    }
  };
}

export default ChannelController;
