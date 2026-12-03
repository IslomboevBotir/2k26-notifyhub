String formatDateTime(DateTime time) {
  String twoDigits(int n) => n.toString().padLeft(2, '0');

  return '${twoDigits(time.day)}.${twoDigits(time.month)}.${time.year} '
      '${twoDigits(time.hour)}:${twoDigits(time.minute)}';
}
