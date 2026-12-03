
from abc import ABC, abstractmethod
from datetime import datetime
import base64


class Message(ABC):
    """Decorator uchun asosiy interfeys."""

    @abstractmethod
    def get_text(self):
        pass


class SimpleMessage(Message):

    def __init__(self, text):
        self.text = text

    def get_text(self):
        return self.text


class MessageDecorator(Message):
    """
    Decorator Pattern:
    Xabarga qo'shimcha funksiyalar qo'shish uchun asosiy o'ram.
    """

    def __init__(self, message):
        self.message = message

    def get_text(self):
        return self.message.get_text()


class TimestampDecorator(MessageDecorator):
    """Xabarga sana va vaqt qo'shadi."""

    def get_text(self):
        text = self.message.get_text()

        timestamp = datetime.now().strftime("%d.%m.%Y %H:%M")

        return f"{text} [{timestamp}]"


class SignatureDecorator(MessageDecorator):
    """Xabarga imzo qo'shadi."""

    def get_text(self):
        text = self.message.get_text()

        return f"{text} — NotifyHub jamoasi"


class EncryptDecorator(MessageDecorator):
    """
    Xabarni Base64 formatiga kodlaydi.
    Base64 haqiqiy shifrlash emas.
    """

    def get_text(self):
        text = self.message.get_text()

        encrypted = base64.b64encode(
            text.encode("utf-8")
        ).decode("utf-8")

        return f"[ENCRYPTED] {encrypted}"


class UrgentDecorator(MessageDecorator):
    """Xabarni katta harflarga o'tkazadi va belgi qo'shadi."""

    def get_text(self):
        text = self.message.get_text()

        return f"🔴 SHOSHILINCH: {text.upper()}"
