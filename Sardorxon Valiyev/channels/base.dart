import '../notifications/notification_type.dart';
import '../recipients/recipients.dart';

// ============================================================================
// BRIDGE — realizatsiya tomoni (Implementor).
//
// `Channel` xabar QANDAY yetkazilishini belgilaydi: konsol, fayl, Telegram yoki
// SMS. Bildirishnoma turlari (`Notification`) faqat shu interfeysni biladi.
// Shuning uchun yangi kanal qo'shilganda Alert/Reminder/Promo klasslari
// o'zgarmaydi.
//
// `type` parametri nima uchun bor: SMS adapteri bildirishnoma turini eski
// shlyuzning `priority_code` iga aylantirishi kerak. Qolgan kanallar uni
// e'tiborsiz qoldiradi.
// ============================================================================

abstract interface class Channel {
  /// Menyuda va statistikada ko'rinadigan nom.
  String get name;

  /// Xabarni bitta foydalanuvchiga yetkazadi.
  /// Muvaffaqiyatli bo'lsa `true`, aks holda `false` qaytaradi.
  bool send(User recipient, String text, {required NotificationType type});
}
