"""COMPOSITE pattern (bonus): a single user and a whole group are treated the same way.

Why this pattern here
---------------------
We want to send a notification to "Ali" or to "3-kurs" with exactly the same code. A group
can contain users AND other groups ("3-kurs" -> "Group 301", "Group 302" -> students), so
asking a group for its users must walk the whole tree. Composite gives both User (leaf) and
Group (composite) the same interface, so the sending code never checks which one it got.

    Recipient (component)
    |- User   (leaf)       one person with a phone number and a Telegram handle
    '- Group  (composite)  contains Users and/or other Groups
"""
from __future__ import annotations

from abc import ABC, abstractmethod
from typing import Dict, Iterable, List, Optional


class Recipient(ABC):
    """Component: a User or a Group. Both can say which users they stand for."""

    def __init__(self, name: str) -> None:
        self.name = name

    @abstractmethod
    def get_users(self) -> List["User"]:
        """Return every single user behind this recipient (recursively for groups)."""


class User(Recipient):
    """Leaf: one person."""

    def __init__(self, name: str, phone: str = "", telegram: str = "") -> None:
        super().__init__(name)
        self.phone = phone
        self.telegram = telegram

    def get_users(self) -> List["User"]:
        return [self]


class Group(Recipient):
    """Composite: contains users and/or other groups."""

    def __init__(self, name: str) -> None:
        super().__init__(name)
        self._children: List[Recipient] = []

    def add(self, child: Recipient) -> "Group":
        self._children.append(child)
        return self

    def remove(self, child: Recipient) -> None:
        self._children.remove(child)

    @property
    def children(self) -> List[Recipient]:
        return list(self._children)

    def get_users(self) -> List[User]:
        users: List[User] = []
        for child in self._children:
            users.extend(child.get_users())  # recursion: a child may itself be a group
        return users


class Directory:
    """A small address book that finds a User or a Group by name (case-insensitive)."""

    def __init__(self, roots: Iterable[Recipient]) -> None:
        self._index: Dict[str, Recipient] = {}
        for root in roots:
            self._register(root)

    def _register(self, node: Recipient) -> None:
        self._index[node.name.lower()] = node
        if isinstance(node, Group):
            for child in node.children:
                self._register(child)

    def find(self, name: str) -> Optional[Recipient]:
        return self._index.get(name.strip().lower())

    def names(self) -> List[str]:
        return [node.name for node in self._index.values()]


def build_demo_directory() -> Directory:
    """Demo data: a tree of groups and a 'Guest' user whose phone number is invalid on purpose
    (sending an SMS to Guest shows how failed deliveries are counted in the statistics)."""
    ali = User("Ali", phone="+998901112233", telegram="@ali_k")
    madina = User("Madina", phone="+998907778899", telegram="@madina_s")
    jasur = User("Jasur", phone="+998935554433", telegram="@jasur_t")
    dilnoza = User("Dilnoza", phone="+998941234567", telegram="@dilnoza_r")
    guest = User("Guest", phone="12345", telegram="")

    group_301 = Group("Group 301").add(ali).add(madina)
    group_302 = Group("Group 302").add(jasur).add(dilnoza)
    course_3 = Group("3-kurs").add(group_301).add(group_302)
    return Directory([course_3, guest])
