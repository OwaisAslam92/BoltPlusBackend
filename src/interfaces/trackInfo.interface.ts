export interface TrackInfo {
  product?: string;
  platform?: string;
  version?: string;
  device?: string;
  session?: string;
  endpoint?: string;
  method?: string;
  payload?: any;
  ipAddress?: string;
  host?: string;
  userAgent?: string;
  origin?: string;
  referer?: string;
  metadata: object;
}
