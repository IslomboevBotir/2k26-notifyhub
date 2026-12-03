
from abc import ABC, abstractmethod


class Recipient(ABC):
    """Composite Pattern uchun umumiy interfeys."""

    @abstractmethod
    def send(self, notification, message):
        pass


class User(Recipient):
    """Bitta foydalanuvchini ifodalaydi."""

    def __init__(self, name, contact):
        self.name = name
        self.contact = contact

    def send(self, notification, message):

        result = notification.send(
            self.contact,
            message
        )

        return [
            {
                "recipient": self.contact,
                "success": result
            }
        ]


class Group(Recipient):
    """Bir nechta foydalanuvchi yoki guruhni birlashtiradi."""

    def __init__(self, name):
        self.name = name
        self.members = []

    def add(self, recipient):
        self.members.append(recipient)

    def remove(self, recipient):
        if recipient in self.members:
            self.members.remove(recipient)

    def send(self, notification, message):

        results = []

        for member in self.members:

            member_results = member.send(
                notification,
                message
            )

            results.extend(member_results)

        return results
