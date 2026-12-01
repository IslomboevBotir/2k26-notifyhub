export type NotificationType = 'alert' | 'reminder' | 'promo';
export type Locale = 'uz' | 'ru' | 'en';
export type ChannelName = 'console' | 'file' | 'telegram' | 'sms';

export interface HistoryRecord {
  id: number;
  type: NotificationType;
  channel: ChannelName;
  locale: Locale;
  recipient: string;
  text: string;
  success: boolean;
  timestamp: Date;
}
