// ============================================================================
// COMPOSITE (bonus) — qabul qiluvchilar daraxti.
//
// Nima uchun: xabar bitta odamga ham, butun guruhga ham yuboriladi. Guruh
// ichida boshqa guruhlar bo'lishi mumkin («3-kurs» → «301-guruh»,
// «302-guruh»). `User` (barg) va `Group` (konteyner) bir xil `Recipient`
// interfeysiga ega. Shuning uchun yuboruvchi kod qabul qiluvchi kimligini
// tekshirmaydi: `recipient.users` hamma holatda yakuniy foydalanuvchilar
// ro'yxatini rekursiv qaytaradi.
// ============================================================================

/// Component: foydalanuvchi yoki guruh.
abstract class Recipient {
  Recipient(this.name);

  final String name;

  /// Ushbu qabul qiluvchi ortidagi barcha foydalanuvchilar.
  /// Bir odam bir nechta guruhda bo'lsa ham, ro'yxatda bir marta keladi.
  List<User> get users;

  /// Daraxtdan nomi bo'yicha qidiradi (katta-kichik harf farq qilmaydi).
  Recipient? find(String query);

  /// Daraxtni chiroyli ko'rinishda yozadi.
  void describe(StringSink out, [int depth = 0]);

  bool matches(String query) =>
      name.toLowerCase() == query.trim().toLowerCase();
}

/// Leaf: bitta foydalanuvchi va uning manzillari.
class User extends Recipient {
  User(super.name, {this.phone, this.telegram});

  /// SMS uchun telefon raqami, masalan `+998901112233`.
  final String? phone;

  /// Telegram uchun foydalanuvchi nomi, masalan `@sardorxon`.
  final String? telegram;

  @override
  List<User> get users => [this];

  @override
  Recipient? find(String query) => matches(query) ? this : null;

  @override
  void describe(StringSink out, [int depth = 0]) {
    final contacts = [phone, telegram].whereType<String>().join(', ');
    out.writeln('${'  ' * depth}👤 $name'
        '${contacts.isEmpty ? '' : '  ($contacts)'}');
  }
}

/// Composite: foydalanuvchilar va boshqa guruhlardan iborat guruh.
class Group extends Recipient {
  Group(super.name, [List<Recipient> members = const []])
      : _members = [...members];

  final List<Recipient> _members;

  List<Recipient> get members => List.unmodifiable(_members);

  void add(Recipient member) => _members.add(member);

  @override
  List<User> get users {
    // Set takrorlanishni olib tashlaydi va qo'shilish tartibini saqlaydi.
    final result = <User>{};
    for (final member in _members) {
      result.addAll(member.users);
    }
    return result.toList();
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
  void describe(StringSink out, [int depth = 0]) {
    out.writeln('${'  ' * depth}👥 $name (${users.length} kishi)');
    for (final member in _members) {
      member.describe(out, depth + 1);
    }
  }
}
