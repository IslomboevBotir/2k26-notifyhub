import { CHANNEL_NAMES } from "../channels/Channel";
import type { ChannelName } from "../channels/Channel";
import { NOTIFICATION_KINDS } from "../notifications/NotificationKind";
import type { NotificationKind } from "../notifications/NotificationKind";
import { formatDate } from "./formatDate";

export interface HistoryEntry {
  readonly at: Date;
  readonly kind: NotificationKind;
  readonly channel: ChannelName;
  readonly recipient: string;
  readonly text: string;
  readonly success: boolean;
}

export interface Stats {
  total: number;
  failed: number;
  byChannel: Record<ChannelName, number>;
  byKind: Record<NotificationKind, number>;
}

/**
 * SINGLETON: butun dastur uchun yagona tarix obyekti.
 * Konstruktor private, nusxaga faqat getInstance() orqali kiriladi.
 */
export class NotificationHistory {
  private static instance: NotificationHistory | null = null;
  private readonly entries: HistoryEntry[] = [];

  private constructor() {}

  static getInstance(): NotificationHistory {
    if (NotificationHistory.instance === null) {
      NotificationHistory.instance = new NotificationHistory();
    }
    return NotificationHistory.instance;
  }

  record(entry: HistoryEntry): void {
    this.entries.push(entry);
  }

  getStats(): Stats {
    const byChannel: Record<ChannelName, number> = { console: 0, file: 0, telegram: 0, sms: 0 };
    const byKind: Record<NotificationKind, number> = { alert: 0, reminder: 0, promo: 0 };
    let failed = 0;

    for (const entry of this.entries) {
      byChannel[entry.channel]++;
      byKind[entry.kind]++;
      if (!entry.success) {
        failed++;
      }
    }
    return { total: this.entries.length, failed, byChannel, byKind };
  }

  printHistory(): void {
    if (this.entries.length === 0) {
      console.log("Tarix bo'sh.");
      return;
    }
    this.entries.forEach((e, index) => {
      const mark = e.success ? "✅" : "❌";
      console.log(
        `${index + 1}. [${formatDate(e.at)}] ${e.channel}/${e.kind} → ${e.recipient}: ${e.text} ${mark}`,
      );
    });
  }

  printStats(): void {
    const stats = this.getStats();
    const channels = CHANNEL_NAMES.map((n) => `${n}: ${stats.byChannel[n]}`).join(" | ");
    const kinds = NOTIFICATION_KINDS.map((k) => `${k}: ${stats.byKind[k]}`).join(" | ");

    console.log(`Jami yuborilgan: ${stats.total}`);
    console.log(`  ${channels}`);
    console.log(`  ${kinds}`);
    console.log(`  Xatolar: ${stats.failed}`);
  }
}