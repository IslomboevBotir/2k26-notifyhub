const Channel = require("./Channel");
const LegacySmsGateway = require("./LegacySmsGateway");

// Adapter Pattern
// Адаптирует старый SMS-шлюз к нашему Channel.

class SmsChannelAdapter extends Channel {
    constructor() {
        super();
        this.gateway = new LegacySmsGateway()
    }
    send(recipient, text, type) {
        const payload = Buffer.from(text, "utf8")
        let priority = 3;
        if (type === "alert") {
            priority = 1;
        } else if (type === "reminder") {
            priority = 2;
        }

        const result = this.gateway.send_sms(
            recipient,
            payload,
            priority
        );
        return result === 200
    }
}

module.exports=SmsChannelAdapter
