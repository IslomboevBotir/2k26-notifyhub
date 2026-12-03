# NotifyHub — Lab #1 (design patterns)

**Author:** Siddikov Ozodjon, group 24-310

NotifyHub is a console application that simulates a notification service. It creates
notifications of three types (alert, reminder, promo), sends them through four channels
(console, file, Telegram, SMS) in three languages (uz, ru, en), can add a timestamp,
signature, encryption or "urgent" marking, and keeps a history with statistics.

Telegram and SMS are **simulated**: nothing is sent over the network. The message is printed
to the console with a channel mark, and the file channel appends it to `outbox/notifications.log`.

## How to run

Python 3.8 or newer, no external packages.

```
python main.py
python -m unittest discover -s tests -t .      # unit tests, one group per pattern
```

Menu: `1` send, `2` history, `3` statistics, `4` templates, `0` exit.

## Project structure

```
Siddikov_Ozodjon_24-310/
├── main.py                       # console menu (talks only to the Facade)
├── core/
│   ├── models.py                 # NotificationType enum, DeliveryResult (plain data)
│   ├── history.py                # Singleton: history and statistics
│   ├── builder.py                # Builder (bonus)
│   ├── templates.py              # Prototype (bonus): saved mailing templates
│   └── hub.py                    # Facade (bonus): NotifyHub
├── notifications/
│   ├── base.py                   # Notification = Bridge abstraction (+ clone for Prototype)
│   └── types.py                  # AlertNotification, ReminderNotification, PromoNotification
├── channels/
│   ├── base.py                   # Channel = Bridge implementor interface
│   ├── console.py, file.py, telegram.py
│   ├── sms_adapter.py            # Adapter + LegacySmsGateway
│   └── factory.py                # Factory Method (bonus): ChannelFactory.create("sms")
├── locales/
│   └── factories.py              # Abstract Factory: Uz / Ru / En template families
├── decorators/
│   └── message_decorators.py     # Decorator: Timestamp, Signature, Encrypt, Urgent
├── recipients/
│   └── recipients.py             # Composite (bonus): User / Group, plus a demo address book
└── tests/test_notifyhub.py
```

## Design patterns

### Required patterns

| Pattern | Where | Role in the system |
|---|---|---|
| **Bridge** | `notifications/base.py`, `notifications/types.py`, `channels/base.py` | A notification type (Alert / Reminder / Promo) holds a `Channel` (Console / File / Telegram / SMS). Types and channels grow independently: a new channel needs no change in the notification classes, and there are 3 + 4 classes instead of 3 × 4. |
| **Abstract Factory** | `locales/factories.py` | `LocaleFactory` -> `UzFactory` / `RuFactory` / `EnFactory`. Each creates the whole family of alert, reminder and promo templates for ONE language, so languages never mix in a message. |
| **Decorator** | `decorators/message_decorators.py` | `TimestampDecorator`, `SignatureDecorator`, `EncryptDecorator` (Caesar cipher), `UrgentDecorator` (uppercase + 🔴) wrap a message and stack in any order and number. |
| **Adapter** | `channels/sms_adapter.py` | `SmsChannelAdapter` makes the unchangeable `LegacySmsGateway.send_sms(phone, bytes, priority_code) -> 200/400` look like a normal `Channel`: text -> bytes, type -> priority (Alert=1, Reminder=2, Promo=3), 200 -> `True`. |
| **Singleton** | `core/history.py` | `NotificationHistory` is the single journal of all deliveries; it counts sends per channel, per type and failures. |

### Bonus patterns

| Pattern | Where | Role in the system |
|---|---|---|
| **Composite** | `recipients/recipients.py` | `User` (leaf) and `Group` (composite, can contain groups). Sending to "3-kurs" reaches every student in the tree with the same code as sending to one user. |
| **Builder** | `core/builder.py` | `NotificationBuilder().type(...).locale(...).channel(...).to(...).text(...).with_timestamp().build()` collects the parts, validates them and creates the notification. |
| **Prototype** | `core/templates.py`, `Notification.clone()` | Saved mailing templates (menu item 4). A template is copied with `clone()` and only the text or the recipient is changed. |
| **Facade** | `core/hub.py` | `NotifyHub` offers `send()`, `show_history()`, `show_stats()` and the template methods, and hides all the internal wiring from `main.py`. |
| **Factory Method** | `channels/factory.py` | `ChannelFactory.create("telegram")` creates a channel from its name; new channels are added with `register()`. |

## How the patterns work together

1. `main.py` collects the user's choices and calls `NotifyHub.send(...)` (Facade).
2. The Facade uses `NotificationBuilder` (Builder). It turns names into objects: `ChannelFactory`
   creates the channel (Factory Method), `get_locale_factory` returns the language factory
   (Abstract Factory), and the recipient is looked up in the address book (Composite tree).
3. `build()` creates an Alert / Reminder / Promo notification that holds the channel (Bridge).
4. `Notification.send()` asks the language factory for the template of its type, wraps the
   rendered text in the chosen decorators (Decorator), and for every user behind the
   recipient calls `channel.send(...)`.
5. For SMS the channel is `SmsChannelAdapter`, which converts the call for the legacy gateway (Adapter).
6. Every attempt, successful or not, is recorded in `NotificationHistory` (Singleton); history and
   statistics are read from there.
7. Templates are stored prototypes: `clone()`, change the text or the recipient, send (Prototype).

## Demo data

The address book is built in `recipients/recipients.py`: `3-kurs` contains `Group 301` (Ali, Madina)
and `Group 302` (Jasur, Dilnoza). `Guest` has an invalid phone number and no Telegram handle on
purpose: send an SMS to Guest to see a failed delivery counted in the statistics.

## Sample session

```
> 1
Type (alert / reminder / promo): reminder
Language (uz / ru / en): ru
Channel (console / file / telegram / sms): sms
Recipient (3-kurs / Group 301 / Ali / Madina / Group 302 / Jasur / Dilnoza / Guest): 3-kurs
Text: Завтра экзамен в 9:00
Add-ons (timestamp, signature, encrypt, urgent; Enter for none): timestamp, signature

[SMS → +998901112233] Напоминание: Завтра экзамен в 9:00 [03.12.2026 12:36] — NotifyHub
[SMS → +998907778899] Напоминание: Завтра экзамен в 9:00 [03.12.2026 12:36] — NotifyHub
[SMS → +998935554433] Напоминание: Завтра экзамен в 9:00 [03.12.2026 12:36] — NotifyHub
[SMS → +998941234567] Напоминание: Завтра экзамен в 9:00 [03.12.2026 12:36] — NotifyHub
✅ Delivered: 4 of 4

> 3
Total sent: 9 (delivered: 8, failed: 1)
  console: 1 | file: 1 | telegram: 2 | sms: 5
  alert: 3 | reminder: 5 | promo: 1
  Errors: 1
```

## Notes

* `LegacySmsGateway` stands in for the third-party library from the assignment; its interface is
  not changed, only wrapped by the adapter.
* The Caesar cipher in `EncryptDecorator` is a demonstration, not real security.
