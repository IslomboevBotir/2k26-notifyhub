from channels.console import ConsoleChannel
from channels.file import FileChannel
from channels.telegram import TelegramChannel
from channels.sms_adapter import SmsChannelAdapter


# Factory Method: kanalni nomi bo'yicha yaratadi
class ChannelFactory:
    @staticmethod
    def create(name):
        if name == "console":
            return ConsoleChannel()
        elif name == "file":
            return FileChannel()
        elif name == "telegram":
            return TelegramChannel()
        elif name == "sms":
            return SmsChannelAdapter()
        else:
            raise ValueError("Noma'lum kanal: " + name)
