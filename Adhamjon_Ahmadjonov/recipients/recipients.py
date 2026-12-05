"""COMPOSITE (bonus): User va Group bir xil interfeys ostida.

Nima uchun: «3-kurs» → «301-guruh» → talabalar daraxti. Guruhga yuborilgan
xabar rekursiv ravishda har bir foydalanuvchiga yetadi, yuboruvchi kod
User yoki Group ekanini bilishi shart emas.
"""
from abc import ABC, abstractmethod


class Recipient(ABC):
    def __init__(self, name):
        self.name = name

    @abstractmethod
    def users(self) -> list: ...


class User(Recipient):
    def __init__(self, name, phone="", telegram=""):
        super().__init__(name)
        self.phone = phone
        self.telegram = telegram

    def users(self):
        return [self]


class Group(Recipient):
    def __init__(self, name, members=None):
        super().__init__(name)
        self.members = list(members or [])

    def add(self, member: Recipient):
        self.members.append(member)

    def users(self):
        result = []
        for m in self.members:        # rekursiya: guruh ichida guruh bo'lishi mumkin
            result.extend(m.users())
        return result

    def find(self, name):
        """Daraxt bo'ylab nom bo'yicha qidirish."""
        if self.name.lower() == name.lower():
            return self
        for m in self.members:
            if m.name.lower() == name.lower():
                return m
            if isinstance(m, Group):
                found = m.find(name)
                if found:
                    return found
        return None
