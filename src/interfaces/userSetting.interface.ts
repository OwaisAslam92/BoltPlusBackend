export interface UserSetting {
  _id?: string;
  emailStreamingLive: boolean;
  emailFeedPost: boolean;
  emailFeedComment: boolean;
  emailFeedTags: boolean;
  createdAt?: string;
  updatedAt?: string;
}
