import { ErrorCode } from '_app/enums';

export interface BoltError {
  message: string;
  errorCode?: ErrorCode;
  status?: number;
  [key: string]: string | number;
}
