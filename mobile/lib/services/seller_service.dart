// ============================================================================
// seller_service.dart  (folder services/)
// ----------------------------------------------------------------------------
// FILE INI UNTUK APA?
// Fungsi-fungsi untuk endpoint khusus SELLER selain listing (listing ada di
// listing_service.dart): mengambil laporan penjualan dan memperbarui profil
// usaha.
//
// DIPAKAI OLEH: sales_report_screen, seller_dashboard_screen,
// business_profile_screen.
//
// ALUR GARIS BESAR: layar -> SellerService.xxx() -> ApiService -> server.
// ============================================================================
// "import" = meminjam kode dari file lain. ApiService = pemanggil API.
import 'api_service.dart';

// "class" = cetakan. Semua fungsinya "static": dipanggil langsung lewat nama
// class, tidak perlu membuat objek.
/// Endpoint /seller/* selain listing.
class SellerService {
  // Ambil laporan penjualan. Hasilnya dibiarkan berupa Map (kamus kunci-nilai)
  // karena hanya ditampilkan apa adanya. "Future" = hasil datang nanti,
  // "async" = boleh pakai "await".
  static Future<Map<String, dynamic>> getReport() async {
    // "await" = tunggu jawaban server. GET = minta data.
    return await ApiService.get('/seller/report');
  }

  // Simpan perubahan profil usaha. "Future<void>" = tidak mengembalikan nilai.
  static Future<void> updateProfile(Map<String, dynamic> fields) async {
    // PUT = kirim data pengganti (edit) ke server.
    await ApiService.put('/seller/profile', fields);
  }
}
