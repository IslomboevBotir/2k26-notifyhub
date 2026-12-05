"""SINGLETON: NotificationHistory.

Nima uchun: butun dastur bo'yicha yagona tarix va statistika kerak. Qaysi
modul yuborsa ham, yozuvlar bitta joyga tushadi (Facade, Notification, Builder
hammasi bitta obyektdan foydalanadi).
"""
from collections import Counter
from datetime import datetime


class NotificationHistory:
    _instance = None

    def __new__(cls):
        # Singleton: obyekt faqat bir marta yaratiladi
        if cls._instance is None:
            cls._instance = super().__new__(cls)
            cls._instance._records = []
        return cls._instance

    def record(self, kind: str, channel: str, recipient: str, text: str, success: bool):
        self._records.append({
            "time": datetime.now().strftime("%d.%m.%Y %H:%M:%S"),
            "kind": kind, "channel": channel,
            "recipient": recipient, "text": text, "success": success,
        })

    @property
    def records(self):
        return list(self._records)

    def show(self) -> str:
        if not self._records:
            return "Tarix bo'sh."
        lines = []
        for i, r in enumerate(self._records, 1):
            mark = "✅" if r["success"] else "❌"
            lines.append(f"{i}. {mark} [{r['time']}] {r['kind']}/{r['channel']} → "
                         f"{r['recipient']}: {r['text']}")
        return "\n".join(lines)

    def stats(self) -> dict:
        by_channel = Counter(r["channel"] for r in self._records)
        by_kind = Counter(r["kind"] for r in self._records)
        failed = sum(1 for r in self._records if not r["success"])
        return {"total": len(self._records), "by_channel": dict(by_channel),
                "by_kind": dict(by_kind), "failed": failed}

    def clear(self):
        self._records.clear()
