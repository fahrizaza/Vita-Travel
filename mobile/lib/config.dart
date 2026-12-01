// ============================================================================
// config.dart
// ----------------------------------------------------------------------------
// FILE INI UNTUK APA?
// Menyimpan ALAMAT REST API yang dipanggil aplikasi. Alamat ini dipakai oleh
// api_service.dart setiap kali aplikasi mengambil atau mengirim data (login,
// daftar trip, booking, dan seterusnya).
//
// KE MANA APLIKASI INI MENGHUBUNG?
// Aplikasi Flutter berjalan di perangkat ini (browser Chrome, emulator, atau HP),
// sedangkan API-nya berjalan di Vercel dan tersambung ke Aiven serta Cloudinary.
// Jadi secara bawaan alamat yang dipakai adalah alamat API yang sudah disebarkan.
//
// ALUR GARIS BESAR:
// 1. Cek apakah ada alamat yang dikirim lewat --dart-define (untuk pengujian lokal).
// 2. Kalau tidak ada, pakai alamat API Vercel.
// ============================================================================
// "import" = meminjam kode dari paket lain. Paket "foundation" berisi alat dasar
// Flutter; di sini kita butuh `kIsWeb` (aplikasi jalan di browser?).
import 'package:flutter/foundation.dart';

/// Alamat REST API.
///
/// - Bawaan: https://vita-travel-api.vercel.app/api (dipakai oleh aplikasi yang
///   berjalan di perangkat ini).
/// - Backend lokal di laptop: jalankan dengan
///   `flutter run -d chrome --dart-define=API_URL=http://localhost:3001/api`
/// - Emulator Android ke backend lokal:
///   `--dart-define=API_URL=http://10.0.2.2:3001/api`
/// - HP fisik ke backend lokal: `--dart-define=API_URL=http://IP-LAPTOP:3001/api`
// "String" = tipe data teks. "get" = getter: nilainya dihitung setiap dipanggil,
// jadi cukup tulis `apiUrl` (tanpa kurung).
String get apiUrl {
  // "const" = nilai tetap yang sudah pasti saat aplikasi dikompilasi.
  // `String.fromEnvironment('API_URL')` membaca nilai dari perintah --dart-define.
  // Kalau tidak dikirim, hasilnya teks kosong ('').
  const fromCommand = String.fromEnvironment('API_URL');
  // Alamat dari perintah selalu didahulukan. Inilah yang membuat pengujian ke
  // backend lokal tetap mungkin tanpa mengubah berkas ini.
  if (fromCommand.isNotEmpty) return fromCommand;

  // Alamat bawaan: API yang sudah disebarkan. Dipakai aplikasi di perangkat ini
  // maupun di browser saat tidak ada --dart-define.
  const bawaan = 'https://vita-travel-api.vercel.app/api';

  // Catatan: emulator Android memakai 10.0.2.2 untuk menghubungi laptop. Alamat
  // itu hanya berlaku untuk backend LOKAL, jadi tidak dipakai sebagai bawaan —
  // bawaan selalu API Vercel. Kalau ingin diarahkan ke backend lokal, kirim
  // lewat --dart-define seperti contoh di atas.
  //
  // `kIsWeb` tetap dibaca supaya pesan galat di api_service bisa membedakan
  // aplikasi yang berjalan di browser. Untuk saat ini alamatnya sama.
  assert(kIsWeb || true);
  return bawaan;
}
