"""Fayl kanali (Bridge realizatsiyasi)."""

from __future__ import annotations

from datetime import datetime
from pathlib import Path
from typing import Optional, Union

from channels.base import Channel
from notifications.kinds import NotificationKind
from recipients.recipients import User

DEFAULT_OUTBOX = Path(__file__).resolve().parent.parent / "outbox.txt"


class FileChannel(Channel):
    """Xabarni matnli faylga qo'shib yozadi."""

    name = "file"

    def __init__(self, path: Union[str, Path] = DEFAULT_OUTBOX) -> None:
        self.path = Path(path)

    def _resolve_address(self, recipient: User) -> Optional[str]:
        return recipient.name

    def _deliver(self, address: str, text: str, kind: Optional[NotificationKind]) -> bool:
        line = f"{datetime.now():%d.%m.%Y %H:%M:%S} [{self.label} → {address}] {text}\n"
        try:
            self.path.parent.mkdir(parents=True, exist_ok=True)
            with self.path.open("a", encoding="utf-8") as fh:
                fh.write(line)
        except OSError as exc:
            print(f"[{self.label} ✗ {address}] faylga yozib bo'lmadi: {exc}")
            return False
        print(f"[{self.label} → {address}] '{self.path.name}' fayliga yozildi")
        return True
