import * as fs from 'fs';
import * as path from 'path';

const templatePath: string = path.join(__dirname, '../../src/emailTemplates/');
const resetPasswordTemplate: string = fs.readFileSync(templatePath+'forgot-password.html', 'utf-8');
const emailVarificationTemplate: string = fs.readFileSync(templatePath+'verify-email.html', 'utf-8');
const videoAvailableTemplate: string = fs.readFileSync(templatePath+'feed-post-available.html', 'utf-8');
const liveStreamTemplate: string = fs.readFileSync(templatePath+'live-stream.html', 'utf-8');
const adminInviteTemplate: string = fs.readFileSync(templatePath+'admin-invitation.html', 'utf-8');
const suspendAccountTemplate: string = fs.readFileSync(templatePath+'suspend-account.html', 'utf-8');
const activateAccountTemplate: string = fs.readFileSync(templatePath+'reactivate-account.html', 'utf-8');

export const EMAIL_TEMPLATES = {
  EMAIL_VERIFICATION: emailVarificationTemplate, //'EmailVerification',
  RESET_PASSWORD: resetPasswordTemplate, //'ResetPassword',
  VIDEO_AVAILABLE: videoAvailableTemplate, //'VideoAvailable',
  LIVE_STREAM_EVENT:  liveStreamTemplate, //'LiveStreamEvent',
  ADMIN_INVITE: adminInviteTemplate, //'AdminInvite',
  SUSPEND_ACCOUNT: suspendAccountTemplate, //'SuspendAccount',
  ACTIVATE_ACCOUNT: activateAccountTemplate, //'ActivateAccount',
}

export const EMAIL_TEMPLATE_SUBJECT = {
  EMAIL_VERIFICATION: 'Please verify your email address',
  RESET_PASSWORD: 'Bolt+ Password Reset',
  VIDEO_AVAILABLE: 'Your video is ready',
  LIVE_STREAM_EVENT: '{{streamer_name}} is Live',
  ADMIN_INVITE: "You're invited: Bolt+ Admin",
  SUSPEND_ACCOUNT: 'Account Suspension Notification',
  ACTIVATE_ACCOUNT: 'Account Activation Notification',
};

export const BOLT_PLUS_NO_REPLY_EMAIL = 'noreply@boltplus.tv';
