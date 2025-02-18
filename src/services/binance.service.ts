import axios from 'axios';
import * as crypto from 'crypto';
import mongoose from 'mongoose';

import { BINANCE_CONFIG, BOLT_APPS, Env } from '_app/config';
import { BinanceGetQuoteDto, BinanceOrderDto, BinancePayoutDto } from '_app/dtos';
import { BinanceWebhookDto } from '_app/dtos';
import {
  BINANCE_PAYOUT_BIZ_SCENE,
  BINANCE_PAYOUT_METHOD,
  BINANCE_PAYOUT_TRANSFER_STATUS,
  BINANCE_PAYOUT_TYPE,
  BINANCE_TRANSACTION_STATUS,
  BINANCE_WEBHOOK_TYPE,
  CURRENCY_TYPE,
  EVENT_TYPE,
  PAYOUT_METHOD,
  SOCKET_NOTIFY_TYPE,
  TRANSACTION_STATUS,
} from '_app/enums';
import { PAYMENT_METHOD } from '_app/enums';
import { HttpException } from '_app/exceptions';
import { User } from '_app/interfaces';
import { BaseService } from '_app/interfaces/baseService.interface';
import {
  binancePayoutTransactionModel,
  binanceTransactionModel,
  binanceWebhookModel,
  boltTransactionModel,
  cryptoTransactionModel,
  fiatTransactionModel,
  giftTransactionModel,
  payoutTransactionModel,
  tipTransactionModel,
} from '_app/models';
import { getSocketClients, getSocketConnection } from '_app/socket';
import { SocketNotifier, generateBinancePaySignature, generateRandomString } from '_app/utils';

import { UserService } from './user.service';

export class BinanceService extends BaseService {
  public binanceTransaction = binanceTransactionModel;
  public binanceWebhook = binanceWebhookModel;
  public giftTransaction = giftTransactionModel;
  public tipTransaction = tipTransactionModel;
  public binancePayoutTransaction = binancePayoutTransactionModel;
  public payoutTransaction = payoutTransactionModel;
  public boltTransaction = boltTransactionModel;
  private certificates?: {
    [key: string]: crypto.KeyObject;
  };

  public userService = new UserService();

  static _sharedInstance: BinanceService = null;

  constructor() {
    super('binance-service');
  }

  static getInstance() {
    if (!BinanceService._sharedInstance) {
      BinanceService._sharedInstance = new BinanceService();
    }

    return BinanceService._sharedInstance;
  }

  public setCertificates(certificaties: { [key: string]: crypto.KeyObject }) {
    this.certificates = certificaties;
  }

  public getCeritifcates() {
    return this.certificates;
  }

  private async createRequstHeader(data: any) {
    const timestamp = new Date().getTime();
    const nonce = generateRandomString(32);
    const idenetityKey = Env.BINANCE_IDENTITY_KEY;
    const securityKey = Env.BINANCE_SECRET_KEY;

    const payload = timestamp + '\n' + nonce + '\n' + JSON.stringify(data) + '\n';
    const signature = generateBinancePaySignature(payload, securityKey);
    return {
      'Content-Type': 'application/json',
      'BinancePay-Timestamp': `${timestamp}`,
      'BinancePay-Nonce': nonce,
      'BinancePay-Certificate-SN': idenetityKey,
      'BinancePay-Signature': signature,
    };
  }

  public async createOrderForBolt(binanceOrderData: BinanceOrderDto, sender: User) {
    const receiver = binanceOrderData.receiver;
    const receiverType = binanceOrderData.receiverType;
    const directTo = binanceOrderData.directTo;
    const directToType = binanceOrderData.directToType;
    delete binanceOrderData.receiver;
    delete binanceOrderData.receiverType;
    this.logger.debug({ body: binanceOrderData });
    const body = { ...binanceOrderData, merchant: { subMerchantId: '2407024300000005' } };

    const headers = await this.createRequstHeader(body);

    try {
      const { data }: any = await axios.post(`${BINANCE_CONFIG.END_POINT}binancepay/openapi/v2/order`, body, {
        headers: headers,
      });

      if (data.code === '000000') {
        const binanceTransaction = await this.binanceTransaction.create({
          prepayId: data.data.prepayId,
        });
        await this.boltTransaction.create({
          bolt: body.orderAmount,
          amount: body.orderAmount * ((100 - BOLT_APPS.BOLT_FEE) / 100),
          fee: body.orderAmount * (BOLT_APPS.BOLT_FEE / 100),
          currencyType: CURRENCY_TYPE.CRYPTO,
          currency: body.currency,
          sender: sender._id,
          receiver: receiver,
          receiverType: receiverType,
          directTo: directTo,
          directToType: directToType,
          paymentMethod: PAYMENT_METHOD.BINANCE,
          transaction: binanceTransaction._id,
        });
        return data;
      } else {
        return null;
      }
    } catch (error) {
      this.logger.error(error?.response);
      console.log(error?.response);
      throw error;
    }
  }

  public async createOrderForGift(binanceOrderData: BinanceOrderDto, sender: User) {
    const receiver = binanceOrderData.receiver;
    const receiverType = binanceOrderData.receiverType;
    delete binanceOrderData.receiver;
    delete binanceOrderData.receiverType;
    const headers = await this.createRequstHeader(binanceOrderData);
    try {
      return await axios
        .post(`${BINANCE_CONFIG.END_POINT}binancepay/openapi/v2/order`, binanceOrderData, { headers: headers })
        .then(async (response) => {
          const data: any = response.data;
          if (data.code === '000000') {
            const binanceTransaction = await this.binanceTransaction.create({
              prepayId: data.data.prepayId,
            });
            await this.giftTransaction.create({
              amount: binanceOrderData.orderAmount * ((100 - BOLT_APPS.BOLT_FEE) / 100),
              fee: binanceOrderData.orderAmount * (BOLT_APPS.BOLT_FEE / 100),
              currency: binanceOrderData.currency,
              gift: binanceOrderData.goods.referenceGoodsId,
              sender: sender._id,
              receiver: receiver,
              receiverType: receiverType,
              paymentMethod: PAYMENT_METHOD.BINANCE,
              transaction: binanceTransaction._id,
            });
            return data;
          } else {
            return null;
          }
        })
        .catch(async (error) => {
          return error;
        });
    } catch (error) {
      return error;
    }
  }

  public async createOrderForTip(binanceOrderData: BinanceOrderDto, sender: User) {
    const receiver = binanceOrderData.receiver;
    const receiverType = binanceOrderData.receiverType;
    delete binanceOrderData.receiver;
    delete binanceOrderData.receiverType;
    const headers = await this.createRequstHeader(binanceOrderData);
    try {
      return await axios
        .post(`${BINANCE_CONFIG.END_POINT}binancepay/openapi/v2/order`, binanceOrderData, { headers: headers })
        .then(async (response) => {
          const data: any = response.data;
          if (data.code === '000000') {
            const binanceTransaction = await this.binanceTransaction.create({
              prepayId: data.data.prepayId,
            });
            await this.tipTransaction.create({
              amount: binanceOrderData.orderAmount * ((100 - BOLT_APPS.BOLT_FEE) / 100),
              fee: binanceOrderData.orderAmount * (BOLT_APPS.BOLT_FEE / 100),
              currency: binanceOrderData.currency,
              sender: sender._id,
              receiver: receiver,
              receiverType: receiverType,
              paymentMethod: PAYMENT_METHOD.BINANCE,
              transaction: binanceTransaction._id,
            });
            return data;
          } else {
            return null;
          }
        })
        .catch(async (error) => {
          return error;
        });
    } catch (error) {
      return error;
    }
  }

  public async updateStatus(binanceWebhookData: BinanceWebhookDto, headers: any) {
    try {
      await this.binanceWebhook.create({ ...binanceWebhookData, headers });
      const data = JSON.parse(binanceWebhookData.data);
      switch (binanceWebhookData.bizType) {
        case BINANCE_WEBHOOK_TYPE.PAY:
          await this.updateOrderStatus(binanceWebhookData.bizId.toString(), binanceWebhookData.bizStatus, data);
          break;
        case BINANCE_WEBHOOK_TYPE.PAYOUT:
          await this.updatePayoutStatus(data);
          break;
        case BINANCE_WEBHOOK_TYPE.PAY_REFUND:
        default:
          break;
      }
      return;
    } catch (error) {
      return error;
    }
  }

  private async updateOrderStatus(bizId: string, bizStatus: string, data: any) {
    try {
      const binanceTransaction = await this.binanceTransaction.findOneAndUpdate(
        { prepayId: bizId },
        { status: bizStatus },
        { new: true },
      );
      let boltTransaction;
      let eventName = '';
      switch (bizStatus) {
        case BINANCE_TRANSACTION_STATUS.PAY_SUCCESS:
          boltTransaction = await this.boltTransaction.findOneAndUpdate(
            { transaction: binanceTransaction._id },
            { status: TRANSACTION_STATUS.SUCCEEDED },
            { new: true },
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
          getSocketConnection().sendEvent(eventName, EVENT_TYPE.TIP, {
            sender: boltTransaction.sender,
            status: bizStatus,
          });
          getSocketConnection().sendEvent(eventName, EVENT_TYPE.MESSAGE, {
            message: message,
            type: EVENT_TYPE.TIP,
            sender: sender,
            receiver: boltTransaction.receiver,
            prepayId: bizId,
            item: EVENT_TYPE.TIP,
            amount: boltTransaction.bolt,
            status: bizStatus,
          });
          break;
        case BINANCE_TRANSACTION_STATUS.PAY_CLOSED:
          boltTransaction = await this.boltTransaction.findOneAndUpdate(
            { transaction: binanceTransaction._id },
            { status: TRANSACTION_STATUS.CANCELED },
          );
          // require fix this part later....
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
          getSocketConnection().sendEvent(eventName, EVENT_TYPE.TIP, {
            sender: boltTransaction.sender,
            status: bizStatus,
          });
          break;
        default:
          break;
      }
      return;
    } catch (error) {
      return error;
    }
  }

  private async updatePayoutStatus(data: any) {
    try {
      const binancePayoutTransacton = await this.binancePayoutTransaction.findOneAndUpdate(
        { requestId: data.requestId },
        { status: data.batchStatus },
        { new: true },
      );
      const headers = await this.createRequstHeader({
        requestId: binancePayoutTransacton.requestId,
      });
      await axios
        .post(
          `${BINANCE_CONFIG.END_POINT}binancepay/openapi/payout/query`,
          { requestId: binancePayoutTransacton.requestId },
          { headers: headers },
        )
        .then(async (response) => {
          const data: any = response.data;
          const binancePayoutTransaction = await this.binancePayoutTransaction.findOne({
            requestId: data.data.requestId,
          });
          binancePayoutTransaction.status = data.data.batchStatus;
          binancePayoutTransaction.transferDetailList[0].status = data.data.transferDetailList[0].status;
          await binancePayoutTransaction.save();
          switch (data.data.transferDetailList[0].status) {
            case 'SUCCESS':
              await this.payoutTransaction.findOneAndUpdate(
                { transaction: binancePayoutTransacton._id },
                { status: TRANSACTION_STATUS.SUCCEEDED },
              );
              break;
            case 'FAILED':
              await this.payoutTransaction.findOneAndUpdate(
                { transaction: binancePayoutTransacton._id },
                { status: TRANSACTION_STATUS.FAILED },
              );
            case 'CANCELED':
              await this.payoutTransaction.findOneAndUpdate(
                { transaction: binancePayoutTransacton._id },
                { status: TRANSACTION_STATUS.CANCELED },
              );
              break;
            case 'ACCEPTED':
            case 'PROCESSING':
            case 'PART_SUCCESS':
              await this.payoutTransaction.findOneAndUpdate(
                { transaction: binancePayoutTransacton._id },
                { status: TRANSACTION_STATUS.PROCESSING },
              );
              break;

            default:
              break;
          }
          return;
        })
        .catch(async (error) => {
          return error;
        });
      return;
    } catch (error) {
      return error;
    }
  }

  public async getPayoutStatus(binancePayoutQueryData: any) {
    const headers = await this.createRequstHeader(binancePayoutQueryData);
    try {
      return await axios
        .post(`${BINANCE_CONFIG.END_POINT}binancepay/openapi/payout/query`, binancePayoutQueryData, {
          headers: headers,
        })
        .then(async (response) => {
          const data: any = response.data;
          return data;
        })
        .catch(async (error) => {
          console.log(error);
          return error;
        });
    } catch (error) {
      console.log(error);
      return error;
    }
  }

  public async getOrderStatus(binanceOrderQueryData: any) {
    const headers = await this.createRequstHeader(binanceOrderQueryData);
    try {
      return await axios
        .post(`${BINANCE_CONFIG.END_POINT}binancepay/openapi/order/query`, binanceOrderQueryData, { headers: headers })
        .then(async (response) => {
          const data: any = response.data;
          return data;
        })
        .catch(async (error) => {
          return error;
        });
    } catch (error) {
      return error;
    }
  }

  public async getPublicKey() {
    const headers = await this.createRequstHeader({});

    try {
      return await axios
        .post(`${BINANCE_CONFIG.END_POINT}binancepay/openapi/certificates`, {}, { headers: headers })
        .then(async (response) => {
          const data: any = response.data;
          return data;
        })
        .catch(async (error) => {
          return error;
        });
    } catch (error) {
      return error;
    }
  }

  public async getAvailableBalance(receiverType: string, requester: string) {
    const tipEarnings = await this.tipTransaction.aggregate([
      {
        $match: {
          receiver: new mongoose.Types.ObjectId(requester),
          receiverType: receiverType,
          paymentMethod: PAYMENT_METHOD.BINANCE,
        },
      },
      {
        $lookup: {
          from: 'binance_transactions',
          as: 'transaction',
          localField: 'transaction',
          foreignField: '_id',
        },
      },
      {
        $unwind: '$transaction',
      },
      {
        $match: { 'transaction.status': BINANCE_TRANSACTION_STATUS.PAY_SUCCESS },
      },
      {
        $group: {
          _id: '$receiver',
          total: { $sum: '$amount' },
        },
      },
    ]);
    const giftEarnings = await this.giftTransaction.aggregate([
      {
        $match: {
          receiver: new mongoose.Types.ObjectId(requester),
          receiverType: receiverType,
          paymentMethod: PAYMENT_METHOD.BINANCE,
        },
      },
      {
        $lookup: {
          from: 'binance_transactions',
          as: 'transaction',
          localField: 'transaction',
          foreignField: '_id',
        },
      },
      {
        $unwind: '$transaction',
      },
      {
        $match: { 'transaction.status': BINANCE_TRANSACTION_STATUS.PAY_SUCCESS },
      },
      {
        $group: {
          _id: '$receiver',
          total: { $sum: '$amount' },
        },
      },
    ]);
    const payouts = await this.payoutTransaction.aggregate([
      {
        $match: {
          requester: new mongoose.Types.ObjectId(requester),
          requesterType: receiverType,
          payoutMethod: PAYOUT_METHOD.BINANCE,
        },
      },
      {
        $lookup: {
          from: 'binance_payout_transactions',
          as: 'transaction',
          localField: 'transaction',
          foreignField: '_id',
        },
      },
      {
        $project: {
          transfer: { $arrayElemAt: ['$transaction.transferDetailList', 0] },
        },
      },
      {
        $match: {
          'transfer.status': {
            $in: [
              BINANCE_PAYOUT_TRANSFER_STATUS.AWAITING_RECEIPT,
              BINANCE_PAYOUT_TRANSFER_STATUS.PROCESSING,
              BINANCE_PAYOUT_TRANSFER_STATUS.SUCCESS,
              BINANCE_PAYOUT_TRANSFER_STATUS.INITIALIZED,
            ],
          },
        },
      },
    ]);
    let balance = 0;
    if (tipEarnings.length > 0) {
      balance += tipEarnings[0].total;
    }
    if (giftEarnings.length > 0) {
      balance += giftEarnings[0].total;
    }
    if (payouts.length > 0) {
      const payoutBalance = payouts
        .map((payout) => payout.transfer[0].transferAmount)
        .reduce((prev, next) => prev + next);
      balance -= payoutBalance;
    }
    return { balance };
  }

  public async getAvailableBalanceV2(receiverType: string, requester: string) {
    const [earnings] = await this.boltTransaction.aggregate([
      {
        $match: {
          receiver: new mongoose.Types.ObjectId(requester),
          receiverType: receiverType,
          paymentMethod: PAYMENT_METHOD.BINANCE,
          status: TRANSACTION_STATUS.SUCCEEDED,
        },
      },
      {
        $group: {
          _id: '$receiver',
          total: { $sum: '$amount' },
        },
      },
    ]);
    const [payouts] = await this.payoutTransaction.aggregate([
      {
        $match: {
          requester: new mongoose.Types.ObjectId(requester),
          requesterType: receiverType,
          payoutMethod: PAYOUT_METHOD.BINANCE,
          status: {
            $in: [TRANSACTION_STATUS.SUCCEEDED, TRANSACTION_STATUS.PROCESSING],
          },
        },
      },
      {
        $group: {
          _id: '$receiver',
          total: { $sum: '$amount' },
        },
      },
    ]);
    const totalEarning = earnings?.total || 0;
    const totalWithdraw = payouts?.total || 0;
    return { total: totalEarning - totalWithdraw };
  }

  public async createPayoutRequest(requester: string, requesterType: string, binancePayoutData: BinancePayoutDto) {
    const balance = await this.getAvailableBalance(requesterType, requester);
    if (balance.balance < binancePayoutData.transferAmount) {
      return { status: 'FAIL', message: 'Insufficient Balance' };
    }
    const timestamp = new Date().getTime();
    const payoutData = {
      requestId: `Batch_Payout_${timestamp}`,
      bizScene: BINANCE_PAYOUT_BIZ_SCENE.MERCHANT_PAYMENT,
      batchName: 'Withdraw Earnings',
      currency: 'BUSD',
      totalAmount: binancePayoutData.transferAmount,
      totalNumber: 1,
      transferDetailList: [
        {
          merchantSendId: `Payout_${timestamp}`,
          transferMethod: BINANCE_PAYOUT_METHOD.FUNDING_WALLET,
          ...binancePayoutData,
        },
      ],
    };
    const headers = await this.createRequstHeader(payoutData);
    try {
      return await axios
        .post(`${BINANCE_CONFIG.END_POINT}binancepay/openapi/payout/transfer`, payoutData, { headers: headers })
        .then(async (response) => {
          const data: any = response.data;
          if (data.code === '000000') {
            const binancePayoutTransaction = await this.binancePayoutTransaction.create({
              requestId: data.data.requestId,
              ...payoutData,
              status: data.data.status,
            });
            await this.payoutTransaction.create({
              amount: binancePayoutData.transferAmount,
              currency: 'BUSD',
              requesterType,
              requester,
              transaction: binancePayoutTransaction._id,
              payoutMethod: PAYOUT_METHOD.BINANCE,
              status: BINANCE_PAYOUT_TRANSFER_STATUS.INITIALIZED,
            });
            return data;
          } else {
            return data;
          }
        })
        .catch(async (error) => {
          return error;
        });
    } catch (error) {
      return error;
    }
  }

  public async getQuote(data: BinanceGetQuoteDto) {
    try {
      const body: any = {
        wallet: 'FUNDING_WALLET',
        fromAsset: 'USDT',
        toAsset: data.currency,
        fromAmount: data.amount,
        toAmount: undefined,
      };
      const headers = await this.createRequstHeader(body);
      const { data: res }: any = await axios.post(
        `${BINANCE_CONFIG.END_POINT}binancepay/openapi/otc-portal/get-quote`,
        body,
        {
          headers: headers,
        },
      );
      return res;
    } catch (error) {
      if (error?.response?.data?.errorMessage || error?.response?.data?.msg) {
        throw new HttpException(
          500,
          `${error?.response?.data?.errorMessage || error?.response?.data?.msg}(${error?.response?.data?.code})`,
        );
      }
      throw error;
    }
  }

  public async createPayoutRequestV2(requester: string, requesterType: string, binancePayoutData: BinancePayoutDto) {
    const timestamp = new Date().getTime();
    const payoutData = {
      requestId: `Batch_Payout_${timestamp}`,
      bizScene: BINANCE_PAYOUT_BIZ_SCENE.MERCHANT_PAYMENT,
      batchName: 'Withdraw Earnings',
      currency: 'USDT',
      totalAmount: binancePayoutData.transferAmount,
      totalNumber: 1,
      transferDetailList: [
        {
          merchantSendId: `Payout_${timestamp}`,
          transferMethod: BINANCE_PAYOUT_METHOD.FUNDING_WALLET,
          ...binancePayoutData,
        },
      ],
    };
    const headers = await this.createRequstHeader(payoutData);
    try {
      const { data }: any = await axios.post(
        `${BINANCE_CONFIG.END_POINT}binancepay/openapi/payout/transfer`,
        payoutData,
        {
          headers: headers,
        },
      );
      this.logger.debug(data);
      if (data.code === '000000') {
        const binancePayoutTransaction = await this.binancePayoutTransaction.create({
          requestId: data?.data?.requestId,
          ...payoutData,
          status: data?.data?.status,
        });
        await this.payoutTransaction.create({
          amount: binancePayoutData.transferAmount,
          currency: 'USDT',
          requesterType,
          requester,
          transaction: binancePayoutTransaction._id,
          payoutMethod: PAYOUT_METHOD.BINANCE,
          status: TRANSACTION_STATUS.INITIALIZED,
        });
        return data;
      } else {
        throw new HttpException(400, 'Something went wrong. Please try again later.');
      }
    } catch (error) {
      this.logger.error((error as any)?.response?.data);
      throw new HttpException(
        400,
        `${(error as any)?.response?.data?.errorMessage}, ${(error as any)?.response?.data?.code}`,
      );
    }
  }

  public async getTipTransaction(transactionId: string) {
    const transaction = await this.tipTransaction.findOne({ transaction: transactionId });
    return transaction;
  }

  public async getGiftTransaction(transactionId: string) {
    const transaction = await this.giftTransaction.findOne({ transaction: transactionId });
    return transaction;
  }

  public async getEarnings(channelId: string) {
    const tipEarnings = await this.tipTransaction.aggregate([
      {
        $match: { receiver: new mongoose.Types.ObjectId(channelId), paymentMethod: PAYMENT_METHOD.BINANCE },
      },
      {
        $lookup: {
          from: 'binance_transactions',
          as: 'transaction',
          localField: 'transaction',
          foreignField: '_id',
        },
      },
      {
        $unwind: '$transaction',
      },
      {
        $match: { 'transaction.status': BINANCE_TRANSACTION_STATUS.PAY_SUCCESS },
      },
      {
        $group: {
          _id: '$receiver',
          total: { $sum: '$amount' },
          count: { $sum: 1 },
        },
      },
    ]);
    const giftEarnings = await this.giftTransaction.aggregate([
      {
        $match: { receiver: new mongoose.Types.ObjectId(channelId), paymentMethod: PAYMENT_METHOD.BINANCE },
      },
      {
        $lookup: {
          from: 'binance_transactions',
          as: 'transaction',
          localField: 'transaction',
          foreignField: '_id',
        },
      },
      {
        $unwind: '$transaction',
      },
      {
        $match: { 'transaction.status': BINANCE_TRANSACTION_STATUS.PAY_SUCCESS },
      },
      {
        $group: {
          _id: '$receiver',
          total: { $sum: '$amount' },
          count: { $sum: 1 },
        },
      },
    ]);
    let earnings = 0;
    if (tipEarnings.length > 0) {
      earnings += tipEarnings[0].total;
    }
    if (giftEarnings.length > 0) {
      earnings += giftEarnings[0].total;
    }
    return { earnings };
  }

  public async getTotalGifts(channelId: string) {
    const gifts = await this.giftTransaction.aggregate([
      {
        $match: { receiver: new mongoose.Types.ObjectId(channelId), paymentMethod: PAYMENT_METHOD.BINANCE },
      },
      {
        $lookup: {
          from: 'binance_transactions',
          as: 'transaction',
          localField: 'transaction',
          foreignField: '_id',
        },
      },
      {
        $unwind: '$transaction',
      },
      {
        $match: { 'transaction.status': BINANCE_TRANSACTION_STATUS.PAY_SUCCESS },
      },
      {
        $lookup: {
          from: 'gifts',
          as: 'gift',
          localField: 'gift',
          foreignField: '_id',
        },
      },
      {
        $unwind: '$gift',
      },
      {
        $group: {
          _id: '$gift',
          count: { $sum: 1 },
        },
      },
      {
        $project: {
          _id: 0,
          gift: '$_id',
          count: 1,
        },
      },
    ]);
    let total = 0;
    gifts.forEach((gift) => (total += gift.count));
    return { total, gifts };
  }

  public async getTransactions(channelId: string) {
    const tipTransactoins = await this.tipTransaction.aggregate([
      {
        $match: { receiver: new mongoose.Types.ObjectId(channelId), paymentMethod: PAYMENT_METHOD.BINANCE },
      },
      {
        $lookup: {
          from: 'binance_transactions',
          as: 'transaction',
          localField: 'transaction',
          foreignField: '_id',
        },
      },
      {
        $unwind: '$transaction',
      },
      {
        $match: { 'transaction.status': BINANCE_TRANSACTION_STATUS.PAY_SUCCESS },
      },
      {
        $lookup: {
          from: 'user_profiles',
          as: 'sender',
          localField: 'sender',
          foreignField: 'user',
        },
      },
      {
        $unwind: '$sender',
      },
    ]);
    const giftTransactions = await this.giftTransaction.aggregate([
      {
        $match: { receiver: new mongoose.Types.ObjectId(channelId), paymentMethod: PAYMENT_METHOD.BINANCE },
      },
      {
        $lookup: {
          from: 'binance_transactions',
          as: 'transaction',
          localField: 'transaction',
          foreignField: '_id',
        },
      },
      {
        $unwind: '$transaction',
      },
      {
        $match: { 'transaction.status': BINANCE_TRANSACTION_STATUS.PAY_SUCCESS },
      },
      {
        $lookup: {
          from: 'user_profiles',
          as: 'sender',
          localField: 'sender',
          foreignField: 'user',
        },
      },
      {
        $unwind: '$sender',
      },
      {
        $lookup: {
          from: 'gifts',
          as: 'gift',
          localField: 'gift',
          foreignField: '_id',
        },
      },
      {
        $unwind: '$gift',
      },
    ]);
    const transactions = [...tipTransactoins, ...giftTransactions];
    transactions.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
    return transactions;
  }

  public async getStatisticalTransactions(channelId: string) {
    const tipTransactoins = await this.tipTransaction.aggregate([
      {
        $facet: {
          days: [
            {
              $match: {
                receiver: new mongoose.Types.ObjectId(channelId),
                paymentMethod: PAYMENT_METHOD.BINANCE,
                updatedAt: { $gte: new Date(new Date().getTime() - 30 * 24 * 60 * 60 * 1000), $lte: new Date() },
              },
            },
            {
              $lookup: {
                from: 'binance_transactions',
                as: 'transaction',
                localField: 'transaction',
                foreignField: '_id',
              },
            },
            {
              $unwind: '$transaction',
            },
            {
              $match: { 'transaction.status': BINANCE_TRANSACTION_STATUS.PAY_SUCCESS },
            },
            {
              $project: {
                year: { $year: '$updatedAt' },
                month: { $month: '$updatedAt' },
                day: { $dayOfMonth: '$updatedAt' },
                amount: 1,
              },
            },
            {
              $group: {
                _id: {
                  $concat: [{ $toString: '$year' }, '-', { $toString: '$month' }, '-', { $toString: '$day' }],
                },
                sum: { $sum: '$amount' },
              },
            },
            {
              $project: {
                _id: 0,
                date: '$_id',
                sum: 1,
              },
            },
          ],
          months: [
            {
              $match: {
                receiver: new mongoose.Types.ObjectId(channelId),
                paymentMethod: PAYMENT_METHOD.BINANCE,
                updatedAt: { $gte: new Date(new Date().getTime() - 12 * 30 * 24 * 60 * 60 * 1000), $lte: new Date() },
              },
            },
            {
              $lookup: {
                from: 'binance_transactions',
                as: 'transaction',
                localField: 'transaction',
                foreignField: '_id',
              },
            },
            {
              $unwind: '$transaction',
            },
            {
              $match: { 'transaction.status': BINANCE_TRANSACTION_STATUS.PAY_SUCCESS },
            },
            {
              $project: {
                year: { $year: '$updatedAt' },
                month: { $month: '$updatedAt' },
                day: { $dayOfMonth: '$updatedAt' },
                amount: 1,
              },
            },
            {
              $group: {
                _id: {
                  $concat: [{ $toString: '$year' }, '-', { $toString: '$month' }],
                },
                sum: { $sum: '$amount' },
              },
            },
            {
              $project: {
                _id: 0,
                date: '$_id',
                sum: 1,
              },
            },
          ],
          years: [
            {
              $match: {
                receiver: new mongoose.Types.ObjectId(channelId),
                paymentMethod: PAYMENT_METHOD.BINANCE,
              },
            },
            {
              $lookup: {
                from: 'binance_transactions',
                as: 'transaction',
                localField: 'transaction',
                foreignField: '_id',
              },
            },
            {
              $unwind: '$transaction',
            },
            {
              $match: { 'transaction.status': BINANCE_TRANSACTION_STATUS.PAY_SUCCESS },
            },
            {
              $project: {
                year: { $year: '$updatedAt' },
                month: { $month: '$updatedAt' },
                day: { $dayOfMonth: '$updatedAt' },
                amount: 1,
              },
            },
            {
              $group: {
                _id: {
                  $toString: '$year',
                },
                sum: { $sum: '$amount' },
              },
            },
            {
              $project: {
                _id: 0,
                date: '$_id',
                sum: 1,
              },
            },
          ],
        },
      },
    ]);
    const giftTransactions = await this.giftTransaction.aggregate().facet({
      days: [
        {
          $match: {
            receiver: new mongoose.Types.ObjectId(channelId),
            paymentMethod: PAYMENT_METHOD.BINANCE,
            updatedAt: { $gte: new Date(new Date().getTime() - 30 * 24 * 60 * 60 * 1000), $lte: new Date() },
          },
        },
        {
          $lookup: {
            from: 'binance_transactions',
            as: 'transaction',
            localField: 'transaction',
            foreignField: '_id',
          },
        },
        {
          $unwind: '$transaction',
        },
        {
          $match: { 'transaction.status': BINANCE_TRANSACTION_STATUS.PAY_SUCCESS },
        },
        {
          $project: {
            year: { $year: '$updatedAt' },
            month: { $month: '$updatedAt' },
            day: { $dayOfMonth: '$updatedAt' },
            amount: 1,
          },
        },
        {
          $group: {
            _id: {
              $concat: [{ $toString: '$year' }, '-', { $toString: '$month' }, '-', { $toString: '$day' }],
            },
            sum: { $sum: '$amount' },
          },
        },
        {
          $project: {
            _id: 0,
            date: '$_id',
            sum: 1,
          },
        },
      ],
      months: [
        {
          $match: {
            receiver: new mongoose.Types.ObjectId(channelId),
            paymentMethod: PAYMENT_METHOD.BINANCE,
            updatedAt: { $gte: new Date(new Date().getTime() - 12 * 30 * 24 * 60 * 60 * 1000), $lte: new Date() },
          },
        },
        {
          $lookup: {
            from: 'binance_transactions',
            as: 'transaction',
            localField: 'transaction',
            foreignField: '_id',
          },
        },
        {
          $unwind: '$transaction',
        },
        {
          $match: { 'transaction.status': BINANCE_TRANSACTION_STATUS.PAY_SUCCESS },
        },
        {
          $project: {
            year: { $year: '$updatedAt' },
            month: { $month: '$updatedAt' },
            day: { $dayOfMonth: '$updatedAt' },
            amount: 1,
          },
        },
        {
          $group: {
            _id: {
              $concat: [{ $toString: '$year' }, '-', { $toString: '$month' }],
            },
            sum: { $sum: '$amount' },
          },
        },
        {
          $project: {
            _id: 0,
            date: '$_id',
            sum: 1,
          },
        },
      ],
      years: [
        {
          $match: {
            receiver: new mongoose.Types.ObjectId(channelId),
            paymentMethod: PAYMENT_METHOD.BINANCE,
          },
        },
        {
          $lookup: {
            from: 'binance_transactions',
            as: 'transaction',
            localField: 'transaction',
            foreignField: '_id',
          },
        },
        {
          $unwind: '$transaction',
        },
        {
          $match: { 'transaction.status': BINANCE_TRANSACTION_STATUS.PAY_SUCCESS },
        },
        {
          $project: {
            year: { $year: '$updatedAt' },
            month: { $month: '$updatedAt' },
            day: { $dayOfMonth: '$updatedAt' },
            amount: 1,
          },
        },
        {
          $group: {
            _id: {
              $toString: '$year',
            },
            sum: { $sum: '$amount' },
          },
        },
        {
          $project: {
            _id: 0,
            date: '$_id',
            sum: 1,
          },
        },
      ],
    });
    return { tipTransactoins, giftTransactions };
  }
}
