// Builder Pattern
// Позволяет постепенно создавать настройки уведомления.
class NotificationBuilder {
    constructor() {
        this.options = {
            type: "reminder",
            locale: "ru",
            channel: "console",
            recipient: null,
            text: "",
            decorators: []
        }
    }
    type(value) {
        this.options.type = value
        return this
    }
    locale(value) {
        this.options.locale = value
        return this
    }
    channel(value) {
        this.options.channel = value
        return this
    }
    to(value) {
        this.options.recipient = value
        return this
    }
    text(value) {
        this.options.text = value
        return this
    }
    with_timestamp() {
        this.options.decorators.push("timestamp")
        return this
    }
    with_signature() {
        this.options.decorators.push("signature")
        return this
    }
    with_encrypt() {
        this.options.decorators.push("encrypt")
        return this
    }
    with_urgent() {
        this.options.decorators.push("urgent")
        return this
    }
    build() {
        return this.options
    }
}
module.exports=NotificationBuilder
