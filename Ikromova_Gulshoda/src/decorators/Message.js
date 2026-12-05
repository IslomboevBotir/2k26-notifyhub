// Базовое сообщение для Decorator.
class Message {
    constructor(text) {
        this.text = text
    }
    getText() {
        return this.text
    }
}
module.exports = Message
