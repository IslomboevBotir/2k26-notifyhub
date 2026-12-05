# Singleton: tarix butun dastur uchun bitta
class NotificationHistory:
    _instance = None

    def __new__(cls):
        if cls._instance is None:
            cls._instance = super().__new__(cls)
            cls._instance.records = []
        return cls._instance

    def add(self, kind, channel, recipient, success):
        self.records.append({
            "kind": kind,
            "channel": channel,
            "recipient": recipient,
            "success": success,
        })

    def show(self):
        if len(self.records) == 0:
            print("Tarix bo'sh")
            return
        i = 1
        for r in self.records:
            status = "OK" if r["success"] else "XATO"
            print(f"{i}. {r['kind']} | {r['channel']} | {r['recipient']} | {status}")
            i += 1

    def stats(self):
        by_channel = {}
        by_kind = {}
        errors = 0
        for r in self.records:
            by_channel[r["channel"]] = by_channel.get(r["channel"], 0) + 1
            by_kind[r["kind"]] = by_kind.get(r["kind"], 0) + 1
            if not r["success"]:
                errors += 1
        return {
            "total": len(self.records),
            "channels": by_channel,
            "kinds": by_kind,
            "errors": errors,
        }

    def show_stats(self):
        s = self.stats()
        print("Jami yuborilgan:", s["total"])
        print("  " + " | ".join(f"{k}: {v}" for k, v in s["channels"].items()))
        print("  " + " | ".join(f"{k}: {v}" for k, v in s["kinds"].items()))
        print("  Xatolar:", s["errors"])
