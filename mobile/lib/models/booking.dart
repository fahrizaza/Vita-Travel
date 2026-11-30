// ============================================================================
// booking.dart  (folder models/)
// ----------------------------------------------------------------------------
// FILE INI UNTUK APA?
// Ini MODEL data "Booking" (pesanan). Model = cetakan data. Server mengirim
// data pesanan dalam bentuk JSON (teks), lalu file ini mengubahnya menjadi
// objek Dart yang rapi dan aman dipakai di layar-layar aplikasi.
// Analogi: JSON itu seperti kertas formulir mentah, objek Booking itu seperti
// map rapi yang tiap isiannya sudah punya label dan tipe yang jelas.
//
// DIPAKAI OLEH:
// - booking_service.dart (mengubah jawaban server menjadi daftar Booking)
// - bookings_screen.dart, booking_detail_screen.dart, payment_screen.dart,
//   review_screen.dart, sales_report_screen.dart, dan lain-lain.
//
// ALUR GARIS BESAR:
// Server kirim JSON -> Booking.fromJson(json) -> objek Booking -> ditampilkan
// di layar.
// ============================================================================
/// Pesanan buyer, termasuk bukti transfer dan data rekening seller.
// "class" = cetakan/blueprint untuk membuat objek. Satu objek Booking mewakili
// satu pesanan.
class Booking {
  // "final" = nilainya hanya boleh diisi SEKALI saat objek dibuat, tidak bisa
  // diubah lagi. Cocok untuk data yang datang dari server.
  // "int" = bilangan bulat. Di bawah ini adalah id-id yang menghubungkan pesanan
  // dengan data lain (pembeli, paket wisata, penjual).
  final int id;
  final int buyerId;
  final int listingId;
  final int sellerId;
  // "String" = teks.
  final String serviceDate; // YYYY-MM-DD
  // Lama sewa (hari) dan jumlah peserta: keduanya bilangan bulat.
  final int days;
  final int participants;
  // "double" = bilangan desimal. Dipakai untuk total harga.
  final double totalPrice;
  // Tanda "?" setelah tipe (String?) = NULL SAFETY: nilai ini BOLEH kosong
  // (null). Contoh: catatan boleh tidak diisi pembeli. Tanpa "?" nilainya
  // WAJIB ada.
  final String? note;
  // Status pesanan, misalnya pending_payment, waiting_verification, confirmed.
  final String status;
  final String? statusNote; // alasan bukti ditolak / pesanan dibatalkan
  final String? proofUrl;
  final String? senderName;
  final String? senderBank;
  // "DateTime" = tipe untuk tanggal dan jam.
  final DateTime createdAt;
  // Data paket/listing yang dipesan (judul, jenis, gambar).
  final String listingTitle;
  final String listingType;
  final String? listingImageUrl;
  // Data penjual dan rekening bank penjual (untuk tujuan transfer pembeli).
  final String sellerName;
  final String? bankName;
  final String? bankAccountNumber;
  final String? bankAccountName;
  // Data pembeli (dilihat oleh seller/admin).
  final String buyerName;
  final String? buyerEmail;
  final String? buyerPhone;
  // Ulasan buyer untuk pesanan ini. Kosong (null) kalau belum memberi ulasan.
  final int? reviewRating;
  final String? reviewComment;

  // KONSTRUKTOR = fungsi khusus untuk membuat objek Booking.
  // "{ ... }" (kurung kurawal) = parameter BERNAMA: dipanggil dengan menulis
  // namanya, misalnya Booking(id: 1, ...).
  // "required" = parameter ini WAJIB diisi.
  // "this.id" = nilai yang dikirim langsung disimpan ke field `id` milik objek
  // ini (cara singkat supaya tidak perlu menulis `this.id = id` satu per satu).
  Booking({
    required this.id,
    required this.buyerId,
    required this.listingId,
    required this.sellerId,
    required this.serviceDate,
    required this.days,
    required this.participants,
    required this.totalPrice,
    required this.note,
    required this.status,
    required this.statusNote,
    required this.proofUrl,
    required this.senderName,
    required this.senderBank,
    required this.createdAt,
    required this.listingTitle,
    required this.listingType,
    required this.listingImageUrl,
    required this.sellerName,
    required this.bankName,
    required this.bankAccountNumber,
    required this.bankAccountName,
    required this.buyerName,
    required this.buyerEmail,
    required this.buyerPhone,
    required this.reviewRating,
    required this.reviewComment,
  });

  // "get" = getter: properti yang dihitung setiap kali dipanggil, bukan
  // disimpan. `isOngoing` menjawab: apakah pesanan masih berjalan (belum
  // selesai/dibatalkan)? "=>" = cara singkat menulis fungsi satu ekspresi.
  // "||" = ATAU: cukup salah satu status cocok maka hasilnya true.
  bool get isOngoing =>
      status == 'pending_payment' || status == 'waiting_verification' || status == 'confirmed';

  // "factory" = konstruktor khusus yang boleh mengolah dulu sebelum membuat
  // objek. Di sini: terima JSON, lalu buat Booking.
  // "Map<String, dynamic>" = kamus (pasangan kunci-nilai). Kuncinya teks
  // (misalnya 'buyer_id'), nilainya bisa bertipe apa saja ("dynamic").
  // Hasil jsonDecode dari teks JSON berupa Map seperti ini.
  factory Booking.fromJson(Map<String, dynamic> json) {
    // Kita membuat objek Booking dan mengisi tiap field dari JSON.
    // json['id'] = ambil nilai dengan kunci 'id'. Nama kunci di JSON memakai
    // snake_case (buyer_id) karena begitu format dari backend; di Dart kita pakai
    // camelCase (buyerId).
    return Booking(
      id: json['id'],
      buyerId: json['buyer_id'],
      listingId: json['listing_id'],
      sellerId: json['seller_id'],
      serviceDate: json['service_date'],
      days: json['days'],
      participants: json['participants'],
      // `as num` = paksa dianggap angka (bisa int atau double dari JSON).
      // `.toDouble()` = ubah jadi desimal supaya tipenya pasti double.
      totalPrice: (json['total_price'] as num).toDouble(),
      note: json['note'],
      status: json['status'],
      statusNote: json['status_note'],
      proofUrl: json['proof_url'],
      senderName: json['sender_name'],
      senderBank: json['sender_bank'],
      // DateTime.parse = ubah teks tanggal ISO dari server menjadi objek DateTime.
      // `.toLocal()` = ubah dari waktu UTC (waktu server) ke waktu setempat HP.
      createdAt: DateTime.parse(json['created_at']).toLocal(),
      listingTitle: json['listing_title'],
      listingType: json['listing_type'],
      listingImageUrl: json['listing_image_url'],
      sellerName: json['seller_name'],
      bankName: json['bank_name'],
      bankAccountNumber: json['bank_account_number'],
      bankAccountName: json['bank_account_name'],
      buyerName: json['buyer_name'],
      buyerEmail: json['buyer_email'],
      buyerPhone: json['buyer_phone'],
      reviewRating: json['review_rating'],
      reviewComment: json['review_comment'],
    );
  }
}
