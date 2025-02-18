import { IsArray, IsNotEmpty, IsNumber, IsObject, IsOptional, IsString, IsUrl, MinLength } from 'class-validator';

import {
  BINANCE_PAYOUT_BIZ_SCENE,
  BINANCE_PAYOUT_METHOD,
  BINANCE_PAYOUT_TYPE,
  BINANCE_TRANSACTION_STATUS,
} from '_app/enums/binance.enum';

export class BinanceOrderDto {
  @IsOptional()
  @IsObject()
  public merchant: {
    subMerchantId: string;
  };

  @IsObject()
  public env: {
    terminalType: string;
    osType: string;
    orderClientIp: string;
    cookieId: string;
  };

  @IsString()
  public merchantTradeNo: string;

  @IsNumber()
  public orderAmount: number;

  @IsString()
  public currency: string;

  @IsObject()
  public goods: {
    goodsType: string;
    goodsCategory: string;
    referenceGoodsId: string;
    goodsName: string;
    goodsDetail: string;
    goodsUnitAmount: {
      currency: string;
      amount: number;
    };
    goodsQuantity: string;
  };

  @IsOptional()
  @IsObject()
  public shipping: {
    shippingName: {
      firstName: string;
      middleName: string;
      lastName: string;
    };
    shippingAddress: {
      region: string;
      state: string;
      city: string;
      address: string;
      zipCode: string;
      shippingAddressType: string;
    };
    shippingPhoneNo: string;
  };

  @IsOptional()
  @IsObject()
  public buyer: {
    referenceBuyerId: string;
    buyerName: {
      firstName: string;
      middleName: string;
      lastName: string;
    };
    buyerPhoneCountryCode: string;
    buyerPhoneNo: string;
    buyerEmail: string;
    buyerRegistrationTime: number;
    buyerBrowserLanguage: string;
  };

  @IsOptional()
  @IsString()
  public returnUrl: string;

  @IsOptional()
  @IsNumber()
  public orderExpireTime: number;

  @IsOptional()
  @IsString()
  public supportPayCurrency: string;

  @IsOptional()
  @IsString()
  public appId: string;

  @IsNotEmpty()
  @IsString()
  public receiver: string;

  @IsNotEmpty()
  @IsString()
  public receiverType: string;

  @IsOptional()
  @IsNotEmpty()
  @IsString()
  public purpose: string;

  @IsOptional()
  @IsString()
  public directToType: string;

  @IsOptional()
  @IsString()
  public directTo: string;
}

export class BinancePayoutDto {
  @IsNumber()
  public transferAmount: number;

  @IsNotEmpty()
  @IsString()
  public receiveType: BINANCE_PAYOUT_TYPE;

  @IsNotEmpty()
  @IsString()
  public receiver: string;

  @IsOptional()
  @IsString()
  public remark: string;
}

export class BinanceGetQuoteDto {
  @IsString()
  public currency: string;

  @IsNumber()
  public amount: number;
}

export class BinanceWebhookDto {
  @IsString()
  public bizType: string;

  @IsString()
  public data: string;

  @IsString()
  public bizId: string;

  @IsString()
  public bizStatus: BINANCE_TRANSACTION_STATUS;
}
