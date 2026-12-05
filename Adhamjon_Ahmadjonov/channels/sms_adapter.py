"""ADAPTER: eski SMS-shlyuzni Channel interfeysiga moslash.

Nima uchun: LegacySmsGateway tashqi kutubxona, uni o'zgartirib bo'lmaydi va
uning interfeysi (phone, bytes, priority_code -> int) bizning
Channel.send(recipient, text, kind) -> bool ga mos kelmaydi. Adapter o'rtada
tarjima qiladi.
"""
from channels.base import Channel


class LegacySmsGateway:
    """Tayyor tashqi klass — O'ZGARTIRILMAYDI."""

    def send_sms(self, phone: str, payload: bytes, priority_code: int) -> int:
        """Muvaffaqiyatli bo'lsa 200, xato bo'lsa 400 qaytaradi."""
        if not phone or not phone.startswith("+998") or not payload:
            return 400
        print(f"[SMS → {phone}] {payload.decode('utf-8')}")
        return 200


class SmsChannelAdapter(Channel):
    name = "sms"
    PRIORITY = {"alert": 1, "reminder": 2, "promo": 3}

    def __init__(self, gateway: LegacySmsGateway = None):
        self._gateway = gateway or LegacySmsGateway()

    def send(self, recipient, text, kind="alert") -> bool:
        payload = text.encode("utf-8")                    # str -> bytes
        priority = self.PRIORITY.get(kind, 3)             # tur -> priority_code
        code = self._gateway.send_sms(recipient.phone, payload, priority)
        return code == 200                                # 200/400 -> True/False
