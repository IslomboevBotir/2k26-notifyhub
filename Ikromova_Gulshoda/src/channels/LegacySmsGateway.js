// Старый SMS-шлюз.
// Его интерфейс имитирует стороннюю библиотеку.

class LegacySmsGateway {
    send_sms(phone, payload, priority_code) {
        const text = payload.toString("utf8");
        if (!phone || !text) {
            return 400;
        }

        console.log(`[SMS → ${phone}] ${text}`);
        console.log(`Priority code: ${priority_code}`);
        return 200
    }
}

module.exports=LegacySmsGateway
