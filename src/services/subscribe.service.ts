import subscribeModel from '_app/models/subscribe.model';

export class SubscribeService {
  public subscribe = subscribeModel;

  static _sharedInstance: SubscribeService = null;

  static getInstance() {
    if (!SubscribeService._sharedInstance) {
      SubscribeService._sharedInstance = new SubscribeService();
    }
    return SubscribeService._sharedInstance;
  }

  public async createSubscriber(email: string) {
    const subscribe = await this.subscribe.create({ email: email });
    return subscribe;
  }
}
