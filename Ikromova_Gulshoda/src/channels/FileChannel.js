const Channel = require("./Channel")
const fs = require("fs")
const path = require("path")

// Bridge Pattern
// FileChannel сохраняет уведомления в текстовый файл.

class FileChannel extends Channel {
    send(recipient, text) {
        const filePath = path.join(
            __dirname,
            "..",
            "data",
            "notifications.txt"
        )
        const message = `[FILE → ${recipient}] ${text}`
        fs.appendFileSync(filePath, message + "\n", "utf8")
        console.log("Сообщение сохранено в файл!")
        return true
    }
}
module.exports=FileChannel
