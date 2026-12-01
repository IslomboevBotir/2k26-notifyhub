import * as fs from "node:fs";
import * as path from "node:path";
import { NotificationType } from "../common";

const LOG_FILE = path.join(process.cwd(), "notifications.log");

export interface Channel {
    send(recipient: string, text: string, type: NotificationType): Promise<boolean>;
}

export class ConsoleChannel implements Channel {
    async send(recipient: string, text: string, type: NotificationType): Promise<boolean> {
        console.log(`[CONSOLE → ${recipient}] ${text}`);
        return true;
    }
}

export class FileChannel implements Channel {
    async send(recipient: string, text: string, type: NotificationType): Promise<boolean> {
        fs.appendFileSync(LOG_FILE, `[FILE → ${recipient}] ${text}\n`, "utf-8");
        console.log(`[FILE → ${recipient}] ${text} (notifications.log ga yozildi)`);
        return true;
    }
}

export class TelegramChannel implements Channel {
    async send(recipient: string, text: string, type: NotificationType): Promise<boolean> {
        console.log(`[Telegram → @${recipient}] ${text}`);
        return true;
    }
}
