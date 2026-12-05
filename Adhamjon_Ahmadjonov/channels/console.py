from channels.base import Channel


class ConsoleChannel(Channel):
    """BRIDGE: konkret realizatsiya — konsolga chiqarish."""
    name = "console"

    def send(self, recipient, text, kind="alert"):
        print(f"[CONSOLE → {recipient.name}] {text}")
        return True
