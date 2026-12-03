
from channels.base import Channel


class FileChannel(Channel):
    """Bridge: Xabarni faylga yozish kanali."""

    def __init__(self, filename="notifications.txt"):
        self.filename = filename

    def send(self, recipient, text, notification_type):
        try:
            with open(self.filename, "a", encoding="utf-8") as file:
                file.write(
                    f"[{notification_type.upper()}] "
                    f"Qabul qiluvchi: {recipient}\n"
                )
                file.write(f"Xabar: {text}\n")
                file.write("-" * 40 + "\n")

            print(f"[FILE] Xabar {self.filename} fayliga saqlandi.")

            return True

        except OSError as error:
            print(f"[FILE ERROR] {error}")

            return False
