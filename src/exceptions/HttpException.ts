import { ErrorCode } from '_app/enums';

class HttpException extends Error {
  public status: number;
  public message: string;
  public errorCode: string;
  constructor(status: number, message: string, errorCode?: ErrorCode) {
    super(message);
    this.status = status;
    this.message = message;
    this.errorCode = errorCode;
  }
}

export default HttpException;
