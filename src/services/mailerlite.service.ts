import axios, { AxiosInstance } from 'axios';

import { Env } from '_app/config';
import { MAILERLITE_GROUPS } from '_app/enums';
import { User } from '_app/interfaces';

export class MailerLiteService {
  static _sharedInstance: MailerLiteService = null;
  private mailerClient: AxiosInstance;

  constructor() {
    this.mailerClient = axios.create({
      baseURL: 'https://api.mailerlite.com/api/v2',
      headers: { 'X-MailerLite-ApiKey': Env.MAILER_LITE_API_KEY },
    });
  }

  static getInstance() {
    if (!MailerLiteService._sharedInstance) {
      MailerLiteService._sharedInstance = new MailerLiteService();
    }
    return MailerLiteService._sharedInstance;
  }

  public async addSubscriberToMailerLite(user: User) {
    if (Env.IS_TESTING) {
      return;
    }
    try {
      // this will send welcome to boltplus signup email automatically by mailerlite automation
      const { data } = await this.mailerClient.post(`/groups/${MAILERLITE_GROUPS.BOLTPLUS_USERS}/subscribers`, {
        email: user.email,
        name: user.fullName,
        type: 'active',
      });
      return data;
    } catch (error) {
      return { success: false };
    }
  }
}
