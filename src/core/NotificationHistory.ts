import { HistoryRecord, NotificationType, ChannelName, Locale } from "../common";

// Singleton: butun dastur uchun yagona tarix/statistika obyekti
export class NotificationHistory {
    private static instance: NotificationHistory;
    private records: HistoryRecord[] = [];
    private nextId = 1;

    private constructor() {
    }

    static getInstance(): NotificationHistory {
        if (!NotificationHistory.instance) {
            NotificationHistory.instance = new NotificationHistory();
        }
        return NotificationHistory.instance;
    }

    add(data: {
        type: NotificationType;
        channel: ChannelName;
        locale: Locale;
        recipient: string;
        text: string;
        success: boolean;
    }): void {
        this.records.push({ ...data, id: this.nextId++, timestamp: new Date() });
    }

    getAll(): readonly HistoryRecord[] {
        return this.records;
    }

    getStats(): { total: number; byChannel: Record<string, number>; byType: Record<string, number>; failed: number } {
        const byChannel: Record<string, number> = {};
        const byType: Record<string, number> = {};
        let failed = 0;

        for (const record of this.records) {
            byChannel[record.channel] = (byChannel[record.channel] ?? 0) + 1;
            byType[record.type] = (byType[record.type] ?? 0) + 1;
            if (!record.success) failed++;
        }

        return { total: this.records.length, byChannel, byType, failed };
    }
}
