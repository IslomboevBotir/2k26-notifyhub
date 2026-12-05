const Notification = require("./Notification")

// Bridge Pattern
// Три разных типа уведомлений.
class AlertNotification extends Notification {
    constructor(channel, template) {
        super(channel, template)
        this.type = "alert"
    }
    send(recipient, text) {
        const message = this.template.render(text)
        return this.channel.send(recipient, message, this.type)
    }
}
class ReminderNotification extends Notification {
    constructor(channel, template) {
        super(channel, template)
        this.type = "reminder"
    }
    send(recipient, text) {
        const message = this.template.render(text)
        return this.channel.send(recipient, message, this.type)
    }
}
class PromoNotification extends Notification {
    constructor(channel, template) {
        super(channel, template)
        this.type = "promo"
    }
    send(recipient, text) {
        const message = this.template.render(text)
        return this.channel.send(recipient, message, this.type)
    }
}
module.exports  ={AlertNotification,ReminderNotification,PromoNotification}

