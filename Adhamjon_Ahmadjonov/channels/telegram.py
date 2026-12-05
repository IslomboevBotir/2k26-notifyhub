from channels.base import Channel


class TelegramChannel(Channel):
    """BRIDGE: konkret realizatsiya — Telegram (imitatsiya, tarmoq so'rovisiz)."""
    name = "telegram"

    def send(self, recipient, text, kind="alert"):
        if not recipient.telegram:
            return False
        print(f"[TELEGRAM → @{recipient.telegram}] {text}")
        return True
