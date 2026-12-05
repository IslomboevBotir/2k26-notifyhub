"""NotifyHub — konsol menyusi. Ishga tushirish: python main.py  (yoki python main.py --demo)"""
import sys
from core.hub import NotifyHub


def ask(prompt, default=None):
    value = input(prompt).strip()
    return value or default


def send_flow(hub):
    print("Mavjud qabul qiluvchilar:", ", ".join(hub.recipient_names()))
    type_ = ask("Tur (alert / reminder / promo): ")
    locale = ask("Til (uz / ru / en): ", "uz")
    channel = ask("Kanal (console / file / telegram / sms): ")
    to = ask("Qabul qiluvchi (ism yoki guruh): ")
    text = ask("Matn: ")
    extras = ask("Qo'shimchalar (timestamp, signature, encrypt, urgent): ", "")
    extras = [e.strip() for e in extras.split(",") if e.strip()]
    ok, total = hub.send(type_, locale, channel, to, text, extras)
    print(f"✅ Yuborildi: {total} tadan {ok} tasi")


def templates_flow(hub):
    print("1. Shablon saqlash  2. Shablondan yuborish  3. Ro'yxat")
    c = ask("> ")
    if c == "1":
        name = ask("Shablon nomi: ")
        hub.save_template(name, ask("Tur: "), ask("Til (uz): ", "uz"), ask("Kanal: "),
                          ask("Qabul qiluvchi: "), ask("Matn: "),
                          [e.strip() for e in ask("Qo'shimchalar: ", "").split(",") if e.strip()])
        print("Saqlandi.")
    elif c == "2":
        name = ask("Shablon nomi: ")
        ok, total = hub.send_from_template(name, ask("Yangi matn (bo'sh = o'zgarmaydi): "),
                                           ask("Yangi qabul qiluvchi (bo'sh = o'zgarmaydi): "))
        print(f"✅ Yuborildi: {total} tadan {ok} tasi")
    elif c == "3":
        print(", ".join(hub.templates) or "Shablonlar yo'q.")


def demo(hub):
    hub.send("reminder", "uz", "sms", "3-kurs", "Ertaga imtihon soat 9:00 da", ["timestamp", "signature"])
    hub.send("alert", "en", "telegram", "301-guruh", "Server is down", ["urgent"])
    hub.send("promo", "ru", "console", "Ali", "Скидка 20%", ["encrypt"])
    hub.send("alert", "uz", "file", "Vali", "Dars ko'chirildi", ["signature"])
    hub.save_template("Haftalik eslatma", "reminder", "uz", "console", "3-kurs", "Haftalik yig'ilish", ["timestamp"])
    hub.send_from_template("Haftalik eslatma", text="Yig'ilish dushanba kuni", recipient_name="302-guruh")
    print("\n--- Tarix ---\n" + hub.show_history())
    print("\n--- Statistika ---\n" + hub.show_stats())


def main():
    hub = NotifyHub()
    if "--demo" in sys.argv:
        return demo(hub)
    while True:
        print("\n========= NotifyHub =========")
        print("1. Bildirishnoma yuborish\n2. Tarix\n3. Statistika\n4. Tarqatma shablonlari\n0. Chiqish")
        choice = ask("> ")
        try:
            if choice == "1":   send_flow(hub)
            elif choice == "2": print(hub.show_history())
            elif choice == "3": print(hub.show_stats())
            elif choice == "4": templates_flow(hub)
            elif choice == "0": print("Xayr!"); break
            else: print("Noto'g'ri tanlov.")
        except ValueError as e:
            print(f"❌ Xato: {e}")
        except (EOFError, KeyboardInterrupt):
            print(); break


if __name__ == "__main__":
    main()
