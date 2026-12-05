/**
 * NotifyHub — Konsol ilovasi kirish nuqtasi
 * Interaktiv menyu orqali Facade (`NotifyHub`) bilan ishlaydi.
 */

import * as readline from "readline";
import { NotifyHub } from "./core/hub";
import { NotificationCategory } from "./channels/base";
import { ChannelType } from "./channels/channelFactory";
import { DecoratorOption } from "./templates/campaignPrototype";

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

const ask = (question: string): Promise<string> =>
  new Promise((resolve) => rl.question(question, (answer) => resolve(answer.trim())));

function parseDecorators(raw: string): DecoratorOption[] {
  if (!raw) return [];
  const valid: DecoratorOption[] = ["timestamp", "signature", "encrypt", "urgent"];
  return raw
    .split(",")
    .map((s) => s.trim().toLowerCase() as DecoratorOption)
    .filter((item) => valid.includes(item));
}

async function handleSendFlow(hub: NotifyHub): Promise<void> {
  const categoryInput = (await ask("Tur (alert / reminder / promo): ")).toLowerCase() as NotificationCategory;
  if (!["alert", "reminder", "promo"].includes(categoryInput)) {
    console.log("❌ Noto'g'ri bildirishnoma turi!");
    return;
  }

  const localeInput = (await ask("Til (uz / ru / en): ")).toLowerCase() as "uz" | "ru" | "en";
  if (!["uz", "ru", "en"].includes(localeInput)) {
    console.log("❌ Noto'g'ri til tanlandi!");
    return;
  }

  const channelInput = (await ask("Kanal (console / file / telegram / sms): ")).toLowerCase() as ChannelType;
  if (!["console", "file", "telegram", "sms"].includes(channelInput)) {
    console.log("❌ Noto'g'ri kanal tanlandi!");
    return;
  }

  console.log(`Mavjud qabul qiluvchilar: ${hub.listRecipients().join(", ")}`);
  const recipientKey = await ask("Qabul qiluvchi (ism yoki guruh): ");
  const text = await ask("Matn: ");
  const decoratorsRaw = await ask("Qo'shimchalar (timestamp, signature, encrypt, urgent): ");

  try {
    const summary = hub.send({
      category: categoryInput,
      locale: localeInput,
      channel: channelInput,
      recipientKey,
      text,
      decorators: parseDecorators(decoratorsRaw),
    });

    console.log(`✅ Yuborildi: ${summary.total} tadan ${summary.succeeded} tasi`);
    if (summary.failed > 0) {
      console.log(`⚠️ Muvaffaqiyatsiz: ${summary.failed} ta`);
    }
  } catch (err) {
    console.log(`❌ Xatolik: ${(err as Error).message}`);
  }
}

async function handleTemplateFlow(hub: NotifyHub): Promise<void> {
  const templates = hub.listTemplates();
  console.log("\n📋 Tayyor tarqatma shablonlari (Prototype):");
  templates.forEach((tpl, i) => {
    console.log(
      `${i + 1}. [${tpl.id}] ${tpl.title} — (${tpl.category}, ${tpl.locale}, ${tpl.channel}) -> "${tpl.text}"`
    );
  });

  const choice = await ask("Shablon ID sini kiriting (yoki Enter — bekor qilish): ");
  if (!choice) return;

  const cloned = hub.getTemplateClone(choice);
  if (!cloned) {
    console.log("❌ Bunday shablon topilmadi.");
    return;
  }

  const customRecipient = await ask(`Qabul qiluvchi [${cloned.recipientKey}]: `);
  if (customRecipient) cloned.recipientKey = customRecipient;

  const customText = await ask(`Yangi matn [${cloned.text}]: `);
  if (customText) cloned.text = customText;

  try {
    const summary = hub.send({
      category: cloned.category,
      locale: cloned.locale,
      channel: cloned.channel,
      recipientKey: cloned.recipientKey,
      text: cloned.text,
      decorators: cloned.decorators,
    });
    console.log(`✅ Shablon nusxasi yuborildi: ${summary.total} tadan ${summary.succeeded} tasi`);
  } catch (err) {
    console.log(`❌ Xatolik: ${(err as Error).message}`);
  }
}

async function main(): Promise<void> {
  const hub = new NotifyHub();
  let running = true;

  while (running) {
    console.log("\n========= NotifyHub =========");
    console.log("1. Bildirishnoma yuborish");
    console.log("2. Tarix");
    console.log("3. Statistika");
    console.log("4. Tarqatma shablonlari");
    console.log("0. Chiqish");

    const choice = await ask("> ");

    switch (choice) {
      case "1":
        await handleSendFlow(hub);
        break;
      case "2":
        hub.showHistory();
        break;
      case "3":
        hub.showStats();
        break;
      case "4":
        await handleTemplateFlow(hub);
        break;
      case "0":
        running = false;
        console.log("Dastur yakunlandi. Xayr!");
        break;
      default:
        console.log("⚠️ Noto'g'ri buyruq! 0 dan 4 gacha son kiriting.");
    }
  }

  rl.close();
}

main();
