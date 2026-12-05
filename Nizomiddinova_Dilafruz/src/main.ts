import { createInterface } from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";
import { NotifyHub } from "./core/NotifyHub.js";

const rl = createInterface({ input, output });
const hub = new NotifyHub();

async function sendMenu(): Promise<void> {
  const type = (await rl.question("Tur (alert / reminder / promo): ")).trim().toLowerCase();
  if (!["alert", "reminder", "promo"].includes(type)) { console.log("Noto'g'ri tur."); return; }
  const locale = (await rl.question("Til (uz / ru / en): ")).trim().toLowerCase();
  if (!["uz", "ru", "en"].includes(locale)) { console.log("Noto'g'ri til."); return; }
  const channel = (await rl.question("Kanal (console / file / telegram / sms): ")).trim().toLowerCase();
  if (!["console", "file", "telegram", "sms"].includes(channel)) { console.log("Noto'g'ri kanal."); return; }
  const recipient = (await rl.question("Qabul qiluvchi (ism yoki guruh: 3-kurs): ")).trim();
  const text = (await rl.question("Matn: ")).trim();
  const extrasText = (await rl.question("Qo'shimchalar (timestamp, signature, encrypt, urgent): ")).trim();
  const extras = extrasText ? extrasText.split(/[,\s]+/) : [];
  hub.send(type as "alert" | "reminder" | "promo", locale, channel, recipient, text, extras);
}

async function main(): Promise<void> {
  console.log("\n---- NotifyHub ----");
  let running = true;
  while (running) {
    console.log("\n1. Bildirishnoma yuborish");
    console.log("2. Tarix");
    console.log("3. Statistika");
    console.log("4. Tarqatma shablonlari");
    console.log("0. Chiqish");
    const choice = (await rl.question("> ")).trim();
    switch (choice) {
      case "1": await sendMenu(); break;
      case "2": hub.showHistory(); break;
      case "3": hub.showStats(); break;
      case "4":
        console.log("\nMavjud shablonlar:");
        console.log("1. Uzbekcha imtihon eslatmasi");
        console.log("2. Ruscha aksiyaviy bildirishnoma");
        console.log("3. English alert template");
        break;
      case "0": console.log("Xayr!"); running = false; break;
      default: console.log("Noto'g'ri tanlov.");
    }
  }
  rl.close();
}

main().catch(error => { console.error("Xato:", error); rl.close(); process.exitCode = 1; });
