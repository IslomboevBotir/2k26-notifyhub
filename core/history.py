
class NotificationHistory:
    """
    Singleton Pattern:
    Dasturda NotificationHistory ning
    faqat bitta umumiy nusxasi mavjud bo'ladi.
    """

    _instance = None

    def __new__(cls):
        if cls._instance is None:
            cls._instance = super().__new__(cls)
            cls._instance.records = []

        return cls._instance

    def add_record(self, record):
        self.records.append(record)

    def show_history(self):

        if not self.records:
            print("\nHozircha bildirishnomalar tarixi bo'sh.")
            return

        print("\n========== NOTIFICATION HISTORY ==========")

        for index, record in enumerate(self.records, start=1):
            status = "Muvaffaqiyatli" if record["success"] else "Xatolik"

            print(f"\n{index}. Bildirishnoma")
            print(f"   Qabul qiluvchi: {record['recipient']}")
            print(f"   Turi: {record['type']}")
            print(f"   Kanal: {record['channel']}")
            print(f"   Holati: {status}")

    def show_stats(self):

        total = len(self.records)

        successful = sum(
            1 for record in self.records
            if record["success"]
        )

        failed = total - successful

        print("\n========== STATISTICS ==========")
        print(f"Jami yuborishlar: {total}")
        print(f"Muvaffaqiyatli: {successful}")
        print(f"Muvaffaqiyatsiz: {failed}")

        print("\nKanallar bo'yicha:")

        for channel in ["console", "file", "telegram", "sms"]:

            count = sum(
                1 for record in self.records
                if record["channel"] == channel
            )

            print(f"{channel}: {count}")

        print("\nBildirishnoma turlari bo'yicha:")

        for notification_type in ["alert", "reminder", "promo"]:

            count = sum(
                1 for record in self.records
                if record["type"] == notification_type
            )

            print(f"{notification_type}: {count}")
