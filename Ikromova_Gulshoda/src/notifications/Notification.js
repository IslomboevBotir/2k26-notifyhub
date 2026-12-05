class Notification {
    constructor(channel, template) {
        this.channel = channel
        this.template = template
    }
    send(recipient, text) {
        const message = this.template.render(text)
        return this.channel.send(
            recipient,
            message,
            this.type
        )
    }
    sendPrepared(recipient, text) {
        return this.channel.send(
            recipient,
            text,
            this.type
        )
    }
}
module.exports=Notification
