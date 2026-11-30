// ============================================================================
// format.dart  (folder utils/)
// ----------------------------------------------------------------------------
// FILE INI UNTUK APA?
// Kumpulan fungsi kecil untuk MEMBUAT TAMPILAN data jadi enak dibaca:
// - rupiah(8500000)  -> "Rp 8.500.000"
// - formatDate(...)  -> "3 Des 2026"
// - label dan warna badge untuk status pesanan, listing, verifikasi, dan peran.
//
// "utils" = singkatan "utilities" (alat bantu). Fungsi di sini bisa dipakai
// oleh banyak layar, jadi tidak perlu menulis ulang.
//
// DIPAKAI OLEH: hampir semua layar dan widget (kartu listing, detail pesanan,
// dashboard, dll).
//
// ALUR: layar kirim data mentah (angka/teks) -> fungsi di sini -> keluar teks
// atau StatusInfo (label + warna) yang siap ditampilkan.
// ============================================================================
// "import" = meminjam kode dari paket lain. material dipakai di sini untuk
// tipe `Color` (warna).
import 'package:flutter/material.dart';
// intl = paket untuk format angka dan tanggal sesuai bahasa/negara.
import 'package:intl/intl.dart';

// app_theme.dart berisi daftar warna aplikasi (AppColors).
import '../theme/app_theme.dart';

// "final" = nilainya diisi sekali. Tanda "_" di depan nama = PRIVAT (hanya
// dipakai di file ini). NumberFormat.currency = pembuat format mata uang:
// locale 'id_ID' (titik sebagai pemisah ribuan), simbol 'Rp ', tanpa desimal.
final _rupiah = NumberFormat.currency(locale: 'id_ID', symbol: 'Rp ', decimalDigits: 0);

// Fungsi pendek memakai "=>" (arrow): artinya "hasilnya adalah ini".
// `num` = tipe angka umum (bisa int atau double).
/// 8500000 → "Rp 8.500.000"
String rupiah(num value) => _rupiah.format(value);

// Memendekkan angka besar untuk label grafik yang sempit.
/// 8500000 → "8,5 jt" (untuk label grafik yang sempit)
// "String shortRupiah(num value)" = fungsi menerima angka, mengembalikan teks.
String shortRupiah(num value) {
  // Fungsi kecil di dalam fungsi (`trim`): ubah angka jadi teks 1 desimal,
  // buang ".0" supaya "8.0" menjadi "8", lalu ganti titik jadi koma gaya
  // Indonesia ("8.5" jadi "8,5").
  String trim(double number) => number.toStringAsFixed(1).replaceAll('.0', '').replaceAll('.', ',');
  // 1e9 = 1.000.000.000 (miliar). "${...}" menyisipkan hasil hitungan ke dalam
  // teks. Kalau nilai >= 1 miliar, tampilkan dengan satuan "M".
  if (value >= 1e9) return '${trim(value / 1e9)} M';
  // Kalau >= 1 juta, pakai "jt". Kalau >= seribu, pakai "rb". Selain itu angka
  // biasa.
  if (value >= 1e6) return '${trim(value / 1e6)} jt';
  if (value >= 1e3) return '${trim(value / 1e3)} rb';
  return value.toStringAsFixed(0);
}

// Mengubah teks tanggal dari server ("2026-12-03") jadi tampilan "3 Des 2026".
// DateTime.parse = teks jadi objek tanggal; DateFormat = mengatur tampilan.
/// "2026-12-03" → "3 Des 2026"
String formatDate(String date) => DateFormat('d MMM yyyy', 'id_ID').format(DateTime.parse(date));

// Versi panjang dengan nama hari ("Rabu, 3 Des 2026").
/// DateTime → "Rabu, 3 Des 2026"
String formatDateLong(DateTime date) => DateFormat('EEEE, d MMM yyyy', 'id_ID').format(date);

// Kebalikannya: objek tanggal diubah jadi "2026-12-03", format yang diterima API.
/// DateTime → "2026-12-03" (format yang diterima API)
String toApiDate(DateTime date) => DateFormat('yyyy-MM-dd').format(date);

// Mengambil nama bulan singkat dari "tahun-bulan". '$yearMonth-01' menambahkan
// tanggal 1 supaya bisa di-parse jadi tanggal utuh.
/// "2026-06" → "Jun"
String monthLabel(String yearMonth) =>
    DateFormat('MMM', 'id_ID').format(DateTime.parse('$yearMonth-01'));

// "? :" (ternary) = singkatan if-else: kalau type 'trip' tampilkan 'Paket Trip',
// kalau tidak 'Pemandu'.
String listingTypeLabel(String type) => type == 'trip' ? 'Paket Trip' : 'Pemandu';

// StatusInfo = bungkus kecil berisi teks label dan warna untuk badge status.
/// Label + warna untuk badge status.
// "class" = cetakan objek.
class StatusInfo {
  // "final" = field hanya diisi sekali. Color = tipe warna dari Flutter.
  final String label;
  final Color color;
  // Konstruktor posisi: `this.label` dan `this.color` langsung disimpan ke
  // field. "const" = objek bisa dibuat sebagai konstanta (hemat memori).
  const StatusInfo(this.label, this.color);
}

// Menentukan label dan warna badge untuk status PESANAN.
StatusInfo bookingStatus(String status) {
  // "switch" ekspresi: cocokkan `status` ke tiap kasus, "=>" memberi hasilnya.
  // Tanda "_" di akhir = "selain semua di atas" (kasus cadangan).
  return switch (status) {
    'pending_payment' => const StatusInfo('Menunggu Pembayaran', AppColors.amber),
    'waiting_verification' => const StatusInfo('Menunggu Verifikasi', AppColors.sky),
    'confirmed' => const StatusInfo('Dikonfirmasi', AppColors.green),
    'completed' => const StatusInfo('Selesai', AppColors.white60),
    _ => const StatusInfo('Dibatalkan', AppColors.red),
  };
}

// Label dan warna badge untuk status LISTING.
StatusInfo listingStatus(String status) {
  return switch (status) {
    'active' => const StatusInfo('Aktif', AppColors.green),
    'inactive' => const StatusInfo('Nonaktif', AppColors.white60),
    _ => const StatusInfo('Ditangguhkan', AppColors.red),
  };
}

// Label dan warna badge untuk status VERIFIKASI seller.
StatusInfo verificationStatus(String status) {
  return switch (status) {
    'approved' => const StatusInfo('Terverifikasi', AppColors.green),
    'pending' => const StatusInfo('Menunggu Verifikasi', AppColors.amber),
    _ => const StatusInfo('Ditolak', AppColors.red),
  };
}

// Mengubah kode peran ('admin', 'seller', 'buyer') jadi teks tampilan.
String roleLabel(String role) {
  return switch (role) {
    'admin' => 'Admin',
    'seller' => 'Seller',
    _ => 'Buyer',
  };
}
