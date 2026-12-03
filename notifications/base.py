
from abc import ABC, abstractmethod


class Notification(ABC):
    """
    Bridge Pattern:
    Bildirishnoma turi va yuborish kanalini
    bir-biridan mustaqil ishlashini ta'minlaydi.
    """

    def __init__(self, channel, template):
        self.channel = channel
        self.template = template

    @abstractmethod
    def send(self, recipient, message):
        pass

    def deliver(self, recipient, message):
        formatted_message = self.template.render(message)

        return self.channel.send(
            recipient,
            formatted_message,
            self.notification_type
        )
