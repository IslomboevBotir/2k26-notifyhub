"""Bildirishnoma turlari ro'yxati (bog'liqliklarsiz umumiy modul)."""

from enum import Enum


class NotificationKind(str, Enum):
    """Tizimdagi bildirishnoma turlari."""

    ALERT = "alert"
    REMINDER = "reminder"
    PROMO = "promo"

    def __str__(self) -> str:
        return self.value
