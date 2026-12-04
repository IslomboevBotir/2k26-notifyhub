import { Channel } from "./base";
import { User } from "../recipients/recipients";

// eng oddiy kanal - shunchaki ekranga chiqaradi
export class ConsoleChannel implements Channel {
    readonly name = "console";

    send(recipient: User, text: string): boolean {
        console.log(`[CONSOLE → ${recipient.name}] ${text}`);
		return true
    }
}
