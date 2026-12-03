
from abc import ABC, abstractmethod


class Channel(ABC):
    """
    Bridge Pattern:
    Barcha yuborish kanallari uchun
    umumiy interfeys yaratadi.
    """

    @abstractmethod
    def send(self, recipient, text, notification_type):
        pass
