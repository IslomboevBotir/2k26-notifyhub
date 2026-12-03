
from core.core import NotifyHub
from recipients.recipients import User, Group


def create_recipients():
    """
    Composite Pattern uchun test foydalanuvchilar
    va guruhlarni yaratamiz.
    """

    user1 = User("Anora", "+998901112233")
    user2 = User("Marjona", "+998907778899")
    user3 = User("Madina", "+998935556677")

    group_301 = Group("301-guruh")
    group_301.add(user1)
    group_301.add(user2)

    group_302 = Group("302-guruh")
    group_302.add(user3)

    course = Group("3-kurs")
    course.add(group_301)
    course.add(group_302)

    return {
        "anora": user1,
        "marjona": user2,
        "madina": user3,
        "301-guruh": group_301,
        "302-guruh": group_302,
        "3-kurs": course
    }


def send_notification():

    print("\n========== SEND NOTIFICATION ==========")

    notification_type = input(
        "Tur (alert / reminder / promo): "
    ).strip().lower()

    locale = input(
        "Til (uz / ru / en): "
    ).strip().lower()

    channel = input(
        "Kanal (console / file / telegram / sms): "
    ).strip().lower()

    recipients = create_recipients()

    print("\nQabul qiluvchilar:")
    for name in recipients:
        print(f"- {name}")

    recipient_name = input(
        "\nQabul qiluvchi: "
    ).strip().lower()

    recipient = recipients.get(recipient_name)

    if recipient is None:
        recipient = recipient_name

    message = input("Xabar matni: ")

    print("\nQo'shimchalar:")
    print("1. Timestamp")
    print("2. Signature")
    print("3. Encrypt")
    print("4. Urgent")
    print("0. Qo'shimchasiz")

    choices = input(
        "Tanlang (masalan 1,2): "
    ).strip()

    decorator_options = {
        "1": "timestamp",
        "2": "signature",
        "3": "encrypt",
        "4": "urgent"
    }

    decorators = []

    if choices != "0":

        for choice in choices.split(","):

            choice = choice.strip()

            if choice in decorator_options:
                decorators.append(
                    decorator_options[choice]
                )

    try:

        results = NotifyHub.create_notification(
            notification_type=notification_type,
            locale=locale,
            channel=channel,
            recipient=recipient,
            text=message,
            decorators=decorators
        )

        successful = sum(
            1 for item in results
            if item["success"]
        )

        total = len(results)

        print("\n========== NATIJA ==========")
        print(f"Jami qabul qiluvchilar: {total}")
        print(f"Muvaffaqiyatli: {successful}")
        print(f"Muvaffaqiyatsiz: {total - successful}")

    except ValueError as error:
        print(f"\nXatolik: {error}")


def main():

    while True:

        print("\n========= NotifyHub =========")
        print("1. Bildirishnoma yuborish")
        print("2. Tarix")
        print("3. Statistika")
        print("4. Builder orqali bildirishnoma yaratish")
        print("0. Chiqish")

        choice = input("\nTanlang: ").strip()

        if choice == "1":

            send_notification()

        elif choice == "2":

            NotifyHub.show_history()

        elif choice == "3":

            NotifyHub.show_stats()

        elif choice == "4":

            from core.builder import NotificationBuilder

            try:

                result = (
                    NotificationBuilder()
                    .type(input("Tur: ").strip().lower())
                    .locale(input("Til: ").strip().lower())
                    .channel(input("Kanal: ").strip().lower())
                    .to(input("Qabul qiluvchi: ").strip())
                    .text(input("Xabar: "))
                    .with_timestamp()
                    .with_signature()
                    .build()
                )

                print("Builder orqali yuborish yakunlandi:")
                print(result)

            except ValueError as error:
                print(f"Xatolik: {error}")

        elif choice == "0":

            print("\nNotifyHub dasturidan chiqildi!")
            break

        else:

            print("\nNoto'g'ri tanlov! Qayta urinib ko'ring.")


if __name__ == "__main__":
    main()
