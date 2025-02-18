import * as mongoose from 'mongoose';

import { PollEntityType, PollTime } from '_app/enums';

import { PollQuestion } from '../interfaces';

const schema = new mongoose.Schema(
  {
    creator: { type: mongoose.Schema.Types.ObjectId, ref: 'user' },
    entityId: { type: mongoose.Schema.Types.ObjectId, refPath: 'entityType' },
    entityType: { type: String, enum: PollEntityType },
    time: { type: String, enum: PollTime },
    active: { type: Boolean, default: false },
    text: String,
    draftContent: String,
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
  },
);

schema.virtual('answers', {
  ref: 'poll_answer',
  localField: '_id',
  foreignField: 'poll',
});

schema.virtual('voteInfo', {
  ref: 'poll_vote',
  localField: '_id',
  foreignField: 'pollQuestion',
});

schema.set('timestamps', true);
schema.index({ type: 1, entityId: 1, entityType: 1, creator: 1 });

const pollQuestionModel = mongoose.model<PollQuestion & mongoose.Document>('poll_question', schema);

export default pollQuestionModel;
