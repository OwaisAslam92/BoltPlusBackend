import { SlackWebhook } from '_app/interfaces';

import { Env } from '.';

export const BOLT_LIVE_CHANNEL_SUPPORT = {
  dev: 'C04BX6A07PF',
  testing: 'C04BX6A07PF',
  staging: 'C04BX6A07PF',
  prod: 'C012XTYLYCR',
}[Env.APP_ENV];

export const BOLT_STATUS_REPORT = {
  dev: 'SLACK_REPORT',
  testing: 'SLACK_REPORT',
  staging: 'SLACK_REPORT',
  prod: 'SLACK_REPORT',
}[Env.APP_ENV];

export const BOLT_FLAG_REPORT = {
  dev: 'FLAG_REPORT',
  testing: 'FLAG_REPORT',
  staging: 'FLAG_REPORT',
  prod: 'FLAG_REPORT',
}[Env.APP_ENV];

export const WEBHOOK_URL: SlackWebhook = {
  C012XTYLYCR: 'https://hooks.slack.com/services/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',
  C04BX6A07PF: 'https://hooks.slack.com/services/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',
  SLACK_REPORT: 'https://hooks.slack.com/services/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', // #dev-feed channel
  FLAG_REPORT: 'https://hooks.slack.com/services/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', // #boltplus-flag-report
};
