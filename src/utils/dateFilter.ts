import * as moment from 'moment';
import { AnyObject } from 'mongoose';

import { BaseTimeRangeDto } from '_app/dtos';

export const getDateRangeFilterFromQuery = (query: BaseTimeRangeDto): AnyObject => {
  const startDate = moment(Number(query?.startDate)).toDate() || undefined;
  const endDate = moment(Number(query?.endDate)).toDate() || undefined;
  return query?.startDate && query?.endDate
    ? { createdAt: { $gte: startDate, $lte: endDate } }
    : query?.startDate
    ? { createdAt: { $gte: startDate } }
    : query?.endDate
    ? { createdAt: { $lte: endDate } }
    : {};
};

export const getPreviousDateRangeFilterFromQuery = (query: BaseTimeRangeDto): AnyObject => {
  const endDate = moment(Number(query?.startDate) - 1).toDate() || undefined;
  const startDate =
    moment(Number(query?.startDate) - (Number(query?.endDate) - Number(query?.startDate))).toDate() || undefined;
  return query?.startDate && query?.endDate
    ? { createdAt: { $gte: startDate, $lte: endDate } }
    : query?.startDate
    ? { createdAt: { $gte: startDate } }
    : query?.endDate
    ? { createdAt: { $lte: endDate } }
    : {};
};
