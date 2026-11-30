// ============================================================================
// payment_screen.dart  (folder screens/buyer/)
// ----------------------------------------------------------------------------
// FILE INI UNTUK APA?
// Halaman UPLOAD BUKTI TRANSFER. Buyer melihat rekening tujuan (milik seller)
// dan total yang harus dibayar, lalu mengunggah foto bukti transfer beserta
// nama dan bank pengirim.
//
// DIPAKAI OLEH: booking_detail_screen (tombol "Upload bukti transfer").
//
// ALUR GARIS BESAR:
// pilih foto -> isi nama & bank pengirim -> Kirim -> _submit(): validasi ->
// BookingService.uploadPayment -> sukses: halaman tertutup dengan hasil true.
// Setelah itu status pesanan jadi "Menunggu Verifikasi" (seller yang memeriksa).
// ============================================================================
// "import" = meminjam kode dari paket lain. material = widget siap pakai.
import 'package:flutter/material.dart';
// lucide_icons_flutter = ikon.
import 'package:lucide_icons_flutter/lucide_icons.dart';

// File buatan sendiri: model, API (PickedImage), service, tema, format rupiah,
// validator, tombol, kotak isian, widget umum, dialog, dan pemilih gambar.
import '../../models/booking.dart';
import '../../services/api_service.dart';
import '../../services/booking_service.dart';
import '../../theme/app_theme.dart';
import '../../utils/format.dart';
import '../../utils/validators.dart';
import '../../widgets/app_button.dart';
import '../../widgets/app_text_field.dart';
import '../../widgets/common.dart';
import '../../widgets/dialogs.dart';
import '../../widgets/image_picker_field.dart';

// "class" = cetakan. "extends StatefulWidget" = widget yang PUNYA state.
/// Buyer mengupload foto bukti transfer.
class PaymentScreen extends StatefulWidget {
  // "final" = diisi sekali. Booking = pesanan yang akan dibayar.
  final Booking booking;

  // Konstruktor: "const", `super.key`, "required" (wajib diisi).
  const PaymentScreen({super.key, required this.booking});

  // "@override" = menimpa fungsi bawaan induk.
  @override
  // createState = membuat objek State. "_" = privat.
  State<PaymentScreen> createState() => _PaymentScreenState();
}

// State = "otak" StatefulWidget.
class _PaymentScreenState extends State<PaymentScreen> {
  // GlobalKey<FormState> = "kunci" untuk menjalankan validasi Form dari luar.
  final _formKey = GlobalKey<FormState>();
  // TextEditingController = pengendali isi kotak teks. Satu untuk nama pengirim,
  // satu untuk bank pengirim.
  final _senderName = TextEditingController();
  final _senderBank = TextEditingController();
  // PickedImage? = foto bukti yang dipilih. Tanda "?" (null safety) = boleh
  // null (belum memilih).
  PickedImage? _proof;
  // String? = pesan error untuk foto, null kalau tidak ada.
  String? _proofError;
  // _loading = true saat sedang mengirim.
  bool _loading = false;

  // "@override" untuk dispose.
  @override
  // dispose = dijalankan SEKALI saat layar dibuang. Controller wajib dibersihkan.
  void dispose() {
    _senderName.dispose();
    _senderBank.dispose();
    // Panggil dispose milik induk.
    super.dispose();
  }

  // Fungsi privat saat tombol Kirim ditekan. "Future<void>" = butuh waktu.
  // "async" = boleh pakai "await".
  Future<void> _submit() async {
    // Jalankan validasi teks. Hasil true/false disimpan di formValid.
    final formValid = _formKey.currentState!.validate();
    // Foto tidak termasuk di Form, jadi dicek manual: kalau _proof null, simpan
    // pesan error; kalau ada, kosongkan. setState = gambar ulang layar supaya
    // pesan tampil. "? :" (ternary) = if-else singkat.
    setState(() => _proofError = _proof == null ? 'Foto bukti transfer wajib diupload' : null);
    // Kalau teks tidak valid ATAU foto kosong, hentikan. "||" = ATAU.
    if (!formValid || _proof == null) return;

    // Nyalakan loading.
    setState(() => _loading = true);
    // runWithToast = jalankan aksi API lalu tampilkan toast sukses/error. Hasil
    // `ok` true/false. "await" = tunggu.
    final ok = await runWithToast(
      context,
      // `() => ...` = fungsi kecil berisi aksi upload.
      () => BookingService.uploadPayment(
        widget.booking.id,
        // Isi data pengirim. `.trim()` = buang spasi di ujung.
        senderName: _senderName.text.trim(),
        senderBank: _senderBank.text.trim(),
        // `_proof!` = tanda "!" yakin tidak null (sudah dicek di atas).
        image: _proof!,
      ),
      successMessage: 'Bukti terkirim, menunggu verifikasi seller',
    );
    // `mounted` = apakah layar masih ada?
    if (!mounted) return;
    // Matikan loading.
    setState(() => _loading = false);
    // Kalau berhasil, tutup halaman dan kirim true ke halaman sebelumnya.
    if (ok) Navigator.pop(context, true);
  }

  // "@override" untuk build.
  @override
  // "build" = fungsi wajib widget: menyusun tampilan.
  Widget build(BuildContext context) {
    // Pendekkan penulisan: simpan booking dari widget induk di variabel lokal.
    final booking = widget.booking;

    // Scaffold = kerangka layar Material.
    return Scaffold(
      // AppBar = bar judul di atas.
      appBar: AppBar(title: const Text('Upload Bukti Transfer')),
      // Form = pembungkus yang bisa memvalidasi semua isian di dalamnya.
      body: Form(
        // Pasang _formKey.
        key: _formKey,
        // ListView = daftar vertikal yang bisa digulir.
        child: ListView(
          // padding = jarak kosong di sekeliling.
          padding: const EdgeInsets.all(AppSpace.gutter),
          children: [
            // NoticeBox = kotak pesan penting (common.dart): menampilkan rekening tujuan.
            NoticeBox(
              title: 'Transfer ke',
              icon: LucideIcons.landmark,
              // Dua teks berurutan digabung otomatis jadi satu. '\n' = pindah baris.
              // `??` = nilai cadangan kalau null (mis. '-' kalau nama bank kosong).
              message:
                  '${booking.bankName ?? '-'} ${booking.bankAccountNumber ?? ''}\n'
                  'a.n. ${booking.bankAccountName ?? booking.sellerName}',
            ),
            const SizedBox(height: AppSpace.lg),
            // InfoRow = baris "label ... nilai". `emphasize: true` = nilai ditebalkan.
            InfoRow('Total yang harus dibayar', rupiah(booking.totalPrice), emphasize: true),
            const SizedBox(height: AppSpace.xl),
            // ImagePickerField = kotak pilih foto + pratinjau.
            ImagePickerField(
              label: 'Foto bukti transfer',
              // picked = foto terpilih. errorText = pesan error di bawahnya.
              picked: _proof,
              errorText: _proofError,
              // Perbandingan lebar : tinggi 3/4 (bentuk tegak, cocok untuk struk).
              aspectRatio: 3 / 4,
              // onPicked = dipanggil saat foto terpilih. `(image) => setState(() {...})` =
              // simpan foto dan hapus pesan error.
              onPicked: (image) => setState(() {
                _proof = image;
                _proofError = null;
              }),
            ),
            const SizedBox(height: AppSpace.lg),
            // AppTextField = kotak isian bergaya seragam. validator = pemeriksa isian.
            AppTextField(
              label: 'Nama pengirim',
              controller: _senderName,
              icon: LucideIcons.user,
              hint: 'Sesuai nama di rekening',
              validator: Validators.minLength('Nama pengirim', 3),
            ),
            const SizedBox(height: AppSpace.lg),
            AppTextField(
              label: 'Bank pengirim',
              controller: _senderBank,
              icon: LucideIcons.landmark,
              hint: 'Misalnya BCA, BRI, Mandiri',
              validator: Validators.minLength('Bank pengirim', 2),
            ),
            const SizedBox(height: AppSpace.xl),
            // AppButton = tombol standar. onPressed: _submit dititipkan tanpa kurung.
            AppButton(
              label: 'Kirim bukti transfer',
              onPressed: _submit,
              loading: _loading,
              expand: true,
            ),
          ],
        ),
      ),
    );
  }
}
