// Alohida faylda: channels papkasi notifications'ga bog'lanib qolmasin
enum NotificationKind {
  alert('ogohlantirish'),
  reminder('eslatma'),
  promo('reklama');

  const NotificationKind(this.label);

  final String label;

  static NotificationKind parse(String input) {
    final key = input.trim().toLowerCase();
    for (final kind in values) {
      if (kind.name == key) return kind;
    }
    throw ArgumentError(
      "Noma'lum tur: \"$input\". alert, reminder yoki promo deb yozing.",
    );
  }
}
