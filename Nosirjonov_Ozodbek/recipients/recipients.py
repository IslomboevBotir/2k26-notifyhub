"""Qabul qiluvchilar.

PATTERN: Composite (bonus).
Nima uchun: xabar bitta foydalanuvchiga (User) ham, guruhga (Group) ham bir xil
usulda yuboriladi. Guruh ichida foydalanuvchilar va boshqa guruhlar bo'lishi
mumkin ("3-kurs" -> "301-guruh" -> talabalar). ``get_users()`` metodi
daraxtni rekursiv aylanib chiqadi, shuning uchun Notification guruhmi yoki
foydalanuvchimi, farqlab o'tirmaydi.
"""

from __future__ import annotations

from abc import ABC, abstractmethod
from typing import Dict, Iterator, List, Optional


class Recipient(ABC):
    """Composite komponenti: User va Group uchun umumiy interfeys."""

    def __init__(self, name: str) -> None:
        if not name or not name.strip():
            raise ValueError("Qabul qiluvchi nomi bo'sh bo'lmasligi kerak")
        self.name = name.strip()

    @abstractmethod
    def get_users(self) -> List["User"]:
        """Ushbu qabul qiluvchiga tegishli barcha foydalanuvchilarni qaytaradi."""

    @abstractmethod
    def tree(self, indent: int = 0) -> List[str]:
        """Daraxt ko'rinishidagi matn qatorlari."""

    def contains(self, other: "Recipient") -> bool:
        return self is other


class User(Recipient):
    """Composite bargi (leaf): bitta foydalanuvchi va uning kontaktlari."""

    def __init__(self, name: str, phone: Optional[str] = None,
                 telegram: Optional[str] = None) -> None:
        super().__init__(name)
        self.phone = phone
        self.telegram = telegram

    def get_users(self) -> List["User"]:
        return [self]

    def tree(self, indent: int = 0) -> List[str]:
        contacts = ", ".join(c for c in (self.phone, self.telegram) if c) or "kontakt yo'q"
        return [f"{'  ' * indent}- {self.name} ({contacts})"]

    def __repr__(self) -> str:
        return f"User({self.name!r})"


class Group(Recipient):
    """Composite tuguni: foydalanuvchilar va ichki guruhlar to'plami."""

    def __init__(self, name: str, members: Optional[List[Recipient]] = None) -> None:
        super().__init__(name)
        self._members: List[Recipient] = []
        for member in members or []:
            self.add(member)

    def add(self, member: Recipient) -> "Group":
        if member.contains(self):
            raise ValueError(f"'{member.name}' guruhini '{self.name}' ichiga qo'shib "
                             f"bo'lmaydi: halqa (sikl) hosil bo'ladi")
        if member not in self._members:
            self._members.append(member)
        return self

    def remove(self, member: Recipient) -> None:
        self._members.remove(member)

    @property
    def members(self) -> List[Recipient]:
        return list(self._members)

    def contains(self, other: Recipient) -> bool:
        return self is other or any(m.contains(other) for m in self._members)

    def get_users(self) -> List[User]:
        # Rekursiv yig'ish; bitta odam ikki guruhda bo'lsa ham bir marta oladi.
        result: List[User] = []
        seen = set()
        for member in self._members:
            for user in member.get_users():
                if id(user) not in seen:
                    seen.add(id(user))
                    result.append(user)
        return result

    def tree(self, indent: int = 0) -> List[str]:
        lines = [f"{'  ' * indent}+ {self.name} [{len(self.get_users())} kishi]"]
        for member in self._members:
            lines.extend(member.tree(indent + 1))
        return lines

    def __repr__(self) -> str:
        return f"Group({self.name!r}, members={len(self._members)})"


class RecipientDirectory:
    """Qabul qiluvchilarni nomi bo'yicha topish uchun ma'lumotnoma."""

    def __init__(self) -> None:
        self._items: Dict[str, Recipient] = {}

    def add(self, recipient: Recipient) -> Recipient:
        self._items[recipient.name.lower()] = recipient
        return recipient

    def find(self, name: str) -> Optional[Recipient]:
        return self._items.get(name.strip().lower())

    def __iter__(self) -> Iterator[Recipient]:
        return iter(self._items.values())

    def roots(self) -> List[Recipient]:
        """Boshqa hech bir guruhga kirmagan qabul qiluvchilar (daraxt ildizlari)."""
        items = list(self._items.values())
        return [r for r in items
                if not any(g is not r and isinstance(g, Group) and g.contains(r) for g in items)]


def build_demo_directory() -> RecipientDirectory:
    """Namuna ma'lumotlar: universitet talabalari va guruhlar."""
    directory = RecipientDirectory()
    ali = directory.add(User("Ali Valiyev", "+998901112233", "@ali_v"))
    madina = directory.add(User("Madina Karimova", "+998907778899", "@madina_k"))
    jasur = directory.add(User("Jasur Toshmatov", "+998935554466"))
    dilnoza = directory.add(User("Dilnoza Rahimova", telegram="@dilnoza_r"))
    sardor = directory.add(User("Sardor Aliyev", "+99890123", "@sardor_a"))  # noto'g'ri raqam

    g301 = directory.add(Group("301-guruh", [ali]))
    g302 = directory.add(Group("302-guruh", [madina]))
    g401 = directory.add(Group("401-guruh", [jasur, dilnoza]))
    g402 = directory.add(Group("402-guruh", [sardor]))
    kurs3 = directory.add(Group("3-kurs", [g301, g302]))
    kurs4 = directory.add(Group("4-kurs", [g401, g402]))
    directory.add(Group("Barcha talabalar", [kurs3, kurs4]))
    return directory
