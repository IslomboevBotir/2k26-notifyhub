"""FACADE (bonus): NotifyHub.

Nima uchun: main.py butun ichki tuzilmani (builder, fabrikalar, kanallar,
history) bilishi shart emas — faqat send(), show_history(), show_stats().
"""
from core.builder import NotificationBuilder
from core.history import NotificationHistory
from recipients.recipients import User, Group


class NotifyHub:
    def __init__(self):
        self.history = NotificationHistory()
        self.root = self._demo_data()
        self.templates = {}          # Prototype: saqlangan shablonlar

    @staticmethod
    def _demo_data():
        u = [
            User("Ali", "+998901112233", "ali_dev"),
            User("Vali", "+998907778899", "vali77"),
            User("Sardor", "+998935554433", "sardor_uz"),
            User("Dilnoza", "", ""),                      # telefonsiz: xato demosi
        ]
        g301 = Group("301-guruh", [u[0], u[1]])
        g302 = Group("302-guruh", [u[2], u[3]])
        return Group("3-kurs", [g301, g302])

    # ---- qabul qiluvchilarni topish (Composite) ----
    def find_recipient(self, name):
        return self.root.find(name)

    def recipient_names(self):
        names = []
        def walk(node):
            names.append(node.name)
            for m in getattr(node, "members", []):
                walk(m)
        walk(self.root)
        return names

    # ---- asosiy API ----
    def send(self, type_, locale, channel, recipient_name, text, extras=()):
        recipient = self.find_recipient(recipient_name)
        if recipient is None:
            raise ValueError(f"Qabul qiluvchi topilmadi: {recipient_name}")
        notification = (NotificationBuilder().type(type_).locale(locale)
                        .channel(channel).to(recipient).text(text)
                        .with_decorators(extras).build())
        return notification.send()

    def show_history(self):
        return self.history.show()

    def show_stats(self):
        s = self.history.stats()
        ch = " | ".join(f"{k}: {v}" for k, v in s["by_channel"].items()) or "-"
        kd = " | ".join(f"{k}: {v}" for k, v in s["by_kind"].items()) or "-"
        return f"Jami yuborilgan: {s['total']}\n  {ch}\n  {kd}\n  Xatolar: {s['failed']}"

    # ---- Prototype: tarqatma shablonlari ----
    def save_template(self, name, type_, locale, channel, recipient_name, text, extras=()):
        recipient = self.find_recipient(recipient_name)
        if recipient is None:
            raise ValueError(f"Qabul qiluvchi topilmadi: {recipient_name}")
        self.templates[name] = (NotificationBuilder().type(type_).locale(locale)
                                .channel(channel).to(recipient).text(text)
                                .with_decorators(extras).build())

    def send_from_template(self, name, text=None, recipient_name=None):
        if name not in self.templates:
            raise ValueError(f"Shablon topilmadi: {name}")
        changes = {}
        if text:
            changes["text"] = text
        if recipient_name:
            r = self.find_recipient(recipient_name)
            if r is None:
                raise ValueError(f"Qabul qiluvchi topilmadi: {recipient_name}")
            changes["recipient"] = r
        return self.templates[name].clone(**changes).send()   # asl shablon o'zgarmaydi
