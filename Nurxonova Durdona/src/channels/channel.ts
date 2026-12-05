import { appendFileSync } from "node:fs";

// Bridge Pattern: xabar yuborish kanallarini ajratish
export interface Channel {
    send(recipient: string, text: string): boolean;
}

export class ConsoleChannel implements Channel {
    send(recipient: string, text: string): boolean {
        console.log(`[CONSOLE → ${recipient}] ${text}`);
        return true;
    }
}

export class FileChannel implements Channel {
    send(recipient: string, text: string): boolean {
        appendFileSync("messages.txt", `${recipient}: ${text}\n`);
        console.log("Xabar faylga yozildi");
        return true;
    }
}

export class TelegramChannel implements Channel {
    send(recipient: string, text: string): boolean {
        console.log(`[TELEGRAM → ${recipient}] ${text}`);
        return true;
    }
}