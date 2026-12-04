import { NotificationKind } from "../notifications/kind";

export interface HistoryRecord {
    time: Date;
    kind: NotificationKind;
    channel: string;
    locale: string;
    recipient: string;
    text: string;
    success: boolean;
}

export interface Stats {
    total: number;
    failed: number;
    byChannel: Record<string, number>;
    byKind: Record<string, number>;
}

/**
 * Singleton
 *
 * Tarix butun dastur uchun bitta bo'lishi kerak: Notification qayerda yaratilmasin
 * hammasi bir joyga yozadi, statistika ham shu yerdan hisoblanadi.
 * Konstruktor private, obyektni faqat getInstance() orqali olish mumkin.
 *
 * Kamchiligi - global holat, testlarda tozalash kerak boladi (clear() shuning uchun bor).
 */
export class NotificationHistory {
    private static instance: NotificationHistory | null = null;
    private records: HistoryRecord[] = [];

    private constructor() {}

    static getInstance(): NotificationHistory {
        if (!NotificationHistory.instance) {
            NotificationHistory.instance = new NotificationHistory();
        }
        return NotificationHistory.instance;
    }

    add(record: HistoryRecord): void {
        this.records.push(record);
    }

    all(): readonly HistoryRecord[] {
        return this.records;
    }

    clear(): void {
        this.records = [];
    }

    stats(): Stats {
        const s: Stats = { total: this.records.length, failed: 0, byChannel: {}, byKind: {} };
        for (const r of this.records) {
            s.byChannel[r.channel] = (s.byChannel[r.channel] ?? 0) + 1;
            s.byKind[r.kind] = (s.byKind[r.kind] ?? 0) + 1;
            if (!r.success) s.failed++;
        }
        return s;
    }
}
