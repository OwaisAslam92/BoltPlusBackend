import * as mongoose from 'mongoose';

import { PollAnswer } from '../interfaces';

const schema = new mongoose.Schema(
  {
    poll: { type: mongoose.Schema.Types.ObjectId, refPath: 'poll' },
    order: Number,
    text: String,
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

schema.virtual('votes', {
  ref: 'poll_vote',
  localField: '_id',
  foreignField: 'pollAnswer',
  count: true,
});

schema
  .virtual('voted', {
    ref: 'poll_vote',
    localField: '_id',
    foreignField: 'pollAnswer',
  })
  .get((obj) => obj && obj.length > 0);

schema.set('timestamps', true);
schema.index({ poll: 1, order: 1 });

const pollAnswerModel = mongoose.model<PollAnswer & mongoose.Document>('poll_answer', schema);

export default pollAnswerModel;
