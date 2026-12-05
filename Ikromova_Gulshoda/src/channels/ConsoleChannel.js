const Channel = require("./Channel")
class ConsoleChannel extends Channel {
    send(recipient, text) {
        console.log(`[CONSOLE → ${recipient}]`)
        console.log(text)

        return true
    }
}
module.exports=ConsoleChannel