export type ExtraLanguageCode = 'ur' | 'pa' | 'ps' | 'fa' | 'si' | 'yo' | 'el' | 'sq' | 'da' | 'sv' | 'nb';

export interface ExtraErrorConfig {
  renderDl: string;
  mergeMusicVideo: string;
  exportVideo: string;
  savePerm: string;
  sendOtp: string;
  verifySupabase: string;
  bucketMissing: string;
  bucketCheck: string;
  supabaseConn: string;
  supabaseUpload: string;
  supabaseAbort: string;
  supabaseDbSave: string;
  supabaseDbConn: string;
  fonnteBadFormat: string;
  fonnteRejected: string;
  fonnteExpired: string;
  fonnteDisconnected: string;
  fonnteSameNum: string;
  fonnteBadDest: string;
  waOtpFail: string;
  fonnteConnWithName: (n: string) => string;
  fonnteConn: string;
  deeplConnWithUsage: (u: string) => string;
  deeplConn: string;
  transConnWithTest: (t: string) => string;
  transConn: string;
  fonnteNetFail: string;
  waitOtp: (s: string) => string;
  remOtp: (n: string) => string;
  waCountryReq: (cc: string) => string;
  waDigits: (cc: string, min: string, max: string) => string;
  clipProc: (a: string, b: string) => string;
  clipNotFoundServer: (n: string) => string;
  clipSourceMissing: (n: string) => string;
  clipDlFail: (n: string) => string;
  clipEmpty: (n: string) => string;
  userNotFound: (u: string) => string;
  insufficientCoins: (req: string, bal: string) => string;
  statusMap: Record<string, (code: string) => string>;
  reqFail: (code: string) => string;
  parseFail: string;
  uploadFail: string;
  netFail: string;
}

export interface ExtraNotificationConfig {
  starLike: string;
  newStar: string;
  replyTitle: string;
  newComment: string;
  newFollower: string;
  newMsg: string;
  liveStarted: string;
  giftPrefix: string;
  gaveStar: (a: string) => string;
  gaveStarVideo: (a: string, v: string) => string;
  startedFollow: (a: string) => string;
  commentedWith: (a: string, c: string) => string;
  commented: (a: string) => string;
  repliedWith: (a: string, r: string) => string;
  replied: (a: string) => string;
  msgWith: (a: string, m: string) => string;
  msg: (a: string) => string;
  isLive: (a: string, t: string) => string;
  sentGift: (s: string, mult: string, g: string, c: string) => string;
}

export interface ExtraTransactionConfig {
  bonus: string;
  liveGifts: string;
  withdraw: string;
  topUp: string;
  coins: string;
  sent: (mult: string, gift: string, rec: string) => string;
  recv: (mult: string, gift: string, sender: string) => string;
}

export interface ExtraLocaleTranslatorPack {
  videoCategory: Record<string, string>;
  shopCategory: Record<string, string>;
  giftCategory: Record<string, string>;
  giftNameByCode: Record<string, string>;
  giftNameByName: Record<string, string>;
  giftBracket: Record<string, string>;
  filterLabel: Record<string, string>;
  exactError: Record<string, string>;
  errorDynamic: ExtraErrorConfig;
  notification: ExtraNotificationConfig;
  transaction: ExtraTransactionConfig;
  shopTitle: Record<string, string>;
  shopDesc: Record<string, string>;
}
