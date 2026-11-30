// ============================================================================
// config.dart
// ----------------------------------------------------------------------------
// FILE INI UNTUK APA?
// Menyimpan ALAMAT server backend (REST API Express di port 3001) yang
// dipanggil aplikasi. Alamat ini dipakai oleh api_service.dart setiap kali
// aplikasi mau mengambil atau mengirim data (login, daftar trip, booking, dll).
//
// KENAPA PERLU FILE SENDIRI?
// Alamat server beda-beda tergantung aplikasi dijalankan di mana:
// di Chrome, di emulator Android, atau di HP asli. Jadi alamatnya dipilih
// otomatis di sini, supaya file lain tidak perlu pusing soal itu.
//
// ALUR GARIS BESAR:
// 1. Cek apakah ada alamat yang dikasih lewat perintah (--dart-define).
// 2. Kalau tidak ada, dan aplikasi jalan di Android, pakai 10.0.2.2.
// 3. Selain itu (Chrome, dll), pakai localhost.
// ============================================================================
// "import" = meminjam kode dari paket lain. Paket "foundation" berisi alat
// dasar Flutter. Dari sini kita butuh `kIsWeb` (apakah aplikasi jalan di
// browser?) dan `defaultTargetPlatform` (aplikasi jalan di Android, iOS, dst?).
import 'package:flutter/foundation.dart';

/// Alamat REST API backend.
///
/// - Chrome (flutter run -d chrome): http://localhost:3001/api
/// - Emulator Android: http://10.0.2.2:3001/api (10.0.2.2 = localhost laptop)
/// - HP fisik: jalankan dengan --dart-define=API_URL=http://IP-LAPTOP:3001/api
// "String" = tipe data teks. "get" = getter, artinya ini bukan variabel biasa,
// tapi "properti yang dihitung" setiap kali dipanggil. Jadi kita cukup tulis
// `apiUrl` (tanpa kurung) dan Dart akan menjalankan isi fungsi di bawah ini
// untuk menentukan alamat yang cocok.
String get apiUrl {
  // "const" = nilai tetap yang sudah pasti saat aplikasi dikompilasi.
  // `String.fromEnvironment('API_URL')` membaca nilai yang kita kirim lewat
  // perintah: flutter run --dart-define=API_URL=http://... . Kalau tidak
  // dikirim, hasilnya teks kosong ('').
  const fromCommand = String.fromEnvironment('API_URL');
  // Kalau ada alamat dari perintah (tidak kosong), langsung pakai itu.
  // "return" = kembalikan nilai ini sebagai hasil, lalu fungsi selesai.
  if (fromCommand.isNotEmpty) return fromCommand;
  // "!kIsWeb" = bukan di web (tanda "!" artinya "tidak"/kebalikan).
  // "&&" = DAN (kedua syarat harus benar). Jadi: bukan web DAN platformnya Android.
  if (!kIsWeb && defaultTargetPlatform == TargetPlatform.android) {
    // Emulator Android punya "localhost"-nya sendiri. Alamat khusus 10.0.2.2
    // artinya "laptop tempat emulator berjalan".
    return 'http://10.0.2.2:3001/api';
  }
  // Kondisi lain (misalnya Chrome): backend ada di laptop yang sama, jadi
  // pakai localhost.
  return 'http://localhost:3001/api';
}
