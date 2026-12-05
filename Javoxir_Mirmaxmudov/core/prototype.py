import copy


# Prototype: shablon clone() bilan nusxalanadi
class BroadcastTemplate:
    def __init__(self, title, kind, locale, channel, recipient_name, text, extras):
        self.title = title
        self.kind = kind
        self.locale = locale
        self.channel = channel
        self.recipient_name = recipient_name
        self.text = text
        self.extras = extras

    def clone(self):
        return copy.deepcopy(self)


def default_templates():
    return [
        BroadcastTemplate("Haftalik eslatma", "reminder", "uz", "telegram",
                          "3-kurs", "Haftalik yig'ilish dushanba kuni", ["signature"]),
        BroadcastTemplate("Texnik ishlar", "alert", "uz", "console",
                          "301-guruh", "Tizim 22:00 da o'chiriladi", ["timestamp", "urgent"]),
        BroadcastTemplate("Chegirma", "promo", "en", "sms",
                          "302-guruh", "20% off for students", ["signature"]),
    ]
