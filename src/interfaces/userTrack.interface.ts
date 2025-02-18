export interface UserTrack {
  _id?: string;
  object: string;
  device: string;
  metadata: any;
  product: string;
  session: string;
  createdAt?: string;
}

export interface DeviceIpData {
  ip: string;
  companyName: string;
  companyType: string;
  countryName: string;
  countryCode: string;
  continentName: string;
  cityName: string;
  browserName: string;
  browserType: string;
  browserVersion: string;
  deviceBrand: string;
  deviceName: string;
  deviceType: string;
  osName: string;
  osType: string;
  osVersion: string;
  language: string;
}

export interface ipRegistry {
  ip: string;
  type: string;
  hostname: string;
  carrier: {
    name: string | null;
    mcc: string | null;
    mnc: string | null;
  };
  company: {
    domain: string | null;
    name: string | null;
    type: string | null;
  };
  connection: {
    asn: number | null;
    domain: string | null;
    organization: string | null;
    route: string | null;
    type: string | null;
  };
  currency: {
    code: string;
    name: string;
    name_native: string;
    plural: string;
    plural_native: string;
    symbol: string;
    symbol_native: string;
    format: {
      negative: {
        prefix: string;
        suffix: string;
      };
      postive: {
        prefix: string;
        suffix: string;
      };
    };
  };
  location: {
    continent: {
      code: string;
      name: string;
    };
    country: {
      area: number;
      borders: any[];
      calling_code: string;
      capital: string;
      code: string;
      name: string;
      population: number;
      population_density: number;
      flag: {
        emoji: string;
        emoji_unicode: string;
        emojitwo: string;
        noto: string;
        twemoji: string;
        wikimedia: string;
      };
      languages: {
        code: string;
        name: string;
        native: string;
      }[];
      tld: string;
    };
    region: {
      code: string | null;
      name: string | null;
    };
    city: string;
    postal: string;
    latitude: number;
    longitude: number;
    language: {
      code: string;
      name: string;
      native: string;
    };
    in_eu: boolean;
  };
  security: {
    is_abuser: boolean;
    is_attacker: boolean;
    is_bogon: boolean;
    is_cloud_provider: boolean;
    is_proxy: boolean;
    is_relay: boolean;
    is_tor: boolean;
    is_tor_exit: boolean;
    is_anonymous: boolean;
    is_threat: boolean;
  };
  time_zone: {
    id: string;
    abbreviation: string;
    current_time: string;
    name: string;
    offset: number;
    in_daylight_saving: boolean;
  };
  user_agent: {
    header: string;
    name: string;
    type: string;
    version: string;
    version_major: string;
    device: {
      brand: string;
      name: string;
      type: string;
    };
    engine: {
      name: string;
      type: string;
      version: string;
      version_major: string;
    };
    os: {
      name: string;
      type: string;
      version: string | null | number;
    };
  };
}
