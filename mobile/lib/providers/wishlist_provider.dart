// ============================================================================
// wishlist_provider.dart  (folder providers/)
// ----------------------------------------------------------------------------
// FILE INI UNTUK APA?
// Menyimpan daftar FAVORIT (wishlist) milik buyer. Disimpan di Provider supaya
// ikon hati di halaman mana pun (beranda, jelajah, detail, wishlist) selalu
// kompak: ketika hati ditekan di satu tempat, semua tempat ikut berubah.
//
// KONSEP:
// Provider = "papan pengumuman" bersama. Data ditaruh di satu tempat, layar
// lain membacanya, dan `notifyListeners()` memberi tahu mereka kalau ada
// perubahan.
//
// DIPAKAI OLEH:
// wishlist_screen, listing_card, listing_detail_screen, buyer_shell, main.dart.
//
// ALUR GARIS BESAR:
// load() ambil daftar dari server -> toggle() tambah/hapus favorit ->
// clear() kosongkan saat logout.
// ============================================================================
// "import" = meminjam kode. foundation berisi ChangeNotifier (kelas dasar
// objek yang bisa memberi tahu pendengarnya saat datanya berubah).
import 'package:flutter/foundation.dart';

// Model Listing (paket trip/jasa) dan ApiService (pemanggil API).
import '../models/listing.dart';
import '../services/api_service.dart';

// "class" = cetakan objek. "extends ChangeNotifier" = mewarisi kemampuan
// memanggil `notifyListeners()`.
/// Daftar favorit buyer. Disimpan di provider supaya ikon hati di semua halaman ikut berubah.
class WishlistProvider extends ChangeNotifier {
  // Daftar listing yang difavoritkan. "List<Listing>" = daftar berisi objek
  // Listing. "[]" = daftar kosong di awal.
  List<Listing> items = [];
  // loading = true saat sedang mengambil data dari server (layar bisa menampilkan
  // indikator berputar). "bool" = benar/salah.
  bool loading = false;
  // "String?" = tanda "?" artinya BOLEH null. error berisi pesan kalau gagal,
  // null kalau tidak ada masalah.
  String? error;

  // Mengecek apakah listing dengan id tertentu sudah ada di favorit.
  // "=>" = fungsi satu baris. `.any(...)` = true kalau ADA satu saja item yang
  // cocok dengan syarat.
  bool contains(int listingId) => items.any((listing) => listing.id == listingId);

  // "Future<void>" = fungsi yang butuh waktu & tidak mengembalikan nilai.
  // "async" = boleh memakai "await" (menunggu selesai dulu).
  Future<void> load() async {
    // Tandai sedang memuat, hapus error lama, lalu beri tahu layar supaya
    // menampilkan indikator loading.
    loading = true;
    error = null;
    notifyListeners();
    // try/on = coba jalankan; kalau terjadi ApiException, ditangkap di bawah.
    try {
      // GET /wishlist = minta daftar favorit ke server.
      final data = await ApiService.get('/wishlist');
      // `data as List` = anggap data adalah daftar. `.map(...)` = ubah tiap item
      // JSON jadi objek Listing. `.toList()` = jadikan daftar lagi.
      items = (data as List).map((json) => Listing.fromJson(json)).toList();
    // "on ApiException catch (e)" = tangkap error dari API dan beri nama `e`.
    } on ApiException catch (e) {
      // Simpan pesan error untuk ditampilkan di layar.
      error = e.message;
    }
    // Setelah selesai (sukses atau gagal), matikan loading lalu beri tahu layar.
    loading = false;
    notifyListeners();
  }

  // Toggle = saklar: kalau sudah favorit maka dihapus, kalau belum maka
  // ditambahkan. Mengembalikan teks pesan untuk ditampilkan (SnackBar).
  /// Tambah atau hapus dari favorit. Mengembalikan pesan untuk ditampilkan.
  Future<String> toggle(Listing listing) async {
    // Kalau sudah ada di favorit, hapus.
    if (contains(listing.id)) {
      // DELETE ke server. "${listing.id}" menyisipkan nilai id ke dalam teks.
      await ApiService.delete('/wishlist/${listing.id}');
      // Hapus juga dari daftar lokal supaya layar langsung berubah tanpa memuat ulang.
      items.removeWhere((item) => item.id == listing.id);
      // Beri tahu semua layar bahwa isi daftar berubah.
      notifyListeners();
      return 'Dihapus dari favorit';
    }
    // Kalau belum ada di favorit, kirim POST ke server untuk menambahkannya.
    await ApiService.post('/wishlist/${listing.id}');
    // `insert(0, ...)` = taruh di urutan paling depan (terbaru di atas).
    items.insert(0, listing);
    notifyListeners();
    return 'Ditambahkan ke favorit';
  }

  // Kosongkan daftar (dipanggil saat logout) lalu beri tahu layar.
  void clear() {
    items = [];
    notifyListeners();
  }
}
