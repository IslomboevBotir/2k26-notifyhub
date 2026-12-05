import 'recipients.dart';

/// Dastur ishga tushganda mavjud bo'lgan qabul qiluvchilar katalogi.
///
/// ```text
/// 👥 Barchasi
///   👥 3-kurs
///     👥 301-guruh   → Sardorxon Valiyev, Aziz Karimov
///     👥 302-guruh   → Malika Yusupova, Jasur Rahimov
///   👥 Adminlar      → Sardorxon Valiyev, Admin
/// ```
///
/// Sardorxon Valiyev ikki guruhda turibdi. «Barchasi» ga yuborilganda u
/// xabarni bir marta oladi (Composite takrorlanishni olib tashlaydi).
/// Jasur Rahimovning telefon raqami noto'g'ri. U SMS xatosini
/// statistikada ko'rsatish uchun ataylab qoldirilgan.
Group buildDirectory() {
  final sardorxon = User(
    'Sardorxon Valiyev',
    phone: '+998901112233',
    telegram: '@sardorxon',
  );

  final group301 = Group('301-guruh', [
    sardorxon,
    User('Aziz Karimov', phone: '+998907778899', telegram: '@aziz_karimov'),
  ]);

  final group302 = Group('302-guruh', [
    User('Malika Yusupova', phone: '+998935556677', telegram: '@malika_y'),
    User('Jasur Rahimov', phone: '+99890123', telegram: '@jasur_r'),
  ]);

  final admins = Group('Adminlar', [
    sardorxon,
    User('Admin', phone: '+998712000000', telegram: '@notifyhub_admin'),
  ]);

  return Group('Barchasi', [
    Group('3-kurs', [group301, group302]),
    admins,
  ]);
}
