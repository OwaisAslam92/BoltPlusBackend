import { authenticator } from '@otplib/preset-default';
import * as jwt from 'jsonwebtoken';
import * as QRCode from 'qrcode';

import { BOLT_HEADERS, Env, MFA_TOKEN_EXPIRE, WITHDRAW_TOKEN_EXPIRE } from '_app/config';
import { MFA_TYPE } from '_app/enums';
import { DataStoreInMFAToken, TokenData, User } from '_app/interfaces';
import { userModel, userSecretModel } from '_app/models';
import { generateMFABackupCode } from '_app/utils';

export class WithdrawService {
  static _sharedInstance: WithdrawService = null;
  private userModel = userModel;
  private userSecretModel = userSecretModel;

  static getInstance() {
    if (!WithdrawService._sharedInstance) {
      WithdrawService._sharedInstance = new WithdrawService();
    }
    return WithdrawService._sharedInstance;
  }

  public createWithdrawToken(payload: { user: User; type: MFA_TYPE }) {
    const { user, type } = payload;

    const expiresIn = WITHDRAW_TOKEN_EXPIRE;
    const secret = Env.JWT_SECRET;
    const data: DataStoreInMFAToken = {
      _id: user._id,
      type,
    };
    return {
      expiresIn,
      token: jwt.sign(data, secret, { expiresIn }),
    };
  }

  public async validateWithdrawSecureToken(user: User, token: string) {
    try {
      const userSecret = await this.userSecretModel.findOne({ user: user.id, type: MFA_TYPE.AUTH_APP });
      const verified = authenticator.verify({ token, secret: userSecret?.secret });
      if (verified) {
        await this.userModel.findByIdAndUpdate(user.id, { secureWithdraw: true }, { new: true });
        const withdrawHeaderToken = this.createWithdrawToken({ user, type: MFA_TYPE.AUTH_APP });
        return {
          backupCode: userSecret?.backupCode,
          [BOLT_HEADERS.WITHDRAW]: withdrawHeaderToken.token,
          expiresIn: withdrawHeaderToken.expiresIn,
        };
      } else {
        return false;
      }
    } catch (error) {
      return false;
    }
  }

  public async verifyWithdrawSecureToken(user: User, token: string) {
    try {
      const userSecret = await this.userSecretModel.findOne({ user: user.id, type: MFA_TYPE.AUTH_APP });
      const verified = authenticator.verify({ token, secret: userSecret?.secret });
      return verified;
    } catch (error) {
      return false;
    }
  }

  public async getTotalWithdraw(user: User) {}
}
