from abc import ABC, abstractmethod


# Bridge: realizatsiya tomoni, hamma kanallar shu interfeysni bajaradi
class Channel(ABC):
    name = "base"

    @abstractmethod
    def send(self, recipient, text, kind):
        pass
