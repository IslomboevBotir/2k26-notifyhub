// Singleton Pattern
// Во всей программе существует только одна история уведомлений.
class NotificationHistory {
    constructor() {
        if (NotificationHistory.instance) {
            return NotificationHistory.instance
        }
        this.records = []
        NotificationHistory.instance = this
    }
        add(record) {
        this.records.push(record)
    }
    showHistory() {
        console.log("\n===== HISTORY =====")

        if (this.records.length === 0) {
            console.log("История пока пустая")
            return
        }
        this.records.forEach((record, index) => {
            console.log(
                `${index + 1}. ${record.type} | ${record.channel} | ${record.recipient} | ${record.success ? "OK" : "ERROR"}`
            )

            console.log(record.message)
        })
    }

    showStats() {
        console.log("\n===== STATISTICS =====")

        const total = this.records.length
        const errors = this.records.filter(r => !r.success).length

        console.log("Всего отправок:", total)

        console.log("\nПо каналам:")

        for (const channel of ["console", "file", "telegram", "sms"]) {
            const count = this.records.filter(
                r => r.channel === channel && r.success
            ).length

            console.log(`${channel}: ${count}`)
        }
        console.log("\nПо типам:")
        for (const type of ["alert", "reminder", "promo"]) {
            const count = this.records.filter(
                r => r.type === type && r.success
            ).length

            console.log(`${type}: ${count}`);
        }

        console.log("Ошибок:", errors);
    }
}

module.exports = new NotificationHistory();
