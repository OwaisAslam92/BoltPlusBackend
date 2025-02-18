import Stripe from 'stripe';

import { BOLT_APPS, Env, STRIPE_CONGIF } from '_app/config';
import { StripeOrderDto, StripeWebhookDto } from '_app/dtos';
import {
  CURRENCY_TYPE,
  EVENT_TYPE,
  PAYMENT_METHOD,
  RECEIVER_TYPE,
  STRIPE_TRANSACTION_STATUS,
  TRANSACTION_STATUS,
} from '_app/enums';
import { User } from '_app/interfaces';
import {
  boltTransactionModel,
  channelModel,
  nftProfileModel,
  stripeAccountModel,
  stripeTransactionModel,
  stripeWebhookModel,
  userModel,
} from '_app/models';
import { getSocketClients, getSocketConnection } from '_app/socket';
import { SocketNotifier, timer } from '_app/utils';

import { UserService } from './user.service';

export class StripeService {
  public stripeTransaction = stripeTransactionModel;
  public boltTransaction = boltTransactionModel;
  public stripeWebhook = stripeWebhookModel;
  public stripeAccount = stripeAccountModel;
  public user = userModel;
  public channel = channelModel;
  public nft = nftProfileModel;

  public userService = new UserService();
  public stripe = new Stripe(Env.STRIPE_API_KEY, {
    apiVersion: '2022-11-15',
  });

  static _sharedInstance: StripeService = null;

  static getInstance() {
    if (!StripeService._sharedInstance) {
      StripeService._sharedInstance = new StripeService();
    }

    return StripeService._sharedInstance;
  }

  public async createPaymentIntent(stripeOrderData: StripeOrderDto, sender: User) {
    const paymentIntent = await this.stripe.paymentIntents.create({
      amount: stripeOrderData.amount * 100,
      currency: stripeOrderData.currency,
      metadata: {
        sender: sender._id,
        receiver: stripeOrderData.receiver,
        receiverType: stripeOrderData.receiverType,
        directTo: stripeOrderData.directTo,
        directToType: stripeOrderData.directToType,
      },
    });
    const stripeTransaction = await this.stripeTransaction.create({
      payId: paymentIntent.id,
      status: STRIPE_TRANSACTION_STATUS.INITIALIZED,
    });
    await this.boltTransaction.create({
      bolt: stripeOrderData.amount,
      amount: stripeOrderData.amount * ((100 - BOLT_APPS.BOLT_FEE) / 100),
      fee: stripeOrderData.amount * (BOLT_APPS.BOLT_FEE / 100),
      currencyType: CURRENCY_TYPE.FIAT,
      currency: stripeOrderData.currency,
      sender: sender._id,
      receiver: stripeOrderData.receiver,
      receiverType: stripeOrderData.receiverType,
      directTo: stripeOrderData.directTo,
      directToType: stripeOrderData.directToType,
      paymentMethod: PAYMENT_METHOD.STRIPE,
      transaction: stripeTransaction._id,
    });
    return { client_secret: paymentIntent.client_secret };
  }

  public async updateStatus(stripeWebhookData: StripeWebhookDto, headers: any) {
    const eventId = stripeWebhookData.id;
    delete stripeWebhookData.id;
    await this.stripeWebhook.create({ ...stripeWebhookData, eventId, headers });
    const { object }: any = stripeWebhookData.data;
    const stripeTransaction = await this.stripeTransaction.findOneAndUpdate(
      { payId: object.id },
      { status: object.status },
    );
    switch (stripeWebhookData.type) {
      case STRIPE_CONGIF.WEBHOOK_EVENT.PAYMENT_INTENT.SUCCEEDED:
        await timer(5000);
        const boltTransaction = await this.boltTransaction.findOneAndUpdate(
          { transaction: stripeTransaction._id },
          { status: TRANSACTION_STATUS.SUCCEEDED },
        );

        // Check the receiver is on live streaming or not and send transaction event update
        const liveSocketClient = getSocketClients().get(boltTransaction.receiver?.toString());
        if (liveSocketClient) {
          const socketBody = await boltTransaction.populate({
            path: 'sender',
            select: 'username photoUrl id fullName',
          });
          SocketNotifier.notifyTransactionEvent(liveSocketClient, socketBody?.toJSON());
        }

        const sender = await this.userService.getUserById(boltTransaction.sender);
        const message = `${sender.username} sent ${boltTransaction.bolt} Bolts`;
        let eventName = '';
        switch (boltTransaction.receiverType) {
          case 'channel':
            eventName = `channel/${boltTransaction.receiver}`;
            break;
          case 'nft_profile':
            eventName = `nft/${boltTransaction.receiver}`;
            break;
          case 'user':
            eventName = `stream/${boltTransaction.receiver}`;
            break;
        }
        getSocketConnection().sendEvent(eventName, EVENT_TYPE.MESSAGE, {
          message: message,
          type: EVENT_TYPE.TIP,
          sender,
          receiver: boltTransaction.receiver,
          item: EVENT_TYPE.TIP,
          amount: boltTransaction.bolt,
        });
        break;

      case STRIPE_CONGIF.WEBHOOK_EVENT.PAYMENT_INTENT.CANCELLED:
      case STRIPE_CONGIF.WEBHOOK_EVENT.PAYMENT_INTENT.PAYMENT_FAILED:
      case STRIPE_CONGIF.WEBHOOK_EVENT.PAYMENT_INTENT.REQUIRES_ACTION:
        await this.boltTransaction.findOneAndUpdate(
          { transaction: stripeTransaction._id },
          { status: TRANSACTION_STATUS.FAILED },
        );
        break;

      case STRIPE_CONGIF.WEBHOOK_EVENT.ACCOUNT.UPDATED:
        const { id, payouts_enabled, charges_enabled, details_submitted }: any = stripeWebhookData.data;
        await this.stripeAccount.findOneAndUpdate(
          { accountId: id },
          { payouts_enabled, charges_enabled, details_submitted },
        );
        break;

      default:
        break;
    }
    return;
  }

  public async createAccount(user: User) {
    let stripeAccount: any = await this.stripeAccount.find({ user: user.id });
    if (!stripeAccount) {
      const account = await this.stripe.accounts.create({
        type: 'custom',
        capabilities: {
          card_payments: {
            requested: true,
          },
          transfers: {
            requested: true,
          },
        },
      });
      stripeAccount = await this.stripeAccount.create({
        account_id: account.id,
        user: user._id,
        payouts_enabled: false,
      });
    }
    const accountLinks = await this.stripe.accountLinks.create({
      account: stripeAccount.account_id,
      refresh_url: BOLT_APPS.BOLT_TV_WEBAPP + '/user/earnings',
      return_url: BOLT_APPS.BOLT_TV_WEBAPP + '/user/earnings',
      type: 'account_onboarding',
    });
    return accountLinks.url;
  }

  public async updateAccount(user: User) {
    const stripeAccount: any = await this.stripeAccount.find({ user: user.id });
    const accountLinks = await this.stripe.accountLinks.create({
      account: stripeAccount.account_id,
      refresh_url: BOLT_APPS.BOLT_TV_WEBAPP + '/user/earnings',
      return_url: BOLT_APPS.BOLT_TV_WEBAPP + '/user/earnings',
      type: 'account_onboarding',
    });
    return accountLinks.url;
  }

  public async getAccount(user: User) {
    return await this.stripeAccount.findOne({ user: user.id });
  }

  public async createExpressLoginLink(user: User) {
    const stripeAccount = await this.stripeAccount.findOne({ user: user.id });
    const loginLink = await this.stripe.accounts.createLoginLink(stripeAccount.account_id);
    return loginLink.url;
  }
}
