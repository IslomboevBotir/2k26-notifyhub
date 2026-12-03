"""NotifyHub - a console notification service (Lab #1, design patterns).

Author: Siddikov Ozodjon, group 24-310
Run:    python main.py

main.py only talks to the NotifyHub facade; it contains no business logic.
"""
from __future__ import annotations

import sys
from typing import Callable, Dict, List

from core.hub import NotifyHub

MENU = """
========= NotifyHub =========
1. Send notification
2. History
3. Statistics
4. Templates
0. Exit"""


def configure_console() -> None:
    """Make emoji and Cyrillic print correctly even if the console is not UTF-8 by default."""
    for stream in (sys.stdout, sys.stderr):
        reconfigure = getattr(stream, "reconfigure", None)
        if reconfigure:
            try:
                reconfigure(encoding="utf-8", errors="replace")
            except Exception:
                pass


def ask_choice(prompt: str, options: List[str]) -> str:
    """Ask until the answer is one of `options` (case-insensitive); return the option."""
    allowed = {option.lower(): option for option in options}
    while True:
        answer = input(f"{prompt} ({' / '.join(options)}): ").strip().lower()
        if answer in allowed:
            return allowed[answer]
        print(f"  Please choose one of: {', '.join(options)}")


def ask_text(prompt: str) -> str:
    while True:
        value = input(prompt).strip()
        if value:
            return value
        print("  The text must not be empty.")


def ask_addons(options: List[str]) -> List[str]:
    while True:
        raw = input(f"Add-ons ({', '.join(options)}; Enter for none): ")
        chosen = [part.strip().lower() for part in raw.split(",") if part.strip()]
        unknown = [name for name in chosen if name not in options]
        if not unknown:
            return chosen
        print(f"  Unknown add-on: {', '.join(unknown)}")


def send_flow(hub: NotifyHub) -> None:
    kind = ask_choice("Type", hub.kinds())
    locale = ask_choice("Language", hub.locales())
    channel = ask_choice("Channel", hub.channels())
    recipient = ask_choice("Recipient", hub.recipient_names())
    text = ask_text("Text: ")
    addons = ask_addons(hub.addons())
    print()
    hub.send(kind, locale, channel, recipient, text, addons)
    name = input("\nSave this as a template? Enter a name, or press Enter to skip: ").strip()
    if name:
        hub.save_last_as_template(name)
        print(f"Template '{name}' saved.")


def templates_flow(hub: NotifyHub) -> None:
    names = hub.template_names()
    if not names:
        print("No templates yet. Send a notification and save it as a template.")
        return
    print("--- Saved templates ---")
    for number, name in enumerate(names, start=1):
        print(f"{number}. {name}\n     {hub.describe_template(name)}")
    choice = input("Template number to send (Enter = back): ").strip()
    if not choice:
        return
    if not choice.isdigit() or not 1 <= int(choice) <= len(names):
        print("  No such template.")
        return
    name = names[int(choice) - 1]
    new_text = input("New text (Enter = keep the saved one): ").strip()
    new_recipient = input("New recipient (Enter = keep the saved one): ").strip()
    print()
    hub.send_from_template(name, text=new_text or None, recipient=new_recipient or None)


def main() -> None:
    configure_console()
    hub = NotifyHub()
    actions: Dict[str, Callable[[NotifyHub], None]] = {
        "1": send_flow,
        "2": lambda hub_: hub_.show_history(),
        "3": lambda hub_: hub_.show_stats(),
        "4": templates_flow,
    }
    while True:
        try:
            print(MENU)
            choice = input("> ").strip()
            if choice == "0":
                print("Bye!")
                return
            action = actions.get(choice)
            if action is None:
                print("Unknown option, please choose 0-4.")
                continue
            action(hub)
        except ValueError as error:
            print(f"❌ {error}")
        except (EOFError, KeyboardInterrupt):
            print("\nBye!")
            return


if __name__ == "__main__":
    main()
