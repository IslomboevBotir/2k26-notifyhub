
from channels.base import Channel


class TelegramChannel(Channel):
    """Bridge: Telegram kanalining imitatsiyasi."""

    def send(self, recipient, text, notification_type):
        print(f"\n[TELEGRAM -> {recipient}]")
        print(text)

        return True
