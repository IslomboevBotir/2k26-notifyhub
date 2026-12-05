from core.builder import NotificationBuilder
from core.history import NotificationHistory
from core.prototype import default_templates
from recipients.recipients import User, Group


# Facade: ichki qismlarni main.py dan yashiradi
class NotifyHub:
    def __init__(self):
        self.history = NotificationHistory()
        self.recipients = {}
        self.templates = default_templates()
        self._create_test_data()

    def _create_test_data(self):
        ali = User("Ali", "+998901112233", "@ali")
        vali = User("Vali", "+998907778899", "@vali")
        sardor = User("Sardor", "123456", None)

        g301 = Group("301-guruh")
        g301.add(ali)
        g301.add(vali)
        g302 = Group("302-guruh")
        g302.add(sardor)
        kurs = Group("3-kurs")
        kurs.add(g301)
        kurs.add(g302)

        for r in [ali, vali, sardor, g301, g302, kurs]:
            self.recipients[r.name] = r

    def send(self, kind, locale, channel, recipient_name, text, extras):
        recipient = self.recipients.get(recipient_name)
        if recipient is None:
            print("Qabul qiluvchi topilmadi:", recipient_name)
            return

        builder = NotificationBuilder().type(kind).locale(locale)
        builder.channel(channel).to(recipient).text(text)
        for e in extras:
            if e == "timestamp":
                builder.with_timestamp()
            elif e == "signature":
                builder.with_signature()
            elif e == "encrypt":
                builder.with_encrypt()
            elif e == "urgent":
                builder.with_urgent()

        notification = builder.build()
        results = notification.send()
        ok = results.count(True)
        print(f"Yuborildi: {len(results)} tadan {ok} tasi")

    def show_history(self):
        self.history.show()

    def show_stats(self):
        self.history.show_stats()

    def show_templates(self):
        i = 1
        for t in self.templates:
            print(f"{i}. {t.title} ({t.kind}, {t.locale}, {t.channel}) -> {t.recipient_name}: {t.text}")
            i += 1

    def send_from_template(self, index, new_text=None, new_recipient=None):
        t = self.templates[index].clone()
        if new_text:
            t.text = new_text
        if new_recipient:
            t.recipient_name = new_recipient
        self.send(t.kind, t.locale, t.channel, t.recipient_name, t.text, t.extras)
