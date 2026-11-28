import { createInterface } from "node:readline";
import { CHANNEL_NAMES } from "./channels/Channel";
import { NotifyHub } from "./core/hub";
import { DECORATOR_NAMES } from "./decorators/messageDecorators";
import type { DecoratorName } from "./decorators/messageDecorators";
import { LOCALES } from "./locales/factories";
import { NOTIFICATION_KINDS } from "./notifications/NotificationKind";

class InputEnded extends Error {}

const rl = createInterface({ input: process.stdin });
const lines = rl[Symbol.asyncIterator]();

async function ask(prompt: string): Promise<string> {
  process.stdout.write(prompt);
  const result = await lines.next();
  if (result.done) {
    throw new InputEnded();
  }
  return result.value.trim();
}

async function askChoice<T extends string>(label: string, options: readonly T[]): Promise<T> {
  while (true) {
    const answer = (await ask(`${label} (${options.join(" / ")}): `)).toLowerCase();
    const found = options.find((option) => option === answer);
    if (found !== undefined) {
      return found;
    }
    console.log("Noto'g'ri qiymat, qayta kiriting.");
  }
}

async function askDecorators(): Promise<DecoratorName[]> {
  while (true) {
    const answer = await ask(`Qo'shimchalar (${DECORATOR_NAMES.join(", ")}) [bo'sh = yo'q]: `);
    const names = answer
      .split(",")
      .map((part) => part.trim().toLowerCase())
      .filter((part) => part !== "");

    const valid = names.filter((n): n is DecoratorName =>
      (DECORATOR_NAMES as readonly string[]).includes(n),
    );
    if (valid.length === names.length) {
      return valid;
    }
    console.log("Noma'lum qo'shimcha bor, qayta kiriting.");
  }
}

async function sendFlow(hub: NotifyHub): Promise<void> {
  const kind = await askChoice("Tur", NOTIFICATION_KINDS);
  const locale = await askChoice("Til", LOCALES);
  const channel = await askChoice("Kanal", CHANNEL_NAMES);
  const recipient = await ask("Qabul qiluvchi: ");
  const text = await ask("Matn: ");
  const decorators = await askDecorators();

  console.log();
  const ok = hub.send({ kind, locale, channel, recipient, text, decorators });
  console.log(ok ? "Yuborildi" : "Yuborilmadi");
}

async function main(): Promise<void> {
  const hub = new NotifyHub();

  try {
    while (true) {
      console.log("\n========= NotifyHub =========");
      console.log("1. Bildirishnoma yuborish");
      console.log("2. Tarix");
      console.log("3. Statistika");
      console.log("0. Chiqish");

      const choice = await ask("> ");
      if (choice === "1") {
        await sendFlow(hub);
      } else if (choice === "2") {
        hub.showHistory();
      } else if (choice === "3") {
        hub.showStats();
      } else if (choice === "0") {
        break;
      } else {
        console.log("Noma'lum buyruq.");
      }
    }
  } catch (error) {
    if (!(error instanceof InputEnded)) {
      throw error;
    }
  } finally {
    rl.close();
  }
  console.log("Xayr!");
}

await main();