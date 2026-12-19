"""NotifyHub konsol menyusi.

Bu fayl faqat foydalanuvchi bilan muloqot qiladi. Barcha ish Facade
(``NotifyHub``) orqali bajariladi.
"""

from __future__ import annotations

import sys
from typing import List, Sequence

from core.hub import NotifyHub

MENU = """========= NotifyHub =========
1. Bildirishnoma yuborish
2. Tarix
3. Statistika
4. Tarqatma shablonlari
5. Qabul qiluvchilar
0. Chiqish
(menyuni qayta ko'rish uchun: m)"""


def ask(prompt: str) -> str:
    return input(prompt).strip()


def ask_choice(prompt: str, options: Sequence[str]) -> str:
    while True:
        value = ask(f"{prompt} ({' / '.join(options)}): ").lower()
        if value in options:
            return value
        print(f"  ❗ Quyidagilardan birini tanlang: {', '.join(options)}")


def ask_non_empty(prompt: str) -> str:
    while True:
        value = ask(prompt)
        if value:
            return value
        print("  ❗ Qiymat bo'sh bo'lmasligi kerak")


def ask_recipient(hub: NotifyHub) -> str:
    while True:
        name = ask_non_empty("Qabul qiluvchi (ism yoki guruh): ")
        try:
            hub.find_recipient(name)
            return name
        except ValueError as exc:
            print(f"  ❗ {exc}. Ro'yxat uchun menyuda 5 ni tanlang.")


def ask_extras(options: Sequence[str]) -> List[str]:
    while True:
        raw = ask(f"Qo'shimchalar ({', '.join(options)}): ")
        extras = [item.strip().lower() for item in raw.split(",") if item.strip()]
        wrong = [e for e in extras if e not in options]
        if not wrong:
            return extras
        print(f"  ❗ Noma'lum: {', '.join(wrong)}")


def send_flow(hub: NotifyHub) -> None:
    kind = ask_choice("Tur", hub.kinds())
    locale = ask_choice("Til", hub.locales())
    channel = ask_choice("Kanal", hub.channels())
    recipient = ask_recipient(hub)
    text = ask_non_empty("Matn: ")
    extras = ask_extras(hub.extras())
    print()
    print(hub.send(kind, locale, channel, recipient, text, extras))


def templates_flow(hub: NotifyHub) -> None:
    print(hub.show_templates())
    names = hub.templates.names()
    choice = ask("Shablon raqami (Enter - orqaga): ")
    if not choice:
        return
    if not choice.isdigit() or not 1 <= int(choice) <= len(names):
        print("  ❗ Noto'g'ri raqam")
        return
    name = names[int(choice) - 1]
    text = ask("Yangi matn (Enter - o'zgartirmaslik): ") or None
    recipient = ask("Yangi qabul qiluvchi (Enter - o'zgartirmaslik): ") or None
    print()
    print(hub.send_template(name, text=text, recipient=recipient))


def main() -> None:
    hub = NotifyHub()
    actions = {
        "1": lambda: send_flow(hub),
        "2": lambda: print(hub.show_history()),
        "3": lambda: print(hub.show_stats()),
        "4": lambda: templates_flow(hub),
        "5": lambda: print(hub.show_recipients()),
    }
    # Menyu faqat boshida bir marta chiqadi, keyin natijalar pastga qarab davom etadi
    print(MENU)
    while True:
        choice = ask("> ").lower()
        if choice == "0":
            print("Xayr!")
            return
        if choice == "m":
            print(MENU)
            continue
        action = actions.get(choice)
        if action is None:
            print("  ❗ Bunday bo'lim yo'q, 0-5 oralig'idagi raqamni kiriting (menyu: m)")
            continue
        try:
            action()
        except (ValueError, KeyError) as exc:
            print(f"  ❗ Xato: {exc}")
        print()


if __name__ == "__main__":
    try:
        main()
    except (KeyboardInterrupt, EOFError):
        print("\nDastur to'xtatildi.")
        sys.exit(0)
