import * as mongoose from 'mongoose';

import { EntityType, NotificationType, NotifierType } from '_app/enums';

import { Notification } from '../interfaces';

const notificationSchema = new mongoose.Schema(
  {
    type: { type: String, enum: NotificationType },
    entityType: { type: String, enum: EntityType },
    entity: { type: mongoose.Schema.Types.ObjectId, refPath: 'entityType' },
    parentEntityType: { type: String, enum: EntityType },
    parentEntity: { type: mongoose.Schema.Types.ObjectId, refPath: 'parentEntityType' },
    receiverType: { type: mongoose.Schema.Types.String, enum: NotifierType },
    receiver: { type: mongoose.Schema.Types.ObjectId, refPath: 'receiverType' },
    senderType: { type: mongoose.Schema.Types.String, enum: NotifierType },
    sender: { type: mongoose.Schema.Types.ObjectId, refPath: 'senderType' },
    read: Boolean,
    message: String,
    sent: Boolean,
    archived: Boolean,
    createdAt: Date,
    updatedAt: Date,
  },
  {
    toJSON: {
      virtuals: true,
      getters: true,
      versionKey: false,
      transform: function (doc: any, ret: any) {
        delete ret._id;
      },
    },
    autoIndex: true,
  },
);

notificationSchema.set('timestamps', true);

notificationSchema.index({
  entity: 1,
  parentEntity: 1,
  receiver: 1,
  read: 1,
  archived: 1,
  sent: 1,
});

const notificationModel = mongoose.model<Notification & mongoose.Document>('notification', notificationSchema);

export default notificationModel;
