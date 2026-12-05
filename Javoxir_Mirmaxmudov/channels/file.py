from channels.base import Channel


class FileChannel(Channel):
    name = "file"

    def __init__(self, filename="messages.txt"):
        self.filename = filename

    def send(self, recipient, text, kind):
        try:
            f = open(self.filename, "a", encoding="utf-8")
            f.write(f"{recipient.name}: {text}\n")
            f.close()
        except OSError:
            return False
        print(f"[File -> {self.filename}] {recipient.name}")
        return True
