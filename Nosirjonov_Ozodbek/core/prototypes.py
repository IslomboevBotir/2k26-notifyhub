"""Saqlangan tarqatma shablonlari.

PATTERN: Prototype (bonus).
Nima uchun: "Haftalik eslatma" kabi tez-tez yuboriladigan tarqatmalar bir
marta sozlanadi. Har safar noldan yig'ish o'rniga shablon ``clone()`` orqali
nusxalanadi va nusxada faqat matn yoki qabul qiluvchi o'zgartiriladi.
Asl shablon (prototip) esa o'zgarishsiz qoladi.
"""

from __future__ import annotations

import copy
from dataclasses import dataclass, field, fields
from typing import Dict, List


@dataclass
class DistributionTemplate:
    """Tarqatma shabloni (prototip)."""

    name: str
    kind: str
    locale: str
    channel: str
    recipient: str
    text: str
    extras: List[str] = field(default_factory=list)

    def clone(self, **changes) -> "DistributionTemplate":
        """Chuqur nusxa yaratadi va berilgan maydonlarni o'zgartiradi."""
        allowed = {f.name for f in fields(self)}
        unknown = set(changes) - allowed
        if unknown:
            raise ValueError(f"Noma'lum maydon(lar): {', '.join(sorted(unknown))}")
        duplicate = copy.deepcopy(self)
        for key, value in changes.items():
            if value is not None:
                setattr(duplicate, key, value)
        return duplicate

    def describe(self) -> str:
        extras = ", ".join(self.extras) or "yo'q"
        return (f"{self.name}: {self.kind}/{self.locale} → {self.channel}, "
                f"kimga: {self.recipient}, qo'shimchalar: {extras}\n    \"{self.text}\"")


class TemplateRegistry:
    """Prototiplar ombori. ``get`` har doim nusxa qaytaradi."""

    def __init__(self) -> None:
        self._templates: Dict[str, DistributionTemplate] = {}

    def register(self, template: DistributionTemplate) -> None:
        self._templates[template.name] = template

    def get(self, name: str, **changes) -> DistributionTemplate:
        if name not in self._templates:
            raise KeyError(f"Shablon topilmadi: '{name}'")
        return self._templates[name].clone(**changes)

    def names(self) -> List[str]:
        return list(self._templates)

    def originals(self) -> List[DistributionTemplate]:
        return list(self._templates.values())


def build_default_templates() -> TemplateRegistry:
    registry = TemplateRegistry()
    registry.register(DistributionTemplate(
        "Haftalik eslatma", "reminder", "uz", "telegram", "3-kurs",
        "Dushanba kuni soat 9:00 da haftalik yig'ilish bo'ladi",
        ["timestamp", "signature"]))
    registry.register(DistributionTemplate(
        "Server ogohlantirishi", "alert", "uz", "sms", "Barcha talabalar",
        "Universitet portali texnik ishlar sababli vaqtincha ishlamaydi",
        ["urgent", "timestamp"]))
    registry.register(DistributionTemplate(
        "Yangi kurs aksiyasi", "promo", "en", "console", "4-kurs",
        "20% discount on the new Python course",
        ["signature"]))
    return registry
