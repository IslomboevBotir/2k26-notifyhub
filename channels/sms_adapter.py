
from channels.base import Channel


class LegacySmsGateway:
    """
    Eski SMS shlyuzi.
    Tashqi kutubxona sifatida ishlatiladi.
    """

    def send_sms(self, phone: str, payload: bytes, priority_code: int) -> int:
        """Muvaffaqiyatli bo'lsa 200, xato bo'lsa 400 qaytaradi."""

        print(f"\n[LEGACY SMS -> {phone}]")
        print(f"Xabar: {payload.decode('utf-8')}")
        print(f"Priority code: {priority_code}")

        return 200


class SmsChannelAdapter(Channel):
    """
    Adapter Pattern:
    LegacySmsGateway interfeysini Channel interfeysiga moslashtiradi.
    """

    def __init__(self):
        self.gateway = LegacySmsGateway()

    def send(self, recipient, text, notification_type):

        priority_codes = {
            "alert": 1,
            "reminder": 2,
            "promo": 3
        }

        # Bildirishnoma turiga qarab priority tanlaymiz
        priority_code = priority_codes.get(notification_type, 2)

        # String matnni bytes formatiga o'tkazamiz
        payload = text.encode("utf-8")

        # Eski SMS shlyuzini chaqiramiz
        result = self.gateway.send_sms(
            recipient,
            payload,
            priority_code
        )

        # 200 bo'lsa True, aks holda False
        return result == 200
