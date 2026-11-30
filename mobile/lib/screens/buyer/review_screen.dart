// ============================================================================
// review_screen.dart  (folder screens/buyer/)
// ----------------------------------------------------------------------------
// FILE INI UNTUK APA?
// Halaman BERI ULASAN: buyer memilih rating bintang (1 sampai 5) dan boleh
// menulis komentar setelah pesanan selesai.
//
// DIPAKAI OLEH: booking_detail_screen (tombol "Beri ulasan").
//
// ALUR GARIS BESAR:
// pilih bintang -> (opsional) tulis komentar -> tombol Kirim -> _submit():
// kirim ke server lewat BookingService.createReview -> kalau sukses,
// halaman ditutup dengan hasil true.
// ============================================================================
// "import" = meminjam kode dari paket lain. material = widget siap pakai.
import 'package:flutter/material.dart';
// lucide_icons_flutter = ikon (bintang).
import 'package:lucide_icons_flutter/lucide_icons.dart';

// File buatan sendiri: model Booking, service, tema, tombol, kotak isian,
// dan dialog (toast).
import '../../models/booking.dart';
import '../../services/booking_service.dart';
import '../../theme/app_theme.dart';
import '../../widgets/app_button.dart';
import '../../widgets/app_text_field.dart';
import '../../widgets/dialogs.dart';

// "class" = cetakan. "extends StatefulWidget" = widget yang PUNYA state (data
// berubah: jumlah bintang dan status loading).
/// Buyer memberi rating & ulasan setelah pesanan selesai.
class ReviewScreen extends StatefulWidget {
  // "final" = diisi sekali. Booking = data pesanan yang akan diulas.
  final Booking booking;

  // Konstruktor: "const", `super.key`, "required" (wajib diisi).
  const ReviewScreen({super.key, required this.booking});

  // "@override" = menimpa fungsi bawaan induk.
  @override
  // createState = membuat objek State. "_" = privat.
  State<ReviewScreen> createState() => _ReviewScreenState();
}

// State = "otak" StatefulWidget: menyimpan data berubah dan logikanya.
class _ReviewScreenState extends State<ReviewScreen> {
  // TextEditingController = pengendali isi kotak teks (baca lewat `.text`).
  final _comment = TextEditingController();
  // _rating = jumlah bintang terpilih (0 = belum memilih). "int" = bilangan bulat.
  int _rating = 0;
  // _loading = true saat sedang mengirim.
  bool _loading = false;

  // "static const" = daftar tetap milik class: teks untuk tiap tingkat bintang.
  // Indeks 0 kosong, indeks 1 'Buruk', ..., indeks 5 'Luar biasa'.
  static const _ratingLabels = ['', 'Buruk', 'Kurang', 'Cukup', 'Bagus', 'Luar biasa'];

  // "@override" untuk dispose.
  @override
  // dispose = dijalankan SEKALI saat layar dibuang. Controller wajib dibersihkan.
  void dispose() {
    _comment.dispose();
    // Panggil dispose milik induk.
    super.dispose();
  }

  // Fungsi privat yang dijalankan saat tombol Kirim ditekan. "Future<void>" =
  // butuh waktu. "async" = boleh pakai "await".
  Future<void> _submit() async {
    // Kalau belum memilih bintang, tampilkan toast error lalu hentikan ("return").
    if (_rating == 0) {
      showToast(context, 'Pilih jumlah bintang terlebih dahulu', error: true);
      return;
    }
    // setState = "data berubah, gambar ulang layar": nyalakan loading.
    setState(() => _loading = true);
    // runWithToast (dialogs.dart) = jalankan aksi API lalu otomatis tampilkan toast
    // sukses/error. Hasilnya `ok` (true/false). "await" = tunggu selesai.
    final ok = await runWithToast(
      // context = posisi layar di pohon widget.
      context,
      // `() => BookingService.createReview(...)` = fungsi kecil yang berisi aksi
      // API-nya. `widget.booking.id` = id pesanan dari widget induk.
      () => BookingService.createReview(
        widget.booking.id,
        rating: _rating,
        // Komentar kosong dikirim sebagai null. "? :" (ternary) = if-else singkat.
        // `.trim()` = buang spasi di ujung.
        comment: _comment.text.trim().isEmpty ? null : _comment.text.trim(),
      ),
      // Pesan yang tampil kalau berhasil.
      successMessage: 'Terima kasih atas ulasan Anda',
    );
    // `mounted` = apakah layar masih ada? Kalau tidak, hentikan.
    if (!mounted) return;
    // Matikan loading.
    setState(() => _loading = false);
    // Kalau berhasil, tutup halaman ini dan kirim hasil true ke halaman sebelumnya
    // (Navigator.pop).
    if (ok) Navigator.pop(context, true);
  }

  // "@override" untuk build.
  @override
  // "build" = fungsi wajib widget: menyusun tampilan.
  Widget build(BuildContext context) {
    // Scaffold = kerangka layar Material.
    return Scaffold(
      // AppBar = bar judul di atas.
      appBar: AppBar(title: const Text('Beri Ulasan')),
      // ListView = daftar vertikal yang bisa digulir.
      body: ListView(
        // padding = jarak kosong di sekeliling isi.
        padding: const EdgeInsets.all(AppSpace.gutter),
        children: [
          // Judul listing yang diulas.
          Text(widget.booking.listingTitle, style: AppText.h3),
          // SizedBox = kotak kosong sebagai jarak.
          const SizedBox(height: AppSpace.xs),
          Text('Bagaimana pengalaman Anda?', style: AppText.bodySm),
          const SizedBox(height: AppSpace.xl),
          // Row = menyusun widget MENDATAR: lima tombol bintang berderet.
          Row(
            children: [
              // "for" di dalam daftar (collection-for) = ulangi 5 kali (star = 1 sampai 5).
              for (var star = 1; star <= 5; star++)
                // IconButton = tombol berbentuk ikon. tooltip = teks bantuan.
                IconButton(
                  tooltip: '$star bintang',
                  // iconSize = ukuran ikon.
                  iconSize: 36,
                  // Saat disentuh: setState mengubah _rating menjadi nomor bintang ini.
                  onPressed: () => setState(() => _rating = star),
                  // Icon bintang. Oranye kalau nomornya <= _rating (bintang terisi), abu kalau
                  // belum.
                  icon: Icon(
                    LucideIcons.star,
                    color: star <= _rating ? AppColors.accent : AppColors.white20,
                  ),
                ),
            ],
          ),
          // Teks keterangan bintang terpilih (misalnya "Bagus"), diambil dari
          // _ratingLabels[_rating].
          Text(_ratingLabels[_rating], style: AppText.label.copyWith(color: AppColors.accent)),
          const SizedBox(height: AppSpace.xl),
          // AppTextField = kotak isian bergaya seragam. maxLines: 4 = sampai 4 baris.
          AppTextField(
            label: 'Ceritakan pengalaman Anda (opsional)',
            controller: _comment,
            maxLines: 4,
          ),
          const SizedBox(height: AppSpace.xl),
          // AppButton = tombol standar. onPressed: _submit (dititipkan, tanpa kurung).
          // loading = spinner. expand = selebar penuh.
          AppButton(label: 'Kirim ulasan', onPressed: _submit, loading: _loading, expand: true),
        ],
      ),
    );
  }
}
