// ============================================================================
// validators.dart  (folder utils/)
// ----------------------------------------------------------------------------
// FILE INI UNTUK APA?
// Kumpulan aturan VALIDASI isian formulir (wajib diisi, format email, nomor HP,
// password, angka). Aturannya sama dengan validasi di backend.
//
// Cara kerja validator di Flutter:
// Fungsi validator menerima teks isian. Kalau isian BENAR, ia mengembalikan
// null (artinya "tidak ada masalah"). Kalau SALAH, ia mengembalikan teks pesan
// error yang akan tampil merah di bawah kotak isian.
//
// DIPAKAI OLEH: login_screen, register_screen, booking_form_screen,
// listing_form_screen, business_profile_screen, profile_screen,
// payment_screen, dan app_text_field.
//
// ALUR: pengguna menekan tombol -> form memanggil validator -> kalau ada pesan
// error, ditampilkan; kalau semua null, proses dilanjutkan.
// ============================================================================
/// Validasi form di sisi app (aturannya sama dengan validasi di backend).
// "class" = cetakan. Semua fungsinya "static": dipanggil langsung lewat
// nama class, misalnya `Validators.email`.
class Validators {
  // `String? Function(String?)` = TIPE sebuah fungsi yang menerima teks (boleh
  // null, "?" = null safety) dan mengembalikan teks pesan error atau null.
  // Fungsi ini "pabrik validator": diberi label, lalu mengembalikan fungsi
  // validator yang sesuai.
  static String? Function(String?) required(String label) {
    // `(value) => ...` = fungsi kecil tanpa nama. "||" = ATAU. `value?.` = aman
    // terhadap null. `trim()` = buang spasi di ujung. '$label ...' = menyisipkan
    // nilai label ke teks. `? :` = singkatan if-else: kalau kosong pesan error,
    // kalau tidak null.
    return (value) => (value == null || value.trim().isEmpty) ? '$label wajib diisi' : null;
  }

  // Validator panjang minimal. Parameter `min` = jumlah karakter minimal.
  static String? Function(String?) minLength(String label, int min) {
    return (value) {
      // `value?.trim() ?? ''` = kalau value null, pakai teks kosong ('').
      final text = value?.trim() ?? '';
      // Kalau kosong, kembalikan pesan "wajib diisi". "return" = hentikan fungsi dan
      // berikan hasil.
      if (text.isEmpty) return '$label wajib diisi';
      // Kalau lebih pendek dari minimal, kembalikan pesan.
      if (text.length < min) return '$label minimal $min karakter';
      // Lolos semua pemeriksaan: kembalikan null (tidak ada error).
      return null;
    };
  }

  // Validator email. Ini fungsi langsung (bukan pabrik), jadi cukup dipasang
  // sebagai `validator: Validators.email`.
  static String? email(String? value) {
    final text = value?.trim() ?? '';
    if (text.isEmpty) return 'Email wajib diisi';
    // RegExp = pola pencocokan teks (regular expression). Pola ini mengecek
    // bentuk "sesuatu@sesuatu.sesuatu". `r'...'` = teks mentah (tanda \ tidak
    // diartikan khusus). `hasMatch` = true kalau cocok. Tanda "!" di depan
    // berarti "tidak"/kebalikan.
    if (!RegExp(r'^[^@\s]+@[^@\s]+\.[^@\s]+$').hasMatch(text)) return 'Format email tidak valid';
    return null;
  }

  // Validator nomor HP Indonesia.
  static String? phone(String? value) {
    final text = value?.trim() ?? '';
    if (text.isEmpty) return 'Nomor HP wajib diisi';
    // Pola: awalan +62, 62, atau 0, lalu angka 8, lalu 7 sampai 12 angka lagi.
    // Contoh benar: 081234567890.
    if (!RegExp(r'^(\+62|62|0)8\d{7,12}$').hasMatch(text)) {
      return 'Nomor HP tidak valid, contoh: 081234567890';
    }
    return null;
  }

  // Validator password: minimal 8 karakter, ada huruf, ada angka.
  static String? password(String? value) {
    final text = value ?? '';
    if (text.isEmpty) return 'Password wajib diisi';
    if (text.length < 8) return 'Password minimal 8 karakter';
    // `[A-Za-z]` = pola "ada minimal satu huruf".
    if (!RegExp(r'[A-Za-z]').hasMatch(text)) return 'Password harus mengandung huruf';
    // `[0-9]` = pola "ada minimal satu angka".
    if (!RegExp(r'[0-9]').hasMatch(text)) return 'Password harus mengandung angka';
    return null;
  }

  // Validator angka. `{int min = 1, int? max}` = parameter bernama: `min`
  // bernilai bawaan 1, `max` boleh kosong (null).
  static String? Function(String?) number(String label, {int min = 1, int? max}) {
    return (value) {
      // `int.tryParse` = coba ubah teks jadi angka; kalau gagal hasilnya null
      // (tidak error).
      final number = int.tryParse(value?.trim() ?? '');
      // Kalau hasilnya null, berarti isiannya bukan angka.
      if (number == null) return '$label harus berupa angka';
      if (number < min) return '$label minimal $min';
      // Cek batas maksimal hanya kalau max diisi (tidak null).
      if (max != null && number > max) return '$label maksimal $max';
      return null;
    };
  }
}
