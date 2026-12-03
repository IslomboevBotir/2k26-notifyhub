"""PROTOTYPE pattern (bonus): saved mailing templates that are copied with clone().

Why this pattern here
---------------------
Many mailings are repeated ("weekly reminder to 3-kurs"). Instead of asking the user for
type, language, channel and add-ons again, we keep a ready notification as a PROTOTYPE.
Using a template means taking a clone() of it and changing only the text or the recipient,
so the stored prototype itself is never modified.
"""
from __future__ import annotations

from typing import Dict, List

from notifications.base import Notification


class TemplateRegistry:
    def __init__(self) -> None:
        self._prototypes: Dict[str, Notification] = {}

    def register(self, name: str, prototype: Notification) -> None:
        """Store a private copy under `name` (the caller may keep changing the original)."""
        self._prototypes[name] = prototype.clone()

    def get(self, name: str) -> Notification:
        """Return a CLONE of the template; edit it freely, the stored one stays untouched."""
        try:
            return self._prototypes[name].clone()
        except KeyError:
            raise ValueError(f"No template named '{name}'") from None

    def names(self) -> List[str]:
        return list(self._prototypes)
