from core.hub import NotifyHub


def send_menu(hub):
    kind = input("Tur (alert / reminder / promo): ").strip()
    locale = input("Til (uz / ru / en): ").strip()
    channel = input("Kanal (console / file / telegram / sms): ").strip()
    name = input("Qabul qiluvchi (ism yoki guruh): ").strip()
    text = input("Matn: ").strip()
    extra = input("Qo'shimchalar (timestamp, signature, encrypt, urgent): ")
    extras = [e.strip() for e in extra.split(",") if e.strip() != ""]
    print()
    try:
        hub.send(kind, locale, channel, name, text, extras)
    except (ValueError, KeyError) as e:
        print("Xato:", e)


def template_menu(hub):
    hub.show_templates()
    num = input("Shablon raqami (0 - orqaga): ").strip()
    if not num.isdigit() or int(num) == 0 or int(num) > len(hub.templates):
        return
    text = input("Yangi matn (bo'sh qoldirsangiz o'zgarmaydi): ").strip()
    to = input("Yangi qabul qiluvchi (bo'sh bo'lsa o'zgarmaydi): ").strip()
    print()
    hub.send_from_template(int(num) - 1, text, to)


def main():
    hub = NotifyHub()
    while True:
        print()
        print("========= NotifyHub =========")
        print("1. Bildirishnoma yuborish")
        print("2. Tarix")
        print("3. Statistika")
        print("4. Tarqatma shablonlari")
        print("0. Chiqish")
        choice = input("> ").strip()

        if choice == "1":
            send_menu(hub)
        elif choice == "2":
            hub.show_history()
        elif choice == "3":
            hub.show_stats()
        elif choice == "4":
            template_menu(hub)
        elif choice == "0":
            print("Xayr!")
            break
        else:
            print("Noto'g'ri tanlov")


if __name__ == "__main__":
    main()
