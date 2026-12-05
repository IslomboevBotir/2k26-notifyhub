const readline = require("readline")
const NotifyHub = require("./core/NotifyHub");
const NotificationBuilder = require("./core/NotificationBuilder");
const { User, Group } = require("./recipients/Recipients");
const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
})
// Получение ответа от пользователя
function ask(question) {
    return new Promise(resolve => {
        rl.question(question, resolve)
    })
}
// Создаём сервис
const hub = new NotifyHub()

// Создаём пользователей
const user1 = new User("Guli", "+998901112233")
const user2 = new User("Ali", "+998907778899")
const user3 = new User("Ikrom", "+998909998877")

// Создаём группу
const group = new Group("3-kurs")

group.add(user1)
group.add(user2)
group.add(user3)

// Главное меню
async function main() {
    let running = true

    while (running) {
        console.log("\n========= NotifyHub =========")
        console.log("1. Отправить уведомление")
        console.log("2. История")
        console.log("3. Статистика")
        console.log("0. Выход")

        const choice = await ask("Выберите действие: ")

        if (choice === "1") {
            console.log("\nТип: alert / reminder / promo")
            const type = await ask("Тип уведомления: ")

            const locale = await ask("Язык (uz / ru / en): ")

            console.log("Канал: console / file / telegram / sms")
            const channel = await ask("Канал: ")

            console.log("Получатели: Guli / Ali / Ikrom / 3-kurs")
            const recipientName = await ask("Получатель: ")

            const text = await ask("Текст сообщения: ")

            const decoratorsText = await ask(
                "Добавки (timestamp, signature, encrypt, urgent): "
            )

            let recipient
            if (recipientName === "3-kurs") {
                recipient = group
            } else if (recipientName === "Guli") {
                recipient = user1
            } else if (recipientName === "Ali") {
                recipient = user2
            } else if (recipientName === "Ikrom") {
                recipient = user3
            } else {
                console.log("Получатель не найден!")
                continue
            }

            // Builder Pattern
            const builder = new NotificationBuilder()

            builder
                .type(type)
                .locale(locale)
                .channel(channel)
                .to(recipient)
                .text(text)

            const decorators = decoratorsText
                .split(",")
                .map(item => item.trim().toLowerCase())

            if (decorators.includes("timestamp")) {
                builder.with_timestamp()
            }

            if (decorators.includes("signature")) {
                builder.with_signature()
            }

            if (decorators.includes("encrypt")) {
                builder.with_encrypt()
            }

            if (decorators.includes("urgent")) {
                builder.with_urgent()
            }

            const options = builder.build()
            hub.send(options)

        } else if (choice === "2") {
            hub.show_history()

        } else if (choice === "3") {
            hub.show_stats()

        } else if (choice === "0") {
            running = false
            console.log("До свидания!")
        } else {
            console.log("Неверный выбор!")
        }
    }
    rl.close()
}
main()
