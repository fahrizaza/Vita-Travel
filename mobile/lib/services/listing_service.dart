// ============================================================================
// listing_service.dart  (folder services/)
// ----------------------------------------------------------------------------
// FILE INI UNTUK APA?
// Fungsi-fungsi untuk urusan LISTING (paket trip / jasa pemandu):
// - Publik (buyer): cari & filter listing, lihat detail.
// - Seller: lihat listing sendiri, tambah/ubah, hapus.
//
// DIPAKAI OLEH: home_screen, explore_screen, listing_detail_screen,
// my_listings_screen, listing_form_screen, wishlist_screen.
//
// ALUR GARIS BESAR:
// Layar -> ListingService.xxx() -> ApiService -> server -> JSON -> objek
// Listing -> kembali ke layar.
// ============================================================================
// "import" = meminjam kode dari file lain: model Listing dan ApiService.
import '../models/listing.dart';
import 'api_service.dart';

// "class" = cetakan. Fungsi-fungsinya "static": dipanggil langsung lewat
// nama class tanpa membuat objek.
class ListingService {
  /// GET /listings — pencarian publik dengan filter.
  // Pencarian listing dengan banyak filter. Semua parameter bernama ("{ }")
  // dan boleh kosong ("?" = null safety), sehingga layar bisa mengisi hanya
  // yang dibutuhkan.
  static Future<List<Listing>> getListings({
    String? search,
    String? type,
    int? categoryId,
    int? destinationId,
    int? minPrice,
    int? maxPrice,
    // `String sort = 'newest'` = parameter dengan NILAI BAWAAN: kalau tidak diisi,
    // dipakai 'newest' (terbaru).
    String sort = 'newest',
  }) async {
    // "await" = tunggu jawaban server. GET = minta data.
    final data = await ApiService.get(
      '/listings',
      // `query:` = pasangan kunci-nilai yang menjadi parameter di URL.
      query: {
        'search': search,
        'type': type,
        // `categoryId?.toString()` = "?." artinya: kalau categoryId tidak null, ubah
        // jadi teks; kalau null, hasilnya null. Parameter yang null tidak ikut dikirim.
        'category_id': categoryId?.toString(),
        'destination_id': destinationId?.toString(),
        'min_price': minPrice?.toString(),
        'max_price': maxPrice?.toString(),
        'sort': sort,
      },
    );
    // `data as List` = anggap data adalah daftar. `.map(...)` = ubah tiap item
    // JSON jadi objek Listing. `.toList()` = jadikan daftar lagi.
    return (data as List).map((json) => Listing.fromJson(json)).toList();
  }

  // Ambil detail satu listing (termasuk ulasan). "$id" menyisipkan id ke teks.
  /// GET /listings/:id — detail + ulasan.
  static Future<Listing> getListing(int id) async {
    return Listing.fromJson(await ApiService.get('/listings/$id'));
  }

  // ---------- Bagian untuk seller ----------
  // ---------- Seller ----------

  // Ambil semua listing milik seller yang sedang login.
  static Future<List<Listing>> getMyListings() async {
    final data = await ApiService.get('/seller/listings');
    return (data as List).map((json) => Listing.fromJson(json)).toList();
  }

  // Satu fungsi untuk dua kebutuhan: id kosong (null) = tambah baru (POST),
  // id ada = ubah yang sudah ada (PUT).
  /// POST /seller/listings (baru) atau PUT /seller/listings/:id (edit).
  static Future<Listing> saveListing({
    int? id,
    // Fields berupa Map teks (isian formulir). PickedImage? = gambar boleh kosong.
    required Map<String, String> fields,
    PickedImage? image,
  }) async {
    // Operator "? :" (ternary) = singkatan if-else. Kalau id null, upload dengan
    // POST; kalau tidak, dengan PUT.
    final data = id == null
        ? await ApiService.upload('POST', '/seller/listings', fields: fields, image: image)
        : await ApiService.upload('PUT', '/seller/listings/$id', fields: fields, image: image);
    // Ubah JSON hasil jawaban jadi objek Listing.
    return Listing.fromJson(data);
  }

  // Hapus listing milik seller.
  static Future<void> deleteListing(int id) async {
    await ApiService.delete('/seller/listings/$id');
  }

  // Membuat Map isian formulir dari listing yang sudah ada. Berguna untuk
  // mengubah status saja (aktif/nonaktif) tanpa mengisi ulang semuanya.
  /// Field form dari listing yang sudah ada (dipakai untuk mengubah status aktif/nonaktif).
  static Map<String, String> fieldsFrom(Listing listing, {required String status}) {
    return {
      'type': listing.type,
      'title': listing.title,
      'description': listing.description,
      // `toStringAsFixed(0)` = ubah angka desimal jadi teks tanpa angka di belakang
      // koma. `.toString()` = ubah angka jadi teks.
      'price': listing.price.toStringAsFixed(0),
      'quota': listing.quota.toString(),
      'category_id': listing.categoryId.toString(),
      'destination_id': listing.destinationId.toString(),
      // `??` = kalau kirinya null, pakai teks kosong ''.
      'start_date': listing.startDate ?? '',
      // `?.toString() ?? ''` = kalau durationDays ada, ubah jadi teks; kalau null,
      // pakai ''.
      'duration_days': listing.durationDays?.toString() ?? '',
      'languages': listing.languages ?? '',
      'includes': listing.includes ?? '',
      'status': status,
    };
  }
}
