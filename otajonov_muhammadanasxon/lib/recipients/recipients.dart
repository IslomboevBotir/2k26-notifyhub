abstract class Recipient {
  String get name;

  List<User> users();
}

class User implements Recipient {
  @override
  final String name;
  final String phone;
  final String telegram;

  User(this.name, {required this.phone, required this.telegram});

  @override
  List<User> users() => [this];
}

class Group implements Recipient {
  @override
  final String name;
  final List<Recipient> _members = [];

  Group(this.name);

  Group add(Recipient member) {
    _members.add(member);
    return this;
  }

  @override
  List<User> users() {
    final result = <User>{};
    for (final m in _members) {
      result.addAll(m.users());
    }
    return result.toList();
  }
}
