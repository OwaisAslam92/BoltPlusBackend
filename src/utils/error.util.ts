import { ErrorCode } from '_app/enums';
import { BoltError } from '_app/interfaces';

export const mapError = (error: any, errorCode?: ErrorCode): BoltError => {
  if (error.response && error.response.data) {
    return {
      ...error.response.data,
      message: error.response.data.message || error.response.data.error,
      errorCode: error?.response?.data?.errorCode || errorCode,
    };
  }
  if (error.message) {
    return { message: error.message, status: null, errorCode };
  }
  return { message: 'Unknown Error.', status: null, errorCode };
};
