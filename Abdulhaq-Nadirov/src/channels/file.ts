import * as fs from "fs";
import * as path from "path";
import { Channel } from "./base";
import { User } from "../recipients/recipients";
import { formatDate } from "../utils/date";

// xabarlarni outbox.txt fayliga yozib boradi
export class FileChannel implements Channel {
    readonly name = "file";

    constructor(private readonly filePath: string = path.resolve(process.cwd(), "outbox.txt")) {}

    send(recipient: User, text: string): boolean {
        const line = `[${formatDate(new Date())}] ${recipient.name}: ${text}\n`;
        try {
            fs.appendFileSync(this.filePath, line, "utf-8");
        } catch (err) {
            console.log(`[FILE] yozib bo'lmadi: ${(err as Error).message}`);
            return false;
        }
        console.log(`[FILE → ${path.basename(this.filePath)}] ${recipient.name} uchun yozildi`);
        return true;
    }
}
