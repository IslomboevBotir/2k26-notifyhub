// Decorator Pattern
// Каждый декоратор добавляет новую функцию сообщению.
class MessageDecorator {
    constructor(message) {
        this.message = message
    }
    getText() {
        return this.message.getText()
    }
}
// Добавляет дату и время
class TimestampDecorator extends MessageDecorator {
    getText() {
        const date = new Date().toLocaleString("ru-RU")
        return `${this.message.getText()} [${date}]`
    }
}
// Добавляет подпись
class SignatureDecorator extends MessageDecorator {
    getText() {
        return `${this.message.getText()} — Команда NotifyHub`
    }
}
// Шифрует сообщение через Base64
class EncryptDecorator extends MessageDecorator {
    getText() {
        const text = this.message.getText()
        return Buffer.from(text, "utf8").toString("base64")
    }
}
// Делает сообщение срочным
class UrgentDecorator extends MessageDecorator {
    getText() {
        return `🔴 ${this.message.getText().toUpperCase()}`
    }
}
module.exports = {
    TimestampDecorator,
    SignatureDecorator,
    EncryptDecorator,
    UrgentDecorator
}
