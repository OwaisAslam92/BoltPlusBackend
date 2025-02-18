import { NotificationType } from '_app/enums';
import { Channel, Notification, User } from '_app/interfaces';

export const mapNotificationMessages = (items: Notification[]) => {
  return items.map((item) => {
    const sender = item.sender as User;
    item.sender = {
      fullName: sender?.fullName,
      photoUrl: sender?.photoUrl,
      id: sender?.id,
      username: sender?.username,
    };
    delete item.sent;
    switch (item.type as NotificationType) {
      case NotificationType.USER_FOLLOW: {
        item.message = `${sender?.fullName} followed you.`;
        item.formattedMessage = `<strong>${sender?.fullName}</strong> followed you.`;
        item.entity = { id: item.entity?.id };
        break;
      }
      case NotificationType.STREAM_FEED_MENTION: {
        item.message = `${sender?.fullName} mentioned you on the post.`;
        item.formattedMessage = `<strong>${sender?.fullName}</strong> mentioned you on the post.${
          item.entity?.text ? ` <em>"${item.entity?.text?.slice(0, 20)}..."</em>` : ''
        }`;
        item.entity = { id: item.entity?.id };
        break;
      }
      case NotificationType.STREAM_FEED_COMMENT_MENTION: {
        item.message = `${sender?.fullName} mentioned you on the post comment.`;
        item.formattedMessage = `<strong>${sender?.fullName}</strong> mentioned you on the post comment.${
          item.entity?.text ? ` <em>"${item.entity?.text?.slice(0, 20)}..."</em>` : ''
        }`;
        item.entity = { id: item.entity?.id };
        item.parentEntity = { id: item.parentEntity?.id };
        break;
      }
      case NotificationType.STREAM_FEED_COMMENT: {
        item.message = `${sender?.fullName} commented on your post.`;
        item.formattedMessage = `<strong>${sender?.fullName}</strong> commented on your post.${
          item.entity?.text ? ` <em>"${item.entity?.text?.slice(0, 20)}..."</em>` : ''
        }`;
        item.entity = { id: item.entity?.id };
        item.parentEntity = { id: item.parentEntity?.id };
        break;
      }
      case NotificationType.STREAM_FEED_REACTION: {
        item.message = `${sender?.fullName} reacted your post.`;
        item.formattedMessage = `<strong>${sender?.fullName}</strong> reacted on your post.${
          item.parentEntity?.text ? ` <em>"${item.parentEntity?.text?.slice(0, 20)}..."</em>` : ''
        }`;
        item.parentEntity = { id: item.parentEntity?.id };
        break;
      }
      case NotificationType.STREAM_FEED_COMMENT_REACTION: {
        item.message = `${sender?.fullName} reacted your comment.`;
        item.formattedMessage = `<strong>${sender?.fullName}</strong> reacted on your comment.${
          item.parentEntity?.text ? ` <em>"${item.parentEntity?.text?.slice(0, 20)}..."</em>` : ''
        }`;
        item.parentEntity = { id: item.parentEntity?.feed };
        break;
      }
      case NotificationType.STREAM_LIVE: {
        item.message = `${sender?.fullName} is Live.`;
        item.formattedMessage = `<strong>${sender?.fullName}</strong> is Live.`;
        item.entity = { id: item.entity?.id };
        break;
      }
      case NotificationType.CHANNEL_LIVE: {
        const channel = (sender as any) as Channel;
        item.sender = {
          id: channel?._id,
          name: channel?.title,
          photoUrl: channel?.coverImage,
        };
        item.message = `${channel?.title} is Live.`;
        item.formattedMessage = `<strong>${channel?.title}</strong> is Live.`;
        item.entity = { id: item.entity?.id };
        break;
      }
      default:
        break;
    }
    return item;
  });
};
