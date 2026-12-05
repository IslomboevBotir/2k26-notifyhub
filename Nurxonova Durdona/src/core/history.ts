interface HistoryRecord {
    type: string;
    channel: string;
    recipient: string;
    text: string;
    success: boolean;
}

// Singleton: barcha xabarlar yagona tarixda saqlanadi
export class NotificationHistory {
    private static instance: NotificationHistory;
    private records: HistoryRecord[] = [];

    private constructor() {}

    static getInstance(): NotificationHistory {
        if (!this.instance) {
            this.instance = new NotificationHistory();
        }

        return this.instance;
    }

    add(record: HistoryRecord): void {
        this.records.push(record);
    }

    showHistory(): void {
        if (this.records.length === 0) {
            console.log("Tarix bo'sh");
            return;
        }

        console.table(this.records);
    }

    showStats(): void {
        const successful = this.records.filter(r => r.success);

        console.log("Jami yuborilgan:", successful.length);

        for (const channel of ["console", "file", "telegram", "sms"]) {
            console.log(
                channel,
                successful.filter(r => r.channel === channel).length
            );
        }

        for (const type of ["alert", "reminder", "promo"]) {
            console.log(
                type,
                successful.filter(r => r.type === type).length
            );
        }

        console.log("Xatolar:", this.records.length - successful.length);
    }
}