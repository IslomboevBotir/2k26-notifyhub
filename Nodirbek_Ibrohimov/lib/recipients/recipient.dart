/// Xabar oluvchi foydalanuvchi.
class User {
  const User(this.name, {this.phone, this.telegram, this.acceptsPromo = true});

  final String name;
  final String? phone;
  final String? telegram;
  final bool acceptsPromo;

  String describe() {
    final contacts = [phone, telegram].whereType<String>().join(', ');
    final promoNote = acceptsPromo ? '' : '  [reklamadan voz kechgan]';
    return 'Foydalanuvchi: $name, aloqa: $contacts$promoNote';
  }
}
