"""Yuborilgan bildirishnomalar tarixi va statistikasi.

PATTERN: Singleton.
Nima uchun: tarix butun dastur uchun bitta bo'lishi kerak. Notification,
Facade va menyu ``NotificationHistory()`` ni qayerda chaqirmasin, bir xil
obyektni oladi, shuning uchun statistika hech qachon bo'linib ketmaydi.
"""

from __future__ import annotations

import threading
from collections import Counter
from dataclasses import dataclass, field
from datetime import datetime
from typing import Dict, List, Optional, Tuple


@dataclass(frozen=True)
class DeliveryRecord:
    """Bitta foydalanuvchiga bitta yuborish urinishi haqidagi yozuv."""

    kind: str
    channel: str
    locale: str
    target: str          # kimga yuborilgan (guruh yoki foydalanuvchi nomi)
    user: str            # aniq foydalanuvchi
    text: str
    success: bool
    created_at: datetime = field(default_factory=datetime.now)


@dataclass(frozen=True)
class HistoryStats:
    total: int
    failed: int
    by_channel: Dict[str, int]
    by_kind: Dict[str, int]

    @property
    def succeeded(self) -> int:
        return self.total - self.failed


class NotificationHistory:
    """Yagona (Singleton) tarix obyekti. Thread-safe."""

    _instance: Optional["NotificationHistory"] = None
    _lock = threading.Lock()

    def __new__(cls) -> "NotificationHistory":
        if cls._instance is None:
            with cls._lock:
                if cls._instance is None:  # double-checked locking
                    instance = super().__new__(cls)
                    instance._records = []
                    cls._instance = instance
        return cls._instance

    def add(self, record: DeliveryRecord) -> None:
        with self._lock:
            self._records.append(record)

    @property
    def records(self) -> Tuple[DeliveryRecord, ...]:
        """Tarixning o'zgarmas nusxasi (tashqaridan buzib bo'lmaydi)."""
        return tuple(self._records)

    def last(self, limit: int) -> List[DeliveryRecord]:
        return list(self._records[-limit:]) if limit > 0 else []

    def stats(self) -> HistoryStats:
        records = self.records
        return HistoryStats(
            total=len(records),
            failed=sum(1 for r in records if not r.success),
            by_channel=dict(Counter(r.channel for r in records)),
            by_kind=dict(Counter(r.kind for r in records)),
        )

    def clear(self) -> None:
        with self._lock:
            self._records.clear()

    def __len__(self) -> int:
        return len(self._records)
