/**
 * TASHQI "eski" kutubxona. UNI O'ZGARTIRIB BO'LMAYDI (shartga ko'ra).
 * Muvaffaqiyatli bo'lsa 200, xato bo'lsa 400 qaytaradi.
 */
export class LegacySmsGateway {
  sendSms(phone: string, payload: Uint8Array, priorityCode: number): number {
    const isValidPhone = /^\+998\d{9}$/.test(phone);
    if (!isValidPhone || payload.length === 0) {
      return 400;
    }
    const text = new TextDecoder().decode(payload);
    console.log(`[SMS → ${phone}] (priority ${priorityCode}) ${text}`);
    return 200;
  }
}