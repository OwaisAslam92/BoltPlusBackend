import axios from 'axios';

import { BOLT_APPS, Env, SLACK_CONFIG } from '_app/config';
import { BOLT_FLAG_REPORT, BOLT_STATUS_REPORT } from '_app/config/slack';
import { REPORT_TYPE } from '_app/enums';
import { BoltLogger } from '_app/utils';

import { ReportService } from './report.service';
import { UserService } from './user.service';

export class SlackService {
  static _sharedInstance: SlackService = null;
  private logger = BoltLogger.getNamedLogger('slack-service');

  static getInstance() {
    if (!SlackService._sharedInstance) {
      SlackService._sharedInstance = new SlackService();
    }
    return SlackService._sharedInstance;
  }

  public async sendWebhookMessage(slackChannelId: string, text: string, color: string) {
    const url = SLACK_CONFIG.WEBHOOK_URL[slackChannelId];
    const body = {
      username: 'alert-bot',
      attachments: [
        {
          mrkdwn_in: ['text'],
          color,
          text,
        },
      ],
      icon_emoji: ':ghost:',
    };
    const { data } = await axios.post(url, body);
    return data;
  }

  public async sendServerRestartMessage() {
    if (!(Env.IS_PROD || Env.IS_STAGING) || !Env.RESTART_REPORT) {
      return;
    }
    try {
      const url = SLACK_CONFIG.WEBHOOK_URL[BOLT_STATUS_REPORT];
      const body = {
        username: `Bolt+ Backend - ${Env.APP_ENV?.toUpperCase()}`,
        attachments: [
          {
            mrkdwn_in: ['text'],
            color: 'green',
            text: 'Server restarted successfully. please ignore you’ve deployed the changes.:thinking_face:',
          },
        ],
        icon_emoji: ':bolt-icon:',
      };
      await axios.post(url, body);
    } catch (error) {}
  }

  public async sendDailyStreamingReport() {
    if (!(Env.IS_PROD || Env.IS_STAGING)) {
      return;
    }
    try {
      const { data, newStreamers, total } = await UserService.getInstance().getDailyLiveStreamingReport(1);
      if (!data?.length) {
        return;
      }
      const url = SLACK_CONFIG.WEBHOOK_URL[SLACK_CONFIG.BOLT_LIVE_CHANNEL_SUPPORT];
      const attachments: any = data?.map((item) => ({
        mrkdwn_in: ['text'],
        color: 'green',
        text: `${BOLT_APPS.BOLT_TV_WEBAPP}/${item.username}     Daily: *${item.formattedDuration}*    Total: *${
          item.totalDuration
        }*    ${item.newStreamer ? ':zap:' : ''}`,
      }));
      const body = {
        username: `Bolt+ LiveStream DailyBot`,
        text: `Daily Total: *${total}*    New Streamers: *${newStreamers}*     Unique Streamers: *${data.length}*`,
        attachments,
        icon_emoji: ':bolt-icon:',
      };
      await axios.post(url, body);
      return { totalReport: data?.length };
    } catch (error) {
      this.logger.error(error);
      return;
    }
  }

  public async sendWeeklyStreamingReport() {
    if (!(Env.IS_PROD || Env.IS_STAGING)) {
      return;
    }
    try {
      const { data, newStreamers, total } = await UserService.getInstance().getDailyLiveStreamingReport(7);
      if (!data?.length) {
        return;
      }
      const url = SLACK_CONFIG.WEBHOOK_URL[SLACK_CONFIG.BOLT_LIVE_CHANNEL_SUPPORT];
      const attachments: any = data?.map((item) => ({
        mrkdwn_in: ['text'],
        color: 'green',
        text: `${BOLT_APPS.BOLT_TV_WEBAPP}/${item.username}     Weekly: *${item.formattedDuration}*    Total: *${
          item.totalDuration
        }*    ${item.newStreamer ? ':zap:' : ''}`,
      }));
      const body = {
        username: `Bolt+ LiveStream WeeklyBot`,
        text: `Weekly Total: *${total}*    New Streamers: *${newStreamers}*     Unique Streamers: *${data.length}*`,
        attachments,
        icon_emoji: ':bolt-icon:',
      };
      await axios.post(url, body);
      return { totalReport: data?.length };
    } catch (error) {
      this.logger.error(error);
      return;
    }
  }

  public async sendFlagReport(reportId: string) {
    try {
      const report = await ReportService.getInstance().getReportDetail(reportId);
      const url = SLACK_CONFIG.WEBHOOK_URL[BOLT_FLAG_REPORT];
      let title = '';
      if (report?.entityType === REPORT_TYPE.USER) {
        title = `*<${BOLT_APPS.BOLT_TV_WEBAPP}/${(report?.reporter as any)?.username}|${
          (report?.reporter as any)?.username
        }>* reported the user - *<${BOLT_APPS.BOLT_TV_WEBAPP}/${(report?.entityId as any)?.username}|${
          (report?.entityId as any)?.username
        }>* as a reason - *${report?.reason?.toUpperCase()}*`;
      } else if (report?.entityType === REPORT_TYPE.STREAM_FEED) {
        title = `*<${BOLT_APPS.BOLT_TV_WEBAPP}/${(report?.reporter as any)?.username}|${
          (report?.reporter as any)?.username
        }>* reported the feed post - *<${BOLT_APPS.BOLT_TV_WEBAPP}/feed/${(report?.entityId as any)?.id}|${
          (report?.entityId as any)?.id
        }>* as a reason - *${report?.reason?.toUpperCase()}*`;
      }

      title = `${title}\nDescription: ${report?.content || 'No comment'}`;

      const body = {
        username: `Bolt+ Flag Report - [${Env.APP_ENV?.toUpperCase()}]`,
        attachments: [
          {
            mrkdwn_in: ['text'],
            color: 'red',
            text: title,
          },
        ],
        icon_emoji: ':red_circle:',
      };
      await axios.post(url, body);
    } catch (error) {}
  }
}
