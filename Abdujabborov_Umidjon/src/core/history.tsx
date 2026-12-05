/**
 * @pattern Singleton (Creational Pattern)
 * @purpose Butun dastur davomida yagona `NotificationHistory` nusxasini ta'minlaydi.
 * Barcha yuborilgan xabarlar tarixini saqlaydi va kanallar/turlar bo'yicha statistika hisoblaydi.
 */

import { NotificationCategory } from "../channels/base";

export interface HistoryEntry {
  timestamp: string;
  category: NotificationCategory;
  channel: string;
  locale: string;
  recipient: string;
  message: string;
  success: boolean;
}

export interface HistoryStats {
  totalSent: number;
  failedCount: number;
  byChannel: Record<string, number>;
  byCategory: Record<NotificationCategory, number>;
}

export class NotificationHistory {
  private static instance: NotificationHistory | null = null;
  private readonly entries: HistoryEntry[] = [];

  private constructor() {}

  public static getInstance(): NotificationHistory {
    if (!NotificationHistory.instance) {
      NotificationHistory.instance = new NotificationHistory();
    }
    return NotificationHistory.instance;
  }

  public record(entry: HistoryEntry): void {
    this.entries.push(entry);
  }

  public getAll(): HistoryEntry[] {
    return [...this.entries];
  }

  public getStats(): HistoryStats {
    const byChannel: Record<string, number> = {
      console: 0,
      file: 0,
      telegram: 0,
      sms: 0,
    };

    const byCategory: Record<NotificationCategory, number> = {
      alert: 0,
      reminder: 0,
      promo: 0,
    };

    let failedCount = 0;

    for (const item of this.entries) {
      if (item.success) {
        byChannel[item.channel] = (byChannel[item.channel] ?? 0) + 1;
        byCategory[item.category] = (byCategory[item.category] ?? 0) + 1;
      } else {
        failedCount++;
      }
    }

    return {
      totalSent: this.entries.filter((e) => e.success).length,
      failedCount,
      byChannel,
      byCategory,
    };
  }
}
