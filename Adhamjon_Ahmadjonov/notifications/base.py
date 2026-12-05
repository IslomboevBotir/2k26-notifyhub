"""BRIDGE (abstraksiya tomoni): Notification.

Nima uchun: bildirishnoma turi (Alert/Reminder/Promo) kanaldan mustaqil.
Notification faqat Channel interfeysini biladi, konkret kanalni emas.
Bridge bo'lmasa 3 tur × 4 kanal = 12 klass kerak bo'lardi (TelegramAlert, ...),
Bridge bilan 3 + 4 = 7.

Boshqa patternlar bilan bog'liqligi:
  - Abstract Factory: shablonni locale_factory beradi
  - Decorator: compose() xabarni decoratorlar bilan o'raydi
  - Composite: recipient User yoki Group bo'lishi mumkin
  - Singleton: natija NotificationHistory ga yoziladi
  - Prototype: clone() tayyor bildirishnomadan nusxa oladi
"""
import copy
from abc import ABC, abstractmethod

from core.history import NotificationHistory
from decorators.message_decorators import PlainMessage, DECORATORS


class Notification(ABC):
    kind = "notification"

    def __init__(self, channel, locale_factory, recipient, text, decorators=None):
        self.channel = channel                  # Bridge: realizatsiyaga havola
        self.locale_factory = locale_factory    # Abstract Factory
        self.recipient = recipient              # Composite
        self.text = text
        self.decorators = list(decorators or [])  # nomlar: ["timestamp", "signature"]

    @abstractmethod
    def create_template(self):
        """Tilga mos shablonni fabrikadan oladi (har tur o'zinikini)."""

    def compose(self) -> str:
        message = PlainMessage(self.create_template().render(self.text))
        for name in self.decorators:            # Decorator: berilgan tartibda o'rash
            message = DECORATORS[name](message)
        return message.get_text()

    def send(self):
        """Barcha qabul qiluvchilarga yuboradi. (muvaffaqiyatli, jami) qaytaradi."""
        history = NotificationHistory()
        text = self.compose()
        users = self.recipient.users()          # Composite: rekursiv yoyiladi
        ok_count = 0
        for user in users:
            ok = self.channel.send(user, text, self.kind)
            history.record(self.kind, self.channel.name, user.name, text, ok)
            ok_count += ok
        return ok_count, len(users)

    def clone(self, **changes):
        """PROTOTYPE: nusxa olib, faqat kerakli maydonlarni o'zgartirish."""
        new = copy.copy(self)
        new.decorators = list(self.decorators)
        for key, value in changes.items():
            if not hasattr(new, key):
                raise AttributeError(f"Noma'lum maydon: {key}")
            setattr(new, key, value)
        return new
