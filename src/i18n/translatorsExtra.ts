import type { AppLanguage } from './types';
import { TRANSLATOR_PACK_DA } from './translators/da';
import { TRANSLATOR_PACK_EL } from './translators/el';
import { TRANSLATOR_PACK_FA } from './translators/fa';
import { TRANSLATOR_PACK_NB } from './translators/nb';
import { TRANSLATOR_PACK_PA } from './translators/pa';
import { TRANSLATOR_PACK_PS } from './translators/ps';
import { TRANSLATOR_PACK_SI } from './translators/si';
import { TRANSLATOR_PACK_SQ } from './translators/sq';
import { TRANSLATOR_PACK_SV } from './translators/sv';
import type { ExtraLanguageCode, ExtraLocaleTranslatorPack } from './translators/types';
import { TRANSLATOR_PACK_UR } from './translators/ur';
import { TRANSLATOR_PACK_YO } from './translators/yo';

const PACKS: Record<ExtraLanguageCode, ExtraLocaleTranslatorPack> = {
  ur: TRANSLATOR_PACK_UR,
  pa: TRANSLATOR_PACK_PA,
  ps: TRANSLATOR_PACK_PS,
  fa: TRANSLATOR_PACK_FA,
  si: TRANSLATOR_PACK_SI,
  yo: TRANSLATOR_PACK_YO,
  el: TRANSLATOR_PACK_EL,
  sq: TRANSLATOR_PACK_SQ,
  da: TRANSLATOR_PACK_DA,
  sv: TRANSLATOR_PACK_SV,
  nb: TRANSLATOR_PACK_NB,
};

export function isExtraLanguage(language: AppLanguage): language is ExtraLanguageCode {
  return (
    language === 'ur' ||
    language === 'pa' ||
    language === 'ps' ||
    language === 'fa' ||
    language === 'si' ||
    language === 'yo' ||
    language === 'el' ||
    language === 'sq' ||
    language === 'da' ||
    language === 'sv' ||
    language === 'nb'
  );
}

export function translateExtraCategory(cat: string, language: ExtraLanguageCode): string {
  return PACKS[language].videoCategory[cat] ?? cat;
}

export function translateExtraShopCategory(cat: string, language: ExtraLanguageCode): string {
  return PACKS[language].shopCategory[cat] ?? cat;
}

export function translateExtraGiftCategory(cat: string, language: ExtraLanguageCode): string {
  return PACKS[language].giftCategory[cat] ?? cat;
}

export function translateExtraGiftName(
  codeOrName: string,
  fallbackName: string,
  language: ExtraLanguageCode
): string {
  const pack = PACKS[language];
  return pack.giftNameByCode[codeOrName] ?? pack.giftNameByName[fallbackName] ?? fallbackName;
}

export function translateExtraGiftBracket(bracketLabel: string, language: ExtraLanguageCode): string {
  return PACKS[language].giftBracket[bracketLabel] ?? bracketLabel;
}

export function translateExtraFilterLabel(label: string, language: ExtraLanguageCode): string {
  return PACKS[language].filterLabel[label] ?? label;
}

export function translateExtraError(trimmed: string, language: ExtraLanguageCode): string {
  const pack = PACKS[language];
  if (pack.exactError[trimmed]) return pack.exactError[trimmed];
  const c = pack.errorDynamic;

  if (trimmed.startsWith('Gagal merender video unduhan:')) return c.renderDl;
  if (trimmed.startsWith('Gagal menggabungkan musik & video:')) return c.mergeMusicVideo;
  if (trimmed.startsWith('Gagal mengekspor video:')) return c.exportVideo;
  if (trimmed.startsWith('Gagal menyimpan data video ke penyimpanan permanen:')) return c.savePerm;
  if (trimmed.startsWith('Gagal mengirim OTP:')) return c.sendOtp;
  if (trimmed.startsWith('Gagal memverifikasi sesi Supabase')) return c.verifySupabase;
  if (trimmed.startsWith('Bucket Supabase')) return c.bucketMissing;
  if (trimmed.startsWith('Gagal memeriksa bucket')) return c.bucketCheck;
  if (trimmed.startsWith('Koneksi ke Supabase Storage gagal')) return c.supabaseConn;
  if (trimmed.startsWith('Gagal mengunggah file video ke Supabase Storage')) return c.supabaseUpload;
  if (trimmed.startsWith('Upload ke Supabase Storage terputus')) return c.supabaseAbort;
  if (trimmed.startsWith('Gagal menyimpan data video ke database Supabase')) return c.supabaseDbSave;
  if (trimmed.startsWith('Koneksi database Supabase gagal')) return c.supabaseDbConn;
  if (trimmed.startsWith('Invalid Token — Format token Fonnte')) return c.fonnteBadFormat;
  if (trimmed.startsWith('Invalid Token —')) return c.fonnteRejected;
  if (trimmed.startsWith('Token Expired —')) return c.fonnteExpired;
  if (trimmed.startsWith('Perangkat Terputus —') || trimmed.startsWith('Perangkat WhatsApp Fonnte sedang terputus')) {
    return c.fonnteDisconnected;
  }
  if (trimmed.startsWith('Nomor tujuan tidak boleh sama') || trimmed.startsWith('Nomor tujuan (')) return c.fonnteSameNum;
  if (trimmed.startsWith('Nomor WhatsApp tujuan tidak valid')) return c.fonnteBadDest;
  if (trimmed.startsWith('Pengiriman OTP WhatsApp gagal')) return c.waOtpFail;
  if (trimmed.startsWith('Terhubung ke Fonnte WhatsApp API')) {
    const nameMatch = trimmed.match(/\(([^)]+)\)/);
    return nameMatch ? c.fonnteConnWithName(nameMatch[1]) : c.fonnteConn;
  }
  if (trimmed.startsWith('Terhubung ke DeepL Translation API')) {
    const usageMatch = trimmed.match(/\(([^)]+)\)/);
    return usageMatch ? c.deeplConnWithUsage(usageMatch[1]) : c.deeplConn;
  }
  if (trimmed.startsWith('Terhubung ke Translation API')) {
    const testMatch = trimmed.match(/\(uji: "([^"]+)"\)/);
    return testMatch ? c.transConnWithTest(testMatch[1]) : c.transConn;
  }
  if (/^Koneksi ke server (?:WhatsApp )?Fonnte(?: API)? gagal/i.test(trimmed)) return c.fonnteNetFail;

  const waitOtpMatch = trimmed.match(/^Tunggu (\d+) detik sebelum mengirim ulang OTP\.$/);
  if (waitOtpMatch) return c.waitOtp(waitOtpMatch[1]);

  const remainingOtpMatch = trimmed.match(/^Kode OTP tidak sesuai\. Sisa percobaan: (\d+) kali\.$/);
  if (remainingOtpMatch) return c.remOtp(remainingOtpMatch[1]);

  const phoneCountryRequiredMatch = trimmed.match(/^Masukkan nomor WhatsApp yang valid untuk negara \((\+\d+)\)\.$/);
  if (phoneCountryRequiredMatch) return c.waCountryReq(phoneCountryRequiredMatch[1]);

  const phoneDigitsMatch = trimmed.match(
    /^Nomor WhatsApp tidak valid untuk (\+\d+) \(harus (\d+)[–-](\d+) digit setelah kode negara\)\.$/
  );
  if (phoneDigitsMatch) return c.waDigits(phoneDigitsMatch[1], phoneDigitsMatch[2], phoneDigitsMatch[3]);

  const clipProcMatch = trimmed.match(/^Memproses klip (\d+) dari (\d+)\.\.\.$/);
  if (clipProcMatch) return c.clipProc(clipProcMatch[1], clipProcMatch[2]);

  const clipNotFoundServer = trimmed.match(/^File video klip ke-(\d+) tidak ditemukan di server\.$/);
  if (clipNotFoundServer) return c.clipNotFoundServer(clipNotFoundServer[1]);

  const clipSourceMissing = trimmed.match(/^File video sumber ke-(\d+) tidak ditemukan\.$/);
  if (clipSourceMissing) return c.clipSourceMissing(clipSourceMissing[1]);

  const clipDownloadFailed = trimmed.match(/^Gagal mengunduh klip sumber ke-(\d+)\.$/);
  if (clipDownloadFailed) return c.clipDlFail(clipDownloadFailed[1]);

  const clipEmpty = trimmed.match(/^File klip sumber ke-(\d+) kosong\.$/);
  if (clipEmpty) return c.clipEmpty(clipEmpty[1]);

  const userNotFoundMatch = trimmed.match(/^Pengguna @([^\s]+) tidak ditemukan\.$/);
  if (userNotFoundMatch) return c.userNotFound(userNotFoundMatch[1]);

  const insufficientCoinsMatch = trimmed.match(
    /^Saldo koin tidak mencukupi\. Diperlukan ([\d.,]+) koin, saldo Anda ([\d.,]+) koin\.$/
  );
  if (insufficientCoinsMatch) return c.insufficientCoins(insufficientCoinsMatch[1], insufficientCoinsMatch[2]);

  const statusErrMatch = trimmed.match(
    /^(Gagal mengirim OTP|Verifikasi OTP gagal|Pendaftaran WhatsApp gagal|Pengiriman pesan gagal|Gagal menerjemahkan|Gagal menerjemahkan dengan DeepL|API Key DeepL ditolak) \((\d+)\)\.?$/
  );
  if (statusErrMatch) {
    const fn = c.statusMap[statusErrMatch[1]];
    return fn ? fn(statusErrMatch[2]) : c.reqFail(statusErrMatch[2]);
  }

  const serverErrMatch = trimmed.match(/^Permintaan gagal \((\d+)\)\.?$/);
  if (serverErrMatch) return c.reqFail(serverErrMatch[1]);

  if (/gagal memproses respons server/i.test(trimmed)) return c.parseFail;
  if (/upload gagal/i.test(trimmed)) return c.uploadFail;
  if (/failed to fetch|network/i.test(trimmed)) return c.netFail;

  return trimmed;
}

export function translateExtraNotification(
  title: string,
  body: string,
  language: ExtraLanguageCode
): { title: string; body: string } {
  const cfg = PACKS[language].notification;
  let nextTitle = title;
  if (title === 'Bintang Suka') nextTitle = cfg.starLike;
  else if (title === 'Bintang Baru') nextTitle = cfg.newStar;
  else if (title === 'Balasan Komentar') nextTitle = cfg.replyTitle;
  else if (title === 'Komentar Baru') nextTitle = cfg.newComment;
  else if (title === 'Pengikut Baru') nextTitle = cfg.newFollower;
  else if (title === 'Pesan Baru') nextTitle = cfg.newMsg;
  else if (title === 'Siaran Live Dimulai') nextTitle = cfg.liveStarted;
  else if (title.startsWith('Hadiah Magic Lex: ')) {
    const giftName = title.slice('Hadiah Magic Lex: '.length);
    nextTitle = `${cfg.giftPrefix}: ${translateExtraGiftName('', giftName, language)}`;
  }

  let nextBody = body;
  const starMatch = body.match(/^([^\s]+) memberi bintang pada videomu\.$/);
  if (starMatch) {
    const actor = starMatch[1].startsWith('@') ? starMatch[1] : `@${starMatch[1]}`;
    nextBody = cfg.gaveStar(actor);
  } else {
    const specificKamuMatch = body.match(/^([^\s]+) memberi bintang pada video (.+?) kamu\.$/);
    if (specificKamuMatch) {
      nextBody = cfg.gaveStarVideo(specificKamuMatch[1], specificKamuMatch[2]);
    } else {
      const specificStarMatch = body.match(/^([^\s]+) memberi bintang pada video (.+)\.$/);
      if (specificStarMatch) {
        nextBody = cfg.gaveStarVideo(specificStarMatch[1], specificStarMatch[2]);
      }
    }
  }

  const followMatch = body.match(/^([^\s]+) mulai mengikuti kamu\.$/);
  if (followMatch) {
    nextBody = cfg.startedFollow(followMatch[1]);
  }

  const commentMatch = body.match(/^([^\s]+) mengomentari videomu(?::\s*(.+))?$/);
  if (commentMatch) {
    nextBody = commentMatch[2]
      ? cfg.commentedWith(commentMatch[1], commentMatch[2])
      : cfg.commented(commentMatch[1]);
  }

  const replyMatch = body.match(/^([^\s]+) membalas komentarmu(?::\s*(.+))?$/);
  if (replyMatch) {
    nextBody = replyMatch[2]
      ? cfg.repliedWith(replyMatch[1], replyMatch[2])
      : cfg.replied(replyMatch[1]);
  }

  const msgMatch = body.match(/^([^\s]+) mengirim pesan(?::\s*(.+))?$/);
  if (msgMatch) {
    nextBody = msgMatch[2] ? cfg.msgWith(msgMatch[1], msgMatch[2]) : cfg.msg(msgMatch[1]);
  }

  const liveMatch = body.match(/^(.+) sedang Live: (.+)$/);
  if (liveMatch) {
    nextBody = cfg.isLive(liveMatch[1], liveMatch[2]);
  }

  const giftBodyMatch = body.match(/^(.+) mengirim (\d+x )?(.+?) \(\+([\d.,]+) koin\)\.$/);
  if (giftBodyMatch) {
    const sender = giftBodyMatch[1];
    const mult = giftBodyMatch[2] ? `${giftBodyMatch[2].replace('x ', '')}× ` : '';
    const giftName = translateExtraGiftName('', giftBodyMatch[3], language);
    const coins = giftBodyMatch[4];
    nextBody = cfg.sentGift(sender, mult, giftName, coins);
  }

  return { title: nextTitle, body: nextBody };
}

export function translateExtraTransactionDescription(
  description: string,
  language: ExtraLanguageCode
): string {
  const cfg = PACKS[language].transaction;
  if (description === 'Bonus Kreator Aurora (Simulasi DEMO)') return cfg.bonus;
  if (description === 'Hadiah Siaran Langsung (Simulasi DEMO)') return cfg.liveGifts;
  if (description === 'Permintaan penarikan dana DEMO (Menunggu Payment Gateway)') return cfg.withdraw;
  if (description.startsWith('Top-up DEMO')) {
    return description.replace('Top-up DEMO', cfg.topUp).replace('koin', cfg.coins);
  }

  const sentMatch = description.match(/^Mengirim (\d+x )?(.+?) ke (.+?) di Live$/);
  if (sentMatch) {
    const mult = sentMatch[1] ? `${sentMatch[1].replace('x ', '')}× ` : '';
    const giftName = translateExtraGiftName('', sentMatch[2], language);
    return cfg.sent(mult, giftName, sentMatch[3]);
  }

  const recvMatch = description.match(/^Menerima (\d+x )?(.+?) dari @([^\s]+) di Live$/);
  if (recvMatch) {
    const mult = recvMatch[1] ? `${recvMatch[1].replace('x ', '')}× ` : '';
    const giftName = translateExtraGiftName('', recvMatch[2], language);
    return cfg.recv(mult, giftName, recvMatch[3]);
  }

  return description;
}

export function translateExtraShopProduct(
  title: string,
  description: string,
  language: ExtraLanguageCode
): { title: string; description: string } {
  const pack = PACKS[language];
  return {
    title: pack.shopTitle[title] ?? title,
    description: pack.shopDesc[description] ?? description,
  };
}
