import { NotificationHistory } from "./history";
import { NotificationBuilder } from "./builder";

// Facade: tizimni oddiy metodlar orqali boshqarish
export class NotifyHub {
    private history = NotificationHistory.getInstance();

    send(builder: NotificationBuilder): void {
        const data = builder.build();
        const recipients = data.recipient.getRecipients();

        let successful = 0;

        for (const recipient of recipients) {
            let success = false;

            try {
                success = data.notification.send(
                    recipient,
                    data.text
                );
            } catch {
                success = false;
            }

            this.history.add({
                type: data.notification.getType(),
                channel: data.channel,
                recipient,
                text: data.text,
                success
            });

            if (success) successful++;
        }

        console.log(
            `Yuborildi: ${recipients.length} tadan ${successful} tasi`
        );
    }

    showHistory(): void {
        this.history.showHistory();
    }

    showStats(): void {
        this.history.showStats();
    }
}