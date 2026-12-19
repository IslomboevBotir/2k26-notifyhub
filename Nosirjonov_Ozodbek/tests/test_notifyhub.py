"""NotifyHub patternlari uchun unit testlar.

Ishga tushirish (Nosirjonov_Ozodbek papkasi ichida):  python -m unittest discover -v
"""

import io
import tempfile
import unittest
from contextlib import redirect_stdout
from datetime import datetime
from pathlib import Path

from channels.base import Channel
from channels.console import ConsoleChannel
from channels.factory import ChannelFactory
from channels.file import FileChannel
from channels.sms_adapter import LegacySmsGateway, SmsChannelAdapter
from channels.telegram import TelegramChannel
from core.builder import NotificationBuilder
from core.history import NotificationHistory
from core.hub import NotifyHub
from core.prototypes import build_default_templates
from decorators.message_decorators import (
    EncryptDecorator, Message, SignatureDecorator, TimestampDecorator, UrgentDecorator,
)
from locales.factories import EnFactory, RuFactory, UzFactory, get_locale_factory
from notifications.kinds import NotificationKind
from notifications.types import AlertNotification, PromoNotification, ReminderNotification
from recipients.recipients import Group, User, build_demo_directory


def quiet(func, *args, **kwargs):
    """Funksiyani konsol chiqishisiz bajaradi."""
    with redirect_stdout(io.StringIO()):
        return func(*args, **kwargs)


class RecordingChannel(Channel):
    """Testlar uchun: yuborilgan xabarlarni eslab qoladigan kanal."""

    name = "console"

    def __init__(self):
        self.sent = []

    def _resolve_address(self, recipient):
        return recipient.name

    def _deliver(self, address, text, kind):
        self.sent.append((address, text, kind))
        return True


class BaseTest(unittest.TestCase):
    def setUp(self):
        NotificationHistory().clear()


class TestBridge(BaseTest):
    def test_any_notification_works_with_any_channel(self):
        user = User("Ali", "+998901112233", "@ali")
        channels = [ConsoleChannel(), TelegramChannel(), SmsChannelAdapter()]
        for notif_cls in (AlertNotification, ReminderNotification, PromoNotification):
            for channel in channels:
                report = quiet(notif_cls(channel, UzFactory()).send, user, "Salom")
                self.assertTrue(report.ok, f"{notif_cls.__name__} + {channel.name}")

    def test_new_channel_needs_no_notification_changes(self):
        channel = RecordingChannel()
        AlertNotification(channel, UzFactory()).send(User("Ali"), "Test")
        self.assertEqual(channel.sent[0][1], "⚠️ DIQQAT: Test")
        self.assertEqual(channel.sent[0][2], NotificationKind.ALERT)


class TestAbstractFactory(BaseTest):
    def test_example_from_task(self):
        self.assertEqual(UzFactory().create_alert_template().render("Server ishlamayapti"),
                         "⚠️ DIQQAT: Server ishlamayapti")

    def test_family_has_single_locale(self):
        for factory in (UzFactory(), RuFactory(), EnFactory()):
            templates = [factory.create_alert_template(), factory.create_reminder_template(),
                         factory.create_promo_template()]
            self.assertEqual({t.locale for t in templates}, {factory.code})

    def test_signature_follows_locale(self):
        channel = RecordingChannel()
        dispatch = (NotificationBuilder().type("reminder").locale("ru").channel(channel)
                    .to(User("Ali")).text("Экзамен").with_signature().build())
        self.assertEqual(dispatch.preview(), "Напоминание: Экзамен — Команда NotifyHub")

    def test_unknown_locale(self):
        with self.assertRaises(ValueError):
            get_locale_factory("de")


class TestDecorator(BaseTest):
    clock = staticmethod(lambda: datetime(2026, 11, 7, 15, 30))

    def test_example_from_task(self):
        msg = SignatureDecorator(TimestampDecorator(Message("Dars ko'chirildi"), self.clock))
        self.assertEqual(msg.render(), "Dars ko'chirildi [07.11.2026 15:30] — NotifyHub jamoasi")

    def test_order_matters(self):
        a = UrgentDecorator(SignatureDecorator(Message("x"))).render()
        b = SignatureDecorator(UrgentDecorator(Message("x"))).render()
        self.assertEqual(a, "🔴 X — NOTIFYHUB JAMOASI")
        self.assertEqual(b, "🔴 X — NotifyHub jamoasi")

    def test_same_decorator_twice(self):
        msg = UrgentDecorator(UrgentDecorator(Message("a")))
        self.assertEqual(msg.render(), "🔴 🔴 A")

    def test_encrypt_roundtrip(self):
        encrypted = EncryptDecorator(Message("Maxfiy: 1234")).render()
        self.assertNotIn("1234", encrypted)
        self.assertEqual(EncryptDecorator.decrypt(encrypted), "Maxfiy: 1234")


class FakeGateway(LegacySmsGateway):
    def __init__(self, status=200):
        self.status = status
        self.calls = []

    def send_sms(self, phone, payload, priority_code):
        self.calls.append((phone, payload, priority_code))
        return self.status


class TestAdapter(BaseTest):
    def test_converts_text_priority_and_status(self):
        gateway = FakeGateway()
        adapter = SmsChannelAdapter(gateway)
        user = User("Ali", phone="+998901112233")
        for kind, code in ((NotificationKind.ALERT, 1), (NotificationKind.REMINDER, 2),
                           (NotificationKind.PROMO, 3)):
            self.assertIs(adapter.send(user, "Salom", kind=kind), True)
            phone, payload, priority = gateway.calls[-1]
            self.assertEqual((phone, payload, priority), ("+998901112233", "Salom".encode(), code))

    def test_error_code_becomes_false(self):
        adapter = SmsChannelAdapter(FakeGateway(status=400))
        self.assertIs(quiet(adapter.send, User("Ali", phone="+998901112233"), "x"), False)

    def test_real_gateway_rejects_bad_phone(self):
        adapter = SmsChannelAdapter()
        self.assertFalse(quiet(adapter.send, User("Sardor", phone="+99890123"), "x"))

    def test_user_without_phone(self):
        self.assertFalse(quiet(SmsChannelAdapter().send, User("Dilnoza"), "x"))


class TestSingleton(BaseTest):
    def test_same_instance(self):
        self.assertIs(NotificationHistory(), NotificationHistory())

    def test_stats(self):
        hub = NotifyHub()
        quiet(hub.send, "reminder", "uz", "sms", "3-kurs", "Imtihon", ["timestamp"])
        quiet(hub.send, "alert", "uz", "telegram", "4-kurs", "Diqqat")
        stats = NotificationHistory().stats()
        self.assertEqual(stats.total, 5)
        self.assertEqual(stats.by_channel, {"sms": 2, "telegram": 3})
        self.assertEqual(stats.by_kind, {"reminder": 2, "alert": 3})
        self.assertEqual(stats.failed, 1)  # Jasur'da telegram yo'q


class TestComposite(BaseTest):
    def test_nested_groups_are_flattened(self):
        directory = build_demo_directory()
        names = [u.name for u in directory.find("Barcha talabalar").get_users()]
        self.assertEqual(len(names), 5)
        self.assertEqual(len(directory.find("3-kurs").get_users()), 2)

    def test_duplicates_removed(self):
        ali = User("Ali")
        group = Group("G", [Group("A", [ali]), Group("B", [ali])])
        self.assertEqual(group.get_users(), [ali])

    def test_cycle_is_rejected(self):
        parent = Group("Parent")
        child = Group("Child")
        parent.add(child)
        with self.assertRaises(ValueError):
            child.add(parent)


class TestBuilderAndFactory(BaseTest):
    def test_builder_requires_fields(self):
        with self.assertRaises(ValueError):
            NotificationBuilder().type("alert").build()

    def test_builder_rejects_unknown_values(self):
        with self.assertRaises(ValueError):
            NotificationBuilder().type("spam")
        with self.assertRaises(ValueError):
            NotificationBuilder().with_extra("bold")

    def test_channel_factory(self):
        self.assertIsInstance(ChannelFactory.create("telegram"), TelegramChannel)
        self.assertIsInstance(ChannelFactory.create("SMS"), SmsChannelAdapter)
        with self.assertRaises(ValueError):
            ChannelFactory.create("pigeon")

    def test_file_channel_writes(self):
        with tempfile.TemporaryDirectory() as tmp:
            path = Path(tmp) / "out.txt"
            dispatch = (NotificationBuilder().type("promo").locale("en")
                        .channel(FileChannel(path)).to(User("Ali")).text("Sale").build())
            self.assertTrue(quiet(dispatch.send).ok)
            self.assertIn("🎁 Promo: Sale", path.read_text(encoding="utf-8"))


class TestPrototype(BaseTest):
    def test_clone_does_not_change_original(self):
        registry = build_default_templates()
        original_text = registry.originals()[0].text
        copy_ = registry.get("Haftalik eslatma", text="Yangi matn")
        copy_.extras.append("urgent")
        original = registry.originals()[0]
        self.assertEqual(copy_.text, "Yangi matn")
        self.assertEqual(original.text, original_text)
        self.assertNotIn("urgent", original.extras)

    def test_send_from_template(self):
        report = quiet(NotifyHub().send_template, "Haftalik eslatma", recipient="301-guruh")
        self.assertEqual((report.total, report.succeeded), (1, 1))


class TestFacade(BaseTest):
    def test_unknown_recipient(self):
        with self.assertRaises(ValueError):
            NotifyHub().send("alert", "uz", "console", "Hech kim", "x")

    def test_example_from_task(self):
        out = io.StringIO()
        with redirect_stdout(out):
            report = NotifyHub().send("reminder", "uz", "sms", "3-kurs",
                                      "Ertaga imtihon soat 9:00 da", ["timestamp", "signature"])
        self.assertEqual(str(report), "✅ Yuborildi: 2 tadan 2 tasi")
        self.assertIn("[SMS → +998901112233] Eslatma: Ertaga imtihon soat 9:00 da [",
                      out.getvalue())


if __name__ == "__main__":
    unittest.main()
