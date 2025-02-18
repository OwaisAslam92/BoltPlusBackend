import { EntityType, NotificationType, NotifierType } from '_app/enums';

export interface Notification {
  id: string;
  type: NotificationType;
  entityType?: EntityType;
  entity?: any;
  parentEntityType?: EntityType;
  parentEntity?: any;
  receiverType: NotifierType;
  receiver: string;
  senderType: NotifierType;
  sender: any;
  read: boolean;
  message?: string;
  formattedMessage?: string;
  sent: boolean;
  archived: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}
