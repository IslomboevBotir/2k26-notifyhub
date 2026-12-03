"""SINGLETON pattern: one shared history and statistics object for the whole program.

Why a Singleton here
--------------------
Every notification - whatever its type or channel - must be written into ONE common
journal. If several history objects existed, the statistics (per channel, per type,
failures) would be split between them and be wrong. The Singleton guarantees that
`NotificationHistory()` returns the same object everywhere in the program.

Known downsides (good to mention at the defense): it is global state, it makes unit
tests depend on each other (hence the reset() method below), it hides dependencies,
and it needs extra care with threads (we create the instance under a lock).
"""
from __future__ import annotations

import threading
from collections import Counter
from typing import Any, Dict, List, Optional

from core.models import DeliveryResult


class NotificationHistory:
    """Singleton: stores every delivery attempt and counts them."""

    _instance: Optional["NotificationHistory"] = None
    _lock = threading.Lock()

    def __new__(cls) -> "NotificationHistory":
        if cls._instance is None:
            with cls._lock:  # thread-safe, double-checked creation
                if cls._instance is None:
                    instance = super().__new__(cls)
                    instance._clear()
                    cls._instance = instance
        return cls._instance

    def _clear(self) -> None:
        self._records: List[DeliveryResult] = []
        self._by_channel: Counter = Counter()
        self._by_type: Counter = Counter()
        self._failures = 0

    def record(self, result: DeliveryResult) -> None:
        """Store one delivery attempt and update the counters."""
        self._records.append(result)
        self._by_channel[result.channel] += 1
        self._by_type[result.kind.value] += 1
        if not result.success:
            self._failures += 1

    def entries(self) -> List[DeliveryResult]:
        """All delivery attempts, oldest first (a copy, so callers cannot change the history)."""
        return list(self._records)

    def stats(self) -> Dict[str, Any]:
        """Totals, failures and counts per channel and per notification type."""
        total = len(self._records)
        return {
            "total": total,
            "failed": self._failures,
            "succeeded": total - self._failures,
            "by_channel": dict(self._by_channel),
            "by_type": dict(self._by_type),
        }

    def reset(self) -> None:
        """Forget everything. Used by the unit tests (a Singleton is shared between tests)."""
        self._clear()
