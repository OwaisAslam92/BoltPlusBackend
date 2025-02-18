import { NextFunction, Request, Response } from 'express';

import { BOLT_APPS, SLACK_CONFIG } from '_app/config';
import { TrendingChannelBulkDto, TrendingChannelDeleteDto, TrendingChannelDto } from '_app/dtos';
import { ChannelAntmediaDto, ChannelAntmediaStatusDto, ChannelDto } from '_app/dtos/channel.dto';
import { CategoryOrderDto } from '_app/dtos/channelCategory.dto';
import { VideoDto } from '_app/dtos/video.dto';
import { VodDto } from '_app/dtos/vod.dto';

import { ADMIN_ENDPOINT, CHANNEL_SOURCE_TYPE, STATUS } from '_app/enums';
import { LoggerFactory } from '_app/factories';
import { adminAuthMiddleware, validationMiddleware } from '_app/middlewares';
import { BoltLogger, getPaginator } from '_app/utils';

import { AdminBaseController } from './adminBase.controller';

class ChannelController extends AdminBaseController {
  constructor(loggerFactory: LoggerFactory) {
    super(loggerFactory, ADMIN_ENDPOINT.CHANNELS);
    this.initializeRoutes();
  }

  private initializeRoutes() {
    this.router.get(`${this.path}/`, adminAuthMiddleware(), this.getChannels);
    this.router.get(`${this.path}/trending`, adminAuthMiddleware(), this.getTrendingChannels);
    this.router.get(`${this.path}/antmedia/:app/:id`, adminAuthMiddleware(), this.getAntmediaChannel);
    this.router.get(`${this.path}/:id`, adminAuthMiddleware(), this.getChannel);

    this.router.post(
      `${this.path}/antmedia/:app/:id`,
      adminAuthMiddleware(),
      validationMiddleware(ChannelAntmediaStatusDto),
      this.updateAntmediaChannelStatus,
    );
    this.router.post(`${this.path}/`, adminAuthMiddleware(), validationMiddleware(ChannelDto), this.createChannel);
    this.router.post(
      `${this.path}/trending`,
      validationMiddleware(TrendingChannelDto),
      adminAuthMiddleware(),
      this.addTrendingChannel,
    );
    this.router.post(
      `${this.path}/trending/bulk`,
      validationMiddleware(TrendingChannelBulkDto),
      adminAuthMiddleware(),
      this.addTrendingChannels,
    );
    this.router.post(
      `${this.path}/antmedia/:app`,
      adminAuthMiddleware(),
      validationMiddleware(ChannelAntmediaDto),
      this.createAntmediaChannel,
    );
    this.router.post(`${this.path}/videos`, adminAuthMiddleware(), validationMiddleware(VideoDto), this.createVideo);
    this.router.post(`${this.path}/vods`, adminAuthMiddleware(), validationMiddleware(VodDto), this.createVod);


    this.router.put(
      `${this.path}/trending/order/:id`,
      adminAuthMiddleware(),
      validationMiddleware(CategoryOrderDto),
      this.updateTrendingChannelOrder,
    );
    this.router.put(
      `${this.path}/antmedia/:app/:id`,
      adminAuthMiddleware(),
      validationMiddleware(ChannelAntmediaDto),
      this.updateAntmediaChannel,
    );
    this.router.put(`${this.path}/:id`, adminAuthMiddleware(), validationMiddleware(ChannelDto), this.updateChannel);

    this.router.delete(`${this.path}/antmedia/:app/:id`, adminAuthMiddleware(), this.deleteAntmediaChannel);
    this.router.delete(
      `${this.path}/trending`,
      validationMiddleware(TrendingChannelDeleteDto),
      adminAuthMiddleware(),
      this.deleteTrendingChannel,
    );
    this.router.delete(`${this.path}/:id`, adminAuthMiddleware(), this.deleteChannel);
  }

  private getChannel = async (request: Request, response: Response, next: NextFunction) => {
    try {
      const channelId = request.params.id;
      const data = await this._channelService.getChannel(channelId, 'admin');
      response.send(data);
    } catch (error) {
      next(error);
    }
  };

  private getChannels = async (request: Request, response: Response, next: NextFunction) => {
    try {
      const { page, skip, limit, query, orderBy, orderDirection } = getPaginator(request);
      const data = await this._channelService.getChannels(limit, page, skip, query, orderBy, orderDirection, 'admin');
      response.send(data);
    } catch (error) {
      next(error);
    }
  };

  private createChannel = async (request: Request, response: Response, next: NextFunction) => {
    try {
      const channelData: ChannelDto = request.body;
      const channelId = new RegExp(`^${channelData.channelId}$`, 'gi');
      const existingChannel = await this._channelService.getChannelByChannelId(channelId);
      if (existingChannel) {
        throw new Error('Channel Id is used for other channel');
      }
      const data = await this._channelService.createChannel(channelData);
      response.send(data);
    } catch (error) {
      next(error);
    }
  };

  private updateChannel = async (request: Request, response: Response, next: NextFunction) => {
    try {
      const channelId = request.params.id;
      const channelData: ChannelDto = request.body;
      const existingChannel = await this._channelService.getChannel(channelId, 'admin');
      const channel = await this._channelService.updateChannel(channelId, channelData);

      if (channelData.status !== existingChannel.status && (channelData.sourceType === CHANNEL_SOURCE_TYPE.HLS || channelData.sourceType === CHANNEL_SOURCE_TYPE.VOD)) {
        let status = '';
        let color;
        if (channelData.status === 'active') {
          status = 'Online';
          color = '#00FF00';
        } else {
          status = 'Offline';
          color = '#FF0000';
        }
        if (status.trim().length > 0) {
          const message = `Live Channel Update: *<${BOLT_APPS.BOLT_TV_WEBAPP}/${channel.channelId}|${channel.title}>* went ${status}!`;

          this._slackService.sendWebhookMessage(SLACK_CONFIG.BOLT_LIVE_CHANNEL_SUPPORT, message, color);
        }
      }
      response.send(channel);
    } catch (error) {
      console.log(error);
      next(error);
    }
  };

  private deleteChannel = async (request: Request, response: Response, next: NextFunction) => {
    try {
      const channelId = request.params.id;
      const data = await this._channelService.deleteChannel(channelId);
      response.send(data);
    } catch (error) {
      next(error);
    }
  };

  private getAntmediaChannel = async (request: Request, response: Response, next: NextFunction) => {
    try {
      const appName = request.params.app;
      const streamId = request.params.id;
      const data = await this._antmediaService.getChannel(appName, streamId);
      response.send(data);
    } catch (error) {
      next(error);
    }
  };

  private createAntmediaChannel = async (request: Request, response: Response, next: NextFunction) => {
    try {
      const appName = request.params.app;
      const channelAntmediaData: ChannelAntmediaDto = request.body;
      const data = await this._antmediaService.createChannel(appName, channelAntmediaData);
      response.send(data);
    } catch (error) {
      next(error);
    }
  };

  private updateAntmediaChannel = async (request: Request, response: Response, next: NextFunction) => {
    try {
      const appName = request.params.app;
      const streamId = request.params.id;
      const channelAntmediaData: ChannelAntmediaDto = request.body;
      const data = await this._antmediaService.updateChannel(appName, streamId, channelAntmediaData);
      response.send(data);
    } catch (error) {
      next(error);
    }
  };

  private deleteAntmediaChannel = async (request: Request, response: Response, next: NextFunction) => {
    try {
      const appName = request.params.app;
      const streamId = request.params.id;
      const data = await this._antmediaService.deleteChannel(appName, streamId);
      response.send(data);
    } catch (error) {
      next(error);
    }
  };

  private updateAntmediaChannelStatus = async (request: Request, response: Response, next: NextFunction) => {
    try {
      const appName = request.params.app;
      const streamId = request.params.id;
      const channelAntmediaStatusData: ChannelAntmediaStatusDto = request.body;
      const data = await this._antmediaService.updateChannelStatus(appName, streamId, channelAntmediaStatusData);
      response.send(data);
    } catch (error) {
      next(error);
    }
  };

  private getTrendingChannels = async (request: Request, response: Response, next: NextFunction) => {
    try {
      const { limit = 50 } = request.query;
      const data = await this._channelService.getTrendingChannelsV2(Number(limit));
      response.send(data);
    } catch (error) {
      next(error);
    }
  };

  private addTrendingChannel = async (request: Request, response: Response, next: NextFunction) => {
    try {
      const { channelId } = request.body as TrendingChannelDto;
      const data = await this._channelService.addTrendingChannel(channelId);
      response.send(data);
    } catch (error) {
      next(error);
    }
  };

  private deleteTrendingChannel = async (request: Request, response: Response, next: NextFunction) => {
    try {
      const { id } = request.body as TrendingChannelDeleteDto;
      await this._channelService.deleteTrendingChannel(id);
      response.status(204).send();
    } catch (error) {
      next(error);
    }
  };

  private updateTrendingChannelOrder = async (request: Request, response: Response, next: NextFunction) => {
    const trendingChannelId = request.params.id;
    const { order }: CategoryOrderDto = request.body;
    try {
      await this._channelService.updateTrendingChannelOrder(trendingChannelId, order || 1);
      response.status(204).send();
    } catch (error) {
      next(error);
    }
  };

  private addTrendingChannels = async (request: Request, response: Response, next: NextFunction) => {
    try {
      const { channelIds } = request.body as TrendingChannelBulkDto;
      const data = await this._channelService.addTrendingChannels(channelIds);
      response.send(data);
    } catch (error) {
      next(error);
    }
  };

  private createVideo = async (request: Request, response: Response, next: NextFunction) => {
    try {
      const videoData: VideoDto = request.body;
      const data = await this._channelService.createVideo(videoData);
      response.send(data);
    } catch (error) {
      next(error);
    }
  };

  private createVod = async (request: Request, response: Response, next: NextFunction) => {
    try {
      const videoData: VideoDto = request.body;
      const data = await this._channelService.createVod(videoData);
      response.send(data);
    } catch (error) {
      next(error);
    }
  };
}

export default ChannelController;
