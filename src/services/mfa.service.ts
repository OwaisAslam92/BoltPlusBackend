import { authenticator } from '@otplib/preset-default';
import * as jwt from 'jsonwebtoken';
import * as QRCode from 'qrcode';

import { Env, MFA_TOKEN_EXPIRE } from '_app/config';
import { MFA_TYPE } from '_app/enums';
import { DataStoreInMFAToken, TokenData, User } from '_app/interfaces';
import { userModel, userSecretModel } from '_app/models';
import { generateMFABackupCode } from '_app/utils';

export class MFAService {
  static _sharedInstance: MFAService = null;
  private userModel = userModel;
  private userSecretModel = userSecretModel;

  static getInstance() {
    if (!MFAService._sharedInstance) {
      MFAService._sharedInstance = new MFAService();
    }
    return MFAService._sharedInstance;
  }

  public createMFAToken(payload: { user: User; type: MFA_TYPE }): TokenData {
    const { user, type } = payload;

    const expiresIn = MFA_TOKEN_EXPIRE;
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

  private async generateAuthAppQRCode(secret: string, email: string) {
    const auth = authenticator.keyuri(email, `Boltplus.tv${Env.IS_PROD ? '' : `(${Env.APP_ENV})`}`, secret);
    return await QRCode.toDataURL(auth);
  }

  public async createUserSecret(user: User, type: MFA_TYPE) {
    try {
      const userSecret = await this.userSecretModel.findOne({ user: user.id, type });
      if (userSecret) {
        return await this.generateAuthAppQRCode(userSecret.secret, user.email);
      }

      const secret = authenticator.generateSecret();
      const backupCode = generateMFABackupCode();
      const base64 = await this.generateAuthAppQRCode(secret, user.email);

      await this.userSecretModel.findOneAndUpdate({ user: user.id, type }, { secret, backupCode }, { upsert: true });
      return base64;
    } catch (error) {
      return null;
    }
  }

  public async verifyAuthAppToken(user: User, token: string) {
    try {
      const userSecret = await this.userSecretModel.findOne({ user: user.id, type: MFA_TYPE.AUTH_APP });
      const verified = authenticator.verify({ token, secret: userSecret?.secret });
      if (verified) {
        await this.userModel.findByIdAndUpdate(user.id, { otpEnabled: true });
        return userSecret;
      }
      return verified;
    } catch (error) {
      return false;
    }
  }

  public async validateAuthAppToken(user: User, token: string) {
    try {
      const userSecret = await this.userSecretModel.findOne({ user: user.id, type: MFA_TYPE.AUTH_APP });
      const verified = authenticator.verify({ token, secret: userSecret?.secret });
      return verified;
    } catch (error) {
      return false;
    }
  }

  public async removeAuthAppVerify(user: User) {
    try {
      if (!user?.secureWithdraw) {
        await this.userSecretModel.findOneAndDelete({ user: user.id, type: MFA_TYPE.AUTH_APP });
      }

      // TODO: check other mfa method enabled before making this changes.
      await this.userModel.findByIdAndUpdate(user.id, { otpEnabled: false });

      return true;
    } catch (error) {
      return false;
    }
  }
}
