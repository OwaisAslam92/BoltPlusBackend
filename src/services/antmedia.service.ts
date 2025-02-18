import axios from 'axios';

import { ANTMEDIA_CONFIG, BOLT_APPS, SLACK_CONFIG } from '_app/config';
import { AntmediaWebhookDto, ChannelAntmediaDto, ChannelAntmediaStatusDto } from '_app/dtos';
import { ANTMEDIA_APP_NAME, ANTMEDIA_WEBHOOK_ACTION, CHANNEL_SOURCE_TYPE, EVENT_TYPE, STATUS } from '_app/enums';
import { BoltPartialJobs } from '_app/jobs';
import { cdnModel, channelModel, streamProfileModel, userModel } from '_app/models';
import antmediaWebhookModel from '_app/models/antmediaWebhook.model';
import { getSocketConnection } from '_app/socket';
import { timer } from '_app/utils';

import { AwsService } from './aws.service';
import { FfmpegRunnerService } from './ffmpegRunner.service';
import { LiveStreamService } from './liveStream.service';
import { SlackService } from './slack.service';
import { UserService } from './user.service';

export class AntmediaService {
  public antmediaWebhook = antmediaWebhookModel;
  public channel = channelModel;
  public user = userModel;
  public streamProfile = streamProfileModel;
  public cdn = cdnModel;
  public slackService = new SlackService();
  public awsService = new AwsService();
  public ffmpegRunnerService = new FfmpegRunnerService();
  public liveStreamService = LiveStreamService.Instance;

  static _sharedInstance: AntmediaService = null;

  static getInstance() {
    if (!AntmediaService._sharedInstance) {
      AntmediaService._sharedInstance = new AntmediaService();
    }
    return AntmediaService._sharedInstance;
  }

  public async getChannel(appName: string, streamId: string) {
    const url = `${ANTMEDIA_CONFIG.API_URL}/${appName}/rest/v2/broadcasts/${streamId}`;
    const { data } = await axios.get(url);
    return data;
  }

  public async createChannel(appName: string, channelAntmediaData: ChannelAntmediaDto) {
    const url = `${ANTMEDIA_CONFIG.API_URL}/${appName}/rest/v2/broadcasts/create`;
    const { data } = await axios.post(url, channelAntmediaData);
    return data;
  }

  public async updateChannel(appName: string, streamId: string, channelAntmediaData: ChannelAntmediaDto) {
    const url = `${ANTMEDIA_CONFIG.API_URL}/${appName}/rest/v2/broadcasts/${streamId}`;
    const { data } = await axios.put(url, channelAntmediaData);
    return data;
  }

  public async deleteChannel(appName: string, streamId: string) {
    const url = `${ANTMEDIA_CONFIG.API_URL}/${appName}/rest/v2/broadcasts/${streamId}`;
    const { data } = await axios.delete(url);
    return data;
  }

  public async updateChannelStatus(
    appName: string,
    streamId: string,
    channelAntmediaStatusData: ChannelAntmediaStatusDto,
  ) {
    const url = `${ANTMEDIA_CONFIG.API_URL}/${appName}/rest/v2/broadcasts/${streamId}/${channelAntmediaStatusData.status}`;
    const { data } = await axios.post(url, {});
    return data;
  }

  public async updateChannelStatusByWebhook(appName: string, antmediaWebhookData: AntmediaWebhookDto, headers: any) {
    try {
      //await this.antmediaWebhook.create({ appName, ...antmediaWebhookData, headers });
      const isChannel = await this.channel.findOne({ streamKey: antmediaWebhookData.id });
      let update;
      let status = '';
      let color;
      switch (antmediaWebhookData.action) {
        case ANTMEDIA_WEBHOOK_ACTION.LIVE_STREAM_STARTED:
          const cdn = await this.getCDN(headers['x-forwarded-for']);
          switch (appName) {
            case ANTMEDIA_APP_NAME.LIVE:
              update = {
                isLive: true,
                url: `https://${cdn.hostname}/${appName}/streams/${antmediaWebhookData.id}/${antmediaWebhookData.id}.mpd`,
                hlsUrl: `https://${cdn.hostname}/${appName}/streams/${antmediaWebhookData.id}_adaptive.m3u8`,
                preview: `https://${cdn.hostname}/${appName}/previews/${antmediaWebhookData.id}.png`,
              };
              break;

            default:
              update = {
                isLive: true,
                url: `https://${cdn.hostname}/${appName}/streams/${antmediaWebhookData.id}.m3u8`,
              };
              break;
          }
          status = 'Online';
          color = '#00FF00';
          break;

        case ANTMEDIA_WEBHOOK_ACTION.LIVE_STREAM_ENDED:
          switch (appName) {
            case ANTMEDIA_APP_NAME.DUGOUT:
            case ANTMEDIA_APP_NAME.LINEAR:
              if (isChannel.status === STATUS.ACTIVE) {
                await timer(10000);
                const antmediaChannel: any = await this.getChannel(appName, antmediaWebhookData.id);
                if (antmediaChannel.status === 'finished') {
                  await this.updateChannelStatus(appName, antmediaWebhookData.id, { status: 'start' });
                }
              } else {
                await this.updateChannelStatus(appName, antmediaWebhookData.id, { status: 'stop' });
                update = { isLive: false };
              }
              break;

            case ANTMEDIA_APP_NAME.YOUTUBE:
              if (isChannel.status === STATUS.ACTIVE) {
                await this.ffmpegRunnerService.deleteSession(isChannel.streamKey);
                await timer(10000);
                await this.ffmpegRunnerService.createSession(
                  isChannel.streamKey,
                  isChannel.sourceUrl,
                  CHANNEL_SOURCE_TYPE.YOUTUBE,
                  isChannel.youtubeFormat,
                );
              } else {
                update = { isLive: false };
              }
              break;

            case ANTMEDIA_APP_NAME.HLSFW:
              if (isChannel.status === STATUS.ACTIVE) {
                await this.ffmpegRunnerService.deleteSession(isChannel.streamKey);
                await timer(10000);
                await this.ffmpegRunnerService.createSession(
                  isChannel.streamKey,
                  isChannel.sourceUrl,
                  CHANNEL_SOURCE_TYPE.HLSFW,
                );
              } else {
                update = { isLive: false };
              }
              break;

            default:
              update = { isLive: false };
              break;
          }
          status = 'Offline';
          color = '#FF0000';
          break;

        case ANTMEDIA_WEBHOOK_ACTION.PLAY_START:
        case ANTMEDIA_WEBHOOK_ACTION.PLAY_STOP:
          return;

        case ANTMEDIA_WEBHOOK_ACTION.VOD_READY:
        case ANTMEDIA_WEBHOOK_ACTION.ENDPOINT_FAILED:
        case ANTMEDIA_WEBHOOK_ACTION.PUBLISH_TIMEOUT_ERROR:
        case ANTMEDIA_WEBHOOK_ACTION.ENCODER_NOT_OPENED_ERROR:
        default:
          break;
      }
      let boltId = '';
      let name = '';
      let product = '';
      if (isChannel) {
        const channel = await this.channel.findOneAndUpdate({ streamKey: antmediaWebhookData.id }, update);
        boltId = channel.channelId;
        name = channel.title;
        product = 'Live Channel';
      } else {
        const streamProfile = await this.streamProfile.findOneAndUpdate({ streamKey: antmediaWebhookData.id }, update);
        const user = await this.liveStreamService.handleUserLiveStream(
          streamProfile.user?.toString(),
          !!update?.isLive,
        );

        boltId = user.username;
        name = `${user.firstName} ${user.lastName}`;
        product = 'Streamer';
      }
      if (
        (appName === ANTMEDIA_APP_NAME.LINEAR || appName === ANTMEDIA_APP_NAME.DUGOUT) &&
        ((antmediaWebhookData.action === ANTMEDIA_WEBHOOK_ACTION.LIVE_STREAM_ENDED &&
          isChannel.status === STATUS.ACTIVE) ||
          (antmediaWebhookData.action === ANTMEDIA_WEBHOOK_ACTION.LIVE_STREAM_STARTED && isChannel.isLive))
      ) {
        // Do nothing
      } else {
        getSocketConnection().sendEvent('notification', EVENT_TYPE.STREAM, {
          channelId: antmediaWebhookData.id,
          ...update,
        });
        if (status.trim().length > 0) {
          const message = `${product} Update: *<${BOLT_APPS.BOLT_TV_WEBAPP}/${boltId}|${name}>* went ${status}!`;
          await this.slackService.sendWebhookMessage(SLACK_CONFIG.BOLT_LIVE_CHANNEL_SUPPORT, message, color);
        }
      }
      return;
    } catch (error) {
      throw error;
    }
  }

  private async getCDN(origin: string) {
    const cdn = await this.cdn.findOne({ origin });
    return cdn;
  }
}
