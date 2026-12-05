export class LegacySmsService {

  sendSms(phone: string, payload: Buffer, priorityCode: number): number {
    const text = payload.toString("utf-8");
    console.log(`\n[SMS → ${phone}] ${text} (priority ${priorityCode})`);
    return phone.length > 0 ? 200 : 400;
  }
}
