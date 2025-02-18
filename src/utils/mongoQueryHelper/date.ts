import { DateRangeType } from '_app/enums';

export const MongoDateGroupFormat: { [key in DateRangeType]: string } = {
  [DateRangeType.hour]: '%Y-%m-%dT%H:%M',
  [DateRangeType.day]: '%Y-%m-%dT%H',
  [DateRangeType.month]: '%Y-%m-%d',
  [DateRangeType.year]: '%Y-%m',
};
