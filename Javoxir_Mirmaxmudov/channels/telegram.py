from channels.base import Channel


class TelegramChannel(Channel):
    name = "telegram"

    def send(self, recipient, text, kind):
        if not recipient.telegram:
            return False
        print(f"[Telegram -> {recipient.telegram}] {text}")
        return True
