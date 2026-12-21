# NotifyHub — Java

A console app that simulates a notification service. It sends alerts, reminders and promos in Uzbek, Russian or English through four channels: console, file, Telegram and SMS. Telegram and SMS are simulated and only print to the console.

## Requirements

Java 17 or newer.

## Run

From this folder:

```bash
javac -encoding UTF-8 -d out -sourcepath src src/notifyhub/Main.java
java -cp out notifyhub.Main
```

On Windows, run `chcp 65001` in the same terminal first, so emoji and Cyrillic print correctly.

## Structure

```
src/notifyhub/
├── Main.java
├── app/            ConsoleMenu: reads input and calls the facade
├── core/           NotifyHub (Facade), NotificationBuilder (Builder), Mailing (Prototype), MailingTemplates
├── notifications/  Notification + Alert / Reminder / Promo (Bridge abstraction)
├── channels/       Channel + Console / File / Telegram, SmsChannelAdapter, LegacySmsGateway, ChannelFactory
├── locales/        LocaleFactory + UzFactory / RuFactory / EnFactory (Abstract Factory)
├── messages/       Message, TextMessage, the four decorators, Extra
├── recipients/     Recipient, User, Group (Composite), RecipientDirectory
└── history/        NotificationHistory (Singleton), HistoryEntry
```

## Patterns

| Pattern | Class | What it does here |
|---|---|---|
| Bridge | `Notification` → `Channel` | Any notification type goes through any channel. A new channel does not touch the notification classes. |
| Abstract Factory | `LocaleFactory` | Each language builds its own set of alert, reminder and promo templates, so languages never mix. |
| Decorator | `MessageDecorator` | Timestamp, signature, Base64 encryption and urgent wrap the message in any order. |
| Adapter | `SmsChannelAdapter` | Wraps `LegacySmsGateway` without changing it: text → bytes, type → priority (1/2/3), 200 → `true`. |
| Singleton | `NotificationHistory` | One shared history. It counts successful sends by channel and type, and failed sends. |
| Composite | `Group` | A group holds users and other groups. `3-kurs` → `301`, `302` → each user. |
| Builder | `NotificationBuilder` | `type("alert").locale("ru").channel("sms").to(group).text("...").withTimestamp().build()` |
| Prototype | `Mailing.clone()` | Menu 4 copies a saved mailing. Only the text or recipient of the copy changes. |
| Facade | `NotifyHub` | The menu calls only `send`, `showHistory` and `showStats`. |
| Factory Method | `ChannelFactory.create` | Creates a channel from its name. |

## Sample recipients

| Name | Notes |
|---|---|
| Ali, Madina | Group `301`. They have a phone and Telegram. |
| Jasur | Group `302`. No Telegram, so Telegram sends to him fail. |
| Dilnoza | Group `302`. Invalid phone, so the SMS gateway returns 400. |
| `3-kurs` | Contains `301` and `302`. |

These failures are on purpose, so the statistics show real errors.
