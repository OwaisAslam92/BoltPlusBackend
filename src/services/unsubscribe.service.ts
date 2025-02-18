import mongoose from 'mongoose';

import { DEFAULT_USER_SETTING, EMAIL_SETTING } from '_app/config/userSetting';
import { userSettingModel } from '_app/models';
import { parseVerificationToken } from '_app/utils';

import { UserService } from './user.service';

export class UnsubscribeService {
  static _sharedInstance: UnsubscribeService = null;
  private userSetting = userSettingModel;
  private userService = UserService.getInstance();

  static getInstance() {
    if (!UnsubscribeService._sharedInstance) {
      UnsubscribeService._sharedInstance = new UnsubscribeService();
    }
    return UnsubscribeService._sharedInstance;
  }

  public async unsubscribeNotification(token: string) {
    const { userId, type } = parseVerificationToken(token) as { userId: string; type: EMAIL_SETTING };
    const setting = await this.userService.getSettings(userId);
    const settings = await this.userSetting.findOneAndUpdate(
      { user: new mongoose.Types.ObjectId(userId) },
      setting ? { [type]: false } : { ...DEFAULT_USER_SETTING, [type]: false },
      { returnOriginal: false, upsert: true },
    );
    return settings;
  }
}
