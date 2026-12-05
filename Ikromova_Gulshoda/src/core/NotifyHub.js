// Facade Pattern
// NotifyHub управляет всей системой уведомлений.

const ConsoleChannel = require("../channels/ConsoleChannel")
const FileChannel = require("../channels/FileChannel")
const TelegramChannel = require("../channels/TelegramChannel")
const SmsChannelAdapter = require("../channels/SmsChannelAdapter")

const {
    AlertNotification,
    ReminderNotification,
    PromoNotification
} = require("../notifications/NotificationTypes")

const { getLocaleFactory } = require("../locales/LocaleFactories")

const Message = require("../decorators/Message")

const {
    TimestampDecorator,
    SignatureDecorator,
    EncryptDecorator,
    UrgentDecorator
} = require("../decorators/MessageDecorators")

const history = require("./NotificationHistory")

const { User, Group } = require("../recipients/Recipients")

class NotifyHub {
    constructor() {
        // Bridge: выбираем канал отправки.
        this.channels = {
            console: new ConsoleChannel(),
            file: new FileChannel(),
            telegram: new TelegramChannel(),
            sms: new SmsChannelAdapter()
        }
    }

    send(options) {
        // Проверяем канал.
        const channel = this.channels[options.channel]

        if (!channel) {
            console.log("Неизвестный канал!")
            return 0
        }

        // Abstract Factory: выбираем язык.
        let factory

        try {
            factory = getLocaleFactory(options.locale)
        } catch (error) {
            console.log("Неизвестный язык!")
            return 0
        }

        // Выбираем шаблон уведомления.
        let template

        if (options.type === "alert") {
            template = factory.create_alert_template()
        } else if (options.type === "reminder") {
            template = factory.create_reminder_template()
        } else if (options.type === "promo") {
            template = factory.create_promo_template()
        } else {
            console.log("Неизвестный тип уведомления!")
            return 0
        }

        // Создаём нужный тип уведомления.
        let notification

        if (options.type === "alert") {
            notification = new AlertNotification(channel, template)
        } else if (options.type === "reminder") {
            notification = new ReminderNotification(channel, template)
        } else {
            notification = new PromoNotification(channel, template)
        }

        // Decorator: создаём сообщение.
        const baseMessage = template.render(options.text)
        let message = new Message(baseMessage)

        const decorators = options.decorators || []

        for (const decorator of decorators) {
            if (decorator === "timestamp") {
                message = new TimestampDecorator(message)
            } else if (decorator === "signature") {
                message = new SignatureDecorator(message)
            } else if (decorator === "encrypt") {
                message = new EncryptDecorator(message)
            } else if (decorator === "urgent") {
                message = new UrgentDecorator(message)
            }
        }
        const finalText = message.getText()

        // Composite: получаем пользователей.
        let users = []

        if (options.recipient instanceof User) {
            users = [options.recipient]
        } else if (options.recipient instanceof Group) {
            users = options.recipient.getUsers()
        } else {
            console.log("Получатель не найден!")
            return 0
        }

        if (users.length === 0) {
            console.log("В группе нет пользователей!")
            return 0
        }

        let successCount = 0
        // Отправляем каждому пользователю.
        for (const user of users) {
            const recipient = options.channel === "sms"
                ? user.phone
                : user.name;

            try {
                // Bridge: Notification использует выбранный Channel.
                // Decorator: передаём уже обработанный текст.
                const result = notification.sendPrepared(
                    recipient,
                    finalText
                );

                if (result) {
                    successCount++
                }

                // Singleton: сохраняем историю.
                history.add({
                    type: options.type,
                    channel: options.channel,
                    recipient: recipient,
                    message: finalText,
                    success: result
                })

            } catch (error) {
                console.log("Ошибка отправки:", error.message)

                history.add({
                    type: options.type,
                    channel: options.channel,
                    recipient: recipient,
                    message: finalText,
                    success: false
                })
            }
        }

        console.log(
            `\nОтправлено успешно: ${successCount} из ${users.length}`
        )

        return successCount
    }
show_history() {
    console.log("Пункт 2 работает!")
    history.showHistory()
}

show_stats() {
    console.log("Пункт 3 работает!")
    history.showStats()
}
}
module.exports=NotifyHub
