import { HttpException } from '_app/exceptions';
import { BoltLogger, Validator } from '_app/utils';

const createBrowserless = require('browserless');
const getHTML = require('html-get');

const metascraper = require('metascraper')([
  require('metascraper-image')(),
  require('metascraper-video')(),
  require('metascraper-logo')(),
  require('metascraper-title')(),
  require('metascraper-media-provider')(),
  require('metascraper-logo-favicon')(),
  require('metascraper-description')(),
  require('metascraper-iframe')(),
  require('metascraper-url')(),
]);

export class ScrapingService {
  static _sharedInstance: ScrapingService = null;
  private logger = BoltLogger.getNamedLogger('scraping-service');

  static getInstance() {
    if (!ScrapingService._sharedInstance) {
      ScrapingService._sharedInstance = new ScrapingService();
    }
    return ScrapingService._sharedInstance;
  }

  public async scrapeUrl(originUrl: string) {
    if (!Validator.isValidUrl(originUrl)) {
      throw new HttpException(404, 'Invalid url');
    }

    const browserlessFactory = createBrowserless();
    const browserContext = await browserlessFactory.createContext();
    const getBrowserless = () => browserContext;
    let metadata;
    try {
      const data = await getHTML(originUrl, { getBrowserless });
      metadata = await metascraper({ html: data?.html, url: data?.url });
    } catch (error) {
      this.logger.error(error);
      throw error;
    } finally {
      await browserContext.destroyContext();
      await browserlessFactory.close();
      return metadata;
    }
  }
}
