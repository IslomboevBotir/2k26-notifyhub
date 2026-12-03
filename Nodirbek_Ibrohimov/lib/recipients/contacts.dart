import 'recipient.dart';

/// Foydalanuvchilar va guruhlar ro'yxati. Guruh — shunchaki nomlangan ro'yxat.
class ContactBook {
  ContactBook(this.users, this.groups);

  final List<User> users;
  final Map<String, List<User>> groups;

  /// Nom bo'yicha guruh yoki bitta foydalanuvchini topadi.
  List<User> find(String query) {
    final key = query.trim().toLowerCase();
    for (final group in groups.entries) {
      if (group.key.toLowerCase() == key) return group.value;
    }
    for (final user in users) {
      if (user.name.toLowerCase() == key) return [user];
    }
    throw ArgumentError('"${query.trim()}" nomli foydalanuvchi yoki guruh '
        "topilmadi. Royxatni menyuning 4-bandida korish mumkin.");
  }

  String describe() => [
        'Foydalanuvchilar:',
        for (final user in users) '  ${user.describe()}',
        'Guruhlar:',
        for (final group in groups.entries)
          '  Guruh: ${group.key} (${group.value.length} kishi): '
              '${group.value.map((u) => u.name).join(', ')}',
      ].join('\n');
}

/// Namoyish uchun ma'lumotlar. Javohirda Telegram yo'q, Malikaning raqami
/// noto'g'ri formatda — xatolar statistikasini ko'rsatish uchun.
ContactBook buildDemoContacts() {
  const aziz =
      User('Aziz Karimov', phone: '+998901112233', telegram: '@aziz_karimov');
  const dilnoza =
      User('Dilnoza Rahimova', phone: '+998907778899', telegram: '@dilnoza_r');
  const javohir = User('Javohir Tursunov', phone: '+998935554433');
  const malika = User('Malika Yusupova',
      phone: '90 123 45 67', telegram: '@malika_yu', acceptsPromo: false);
  const rustam =
      User('Rustam Aliyev', phone: '+998977001122', telegram: '@r_aliyev');

  return ContactBook(
    [aziz, dilnoza, javohir, malika, rustam],
    {
      '301-guruh': [aziz, dilnoza],
      '302-guruh': [javohir, malika],
      '3-kurs': [aziz, dilnoza, javohir, malika],
      "O'qituvchilar": [rustam],
      'Universitet': [aziz, dilnoza, javohir, malika, rustam],
    },
  );
}
