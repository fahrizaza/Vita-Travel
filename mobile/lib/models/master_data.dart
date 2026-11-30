// ============================================================================
// master_data.dart  (folder models/)
// ----------------------------------------------------------------------------
// FILE INI UNTUK APA?
// Berisi dua model data "master" (data pokok yang dikelola admin):
// 1. Category    = kategori listing (misalnya "Wisata Alam").
// 2. Destination = destinasi wisata (misalnya "Bali"), punya foto.
// Model = cetakan data. JSON dari server diubah jadi objek Dart supaya
// gampang dipakai di layar.
//
// DIPAKAI OLEH:
// - master_service.dart (mengambil data dari server)
// - categories_screen & destinations_screen (admin mengelola data)
// - listing_form_screen & explore_screen (pilihan kategori/destinasi)
//
// ALUR: JSON dari server -> Category.fromJson / Destination.fromJson -> objek.
// ============================================================================
// "class" = cetakan untuk membuat objek. Satu Category = satu kategori.
/// Kategori listing (dikelola admin).
class Category {
  // "final" = nilainya hanya boleh diisi SEKALI saat objek dibuat.
  // "int" = bilangan bulat, "String" = teks.
  // listingCount = berapa banyak listing yang memakai kategori ini.
  final int id;
  final String name;
  final int listingCount;

  // Konstruktor (fungsi pembuat objek). "{ }" = parameter bernama,
  // "required" = WAJIB diisi, "this.id" = langsung simpan ke field `id`.
  Category({required this.id, required this.name, required this.listingCount});

  // "factory" = konstruktor khusus yang bisa mengolah data dulu sebelum membuat
  // objek. "Map<String, dynamic>" = kamus kunci-nilai (hasil membaca JSON).
  factory Category.fromJson(Map<String, dynamic> json) {
    // json['id'] = ambil nilai berkunci 'id'. "??" = kalau kirinya null (kosong),
    // pakai nilai kanan (0). Jadi listing_count yang kosong dianggap 0.
    return Category(id: json['id'], name: json['name'], listingCount: json['listing_count'] ?? 0);
  }
}

// Destination = tempat wisata (nama, wilayah, foto).
/// Destinasi wisata (dikelola admin, punya foto).
class Destination {
  final int id;
  final String name;
  final String region;
  // "String?" = tanda "?" artinya BOLEH null (kosong). Foto destinasi bisa saja
  // belum diunggah.
  final String? imageUrl;
  final int listingCount;

  // Konstruktor Destination. Polanya sama dengan Category di atas.
  Destination({
    required this.id,
    required this.name,
    required this.region,
    required this.imageUrl,
    required this.listingCount,
  });

  // Membuat Destination dari JSON.
  factory Destination.fromJson(Map<String, dynamic> json) {
    return Destination(
      id: json['id'],
      name: json['name'],
      region: json['region'],
      imageUrl: json['image_url'],
      listingCount: json['listing_count'] ?? 0,
    );
  }
}
