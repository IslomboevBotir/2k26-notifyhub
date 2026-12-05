from decorators.message_decorators import Message, DECORATORS
from core.history import NotificationHistory


# Bridge: abstraksiya tomoni, yuborishni channel ga topshiradi
class Notification:
    kind = "base"

    def __init__(self, channel, factory, text, recipient, extras=None):
        self.channel = channel
        self.factory = factory
        self.text = text
        self.recipient = recipient
        self.extras = extras or []

    def get_template(self):
        raise NotImplementedError

    def build_message(self):
        text = self.get_template().render(self.text)
        message = Message(text)
        for name in self.extras:
            message = DECORATORS[name](message)
        return message.get_text()

    def send_to_user(self, user):
        ok = self.channel.send(user, self.build_message(), self.kind)
        NotificationHistory().add(self.kind, self.channel.name, user.name, ok)
        return ok

    def send(self):
        return self.recipient.deliver(self)
