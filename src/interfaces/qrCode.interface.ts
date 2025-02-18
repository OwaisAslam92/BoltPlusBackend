export interface QrCode {
  _id: string;
  type: string;
  content: string;
  code: string;
  status: string;
  expiresAt: Date;
}
