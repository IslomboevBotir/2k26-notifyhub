
import {
  UzbekNotificationFactory,
  EnglishNotificationFactory,
  RussianNotificationFactory
} from "./locales/NotificationFactory.js";

function testFactory(): void {
  const uzbekFactory = new UzbekNotificationFactory();
  const englishFactory = new EnglishNotificationFactory();
  const russianFactory = new RussianNotificationFactory();

  console.log("\n========== UZBEK LANGUAGE ==========");
  console.log(uzbekFactory.createAlert().getMessage());
  console.log(uzbekFactory.createReminder().getMessage());
  console.log(uzbekFactory.createPromotion().getMessage());

  console.log("\n========== ENGLISH LANGUAGE ==========");
  console.log(englishFactory.createAlert().getMessage());
  console.log(englishFactory.createReminder().getMessage());
  console.log(englishFactory.createPromotion().getMessage());

  console.log("\n========== RUSSIAN LANGUAGE ==========");
  console.log(russianFactory.createAlert().getMessage());
  console.log(russianFactory.createReminder().getMessage());
  console.log(russianFactory.createPromotion().getMessage());
}

testFactory();
