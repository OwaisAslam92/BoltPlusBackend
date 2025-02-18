import { REPORT_TYPE } from '_app/enums';

export interface Report {
  reporter: string;
  reason: string; // could be enum like "spam", "nudity", "violence", "other"
  entityType?: REPORT_TYPE;
  entityId?: string; // mongoId based REPORT_TYPE
  content?: string; // user custom text input
  processed?: boolean; // for the admin panel filter
  createdAt?: Date;
  updatedAt?: Date;
}
