import mongoose from 'mongoose';

import { DateRangeType } from '_app/enums';

import { MongoDateGroupFormat } from './date';

export const GROUP_BY_DATE_COUNT = (dateUnit: DateRangeType, timezone?: string): mongoose.PipelineStage.Group => ({
  $group: {
    _id: {
      $dateToString: {
        format: MongoDateGroupFormat[dateUnit],
        date: '$createdAt',
        timezone: timezone || 'Europe/London',
      },
    },
    count: { $sum: 1 },
  },
});

export const INCREASED_COUNT_SET: mongoose.PipelineStage.SetWindowFields = {
  $setWindowFields: {
    sortBy: { _id: 1 },
    output: {
      count: {
        $sum: '$count',
        window: { documents: ['unbounded', 'current'] },
      },
    },
  },
};
