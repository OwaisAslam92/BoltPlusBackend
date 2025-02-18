import { NextFunction, Request, Response } from 'express';

import { BinanceOrderDto, StripeOrderDto, TransactionRequestDto, UsdToEthRequestDto } from '_app/dtos';
import { LoggerFactory } from '_app/factories';
import { Controller, RequestWithUser, User, WhitelistToken } from '_app/interfaces';
import { authMiddleware, validationMiddleware, verifyTrxRequestMiddleware } from '_app/middlewares';
import { getPaginator, parseToken } from '_app/utils';

class PaymentController extends Controller {
  constructor(loggerFactory: LoggerFactory) {
    super('/v2/payments', loggerFactory.getNamedLogger('payment-controller'));
    this.initializeRoutes();
  }

  private initializeRoutes() {
    this.router.post(
      `${this.path}/binance/createOrder`,
      validationMiddleware(BinanceOrderDto),
      authMiddleware(),
      this.createBinanceOrder,
    );
    this.router.get(
      `${this.path}/binance/queryOrderByTradeNo/:id`,
      authMiddleware(),
      this.getBinanceOrderStatusByTradeNo,
    );
    this.router.get(
      `${this.path}/binance/queryOrderByPrepayId/:id`,
      authMiddleware(),
      this.getBinanceOrderStatusByPrepayId,
    );
    this.router.get(
      `${this.path}/binance/queryPayoutByRequestId/:id`,
      authMiddleware(),
      this.getBinancePayoutstatusByRequestId,
    );
    this.router.get(`${this.path}/binance/getPublicKey`, authMiddleware(), this.getBinancePublicKey);
    this.router.get(`${this.path}/boltpay/whitelistTokens`, authMiddleware(), this.getWhitelistTokens);
    this.router.post(
      `${this.path}/boltpay/signTxByTrustedSigner`,
      validationMiddleware(TransactionRequestDto),
      authMiddleware(),
      verifyTrxRequestMiddleware(),
      this.signTxByTrustedSigner,
    );
    this.router.post(`${this.path}/boltpay/usdToETH`, validationMiddleware(UsdToEthRequestDto), this.usdToETH);
    this.router.post(
      `${this.path}/stripe/createOrder`,
      validationMiddleware(StripeOrderDto),
      authMiddleware(),
      this.createStripeOrder,
    );
    this.router.post(`${this.path}/stripe/createAccount`, authMiddleware(), this.createStripeAccount);
    this.router.get(`${this.path}/stripe/getAccount`, authMiddleware(), this.getStripeAccount);
    this.router.get(`${this.path}/stripe/getAccountLoginLink`, authMiddleware(), this.getStripeLoginLink);
  }

  private createBinanceOrder = async (request: RequestWithUser, response: Response, next: NextFunction) => {
    const binanceOrderData: BinanceOrderDto = request.body;
    const user = request.user as User;
    try {
      const data = await this._binanceService.createOrderForBolt(binanceOrderData, user);
      response.send(data);
    } catch (error) {
      next(error);
    }
  };

  private getBinanceOrderStatusByTradeNo = async (request: Request, response: Response, next: NextFunction) => {
    const binanceOrderQueryData = {
      merchantTradeNo: request.params.id,
      prepayId: 'null',
    };
    try {
      const data = await this._binanceService.getOrderStatus(binanceOrderQueryData);
      response.send(data);
    } catch (error) {
      next(error);
    }
  };

  private getBinanceOrderStatusByPrepayId = async (request: Request, response: Response, next: NextFunction) => {
    const binanceOrderQueryData = {
      merchantTradeNo: 'null',
      prepayId: request.params.id,
    };
    try {
      const data = await this._binanceService.getOrderStatus(binanceOrderQueryData);
      response.send(data);
    } catch (error) {
      next(error);
    }
  };

  private getBinancePayoutstatusByRequestId = async (request: Request, response: Response, next: NextFunction) => {
    const binancePayoutQueryData = {
      requestId: request.params.id,
    };
    try {
      const data = await this._binanceService.getPayoutStatus(binancePayoutQueryData);
      response.send(data);
    } catch (error) {
      next(error);
    }
  };

  private getBinancePublicKey = async (request: Request, response: Response, next: NextFunction) => {
    try {
      const data = await this._binanceService.getPublicKey();
      response.send(data);
    } catch (error) {
      next(error);
    }
  };

  private getWhitelistTokens = async (request: Request, response: Response, next: NextFunction) => {
    try {
      const { page, skip, limit, query } = getPaginator(request);
      const { orderBy = '' } = request.query;
      const whitelistTokens = await this._whitelistTokenService.getWhitelistTokens(
        limit,
        page,
        skip,
        query,
        orderBy.toString(),
      );
      response.send(whitelistTokens);
    } catch (error) {
      next(error);
    }
  };

  private signTxByTrustedSigner = async (request: Request, response: Response, next: NextFunction) => {
    try {
      const transactionRequest: TransactionRequestDto = request.body;

      // transaction fee calculate
      const whitelistTokens = await this._whitelistTokenService.getWhitelistTokens(1000, 0, 0, null, null);
      let eth: WhitelistToken = null;
      let token: WhitelistToken = null;
      whitelistTokens.data.forEach((item) => {
        if (item.contractAddress == '0x0000000000000000000000000000000000000000') eth = item;
        else if (item.contractAddress == transactionRequest.tokenAddress) token = item;
      });

      if (eth == null || token == null) {
        response.send({ status: 'error', message: 'eth or token is not in whitelist' });
        return;
      }

      let ethPrice = eth.price;
      let tokenPrice = token.price;
      const now = Date.now();
      if (eth.priceUpdatedAt + 60000 < now || token.priceUpdatedAt + 60000 < now) {
        const prices = await this._whitelistTokenService.getAndUpdateTokenPrice(
          [eth._id, token._id],
          [eth.coingeckoId, token.coingeckoId],
        );
        if (prices == null || prices.get(eth.coingeckoId) == undefined || prices.get(token.coingeckoId) == undefined) {
          response.send({ status: 'error', message: 'eth & token price update failed' });
          return;
        } else {
          ethPrice = prices.get(eth.coingeckoId);
          tokenPrice = prices.get(token.coingeckoId);
        }
      }

      const feeInToken = this._boltpayService
        .calculateTransactionFee(ethPrice, tokenPrice, token.tokenDecimal)
        .toString();

      const txHash = await this._boltpayService.signTransaction(
        transactionRequest.tokenAddress,
        transactionRequest.tokenFrom,
        transactionRequest.tokenTo,
        transactionRequest.amount,
        feeInToken,
      );

      response.send({ txHash, amount: transactionRequest.amount, symbol: token.symbol });
    } catch (error) {
      next(error);
    }
  };

  private usdToETH = async (request: Request, response: Response, next: NextFunction) => {
    const whitelistTokens = await this._whitelistTokenService.getWhitelistTokens(1000, 0, 0, null, null);

    let eth: WhitelistToken = null;
    whitelistTokens.data.forEach((token) => {
      if (token.contractAddress == '0x0000000000000000000000000000000000000000') {
        eth = token;
      }
    });

    if (eth == null) {
      response.send({ status: 'error', message: 'eth is not in whitelist' });
      return;
    }

    const now = Date.now();
    const ethPrice: number = eth.price;
    if (eth.priceUpdatedAt == undefined || eth.priceUpdatedAt + 60000 < now) {
      const prices = await this._whitelistTokenService.getAndUpdateTokenPrice([eth._id], [eth.coingeckoId]);
      if (prices == null || prices.get(eth.coingeckoId) == undefined) {
        response.send({ status: 'error', message: 'eth price update has problem!' });
        return;
      }
    }

    try {
      const usdToEthRequest: UsdToEthRequestDto = request.body;
      const eth = Number(usdToEthRequest.usdAmount) / ethPrice;
      response.send({
        status: 'ok',
        message: '',
        data: { eth: eth, ethPrice: ethPrice, usdAmount: Number(usdToEthRequest.usdAmount) },
      });
    } catch (error) {
      next(error);
    }
  };

  private createStripeOrder = async (request: RequestWithUser, response: Response, next: NextFunction) => {
    const stripeOrderData: StripeOrderDto = request.body;
    const user = request.user as User;
    try {
      const data = await this._stripeService.createPaymentIntent(stripeOrderData, user);
      response.send(data);
    } catch (error) {
      next(error);
    }
  };

  private createStripeAccount = async (request: RequestWithUser, response: Response, next: NextFunction) => {
    try {
      const user = request.user as User;
      const result = await this._stripeService.createAccount(user);
      response.send(result);
    } catch (error) {
      next(error);
    }
  };

  private getStripeAccount = async (request: RequestWithUser, response: Response, next: NextFunction) => {
    try {
      const user = request.user as User;
      const result = await this._stripeService.getAccount(user);
      response.send(result);
    } catch (error) {
      next(error);
    }
  };

  private getStripeLoginLink = async (request: RequestWithUser, response: Response, next: NextFunction) => {
    try {
      const user = request.user as User;
      const result = await this._stripeService.createExpressLoginLink(user);
      response.send(result);
    } catch (error) {
      next(error);
    }
  };
}

export default PaymentController;
