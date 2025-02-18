import * as mongoose from 'mongoose';

import { PollVote } from '../interfaces';

const schema = new mongoose.Schema(
  {
    pollQuestion: { type: mongoose.Schema.Types.ObjectId, refPath: 'poll_question' },
    pollAnswer: { type: mongoose.Schema.Types.ObjectId, refPath: 'poll_answer' },
    user: { type: mongoose.Schema.Types.ObjectId, refPath: 'user' },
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

schema.virtual('userInfo', {
  ref: 'user',
  localField: 'user',
  foreignField: '_id',
  justOne: true,
});

schema.set('timestamps', true);
schema.index({ pollQuestion: 1, pollAnswer: 1, user: 1 });

const pollVoteModel = mongoose.model<PollVote & mongoose.Document>('poll_vote', schema);

export default pollVoteModel;
