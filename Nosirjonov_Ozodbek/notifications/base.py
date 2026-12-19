"""Bildirishnoma asosi.

PATTERN: Bridge (abstraksiya tomoni).
Nima uchun: bildirishnoma turi (Alert/Reminder/Promo) va yetkazish kanali
(Console/File/Telegram/SMS) ikki mustaqil o'q. Meros orqali qilinsa
3 × 4 = 12 ta klass kerak bo'lardi (AlertSms, AlertTelegram, ...). Bridge'da
Notification kanalga havola (``self.channel``) saqlaydi, shuning uchun 3 + 4
ta klass yetarli va istalgan tur istalgan kanal bilan ishlaydi.

Shu klassda boshqa patternlar ham uchrashadi:
  * Abstract Factory — til shablonini ``self.locale`` fabrikasidan oladi;
  * Decorator — tayyor xabar dekoratorlar bilan o'raladi;
  * Composite — ``recipient.get_users()`` guruhni rekursiv yoyadi;
  * Singleton — har bir urinish ``NotificationHistory()`` ga yoziladi.
"""

from __future__ import annotations

from abc import ABC, abstractmethod
from dataclasses import dataclass, field
from typing import Callable, ClassVar, List, Sequence

from channels.base import Channel
from core.history import DeliveryRecord, NotificationHistory
from decorators.message_decorators import MessageComponent, TemplatedMessage
from locales.factories import LocaleFactory, MessageTemplate
from notifications.kinds import NotificationKind
from recipients.recipients import Recipient

DecoratorFactory = Callable[[MessageComponent], MessageComponent]


@dataclass
class DeliveryReport:
    """Bitta yuborish natijasi (guruhdagi barcha foydalanuvchilar bo'yicha)."""

    kind: NotificationKind
    channel: str
    target: str
    text: str
    total: int = 0
    succeeded: int = 0
    failed_users: List[str] = field(default_factory=list)

    @property
    def failed(self) -> int:
        return self.total - self.succeeded

    @property
    def ok(self) -> bool:
        return self.total > 0 and self.failed == 0

    def __str__(self) -> str:
        if self.total == 0:
            return "⚠️ Qabul qiluvchilar topilmadi, hech narsa yuborilmadi"
        icon = "✅" if self.ok else "⚠️"
        line = f"{icon} Yuborildi: {self.total} tadan {self.succeeded} tasi"
        if self.failed_users:
            line += f" (xato: {', '.join(self.failed_users)})"
        return line


class Notification(ABC):
    """Bridge abstraksiyasi. Kanal konstruktor orqali beriladi."""

    kind: ClassVar[NotificationKind]

    def __init__(self, channel: Channel, locale: LocaleFactory,
                 decorators: Sequence[DecoratorFactory] = ()) -> None:
        self.channel = channel
        self.locale = locale
        self.decorators = list(decorators)

    @abstractmethod
    def _create_template(self, locale: LocaleFactory) -> MessageTemplate:
        """Har bir tur fabrikadan o'ziga mos shablonni so'raydi."""

    def compose(self, text: str) -> str:
        """Shablon + dekoratorlar qo'llangan yakuniy matn."""
        message: MessageComponent = TemplatedMessage(self._create_template(self.locale), text)
        for wrap in self.decorators:
            message = wrap(message)
        return message.render()

    def send(self, recipient: Recipient, text: str) -> DeliveryReport:
        if not text or not text.strip():
            raise ValueError("Xabar matni bo'sh bo'lmasligi kerak")

        content = self.compose(text.strip())
        report = DeliveryReport(self.kind, self.channel.name, recipient.name, content)
        history = NotificationHistory()

        for user in recipient.get_users():
            success = self.channel.send(user, content, kind=self.kind)
            report.total += 1
            if success:
                report.succeeded += 1
            else:
                report.failed_users.append(user.name)
            history.add(DeliveryRecord(
                kind=self.kind.value, channel=self.channel.name, locale=self.locale.code,
                target=recipient.name, user=user.name, text=content, success=success,
            ))
        return report
