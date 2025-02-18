import * as jwt from 'jsonwebtoken';

import { BOLT_APPS, Env } from '_app/config';
import { EMAIL_SETTING } from '_app/config/userSetting';

export const userNameRegex = /^(?=.{3,32}$)(?:[a-zA-Z\d]+(?:(?:\.|-|_)[a-zA-Z\d])*)+$/;

export const generateAdminInviteLink = (email: string) => {
  const token = jwt.sign({ email }, Env.JWT_SECRET, { expiresIn: '48h' });
  return { link: `${BOLT_APPS.BOLT_TV_ADMIN_PANEL}/accept-invite?token=${token}`, token };
};

export const generateEmailVerificationLink = (email: string) => {
  const token = jwt.sign({ email }, Env.JWT_SECRET, { expiresIn: '24h' });
  return { link: `${BOLT_APPS.BOLT_TV_WEBAPP}/email-verify?token=${token}`, token };
};

export const generateResetPasswordLink = (email: string) => {
  const token = jwt.sign({ email }, Env.JWT_SECRET, { expiresIn: '24h' });
  return { link: `${BOLT_APPS.BOLT_TV_WEBAPP}/reset-password?token=${token}&email=${email}`, token };
};

export const generateEmailUnsubscribeLink = (userId: string, type: EMAIL_SETTING) => {
  const token = jwt.sign({ userId, type }, Env.JWT_SECRET);
  return { link: `${BOLT_APPS.BOLT_TV_WEBAPP}/unsubscribe/email-notification?token=${token}`, token };
};

export const parseVerificationToken = (token: string) => {
  return jwt.verify(token, Env.JWT_SECRET);
};
