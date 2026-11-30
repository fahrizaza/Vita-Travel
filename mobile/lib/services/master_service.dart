// ============================================================================
// master_service.dart  (folder services/)
// ----------------------------------------------------------------------------
// FILE INI UNTUK APA?
// Fungsi-fungsi untuk data MASTER: kategori dan destinasi.
// Membaca (GET) boleh oleh siapa saja; menambah, mengubah, menghapus khusus
// admin.
//
// DIPAKAI OLEH: categories_screen, destinations_screen (admin),
// explore_screen, home_screen, listing_form_screen.
//
// ALUR GARIS BESAR:
// Layar -> MasterService.xxx() -> ApiService -> server -> JSON -> objek
// Category / Destination.
// ============================================================================
// "import" = meminjam kode dari file lain: model master_data dan ApiService.
import '../models/master_data.dart';
import 'api_service.dart';

// "class" = cetakan. Fungsinya "static": dipanggil langsung lewat nama class.
/// Data master: kategori & destinasi (GET publik, tambah/ubah/hapus khusus admin).
class MasterService {
  // Ambil semua kategori. "Future<List<Category>>" = NANTI menghasilkan daftar
  // Category. "async" = boleh pakai "await".
  static Future<List<Category>> getCategories() async {
    // "await" = tunggu jawaban server. GET = minta data.
    final data = await ApiService.get('/categories');
    // `data as List` = anggap data daftar; `.map(...)` = ubah tiap item JSON jadi
    // objek Category; `.toList()` = jadikan daftar.
    return (data as List).map((json) => Category.fromJson(json)).toList();
  }

  // Satu fungsi untuk dua kebutuhan: id kosong (null) = tambah, id ada = ubah.
  // "int?" = tanda "?" artinya boleh null. "required" = parameter wajib diisi.
  static Future<void> saveCategory({int? id, required String name}) async {
    if (id == null) {
      // POST = kirim data baru.
      await ApiService.post('/categories', {'name': name});
    } else {
      // PUT = kirim data pengganti (edit). "$id" menyisipkan nilai id ke teks.
      await ApiService.put('/categories/$id', {'name': name});
    }
  }

  // Hapus kategori berdasarkan id.
  static Future<void> deleteCategory(int id) async {
    await ApiService.delete('/categories/$id');
  }

  // Ambil semua destinasi.
  static Future<List<Destination>> getDestinations() async {
    final data = await ApiService.get('/destinations');
    return (data as List).map((json) => Destination.fromJson(json)).toList();
  }

  // Tambah/ubah destinasi. Destinasi punya foto, jadi dikirim lewat upload
  // (multipart): teks + gambar.
  static Future<void> saveDestination({
    int? id,
    required String name,
    required String region,
    // PickedImage? = gambar boleh kosong (null) kalau foto tidak diganti.
    PickedImage? image,
  }) async {
    // Isian teks yang dikirim bersama gambar.
    final fields = {'name': name, 'region': region};
    if (id == null) {
      // `upload` mengirim teks + gambar dengan method POST (baru) atau PUT (edit).
      await ApiService.upload('POST', '/destinations', fields: fields, image: image);
    } else {
      await ApiService.upload('PUT', '/destinations/$id', fields: fields, image: image);
    }
  }

  // Hapus destinasi berdasarkan id.
  static Future<void> deleteDestination(int id) async {
    await ApiService.delete('/destinations/$id');
  }
}
