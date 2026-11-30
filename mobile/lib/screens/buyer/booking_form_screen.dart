// ============================================================================
// booking_form_screen.dart  (folder screens/buyer/)
// ----------------------------------------------------------------------------
// FILE INI UNTUK APA?
// Formulir PEMESANAN untuk buyer. Isinya berbeda menurut jenis listing:
// - Trip   : tanggal sudah ditentukan seller, buyer hanya memilih jumlah peserta.
// - Pemandu: buyer memilih tanggal mulai, jumlah hari, dan jumlah orang.
// Total harga dihitung otomatis dan tampil di tombol.
//
// DIPAKAI OLEH: listing_detail_screen (tombol "Pesan").
//
// ALUR GARIS BESAR:
// atur peserta/tanggal -> total harga ikut berubah -> tombol "Buat pesanan" ->
// _submit(): BookingService.createBooking -> sukses: pindah ke
// BookingDetailScreen untuk membayar.
// ============================================================================
// "import" = meminjam kode dari paket lain. material = widget siap pakai.
import 'package:flutter/material.dart';
// lucide_icons_flutter = ikon.
import 'package:lucide_icons_flutter/lucide_icons.dart';

// File buatan sendiri: model Listing, API (ApiException), service pesanan,
// tema, format, tombol, kotak isian, widget umum, dialog, dan layar detail
// pesanan.
import '../../models/listing.dart';
import '../../services/api_service.dart';
import '../../services/booking_service.dart';
import '../../theme/app_theme.dart';
import '../../utils/format.dart';
import '../../widgets/app_button.dart';
import '../../widgets/app_text_field.dart';
import '../../widgets/common.dart';
import '../../widgets/dialogs.dart';
import '../shared/booking_detail_screen.dart';

// "class" = cetakan. "extends StatefulWidget" = widget yang PUNYA state (data
// berubah: jumlah peserta, tanggal, status loading).
/// Form pemesanan. Trip: tanggal sudah ditentukan seller. Pemandu: buyer memilih tanggal & jumlah hari.
class BookingFormScreen extends StatefulWidget {
  // "final" = diisi sekali. Listing = paket yang akan dipesan.
  final Listing listing;

  // Konstruktor: "const", `super.key`, "required" (wajib diisi).
  const BookingFormScreen({super.key, required this.listing});

  // "@override" = menimpa fungsi bawaan induk.
  @override
  // createState = membuat objek State. "_" = privat.
  State<BookingFormScreen> createState() => _BookingFormScreenState();
}

// State = "otak" StatefulWidget: menyimpan data berubah dan logikanya.
class _BookingFormScreenState extends State<BookingFormScreen> {
  // TextEditingController = pengendali isi kotak teks catatan.
  final _note = TextEditingController();
  // _participants = jumlah peserta (mulai 1). "int" = bilangan bulat.
  int _participants = 1;
  // _days = jumlah hari (khusus pemandu).
  int _days = 1;
  // DateTime? = tanggal yang dipilih. "?" (null safety) = boleh null (belum
  // memilih).
  DateTime? _date;
  // _loading = true saat sedang mengirim pesanan.
  bool _loading = false;

  // "get" = getter: properti yang dihitung. Jalan pintas: `listing` mengambil
  // `widget.listing` (data dari widget induk).
  Listing get listing => widget.listing;

  // (Komentar asli di bawah menjelaskan batas peserta.)
  /// Batas peserta: sisa kursi (trip) atau ukuran grup maksimal (pemandu).
  // Batas peserta. "? :" (ternary) = if-else singkat: kalau trip pakai sisa
  // kursi, kalau pemandu pakai ukuran grup maksimal.
  int get _maxParticipants => listing.isTrip ? listing.remainingQuota : listing.quota;

  // Total harga: trip = harga x jumlah peserta, pemandu = harga x jumlah hari.
  // "double" = bilangan desimal.
  double get _total => listing.isTrip ? listing.price * _participants : listing.price * _days;

  // "@override" untuk dispose.
  @override
  // dispose = dijalankan SEKALI saat layar dibuang. Controller wajib dibersihkan.
  void dispose() {
    _note.dispose();
    // Panggil dispose milik induk.
    super.dispose();
  }

  // Fungsi privat untuk membuka kalender pilih tanggal. "Future<void>" = butuh
  // waktu. "async" = boleh pakai "await".
  Future<void> _pickDate() async {
    // DateTime.now() = tanggal & jam sekarang.
    final today = DateTime.now();
    // showDatePicker = dialog kalender bawaan. "await" = tunggu pengguna memilih.
    // Hasilnya tanggal terpilih, atau null kalau dibatalkan.
    final picked = await showDatePicker(
      context: context,
      // initialDate = tanggal awal yang disorot: tanggal yang sudah dipilih, atau
      // besok. `??` = nilai cadangan kalau kiri null. `today.add(Duration(days: 1))`
      // = tambah 1 hari.
      initialDate: _date ?? today.add(const Duration(days: 1)),
      // firstDate = tanggal paling awal yang boleh dipilih (hari ini).
      firstDate: today,
      // lastDate = tanggal terakhir yang boleh dipilih (setahun ke depan).
      lastDate: today.add(const Duration(days: 365)),
      helpText: 'Pilih tanggal mulai',
    );
    // Kalau memilih tanggal (tidak null), simpan lewat setState (gambar ulang layar).
    if (picked != null) setState(() => _date = picked);
  }

  // Fungsi privat saat tombol "Buat pesanan" ditekan.
  Future<void> _submit() async {
    // Untuk pemandu (`!listing.isTrip`), tanggal wajib. "&&" = DAN.
    if (!listing.isTrip && _date == null) {
      showToast(context, 'Pilih tanggal layanan terlebih dahulu', error: true);
      return;
    }
    // Nyalakan loading.
    setState(() => _loading = true);
    // try = coba jalankan; error API ditangkap di bawah.
    try {
      // Kirim pesanan ke server lewat BookingService. `await` = tunggu. Hasilnya
      // objek Booking.
      final booking = await BookingService.createBooking(
        listingId: listing.id,
        participants: _participants,
        // Trip tidak butuh tanggal (null); pemandu pakai tanggal terpilih. `_date!` =
        // tanda "!" yakin tidak null. toApiDate = ubah ke format yang diterima API.
        serviceDate: listing.isTrip ? null : toApiDate(_date!),
        days: listing.isTrip ? null : _days,
        // Catatan kosong dikirim sebagai null.
        note: _note.text.trim().isEmpty ? null : _note.text.trim(),
      );
      // `mounted` = apakah layar masih ada? Kalau tidak, hentikan.
      if (!mounted) return;
      // Toast sukses.
      showToast(context, 'Pesanan dibuat, silakan lakukan pembayaran');
      // pushReplacement = ganti halaman ini dengan halaman baru, sehingga tombol
      // back tidak kembali ke formulir.
      Navigator.pushReplacement(
        context,
        // MaterialPageRoute = jalur pindah halaman; builder membuka detail pesanan
        // yang baru dibuat.
        MaterialPageRoute(builder: (context) => BookingDetailScreen(bookingId: booking.id)),
      );
    // "on ApiException catch (error)" = tangkap error dari API dan namai `error`.
    } on ApiException catch (error) {
      if (mounted) {
        // Tampilkan error, lalu matikan loading supaya pengguna bisa mencoba lagi.
        showToast(context, error.message, error: true);
        setState(() => _loading = false);
      }
    }
  }

  // "@override" untuk build.
  @override
  // "build" = fungsi wajib widget: menyusun tampilan. Dipanggil ulang tiap
  // setState (total harga jadi ikut berubah).
  Widget build(BuildContext context) {
    // Scaffold = kerangka layar Material.
    return Scaffold(
      // AppBar = bar judul di atas.
      appBar: AppBar(title: const Text('Pesan')),
      // ListView = daftar vertikal yang bisa digulir.
      body: ListView(
        // padding = jarak kosong di sekeliling.
        padding: const EdgeInsets.all(AppSpace.gutter),
        children: [
          // Teks jenis listing, kapital (`toUpperCase`).
          Text(listingTypeLabel(listing.type).toUpperCase(), style: AppText.eyebrow),
          // SizedBox = kotak kosong sebagai jarak.
          const SizedBox(height: AppSpace.xs),
          // Judul listing.
          Text(listing.title, style: AppText.h2),
          const SizedBox(height: AppSpace.xs),
          // Penyedia dan destinasi. '${...}' = menyisipkan nilai ke teks.
          Text('${listing.sellerName} · ${listing.destinationName}', style: AppText.bodySm),
          const SizedBox(height: AppSpace.xxl),
          // "if ... else" di dalam daftar (collection-if/else): bagian untuk TRIP dan
          // bagian untuk PEMANDU. `...` ("spread") = tuang isi daftar kecil ke daftar
          // besar.
          if (listing.isTrip) ...[
            // InfoRow = baris "label ... nilai". `startDate!` = "!" yakin tidak null.
            InfoRow('Tanggal berangkat', formatDate(listing.startDate!)),
            InfoRow('Durasi', '${listing.durationDays} hari'),
            InfoRow('Sisa kursi', '${listing.remainingQuota} orang'),
          // Cabang PEMANDU: tombol pilih tanggal dan pengatur jumlah hari.
          ] else ...[
            Text('Tanggal mulai', style: AppText.label.copyWith(color: AppColors.white60)),
            const SizedBox(height: AppSpace.sm),
            // OutlinedButton.icon = tombol bergaris tepi dengan ikon. onPressed: _pickDate
            // (dititipkan, tanpa kurung).
            OutlinedButton.icon(
              onPressed: _pickDate,
              icon: const Icon(LucideIcons.calendar, size: 18),
              // Teks tombol: "Pilih tanggal" kalau belum memilih, kalau sudah tampilkan
              // tanggalnya (formatDateLong).
              label: Text(_date == null ? 'Pilih tanggal' : formatDateLong(_date!)),
              style: OutlinedButton.styleFrom(alignment: Alignment.centerLeft),
            ),
            const SizedBox(height: AppSpace.lg),
            // _Stepper = pengatur jumlah (tombol - angka +) yang dibuat di bawah file ini.
            _Stepper(
              label: 'Jumlah hari',
              value: _days,
              min: 1,
              max: 30,
              // onChanged: saat angka berubah, simpan lewat setState.
              onChanged: (value) => setState(() => _days = value),
            ),
          ],
          const SizedBox(height: AppSpace.lg),
          // Pengatur jumlah peserta untuk semua jenis listing. min 1, max sesuai batas.
          _Stepper(
            label: listing.isTrip ? 'Jumlah peserta' : 'Jumlah orang (maks. ${listing.quota})',
            value: _participants,
            min: 1,
            max: _maxParticipants,
            onChanged: (value) => setState(() => _participants = value),
          ),
          const SizedBox(height: AppSpace.lg),
          // AppTextField = kotak isian bergaya seragam (catatan opsional, sampai 3 baris).
          AppTextField(
            label: 'Catatan untuk penyedia (opsional)',
            controller: _note,
            hint: 'Misalnya: alergi makanan, titik jemput',
            maxLines: 3,
          ),
          const SizedBox(height: AppSpace.xl),
          // InfoRow rincian hitungan: "harga x jumlah = total", ditebalkan (emphasize).
          InfoRow(
            listing.isTrip
                ? '${rupiah(listing.price)} × $_participants orang'
                : '${rupiah(listing.price)} × $_days hari',
            rupiah(_total),
            emphasize: true,
          ),
          const SizedBox(height: AppSpace.md),
          Text(
            'Setelah memesan, transfer ke rekening penyedia lalu upload bukti transfer.',
            style: AppText.bodySm,
          ),
          const SizedBox(height: AppSpace.xl),
          // Tombol buat pesanan. Teksnya menampilkan total harga. loading = spinner.
          AppButton(
            label: 'Buat pesanan · ${rupiah(_total)}',
            onPressed: _submit,
            loading: _loading,
            expand: true,
          ),
        ],
      ),
    );
  }
}

// _Stepper = pengatur jumlah: tombol minus, angka, tombol plus. "StatelessWidget"
// = widget tanpa state: angkanya disimpan oleh layar pemanggil.
/// Tombol − angka + untuk memilih jumlah.
class _Stepper extends StatelessWidget {
  // "final" = diisi sekali. Bahan: label, nilai sekarang, batas min/max, dan
  // onChanged (ValueChanged<int> = fungsi yang menerima angka baru).
  final String label;
  final int value;
  final int min;
  final int max;
  final ValueChanged<int> onChanged;

  // Konstruktor privat dengan "required".
  const _Stepper({
    required this.label,
    required this.value,
    required this.min,
    required this.max,
    required this.onChanged,
  });

  // "@override" + build = menyusun tampilan pengatur.
  @override
  Widget build(BuildContext context) {
    // Row = menyusun widget MENDATAR: label, tombol minus, angka, tombol plus.
    return Row(
      children: [
        // Expanded = label memakai ruang sisa.
        Expanded(child: Text(label, style: AppText.body)),
        // IconButton.outlined = tombol ikon bergaris tepi.
        IconButton.outlined(
          tooltip: 'Kurangi',
          // Tombol aktif hanya kalau value > min; kalau tidak, `null` = tombol mati
          // (abu). `() => onChanged(value - 1)` = fungsi kecil yang mengirim angka baru.
          onPressed: value > min ? () => onChanged(value - 1) : null,
          icon: const Icon(LucideIcons.minus, size: 18),
          style: IconButton.styleFrom(
            shape: const RoundedRectangleBorder(borderRadius: AppRadius.small),
            side: const BorderSide(color: AppColors.white20),
          ),
        ),
        // SizedBox lebar 48 untuk menaruh angka di tengah.
        SizedBox(
          width: 48,
          // '$value' = ubah angka jadi teks.
          child: Text('$value', textAlign: TextAlign.center, style: AppText.price),
        ),
        IconButton.outlined(
          tooltip: 'Tambah',
          // Tombol plus: aktif hanya kalau value < max.
          onPressed: value < max ? () => onChanged(value + 1) : null,
          icon: const Icon(LucideIcons.plus, size: 18),
          style: IconButton.styleFrom(
            shape: const RoundedRectangleBorder(borderRadius: AppRadius.small),
            side: const BorderSide(color: AppColors.white20),
          ),
        ),
      ],
    );
  }
}
