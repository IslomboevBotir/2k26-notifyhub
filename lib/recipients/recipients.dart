/// COMPOSITE pattern — qabul qiluvchilar daraxti.
///
/// Nima uchun shu yerda: bildirishnoma bitta odamga ham ("Aziz Karimov"),
/// butun guruhga ham ("301-guruh"), guruhlar guruhiga ham ("Barchasi")
/// yuborilishi mumkin. Composite yordamida [User] (barg) va [Group]
/// (tugun) bitta umumiy [Recipient] interfeysiga ega bo'ladi.
///
/// Qanday muammoni hal qiladi: bildirishnoma kodi "bu odammi yoki guruhmi?"
/// deb tekshirib o'tirmaydi — shunchaki `getUsers()` ni chaqiradi.
/// Rekursiya va takrorlarni olib tashlash daraxtning o'zida yashirin.
library;

/// Barcha qabul qiluvchilar uchun umumiy interfeys (Component).
abstract class Recipient {
  Recipient(this.name);

  final String name;

  /// Shu tugun ostidagi barcha foydalanuvchilar — rekursiv va takrorlarsiz.
  List<User> getUsers();

  /// Nomi bo'yicha qidiradi (katta-kichik harfga qaramaydi).
  Recipient? find(String query);

  /// Daraxtni chiroyli matn ko'rinishida qaytaradi.
  String describe([int depth = 0]);

  bool matches(String query) =>
      name.toLowerCase() == query.trim().toLowerCase();

  String indent(int depth) => '  ' * depth;
}

/// Barg — bitta foydalanuvchi.
class User extends Recipient {
  User(
    super.name, {
    this.phone,
    this.telegram,
    this.acceptsPromo = true,
  });

  final String? phone;
  final String? telegram;
  final bool acceptsPromo;

  @override
  List<User> getUsers() => [this];

  @override
  Recipient? find(String query) => matches(query) ? this : null;

  @override
  String describe([int depth = 0]) {
    final tg = telegram == null ? "telegram yo'q" : '@$telegram';
    final promo = acceptsPromo ? '' : "  🚫 reklamadan voz kechgan";
    return '${indent(depth)}👤 $name  📱 ${phone ?? '—'}  ✈️ $tg$promo';
  }
}

/// Tugun — a'zolari foydalanuvchi yoki boshqa guruh bo'lishi mumkin.
class Group extends Recipient {
  Group(super.name, [List<Recipient> members = const []])
      : _members = [...members];

  final List<Recipient> _members;

  List<Recipient> get members => List.unmodifiable(_members);

  void add(Recipient member) => _members.add(member);

  @override
  List<User> getUsers() {
    // LinkedHashSet: tartib saqlanadi, bitta odam ikki guruhda bo'lsa ham
    // bir marta qaytariladi.
    final unique = <User>{};
    for (final member in _members) {
      unique.addAll(member.getUsers());
    }
    return unique.toList();
  }

  @override
  Recipient? find(String query) {
    if (matches(query)) return this;
    for (final member in _members) {
      final found = member.find(query);
      if (found != null) return found;
    }
    return null;
  }

  @override
  String describe([int depth = 0]) {
    final lines = [
      '${indent(depth)}📁 $name (${getUsers().length} kishi)',
      for (final member in _members) member.describe(depth + 1),
    ];
    return lines.join('\n');
  }
}

/// Namuna ma'lumotlar. Ataylab qo'yilgan holatlar:
///  * Jasur Toshmatov — raqami xato (SMS 400 qaytaradi);
///  * Malika Yusupova — Telegram akkaunti yo'q;
///  * Dilnoza Rahimova va Bekzod Umarov — reklamadan voz kechgan;
///  * Aziz Karimov va Nodira Saidova — "Olimpiada ishtirokchilari"da ham bor
///    (Barchasi'ga yuborilganda takrorlanmaydi).
Group buildSampleDirectory() {
  final aziz = User('Aziz Karimov',
      phone: '+998901112233', telegram: 'aziz_k');
  final dilnoza = User('Dilnoza Rahimova',
      phone: '+998901234567', telegram: 'dilnoza_r', acceptsPromo: false);
  final jasur = User('Jasur Toshmatov',
      phone: '+99890123', telegram: 'jasur_t'); // xato raqam
  final malika = User('Malika Yusupova', phone: '+998935556677'); // TG yo'q
  final sardor = User('Sardor Aliyev',
      phone: '+998977778899', telegram: 'sardor_a');
  final nodira = User('Nodira Saidova',
      phone: '+998911234567', telegram: 'nodira_s');
  final bekzod = User('Bekzod Umarov',
      phone: '+998946667788', telegram: 'bekzod_u', acceptsPromo: false);
  final rustam = User('Rustam Qodirov',
      phone: '+998712345678', telegram: 'rustam_q');
  final gulnora = User('Gulnora Ergasheva',
      phone: '+998998887766', telegram: 'gulnora_e');

  final course3 = Group('3-kurs', [
    Group('301-guruh', [aziz, dilnoza, jasur]),
    Group('302-guruh', [malika, sardor]),
  ]);
  final course2 = Group('2-kurs', [
    Group('201-guruh', [nodira, bekzod]),
  ]);
  final teachers = Group("O'qituvchilar", [rustam, gulnora]);
  final olympiad = Group('Olimpiada ishtirokchilari', [aziz, nodira]);

  return Group('Barchasi', [course3, course2, teachers, olympiad]);
}
