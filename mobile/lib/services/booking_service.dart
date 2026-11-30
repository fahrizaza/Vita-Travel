// ============================================================================
// booking_service.dart  (folder services/)
// ----------------------------------------------------------------------------
// FILE INI UNTUK APA?
// Kumpulan fungsi untuk urusan PESANAN (booking): membuat pesanan, melihat
// daftar/detail pesanan, upload bukti transfer, verifikasi pembayaran oleh
// seller, menyelesaikan, membatalkan, dan memberi ulasan.
//
// Service = "penghubung" antara layar dan server, supaya layar tidak perlu
// tahu alamat API-nya. Semua fungsi di sini memakai ApiService.
//
// DIPAKAI OLEH: booking_form_screen, payment_screen, bookings_screen,
// booking_detail_screen, review_screen, seller_dashboard_screen.
//
// ALUR GARIS BESAR:
// Layar -> BookingService.xxx() -> ApiService -> server -> JSON -> objek
// Booking (lewat Booking.fromJson) -> dikembalikan ke layar.
// ============================================================================
// "import" = meminjam kode dari file lain: model Booking dan ApiService.
import '../models/booking.dart';
import 'api_service.dart';

// "class" = cetakan. Semua fungsi di sini "static" (milik class-nya), jadi
// dipanggil langsung `BookingService.createBooking(...)`.
class BookingService {
  /// POST /bookings (buyer). Untuk pemandu wajib mengirim tanggal & jumlah hari.
  // "static Future<Booking>" = fungsi yang NANTI menghasilkan satu objek Booking
  // (butuh waktu karena lewat internet). "async" = boleh memakai "await".
  // "{ ... }" = parameter bernama; "required" = WAJIB diisi.
  static Future<Booking> createBooking({
    required int listingId,
    required int participants,
    // "String?" dan "int?" = tanda "?" artinya BOLEH null (tidak wajib).
    // Tanggal & jumlah hari hanya dipakai untuk pemesanan pemandu.
    String? serviceDate,
    int? days,
    String? note,
  }) async {
    // "await" = tunggu jawaban server dulu. POST = kirim data baru. Map `{...}`
    // berisi data pesanan yang akan diubah jadi JSON.
    final data = await ApiService.post('/bookings', {
      'listing_id': listingId,
      'participants': participants,
      'service_date': serviceDate,
      'days': days,
      'note': note,
    });
    // Ubah JSON jawaban server menjadi objek Booking, lalu kembalikan ("return").
    return Booking.fromJson(data);
  }

  /// GET /bookings — isi menyesuaikan role (buyer: milik saya, seller: pesanan masuk).
  // Ambil daftar pesanan, bisa difilter status. Isi daftar disesuaikan oleh
  // server berdasarkan peran akun.
  static Future<List<Booking>> getBookings({String? status}) async {
    // `query: {'status': status}` = parameter filter di URL.
    final data = await ApiService.get('/bookings', query: {'status': status});
    // `data as List` = anggap data adalah daftar. `.map(...)` = ubah tiap item
    // JSON jadi objek Booking. `.toList()` = jadikan daftar lagi.
    return (data as List).map((json) => Booking.fromJson(json)).toList();
  }

  // Ambil SATU pesanan berdasarkan id. "$id" menyisipkan nilai id ke teks.
  static Future<Booking> getBooking(int id) async {
    return Booking.fromJson(await ApiService.get('/bookings/$id'));
  }

  // Upload bukti transfer. "PickedImage" = gambar yang dipilih pengguna.
  /// PATCH /bookings/:id/payment (buyer upload bukti transfer).
  static Future<Booking> uploadPayment(
    int id, {
    required String senderName,
    required String senderBank,
    required PickedImage image,
  }) async {
    // `upload` mengirim formulir berisi teks + gambar (multipart).
    final data = await ApiService.upload(
      'PATCH',
      '/bookings/$id/payment',
      // `fields:` = isian teks yang ikut dikirim bersama gambar.
      fields: {'sender_name': senderName, 'sender_bank': senderBank},
      image: image,
    );
    return Booking.fromJson(data);
  }

  // Seller menyetujui atau menolak bukti transfer.
  /// PATCH /bookings/:id/verify (seller setujui / tolak bukti transfer).
  // "Future<void>" = tidak mengembalikan nilai, hanya mengerjakan sesuatu.
  static Future<void> verifyPayment(int id, {required bool approve, String? note}) async {
    await ApiService.patch('/bookings/$id/verify', {'approve': approve, 'note': note});
  }

  // Menandai pesanan selesai.
  static Future<void> completeBooking(int id) async {
    await ApiService.patch('/bookings/$id/complete');
  }

  // Membatalkan pesanan, dengan alasan (opsional).
  static Future<void> cancelBooking(int id, {String? reason}) async {
    await ApiService.patch('/bookings/$id/cancel', {'reason': reason});
  }

  // Buyer memberi ulasan (rating bintang + komentar) untuk pesanan.
  static Future<void> createReview(int id, {required int rating, String? comment}) async {
    await ApiService.post('/bookings/$id/review', {'rating': rating, 'comment': comment});
  }
}
