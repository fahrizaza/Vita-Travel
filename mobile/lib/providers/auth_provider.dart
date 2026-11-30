// ============================================================================
// auth_provider.dart  (folder providers/)
// ----------------------------------------------------------------------------
// FILE INI UNTUK APA?
// Menyimpan SESI LOGIN: siapa yang sedang masuk (data User) dan token-nya.
// Token = "kartu tanda masuk" digital yang dikasih server setelah login.
// Token disimpan di HP (shared_preferences) supaya pengguna tidak perlu login
// ulang tiap membuka aplikasi.
//
// KONSEP PROVIDER:
// Provider itu seperti "papan pengumuman". Data ditaruh di satu tempat, lalu
// layar mana pun boleh membacanya. Kalau data berubah, provider menyalakan
// `notifyListeners()` sehingga semua layar yang membaca ikut digambar ulang.
//
// DIPAKAI OLEH:
// splash_screen (cek sesi), login_screen, register_screen, profile_screen,
// seller_shell, role_home, dan main.dart (saat sesi habis).
//
// ALUR GARIS BESAR:
// login/register -> server balas token + data user -> _saveSession menyimpan
// -> notifyListeners -> layar berubah. logout -> hapus token & user.
// ============================================================================
// "import" = meminjam kode dari paket lain. foundation berisi ChangeNotifier,
// yaitu kelas dasar untuk objek yang bisa "memberi tahu" pendengarnya.
import 'package:flutter/foundation.dart';
// shared_preferences = penyimpanan kecil di HP (pasangan kunci-nilai) yang
// tetap ada walau aplikasi ditutup. Cocok untuk menyimpan token.
import 'package:shared_preferences/shared_preferences.dart';

// Import file buatan sendiri: model User dan ApiService (pemanggil API).
import '../models/user.dart';
import '../services/api_service.dart';

// "class" = cetakan objek. "extends" = mewarisi sifat kelas lain.
// "ChangeNotifier" = kelas yang punya `notifyListeners()`, tombol untuk
// memberi tahu semua layar yang mendengarkan bahwa data sudah berubah.
/// Menyimpan sesi login: token (di shared_preferences) dan data user yang sedang login.
// "static" = milik class-nya, bukan milik objek. "const" = nilai tetap.
// Tanda "_" di depan nama = PRIVAT, hanya bisa dipakai di file ini.
// _tokenKey = nama "laci" tempat token disimpan di shared_preferences.
class AuthProvider extends ChangeNotifier {
  static const _tokenKey = 'auth_token';

  // "User?" = tanda "?" artinya BOLEH null (kosong). Null berarti belum login.
  // _user dibuat privat supaya hanya AuthProvider yang boleh mengubahnya.
  User? _user;
  // "get" = getter: cara layar lain MEMBACA _user tanpa boleh mengubahnya.
  User? get user => _user;

  // "Future<void>" = fungsi yang butuh waktu & tidak mengembalikan nilai.
  // "async" = boleh memakai "await" (tunggu pekerjaan lama selesai).
  /// Dipanggil saat app dibuka: pakai token tersimpan untuk mengambil data user.
  Future<void> restoreSession() async {
    // "await" = tunggu sampai selesai. Mengambil objek penyimpanan HP.
    final prefs = await SharedPreferences.getInstance();
    // Baca token yang tersimpan (laci _tokenKey) lalu titipkan ke ApiService
    // supaya semua request berikutnya membawa token itu.
    ApiService.token = prefs.getString(_tokenKey);
    // Kalau token kosong (null), berarti belum pernah login: keluar saja
    // ("return" = selesaikan fungsi sekarang).
    if (ApiService.token == null) return;

    // "try" = coba jalankan kode ini; kalau ada error, ditangkap oleh "on ... catch".
    try {
      // Tanya server "siapa saya?" (GET /auth/me). Hasilnya JSON, lalu diubah jadi
      // objek User lewat User.fromJson.
      _user = User.fromJson(await ApiService.get('/auth/me'));
      // Beri tahu semua layar yang mendengarkan: data user sudah berubah.
      notifyListeners();
    // "on ApiException catch (error)" = tangkap khusus error dari API dan beri nama
    // `error`.
    } on ApiException catch (error) {
      // Token kedaluwarsa atau akun dinonaktifkan → harus login ulang.
      // 401 = token tidak valid/kedaluwarsa, 403 = akun dilarang (dinonaktifkan).
      // "||" artinya ATAU.
      if (error.statusCode == 401 || error.statusCode == 403) {
        await logout();
      } else {
        // "rethrow" = lemparkan lagi errornya (misalnya server mati) agar ditangani
        // oleh pemanggil, misalnya SplashScreen.
        rethrow;
      }
    }
  }

  // Login: kirim email & password ke server. Kalau sukses, server membalas
  // token + data user, lalu kita simpan lewat _saveSession.
  Future<void> login(String email, String password) async {
    // POST = kirim data ke server. `{'email': email, ...}` = Map (pasangan
    // kunci-nilai) yang akan diubah jadi JSON.
    final data = await ApiService.post('/auth/login', {'email': email, 'password': password});
    await _saveSession(data);
  }

  // Register: daftar akun baru. `fields` berisi semua isian formulir daftar.
  // Setelah sukses, pengguna langsung dianggap login.
  Future<void> register(Map<String, dynamic> fields) async {
    final data = await ApiService.post('/auth/register', fields);
    await _saveSession(data);
  }

  // (Penjelasan tambahan) refreshUser dipakai kalau data user di server mungkin
  // sudah berubah, jadi kita ambil ulang lalu simpan.
  /// Ambil ulang data user, misalnya setelah seller diverifikasi admin.
  Future<void> refreshUser() async {
    _user = User.fromJson(await ApiService.get('/auth/me'));
    notifyListeners();
  }

  // "required" = parameter wajib diisi; "{ }" = parameter bernama.
  // PUT = kirim perubahan data ke server. Hasilnya data user terbaru.
  Future<void> updateProfile({required String name, required String phone}) async {
    _user = User.fromJson(await ApiService.put('/auth/me', {'name': name, 'phone': phone}));
    notifyListeners();
  }

  // Ganti password. Tidak ada data user yang berubah di aplikasi, jadi tidak
  // perlu notifyListeners.
  Future<void> changePassword(String oldPassword, String newPassword) async {
    await ApiService.put('/auth/password', {
      'old_password': oldPassword,
      'new_password': newPassword,
    });
  }

  // Logout: hapus token dari HP, kosongkan token di ApiService, kosongkan
  // user, lalu beri tahu layar-layar.
  Future<void> logout() async {
    // Ambil objek penyimpanan, lalu "remove" = hapus isi laci _tokenKey.
    final prefs = await SharedPreferences.getInstance();
    await prefs.remove(_tokenKey);
    ApiService.token = null;
    _user = null;
    notifyListeners();
  }

  // Fungsi privat (diawali "_") yang menyimpan hasil login/register.
  // "Map<String, dynamic>" = kamus kunci-nilai hasil JSON.
  Future<void> _saveSession(Map<String, dynamic> data) async {
    // Simpan token ke ApiService (untuk request berikutnya).
    ApiService.token = data['token'];
    // Ubah bagian 'user' dari JSON jadi objek User.
    _user = User.fromJson(data['user']);
    final prefs = await SharedPreferences.getInstance();
    // Simpan token di HP supaya tetap ada setelah aplikasi ditutup.
    await prefs.setString(_tokenKey, data['token']);
    // Beri tahu semua layar bahwa user sudah berubah.
    notifyListeners();
  }
}
