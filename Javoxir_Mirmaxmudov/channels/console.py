from channels.base import Channel


class ConsoleChannel(Channel):
    name = "console"

    def send(self, recipient, text, kind):
        print(f"[Console -> {recipient.name}] {text}")
        return True
