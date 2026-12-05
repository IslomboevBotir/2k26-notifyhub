import * as readline from "node:readline/promises";
import { NotifyHub } from "./core/hub";
import { NotificationBuilder } from "./core/builder";
import { User, Group } from "./recipients/recipients";
import type { Recipient } from "./recipients/recipients";

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

const hub = new NotifyHub();

const ali = new User("Ali", "+998901112233");
const vali = new User("Vali", "+998907778899");

const group301 = new Group("301-guruh");
group301.add(ali);

const group302 = new Group("302-guruh");
group302.add(vali);

const group = new Group("3-kurs");
group.add(group301);
group.add(group302);

const recipients: Record<string, Recipient> = {
    ali,
    vali,
    "301-guruh": group301,
    "302-guruh": group302,
    "3-kurs": group
};

async function main() {
    while (true) {
        console.log("\n========= NotifyHub =========");
        console.log("1. Bildirishnoma yuborish");
        console.log("2. Tarix");
        console.log("3. Statistika");
        console.log("0. Chiqish");

        const choice = await rl.question("> ");

        if (choice === "1") {
            const type = (await rl.question(
                "Tur (alert/reminder/promo): "
            )).trim().toLowerCase();

            const locale = (await rl.question(
                "Til (uz/ru/en): "
            )).trim().toLowerCase();

            const channel = (await rl.question(
                "Kanal (console/file/telegram/sms): "
            )).trim().toLowerCase();

            if (
                !["alert", "reminder", "promo"].includes(type) ||
                !["uz", "ru", "en"].includes(locale) ||
                !["console", "file", "telegram", "sms"].includes(channel)
            ) {
                console.log("Noto'g'ri ma'lumot kiritildi");
                continue;
            }

            const name = (await rl.question(
                "Qabul qiluvchi (Ali/Vali/3-kurs/telefon): "
            )).trim();

            const text = await rl.question("Matn: ");

            const options = await rl.question(
                "Qo'shimchalar (timestamp, signature, encrypt, urgent): "
            );

            const recipient =
                recipients[name.toLowerCase()] ??
                new User(name, name);

            const builder = new NotificationBuilder()
                .type(type)
                .locale(locale)
                .channel(channel)
                .to(recipient)
                .text(text);

            for (const item of options.split(",")) {
                const option = item.trim().toLowerCase();

                if (option === "timestamp")
                    builder.withTimestamp();

                if (option === "signature")
                    builder.withSignature();

                if (option === "encrypt")
                    builder.withEncrypt();

                if (option === "urgent")
                    builder.withUrgent();
            }

            hub.send(builder);

        } else if (choice === "2") {
            hub.showHistory();

        } else if (choice === "3") {
            hub.showStats();

        } else if (choice === "0") {
            console.log("Dastur yakunlandi");
            break;

        } else {
            console.log("Noto'g'ri tanlov");
        }
    }

    rl.close();
}

main();