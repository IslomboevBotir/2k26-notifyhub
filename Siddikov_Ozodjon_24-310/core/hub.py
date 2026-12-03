"""FACADE pattern (bonus): one simple entry point in front of the whole system.

Why this pattern here
---------------------
Sending a notification involves many objects: builder, factories, decorators, channels,
the adapter, the recipient tree, the history. main.py (the console menu) should not know
about any of them. NotifyHub offers a few simple methods - send(), show_history(),
show_stats(), and the template methods - and hides all the wiring behind them.
"""
from __future__ import annotations

from typing import List, Optional, Sequence

from channels.factory import ChannelFactory
from core.builder import NotificationBuilder
from core.history import NotificationHistory
from core.models import DeliveryResult, NotificationType
from core.templates import TemplateRegistry
from locales.factories import available_locales
from notifications.base import Notification
from recipients.recipients import Directory, Recipient, build_demo_directory


class NotifyHub:
    def __init__(self, directory: Optional[Directory] = None) -> None:
        self._directory = directory or build_demo_directory()
        self._history = NotificationHistory()  # Singleton
        self._templates = TemplateRegistry()  # Prototype
        self._last: Optional[Notification] = None
        self._load_default_templates()

    # ------------------------------------------------------------------ information
    def kinds(self) -> List[str]:
        return [kind.value for kind in NotificationType]

    def locales(self) -> List[str]:
        return available_locales()

    def channels(self) -> List[str]:
        return ChannelFactory.names()

    def addons(self) -> List[str]:
        return NotificationBuilder.addon_names()

    def recipient_names(self) -> List[str]:
        return self._directory.names()

    def find_recipient(self, name: str) -> Recipient:
        recipient = self._directory.find(name)
        if recipient is None:
            raise ValueError(f"Unknown recipient '{name}'. Available: {', '.join(self.recipient_names())}")
        return recipient

    # ---------------------------------------------------------------------- sending
    def send(
        self,
        kind: str,
        locale: str,
        channel: str,
        recipient: str,
        text: str,
        addons: Sequence[str] = (),
    ) -> List[DeliveryResult]:
        """Build a notification from plain names and send it. Returns one result per user."""
        builder = (
            NotificationBuilder()
            .type(kind)
            .locale(locale)
            .channel(channel)
            .to(self.find_recipient(recipient))
            .text(text)
        )
        for addon in addons:
            builder.with_addon(addon)
        return self._deliver(builder.build())

    def _deliver(self, notification: Notification) -> List[DeliveryResult]:
        results = notification.send()
        self._last = notification
        delivered = sum(1 for result in results if result.success)
        for result in results:
            if not result.success:
                print(f"❌ Could not deliver to {result.recipient} via {result.channel}")
        print(f"✅ Delivered: {delivered} of {len(results)}")
        return results

    # -------------------------------------------------------------------- templates
    def template_names(self) -> List[str]:
        return self._templates.names()

    def describe_template(self, name: str) -> str:
        note = self._templates.get(name)
        addons = ", ".join(getattr(item, "addon_name", "custom") for item in note.decorators) or "none"
        return (
            f'{note.kind.value} | {note.locale.code} | {note.channel.name} | '
            f'to {note.recipient.name} | "{note.text}" | add-ons: {addons}'
        )

    def send_from_template(
        self, name: str, text: Optional[str] = None, recipient: Optional[str] = None
    ) -> List[DeliveryResult]:
        """Clone a saved template, change only the text and/or recipient, and send it."""
        notification = self._templates.get(name)  # a clone (Prototype)
        if text:
            notification.text = text
        if recipient:
            notification.recipient = self.find_recipient(recipient)
        return self._deliver(notification)

    def save_last_as_template(self, name: str) -> None:
        """Keep the notification that was sent last as a reusable template."""
        if self._last is None:
            raise ValueError("Nothing to save yet - send a notification first")
        self._templates.register(name, self._last)

    def _load_default_templates(self) -> None:
        defaults = [
            ("Weekly reminder", "reminder", "en", "console", "3-kurs",
             "Weekly meeting tomorrow at 10:00", ["timestamp", "signature"]),
            ("Server alert", "alert", "uz", "telegram", "Group 301",
             "Server ishlamayapti", ["urgent"]),
            ("Course promo", "promo", "ru", "file", "3-kurs",
             "Скидка 20% на все курсы", ["signature"]),
        ]
        for name, kind, locale, channel, recipient, text, addons in defaults:
            builder = (
                NotificationBuilder().type(kind).locale(locale).channel(channel)
                .to(self.find_recipient(recipient)).text(text)
            )
            for addon in addons:
                builder.with_addon(addon)
            self._templates.register(name, builder.build())

    # ------------------------------------------------------------ history and stats
    def show_history(self) -> None:
        entries = self._history.entries()
        if not entries:
            print("History is empty.")
            return
        print(f"--- History ({len(entries)} deliveries) ---")
        for number, item in enumerate(entries, start=1):
            status = "OK" if item.success else "FAILED"
            when = item.sent_at.strftime("%d.%m.%Y %H:%M:%S")
            print(
                f"{number:>3}. {when} | {item.kind.value:<8} | {item.channel:<8} | "
                f"{item.recipient} | {status} | {item.text}"
            )

    def show_stats(self) -> None:
        stats = self._history.stats()
        by_channel, by_type = stats["by_channel"], stats["by_type"]
        print(f"Total sent: {stats['total']} (delivered: {stats['succeeded']}, failed: {stats['failed']})")
        print("  " + " | ".join(f"{name}: {by_channel.get(name, 0)}" for name in self.channels()))
        print("  " + " | ".join(f"{name}: {by_type.get(name, 0)}" for name in self.kinds()))
        print(f"  Errors: {stats['failed']}")
