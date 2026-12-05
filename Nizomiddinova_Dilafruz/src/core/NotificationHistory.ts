export interface HistoryRecord {
  recipient: string;
  type: string;
  channel?: string;
  message: string;
  date: Date;
  success?: boolean;
}

export class NotificationHistory {
  private static instance: NotificationHistory;
  private records: HistoryRecord[] = [];
  private constructor() {}

  public static getInstance(): NotificationHistory {
    if (!NotificationHistory.instance) NotificationHistory.instance = new NotificationHistory();
    return NotificationHistory.instance;
  }

  addRecord(record: HistoryRecord): void {
    this.records.push({
      ...record,
      channel: record.channel ?? "console",
      success: record.success ?? true
    });
  }
  getRecords(): HistoryRecord[] { return [...this.records]; }

  showHistory(): void {
    console.log("\n----- NOTIFICATION HISTORY -----");
    if (!this.records.length) { console.log("Tarix bo'sh."); return; }
    this.records.forEach((r, i) => console.log(`${i + 1}. [${r.success ? "OK" : "ERROR"}] ${r.type} via ${r.channel} → ${r.recipient}: ${r.message}`));
  }

  showStats(): void {
    const channels: Record<string, number> = {};
    const types: Record<string, number> = {};
    let failures = 0;
    for (const r of this.records) {
      const channel = r.channel ?? "console";
      channels[channel] = (channels[channel] ?? 0) + 1;
      types[r.type] = (types[r.type] ?? 0) + 1;
      if (!r.success) failures++;
    }
    console.log("\n----- STATISTICS ------");
    console.log(`Jami yuborilgan: ${this.records.length}`);
    console.log(`Kanallar: ${Object.entries(channels).map(([k, v]) => `${k}: ${v}`).join(" | ") || "yo'q"}`);
    console.log(`Turlar: ${Object.entries(types).map(([k, v]) => `${k}: ${v}`).join(" | ") || "yo'q"}`);
    console.log(`Xatolar: ${failures}`);
  }
}
