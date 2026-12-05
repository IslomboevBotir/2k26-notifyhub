from channels.base import Channel


# Adapter: eski SMS shlyuzi o'zgarmaydi, uni Channel ga SmsChannelAdapter moslaydi
class LegacySmsGateway:

    def send_sms(self, phone: str, payload: bytes, priority_code: int) -> int:
        if not phone.startswith("+998") or len(payload) == 0:
            return 400
        print(f"[SMS -> {phone}] {payload.decode('utf-8')}")
        return 200


class SmsChannelAdapter(Channel):
    name = "sms"

    PRIORITY = {"alert": 1, "reminder": 2, "promo": 3}

    def __init__(self):
        self.gateway = LegacySmsGateway()

    def send(self, recipient, text, kind):
        payload = text.encode("utf-8")
        code = self.PRIORITY.get(kind, 3)
        result = self.gateway.send_sms(recipient.phone, payload, code)
        return result == 200
