import '../notifications/notification_kind.dart';
import '../recipients/recipient.dart';

/// Bridge: realizatsiya — xabar qanday yetkazilishi.
abstract interface class Channel {
  String get name;

  // kind faqat SMS ustuvorligi uchun kerak, qolganlar e'tiborsiz qoldiradi
  bool send(User recipient, String text, {required NotificationKind kind});
}
