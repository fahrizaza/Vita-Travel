// ============================================================================
// listing.dart  (folder models/)
// ----------------------------------------------------------------------------
// FILE INI UNTUK APA?
// Model data untuk "Listing" (paket trip atau jasa pemandu yang dijual
// seller) dan "Review" (ulasan dari buyer). Sama seperti booking.dart, file
// ini mengubah JSON dari server menjadi objek Dart.
//
// DIPAKAI OLEH:
// - listing_service.dart (ambil data dari server)
// - home_screen, explore_screen, listing_detail_screen, listing_card,
//   my_listings_screen, listing_form_screen, dan layar admin moderasi.
//
// ALUR GARIS BESAR:
// Server kirim JSON -> Listing.fromJson(json) -> objek Listing. Di dalamnya
// ada daftar Review yang juga dibuat dari JSON lewat Review.fromJson.
// ============================================================================
/// Paket trip atau jasa pemandu yang dijual seller.
// "class" = cetakan untuk membuat objek. Satu Listing mewakili satu paket.
class Listing {
  // "final" = field hanya diisi SEKALI saat objek dibuat, lalu tidak bisa
  // diganti. "int" = bilangan bulat; "String" = teks; "double" = desimal.
  // Tanda "?" (misalnya String?) = null safety: nilainya BOLEH kosong (null).
  // Tanpa "?" berarti WAJIB ada.
  final int id;
  final int sellerId;
  final int categoryId;
  final int destinationId;
  // Jenis listing: 'trip' (paket perjalanan) atau 'guide' (jasa pemandu).
  final String type; // trip | guide
  final String title;
  final String description;
  final double price; // trip: per orang, guide: per hari
  final int quota; // trip: jumlah kursi, guide: maksimal orang per grup
  final int remainingQuota;
  // Field "khusus": startDate dan durationDays hanya ada untuk trip,
  // languages hanya untuk guide. Makanya bertanda "?" (boleh kosong).
  final String? startDate; // khusus trip, format YYYY-MM-DD
  final int? durationDays; // khusus trip
  final String? languages; // khusus guide
  final String? includes; // fasilitas, satu per baris
  final String? imageUrl;
  // Status moderasi dari admin. Kalau admin menangguhkan (suspended),
  // moderationNote berisi alasannya.
  final String status; // active | inactive | suspended
  final String? moderationNote;
  // Data tambahan hasil gabungan di server (nama kategori, destinasi, seller).
  final String categoryName;
  final String destinationName;
  final String destinationRegion;
  final String sellerName;
  final String sellerCity;
  // Rating rata-rata dan jumlah ulasan.
  final double rating;
  final int reviewCount;
  // "List<Review>" = daftar berisi objek Review. Hanya terisi di halaman detail.
  final List<Review> reviews; // hanya terisi di halaman detail

  // Konstruktor: fungsi pembuat objek. "{ }" = parameter bernama,
  // "required" = wajib diisi, "this.id" = langsung simpan ke field `id`.
  Listing({
    required this.id,
    required this.sellerId,
    required this.categoryId,
    required this.destinationId,
    required this.type,
    required this.title,
    required this.description,
    required this.price,
    required this.quota,
    required this.remainingQuota,
    required this.startDate,
    required this.durationDays,
    required this.languages,
    required this.includes,
    required this.imageUrl,
    required this.status,
    required this.moderationNote,
    required this.categoryName,
    required this.destinationName,
    required this.destinationRegion,
    required this.sellerName,
    required this.sellerCity,
    required this.rating,
    required this.reviewCount,
    required this.reviews,
  });

  // "get" = getter: properti yang dihitung setiap dipanggil. "=>" = fungsi satu
  // baris. `==` membandingkan dua nilai, hasilnya true/false.
  // Berguna supaya layar cukup menulis `listing.isTrip`.
  bool get isTrip => type == 'trip';
  bool get isActive => status == 'active';

  // "List<String>" = daftar teks. `includes` disimpan di database sebagai satu
  // teks panjang (satu fasilitas per baris). Getter ini memecahnya jadi daftar.
  // Langkah-langkahnya (dibaca dari atas ke bawah):
  // - `includes ?? ''` : kalau null, pakai teks kosong ("??" = nilai cadangan)
  // - `.split('\n')`   : pecah teks per baris
  // - `.map(...)`      : untuk tiap baris, buang spasi depan/belakang (trim)
  // - `.where(...)`    : simpan hanya baris yang tidak kosong
  // - `.toList()`      : jadikan daftar lagi
  /// Daftar fasilitas dari teks "satu per baris".
  List<String> get includeList => (includes ?? '')
      .split('\n')
      .map((line) => line.trim())
      .where((line) => line.isNotEmpty)
      .toList();

  // "factory" = konstruktor khusus yang boleh mengolah data dulu sebelum
  // membuat objek. Di sini: terima JSON, keluarkan Listing.
  // "Map<String, dynamic>" = kamus kunci-nilai; kuncinya teks, nilainya bebas.
  // json['id'] artinya "ambil nilai dengan kunci id".
  factory Listing.fromJson(Map<String, dynamic> json) {
    return Listing(
      id: json['id'],
      sellerId: json['seller_id'],
      categoryId: json['category_id'],
      destinationId: json['destination_id'],
      type: json['type'],
      title: json['title'],
      description: json['description'],
      // `(json['price'] as num)` = anggap nilainya angka, lalu `.toDouble()`
      // mengubahnya jadi desimal. Perlu karena JSON bisa mengirim 50000 (int)
      // atau 50000.5 (double).
      price: (json['price'] as num).toDouble(),
      quota: json['quota'],
      // "??" = kalau kiri null, pakai kanan. Kalau remaining_quota tidak ada,
      // dianggap sama dengan quota.
      remainingQuota: json['remaining_quota'] ?? json['quota'],
      startDate: json['start_date'],
      durationDays: json['duration_days'],
      languages: json['languages'],
      includes: json['includes'],
      imageUrl: json['image_url'],
      status: json['status'],
      moderationNote: json['moderation_note'],
      // Untuk data tambahan, kalau null kita ganti teks kosong ('') supaya layar
      // tidak error saat menampilkannya.
      categoryName: json['category_name'] ?? '',
      destinationName: json['destination_name'] ?? '',
      destinationRegion: json['destination_region'] ?? '',
      sellerName: json['seller_name'] ?? '',
      sellerCity: json['seller_city'] ?? '',
      // `as num?` = angka yang boleh null. Kalau null, pakai 0.
      rating: (json['rating'] as num? ?? 0).toDouble(),
      reviewCount: json['review_count'] ?? 0,
      // `json['reviews'] as List? ?? []` = ambil daftar ulasan; kalau tidak ada,
      // pakai daftar kosong. Lalu tiap item diubah jadi objek Review.
      // `(item) => Review.fromJson(item)` = fungsi kecil tanpa nama untuk
      // mengubah satu item.
      reviews: (json['reviews'] as List? ?? []).map((item) => Review.fromJson(item)).toList(),
    );
  }
}

// Review = satu ulasan dari buyer (bintang + komentar).
class Review {
  // Field-field Review. Comment boleh kosong (String?) karena buyer bisa
  // memberi bintang saja.
  final int id;
  final int rating;
  final String? comment;
  final String buyerName;
  final DateTime createdAt;

  // Konstruktor Review, polanya sama dengan Listing di atas.
  Review({
    required this.id,
    required this.rating,
    required this.comment,
    required this.buyerName,
    required this.createdAt,
  });

  // Membuat Review dari JSON. DateTime.parse = ubah teks tanggal jadi objek
  // DateTime, `.toLocal()` = sesuaikan ke zona waktu HP.
  factory Review.fromJson(Map<String, dynamic> json) {
    return Review(
      id: json['id'],
      rating: json['rating'],
      comment: json['comment'],
      buyerName: json['buyer_name'] ?? '',
      createdAt: DateTime.parse(json['created_at']).toLocal(),
    );
  }
}
