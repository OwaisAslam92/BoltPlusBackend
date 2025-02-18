import axios from 'axios';
import { XMLParser } from 'fast-xml-parser';

import { BaseService } from '_app/interfaces/baseService.interface';

export class XmlService extends BaseService {
  static _sharedInstance: XmlService = null;
  private parser = new XMLParser({ ignoreAttributes: false, parseAttributeValue: true, attributeNamePrefix: '' });

  constructor() {
    super('xml-service');
  }

  public static get Instance() {
    if (!XmlService._sharedInstance) {
      XmlService._sharedInstance = new XmlService();
    }
    return XmlService._sharedInstance;
  }

  public async getJsonFromBloombergXML(url: string) {
    try {
      const { data } = await axios.get(url);
      const jsonData = this.parser.parse(data as any);
      return jsonData?.rss;
    } catch (error) {
      return null;
    }
  }
}
