const Channel = require("./Channel")
// Bridge Pattern
// Имитация отправки через Telegram.

class TelegramChannel extends Channel {
    send(recipient, text, type) {
        console.log(`[TELEGRAM → ${recipient}] ${text}`)
        return true
    }
}
module.exports=TelegramChannel;
