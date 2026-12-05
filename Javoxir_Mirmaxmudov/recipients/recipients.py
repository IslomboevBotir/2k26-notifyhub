# Composite: Group ichida User yoki boshqa Group bo'lishi mumkin
class Recipient:
    def deliver(self, notification):
        raise NotImplementedError


class User(Recipient):
    def __init__(self, name, phone=None, telegram=None):
        self.name = name
        self.phone = phone
        self.telegram = telegram

    def deliver(self, notification):
        return [notification.send_to_user(self)]


class Group(Recipient):
    def __init__(self, name):
        self.name = name
        self.members = []

    def add(self, member):
        self.members.append(member)

    def deliver(self, notification):
        results = []
        for m in self.members:
            results += m.deliver(notification)
        return results
