// ============================================================================
// admin_service.dart  (folder services/)
// ----------------------------------------------------------------------------
// FILE INI UNTUK APA?
// Kumpulan fungsi untuk memanggil endpoint khusus ADMIN di backend
// (alamat yang diawali /admin). Service = "penghubung" antara layar dan server,
// jadi layar tidak perlu tahu detail alamat API-nya.
//
// DIPAKAI OLEH: admin_dashboard_screen, users_screen,
// seller_verification_screen, listing_moderation_screen.
//
// ALUR GARIS BESAR:
// Layar memanggil AdminService.xxx() -> ApiService mengirim request ke server
// -> jawaban JSON diubah jadi Map/List/objek -> dikembalikan ke layar.
// ============================================================================
// "import" = meminjam kode dari file lain. Model Listing dan ApiService.
import '../models/listing.dart';
import 'api_service.dart';

// "class" = cetakan. AdminService tidak dibuat jadi objek: semua fungsinya
// "static" (milik class-nya), jadi cukup panggil `AdminService.getUsers()`.
/// Endpoint /admin/*. Data ringkasan dibiarkan berupa Map karena hanya ditampilkan.
class AdminService {
  // "static" = bisa dipanggil tanpa membuat objek.
  // "Future<...>" = hasilnya tersedia nanti (butuh waktu karena lewat
  // internet). "async" = boleh memakai "await" di dalamnya.
  // Map<String, dynamic> = kamus kunci-nilai hasil JSON.
  static Future<Map<String, dynamic>> getDashboard() async {
    // "await" = tunggu jawaban server dulu baru lanjut. GET = minta data.
    return await ApiService.get('/admin/dashboard');
  }

  // "{String? role, String? search}" = parameter bernama dan boleh kosong
  // ("?" = null safety). Dipakai untuk filter dan pencarian.
  static Future<List<Map<String, dynamic>>> getUsers({String? role, String? search}) async {
    // `query:` = parameter tambahan di URL (misalnya ?role=buyer&search=ani).
    final data = await ApiService.get('/admin/users', query: {'role': role, 'search': search});
    // Hasil dari server berupa daftar JSON. `List<Map<...>>.from(data)` mengubahnya
    // menjadi daftar Map yang bertipe jelas.
    return List<Map<String, dynamic>>.from(data);
  }

  // Mengaktifkan/menonaktifkan akun. "Future<void>" = tidak mengembalikan nilai.
  static Future<void> setUserActive(int id, bool isActive) async {
    // PATCH = ubah sebagian data di server. "$id" menyisipkan nilai id ke
    // dalam alamat.
    await ApiService.patch('/admin/users/$id/status', {'is_active': isActive});
  }

  // Ambil daftar seller, bisa difilter berdasarkan status verifikasi.
  static Future<List<Map<String, dynamic>>> getSellers({String? status}) async {
    final data = await ApiService.get('/admin/sellers', query: {'status': status});
    return List<Map<String, dynamic>>.from(data);
  }

  // Setujui atau tolak seller. "required" = parameter bernama WAJIB diisi.
  static Future<void> verifySeller(int id, {required bool approve, String? reason}) async {
    await ApiService.patch('/admin/sellers/$id/verify', {
      // `approve ? 'approved' : 'rejected'` = singkatan if-else: kalau approve true
      // maka 'approved', kalau tidak 'rejected'.
      'status': approve ? 'approved' : 'rejected',
      'reason': reason,
    });
  }

  // Ambil daftar listing untuk dimoderasi admin. Hasilnya langsung diubah jadi
  // objek Listing.
  static Future<List<Listing>> getListings({String? status, String? search}) async {
    final data = await ApiService.get(
      '/admin/listings',
      query: {'status': status, 'search': search},
    );
    // `data as List` = anggap data daftar; `.map(...)` ubah tiap item jadi Listing;
    // `.toList()` jadikan daftar.
    return (data as List).map((json) => Listing.fromJson(json)).toList();
  }

  // Menangguhkan (suspend) atau memulihkan (restore) sebuah listing, bisa
  // disertai catatan alasan.
  static Future<void> moderateListing(int id, {required bool suspend, String? note}) async {
    await ApiService.patch('/admin/listings/$id/moderate', {
      'action': suspend ? 'suspend' : 'restore',
      'note': note,
    });
  }
}
