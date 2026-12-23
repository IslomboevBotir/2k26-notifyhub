/// BRIDGE pattern — realizatsiya (Implementor) tomoni.
///
/// Nima uchun shu yerda: bildirishnomaning TURI (alert, reminder, promo) va
/// yetkazish KANALI (console, file, telegram, sms) — bir-biridan mustaqil
/// ikki o'lchov. [Channel] faqat "matnni foydalanuvchiga yetkazish"ni
/// biladi; u bildirishnoma turlarini bilmaydi, faqat `kind` satrini oladi
/// (masalan, SMS ustuvorligi uchun).
///
/// Qanday muammoni hal qiladi: yangi kanal qo'shilsa, bildirishnoma
/// klasslari o'zgarmaydi; yangi tur qo'shilsa — kanallar o'zgarmaydi.
/// 3 tur × 4 kanal = 12 klass o'rniga 3 + 4 = 7 klass yetarli.
library;

import 'package:notifyhub/recipients/recipients.dart';

/// Yetkazish kanali interfeysi.
abstract interface class Channel {
  /// Kanalning qisqa nomi (statistika va fabrika uchun).
  String get name;

  /// Matnni [recipient]ga yuboradi. Muvaffaqiyatli bo'lsa `true`.
  bool send(User recipient, String text, {String kind = 'info'});
}
