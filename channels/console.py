
from channels.base import Channel


class ConsoleChannel(Channel):
    """Bridge: Xabarni konsol orqali yuborish."""

    def send(self, recipient, text, notification_type):
        print(f"\n[CONSOLE -> {recipient}]")
        print(text)

        return True
