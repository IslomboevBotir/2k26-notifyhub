import os, sys, unittest, base64, tempfile
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from core.history import NotificationHistory
from core.hub import NotifyHub
from core.builder import NotificationBuilder
from channels.sms_adapter import SmsChannelAdapter, LegacySmsGateway
from channels.factory import ChannelFactory
from channels.file import FileChannel
from locales.factories import UzFactory, RuFactory, EnFactory
from decorators.message_decorators import *
from recipients.recipients import User, Group


class T(unittest.TestCase):
    def setUp(self):
        NotificationHistory().clear()
        self.hub = NotifyHub()

    def test_singleton(self):
        self.assertIs(NotificationHistory(), NotificationHistory())

    def test_abstract_factory(self):
        self.assertEqual(UzFactory().create_alert_template().render("X"), "⚠️ DIQQAT: X")
        self.assertIn("ВНИМАНИЕ", RuFactory().create_alert_template().render("X"))
        self.assertIn("ATTENTION", EnFactory().create_alert_template().render("X"))

    def test_decorator_order(self):
        m = SignatureDecorator(PlainMessage("Salom"))
        self.assertEqual(m.get_text(), "Salom — NotifyHub jamoasi")
        e = EncryptDecorator(PlainMessage("Salom")).get_text()
        self.assertEqual(base64.b64decode(e[2:].strip()).decode(), "Salom")
        self.assertTrue(UrgentDecorator(PlainMessage("a")).get_text().startswith("🔴 A"))

    def test_adapter(self):
        a = SmsChannelAdapter()
        self.assertTrue(a.send(User("A", "+998901112233"), "hi", "alert"))
        self.assertFalse(a.send(User("B", ""), "hi", "alert"))
        self.assertEqual(SmsChannelAdapter.PRIORITY, {"alert": 1, "reminder": 2, "promo": 3})

    def test_composite_recursive(self):
        self.assertEqual(len(self.hub.find_recipient("3-kurs").users()), 4)

    def test_send_group_stats(self):
        ok, total = self.hub.send("reminder", "uz", "sms", "3-kurs", "Imtihon", ["timestamp"])
        self.assertEqual((ok, total), (3, 4))   # Dilnoza telefonsiz
        s = NotificationHistory().stats()
        self.assertEqual(s["total"], 4); self.assertEqual(s["failed"], 1)
        self.assertEqual(s["by_channel"]["sms"], 4); self.assertEqual(s["by_kind"]["reminder"], 4)

    def test_bridge_any_combo(self):
        for t in ("alert", "reminder", "promo"):
            for c in ("console", "telegram", "sms"):
                self.assertEqual(self.hub.send(t, "uz", c, "Ali", "x")[0], 1)

    def test_file_channel(self):
        p = tempfile.mktemp()
        FileChannel(p).send(User("Ali"), "matn")
        self.assertIn("matn", open(p, encoding="utf-8").read()); os.remove(p)

    def test_factory_method_error(self):
        with self.assertRaises(ValueError): ChannelFactory.create("fax")

    def test_builder_validation(self):
        with self.assertRaises(ValueError): NotificationBuilder().type("alert").build()

    def test_prototype(self):
        self.hub.save_template("w", "reminder", "uz", "console", "Ali", "A", ["timestamp"])
        self.hub.send_from_template("w", text="B", recipient_name="Vali")
        self.assertEqual(self.hub.templates["w"].text, "A")       # asl o'zgarmadi
        self.assertEqual(NotificationHistory().records[-1]["recipient"], "Vali")


if __name__ == "__main__":
    unittest.main(verbosity=1)
