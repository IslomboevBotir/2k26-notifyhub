"""Concrete implementor of the Bridge: appends the message to a text file."""
from __future__ import annotations

from datetime import datetime
from pathlib import Path
from typing import Optional

from channels.base import Channel
from core.models import NotificationType

DEFAULT_PATH = Path(__file__).resolve().parent.parent / "outbox" / "notifications.log"


class FileChannel(Channel):
    name = "file"

    def __init__(self, path: Optional[Path] = None) -> None:
        self._path = Path(path) if path else DEFAULT_PATH

    def send(self, recipient: str, text: str, kind: NotificationType) -> bool:
        try:
            self._path.parent.mkdir(parents=True, exist_ok=True)
            with self._path.open("a", encoding="utf-8") as file:
                stamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
                file.write(f"{stamp} | {kind.value} | {recipient} | {text}\n")
        except OSError:
            return False
        print(f"[FILE → {self._path.name}] saved for {recipient}")
        return True
