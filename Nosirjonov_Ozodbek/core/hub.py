"""NotifyHub - tizimning yagona kirish nuqtasi.

PATTERN: Facade (bonus).
Nima uchun: bildirishnoma yuborish uchun Builder, ChannelFactory, LocaleFactory,
Composite, Decorator, Singleton va Prototype birgalikda ishlaydi. ``main.py``
ularning birortasini ham bilmaydi, faqat ``send()``, ``show_history()``,
``show_stats()`` kabi oddiy metodlarni chaqiradi.
"""

from __future__ import annotations

from typing import Iterable, List, Optional

from channels.factory import ChannelFactory
from core.builder import AVAILABLE_EXTRAS, NotificationBuilder
from core.history import NotificationHistory
from core.prototypes import DistributionTemplate, TemplateRegistry, build_default_templates
from locales.factories import available_locales
from notifications.base import DeliveryReport
from notifications.types import available_kinds
from recipients.recipients import Recipient, RecipientDirectory, build_demo_directory


class NotifyHub:
    """Facade: butun ichki tuzilmani yashiradi."""

    def __init__(self, directory: Optional[RecipientDirectory] = None,
                 templates: Optional[TemplateRegistry] = None) -> None:
        self.directory = directory or build_demo_directory()
        self.templates = templates or build_default_templates()
        self.history = NotificationHistory()

    # ---------- Ma'lumotnomalar ----------
    @staticmethod
    def kinds() -> List[str]:
        return available_kinds()

    @staticmethod
    def locales() -> List[str]:
        return available_locales()

    @staticmethod
    def channels() -> List[str]:
        return ChannelFactory.available()

    @staticmethod
    def extras() -> List[str]:
        return list(AVAILABLE_EXTRAS)

    def find_recipient(self, name: str) -> Recipient:
        recipient = self.directory.find(name)
        if recipient is None:
            raise ValueError(f"Qabul qiluvchi topilmadi: '{name}'")
        return recipient

    # ---------- Yuborish ----------
    def send(self, kind: str, locale: str, channel: str, recipient: str,
             text: str, extras: Iterable[str] = ()) -> DeliveryReport:
        builder = (NotificationBuilder()
                   .type(kind).locale(locale).channel(channel)
                   .to(self.find_recipient(recipient)).text(text))
        for extra in extras:
            builder.with_extra(extra)
        return builder.build().send()

    def send_template(self, name: str, text: Optional[str] = None,
                      recipient: Optional[str] = None) -> DeliveryReport:
        copy_: DistributionTemplate = self.templates.get(name, text=text, recipient=recipient)
        return self.send(copy_.kind, copy_.locale, copy_.channel,
                         copy_.recipient, copy_.text, copy_.extras)

    # ---------- Ko'rsatish ----------
    def show_history(self, limit: int = 20) -> str:
        records = self.history.last(limit)
        if not records:
            return "Tarix bo'sh."
        start = len(self.history) - len(records) + 1
        lines = [f"Oxirgi {len(records)} ta yozuv (jami {len(self.history)}):"]
        for number, r in enumerate(records, start=start):
            mark = "✅" if r.success else "❌"
            text = r.text if len(r.text) <= 60 else r.text[:57] + "..."
            lines.append(f"{number:>3}. {mark} [{r.created_at:%d.%m.%Y %H:%M}] "
                         f"{r.channel}/{r.kind}/{r.locale} | {r.target} → {r.user} | {text}")
        return "\n".join(lines)

    def show_stats(self) -> str:
        stats = self.history.stats()
        by_channel = " | ".join(f"{c}: {stats.by_channel.get(c, 0)}" for c in self.channels())
        by_kind = " | ".join(f"{k}: {stats.by_kind.get(k, 0)}" for k in self.kinds())
        return (f"Jami yuborilgan: {stats.total}\n"
                f"  {by_channel}\n"
                f"  {by_kind}\n"
                f"  Muvaffaqiyatli: {stats.succeeded}\n"
                f"  Xatolar: {stats.failed}")

    def show_recipients(self) -> str:
        lines: List[str] = []
        for root in self.directory.roots():
            lines.extend(root.tree())
        return "\n".join(lines)

    def show_templates(self) -> str:
        return "\n".join(f"{i}. {t.describe()}"
                         for i, t in enumerate(self.templates.originals(), start=1))
