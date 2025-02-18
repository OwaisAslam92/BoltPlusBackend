import { Request } from 'express';
import * as geoip from 'geoip-lite';
import { getClientIp } from 'request-ip';

import { Env } from '_app/config';

enum HostAddress {
  LOCALHOST = '127.0.0.1',
}

export class GeoIpService {
  static _sharedInstance: GeoIpService = null;

  static getInstance() {
    if (!GeoIpService._sharedInstance) {
      GeoIpService._sharedInstance = new GeoIpService();
    }
    return GeoIpService._sharedInstance;
  }

  public geoipByRequest(request: Request) {
    const ips = getClientIp(request)?.split(':');
    const ipV4 = ips?.[ips?.length - 1];

    if (!ipV4) {
      return null;
    }
    if (ipV4 == HostAddress.LOCALHOST) {
      return { country: ipV4 };
    }

    return geoip.lookup(ipV4);
  }

  public isGeoBlocked(request: Request, data: any) {
    if (Env.IS_DEV) {
      return false;
    }

    if (!data || !data.availableCountries || !data.restrictedCountries) {
      return true;
    }

    const geoInfo = this.geoipByRequest(request);

    if (Env.IS_STAGING && geoInfo?.country == HostAddress.LOCALHOST) {
      return false;
    }
    if (!geoInfo || !geoInfo.country) {
      return true;
    }
    const country = new RegExp(geoInfo.country, 'gi');

    return (
      data.restrictedCountries.some((item: string) => country.test(item)) ||
      !data.availableCountries.some((item: string) => country.test(item))
    );
  }
}
