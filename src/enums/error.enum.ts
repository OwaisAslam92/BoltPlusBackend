export enum ErrorCode {
  MFA_ENABLED = 'mfa_verification_enabled', // need mfa auth code verification
  MFA_NOT_ENABLED = 'mfa_verification_not_enabled', // need mfa auth code verification
  MFA_TOKEN_REQUIRED = 'mfa_token_required', // need mfa auth code verification

  // socket errors
  STREAM_MESSAGE_VALIDATION = 'stream_message_validation',
  STREAM_MESSAGE_CREATE = 'stream_message_create',
  CHANNEL_MESSAGE_VALIDATION = 'channel_message_validation',
  CHANNEL_MESSAGE_CREATE = 'channel_message_create',
  NFT_MESSAGE_VALIDATION = 'nft_message_validation',
  NFT_MESSAGE_CREATE = 'nft_message_create',
  BANNED = 'banned',
}
