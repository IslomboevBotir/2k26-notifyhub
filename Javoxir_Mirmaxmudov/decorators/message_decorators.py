import base64
from datetime import datetime


class Message:

    def __init__(self, text):
        self.text = text

    def get_text(self):
        return self.text


# Decorator: xabarni istalgan tartibda o'rash uchun
class MessageDecorator:

    def __init__(self, message):
        self.message = message

    def get_text(self):
        return self.message.get_text()


class TimestampDecorator(MessageDecorator):
    def get_text(self):
        now = datetime.now().strftime("%d.%m.%Y %H:%M")
        return self.message.get_text() + " [" + now + "]"


class SignatureDecorator(MessageDecorator):
    def get_text(self):
        return self.message.get_text() + " — NotifyHub"


class EncryptDecorator(MessageDecorator):
    def get_text(self):
        text = self.message.get_text()
        return base64.b64encode(text.encode("utf-8")).decode("utf-8")


class UrgentDecorator(MessageDecorator):
    def get_text(self):
        return "🔴 " + self.message.get_text().upper()


DECORATORS = {
    "timestamp": TimestampDecorator,
    "signature": SignatureDecorator,
    "encrypt": EncryptDecorator,
    "urgent": UrgentDecorator,
}
