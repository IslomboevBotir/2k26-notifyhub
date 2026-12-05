from channels.base import Channel


class FileChannel(Channel):
    """BRIDGE: konkret realizatsiya — faylga yozish."""
    name = "file"

    def __init__(self, path="notifyhub_log.txt"):
        self.path = path

    def send(self, recipient, text, kind="alert"):
        try:
            with open(self.path, "a", encoding="utf-8") as f:
                f.write(f"[FILE → {recipient.name}] {text}\n")
            print(f"[FILE → {recipient.name}] {self.path} ga yozildi")
            return True
        except OSError:
            return False
