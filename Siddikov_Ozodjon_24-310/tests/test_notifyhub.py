"""Unit tests: one group of tests per design pattern.

Run from the project folder:  python -m unittest discover -s tests -t .
"""
import io
import tempfile
import unittest
from contextlib import redirect_stdout
from pathlib import Path

from channels.base import Channel
from channels.factory import ChannelFactory
from channels.file import FileChannel
from channels.sms_adapter import SmsChannelAdapter
from core.builder import NotificationBuilder
from core.history import NotificationHistory
from core.hub import NotifyHub
from core.models import NotificationType
from decorators.message_decorators import (
    EncryptDecorator,
    PlainMessage,
    SignatureDecorator,
    TimestampDecorator,
    UrgentDecorator,
    caesar,
)
from locales.factories import (
    AlertTemplate,
    EnFactory,
    PromoTemplate,
    ReminderTemplate,
    RuFactory,
    UzAlertTemplate,
    UzFactory,
)
from notifications.types import AlertNotification, PromoNotification, ReminderNotification
from recipients.recipients import Group, User


def quiet(func, *args, **kwargs):
    """Run func and swallow what it prints (the channels print to the console)."""
    with redirect_stdout(io.StringIO()):
        return func(*args, **kwargs)


class MemoryChannel(Channel):
    """A channel written ONLY for the tests: proves a new channel needs no notification changes."""

    name = "memory"

    def __init__(self):
        self.sent = []

    def send(self, recipient, text, kind):
        self.sent.append((recipient, text, kind))
        return True


class RecordingGateway:
    """Stands in for LegacySmsGateway and remembers how it was called."""

    def __init__(self, code):
        self.code = code
        self.calls = []

    def send_sms(self, phone, payload, priority_code):
        self.calls.append((phone, payload, priority_code))
        return self.code


class PatternTestCase(unittest.TestCase):
    def setUp(self):
        NotificationHistory().reset()  # the Singleton is shared, so start every test clean


class BridgeTests(PatternTestCase):
    def test_every_notification_type_works_with_a_brand_new_channel(self):
        for notification_class in (AlertNotification, ReminderNotification, PromoNotification):
            channel = MemoryChannel()
            notification_class(channel, EnFactory(), "hello", User("Ali")).send()
            self.assertEqual(len(channel.sent), 1)
            self.assertEqual(channel.sent[0][2], notification_class.kind)


class AbstractFactoryTests(unittest.TestCase):
    def test_a_factory_creates_a_whole_family_in_one_language(self):
        factory = UzFactory()
        self.assertIsInstance(factory.create_alert_template(), AlertTemplate)
        self.assertIsInstance(factory.create_alert_template(), UzAlertTemplate)
        self.assertIsInstance(factory.create_reminder_template(), ReminderTemplate)
        self.assertIsInstance(factory.create_promo_template(), PromoTemplate)

    def test_languages_do_not_mix(self):
        self.assertEqual(RuFactory().create_alert_template().render("x"), "⚠️ ВНИМАНИЕ: x")
        self.assertEqual(EnFactory().create_reminder_template().render("x"), "Reminder: x")
        self.assertEqual(UzFactory().create_promo_template().render("x"), "🎁 Aksiya: x")


class DecoratorTests(unittest.TestCase):
    def test_decorators_stack_in_any_order(self):
        first = SignatureDecorator(TimestampDecorator(PlainMessage("Hi"))).get_text()
        second = TimestampDecorator(SignatureDecorator(PlainMessage("Hi"))).get_text()
        self.assertTrue(first.endswith("— NotifyHub"))
        self.assertTrue(second.endswith("]"))
        self.assertNotEqual(first, second)

    def test_urgent_makes_uppercase_and_adds_the_red_circle(self):
        self.assertEqual(UrgentDecorator(PlainMessage("server down")).get_text(), "🔴 SERVER DOWN")

    def test_caesar_cipher(self):
        self.assertEqual(caesar("abc xyz", 3), "def abc")
        sample = "Hello, Привет 123!"
        self.assertEqual(caesar(caesar(sample, 3), -3), sample)
        self.assertEqual(EncryptDecorator(PlainMessage("abc")).get_text(), "def")


class AdapterTests(unittest.TestCase):
    def test_adapter_translates_the_call_for_the_legacy_gateway(self):
        gateway = RecordingGateway(200)
        adapter = SmsChannelAdapter(gateway)
        self.assertTrue(adapter.send("+998901112233", "Привет", NotificationType.REMINDER))
        self.assertEqual(gateway.calls, [("+998901112233", "Привет".encode("utf-8"), 2)])

    def test_priority_codes(self):
        expected = {NotificationType.ALERT: 1, NotificationType.REMINDER: 2, NotificationType.PROMO: 3}
        for kind, code in expected.items():
            gateway = RecordingGateway(200)
            SmsChannelAdapter(gateway).send("+998901112233", "x", kind)
            self.assertEqual(gateway.calls[0][2], code)

    def test_status_400_becomes_false(self):
        self.assertFalse(SmsChannelAdapter(RecordingGateway(400)).send("+998901112233", "x", NotificationType.ALERT))

    def test_real_legacy_gateway_rejects_an_invalid_phone(self):
        self.assertFalse(quiet(SmsChannelAdapter().send, "12345", "x", NotificationType.ALERT))


class SingletonTests(PatternTestCase):
    def test_there_is_only_one_instance(self):
        self.assertIs(NotificationHistory(), NotificationHistory())

    def test_statistics_are_counted_in_the_shared_instance(self):
        channel = MemoryChannel()
        AlertNotification(channel, EnFactory(), "a", User("Ali")).send()
        PromoNotification(channel, EnFactory(), "b", User("Madina")).send()
        stats = NotificationHistory().stats()
        self.assertEqual(stats["total"], 2)
        self.assertEqual(stats["by_channel"], {"memory": 2})
        self.assertEqual(stats["by_type"], {"alert": 1, "promo": 1})
        self.assertEqual(stats["failed"], 0)


class CompositeTests(PatternTestCase):
    def test_nested_groups_reach_every_user(self):
        inner = Group("Group 1").add(User("A")).add(User("B"))
        outer = Group("Course").add(inner).add(User("C"))
        self.assertEqual([u.name for u in outer.get_users()], ["A", "B", "C"])

    def test_a_group_and_a_user_are_sent_the_same_way(self):
        channel = MemoryChannel()
        group = Group("G").add(User("A")).add(Group("Sub").add(User("B")))
        self.assertEqual(len(ReminderNotification(channel, EnFactory(), "x", group).send()), 2)
        self.assertEqual(len(ReminderNotification(channel, EnFactory(), "x", User("C")).send()), 1)


class BuilderTests(unittest.TestCase):
    def test_builds_the_right_class(self):
        notification = (
            NotificationBuilder().type("reminder").locale("ru").channel("console")
            .to(User("Ali")).text("Hi").with_timestamp().with_signature().build()
        )
        self.assertIsInstance(notification, ReminderNotification)
        self.assertEqual(len(notification.decorators), 2)

    def test_missing_parts_and_unknown_names_are_reported(self):
        with self.assertRaises(ValueError):
            NotificationBuilder().type("alert").build()
        with self.assertRaises(ValueError):
            NotificationBuilder().type("fax")
        with self.assertRaises(ValueError):
            NotificationBuilder().with_addon("sparkles")


class PrototypeTests(unittest.TestCase):
    def test_clone_is_independent_of_the_original(self):
        original = AlertNotification(MemoryChannel(), EnFactory(), "original", User("Ali"), [UrgentDecorator])
        copy_ = original.clone()
        copy_.text = "changed"
        copy_.decorators.append(TimestampDecorator)
        self.assertEqual(original.text, "original")
        self.assertEqual(len(original.decorators), 1)


class FactoryMethodTests(unittest.TestCase):
    def test_create_by_name(self):
        self.assertIsInstance(ChannelFactory.create("SMS"), SmsChannelAdapter)
        with self.assertRaises(ValueError):
            ChannelFactory.create("pigeon")


class FileChannelTests(unittest.TestCase):
    def test_message_is_written_to_the_file(self):
        with tempfile.TemporaryDirectory() as folder:
            path = Path(folder) / "out" / "log.txt"
            self.assertTrue(quiet(FileChannel(path).send, "Ali", "hello", NotificationType.ALERT))
            self.assertIn("hello", path.read_text(encoding="utf-8"))


class FacadeTests(PatternTestCase):
    def test_send_to_a_group_with_add_ons(self):
        hub = NotifyHub()
        results = quiet(hub.send, "alert", "en", "console", "Group 301", "Server down", ["urgent"])
        self.assertEqual(len(results), 2)
        self.assertTrue(all(result.success for result in results))
        self.assertEqual(results[0].text, "🔴 ⚠️ WARNING: SERVER DOWN")

    def test_failed_deliveries_are_counted(self):
        hub = NotifyHub()
        results = quiet(hub.send, "alert", "en", "sms", "Guest", "x")
        self.assertFalse(results[0].success)
        self.assertEqual(NotificationHistory().stats()["failed"], 1)

    def test_template_is_cloned_and_the_original_stays_unchanged(self):
        hub = NotifyHub()
        name = hub.template_names()[0]
        before = hub.describe_template(name)
        quiet(hub.send_from_template, name, "New text", "Ali")
        self.assertEqual(hub.describe_template(name), before)

    def test_unknown_recipient(self):
        with self.assertRaises(ValueError):
            quiet(NotifyHub().send, "alert", "en", "console", "Nobody", "x")


if __name__ == "__main__":
    unittest.main()
