import axios from 'axios';

export class CurrencyService {
  private BASE_CURRENCY_URL = 'https://api.currencyapi.com/v2/latest?apikey=PEobt3yGiWDjTJbYsRP4OEROylHy1RGbrFQa5sA5';

  static _sharedInstance: CurrencyService = null;

  static getInstance() {
    if (!CurrencyService._sharedInstance) {
      CurrencyService._sharedInstance = new CurrencyService();
    }
    return CurrencyService._sharedInstance;
  }

  public async getFreeCurrencies() {
    const { data } = await axios.get(`${this.BASE_CURRENCY_URL}`);
    return data;
  }
}
