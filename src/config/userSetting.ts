import { UserSetting } from '_app/interfaces';

export enum EMAIL_SETTING {
  STREAMING_LIVE = 'emailStreamingLive',
  FEED_POST = 'emailFeedPost',
  FEED_COMMENT = 'emailFeedComment',
  FEED_TAGS = 'emailFeedTags',
}

export const DEFAULT_USER_SETTING: UserSetting = {
  [EMAIL_SETTING.STREAMING_LIVE]: true,
  [EMAIL_SETTING.FEED_POST]: true,
  [EMAIL_SETTING.FEED_COMMENT]: true,
  [EMAIL_SETTING.FEED_TAGS]: true,
};
