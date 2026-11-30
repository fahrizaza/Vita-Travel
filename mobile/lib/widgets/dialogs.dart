// ============================================================================
// dialogs.dart  (folder widgets/)
// ----------------------------------------------------------------------------
// FILE INI UNTUK APA?
// Kumpulan FUNGSI (bukan widget) untuk memunculkan pesan dan kotak dialog:
// 1. showToast      = pesan singkat di bawah layar (hijau sukses, merah gagal).
// 2. runWithToast   = menjalankan aksi ke API lalu otomatis tampilkan toast
//                     sukses atau pesan error dari server.
// 3. confirmDialog  = dialog "Ya / Batal" (misal konfirmasi logout atau hapus).
// 4. textInputDialog = dialog berisi satu kotak teks (misal alasan penolakan).
//
// DIPAKAI OLEH: hampir semua layar yang melakukan aksi (login, simpan, hapus,
// verifikasi, dll).
//
// ALUR: layar memanggil fungsi ini -> dialog/toast muncul -> hasilnya
// (true/false atau teks) dikembalikan ke layar.
// ============================================================================
// "import" = meminjam kode dari paket lain. material berisi dialog, SnackBar,
// dan widget lain.
import 'package:flutter/material.dart';
// lucide_icons_flutter = kumpulan ikon.
import 'package:lucide_icons_flutter/lucide_icons.dart';

// api_service.dart kita butuh untuk menangkap ApiException (error dari API).
import '../services/api_service.dart';
import '../theme/app_theme.dart';

// "void" = fungsi ini tidak mengembalikan nilai. "BuildContext context" =
// "posisi" layar saat ini di pohon widget; Flutter butuh ini untuk tahu di
// mana pesan harus ditampilkan.
// `{bool error = false}` = parameter bernama opsional dengan nilai bawaan false.
/// Pesan singkat di bawah layar (hijau = berhasil, merah = gagal).
void showToast(BuildContext context, String message, {bool error = false}) {
  // ScaffoldMessenger = pengelola pesan di bawah layar. `..` (cascade) =
  // memanggil beberapa fungsi berturut-turut pada objek yang sama.
  ScaffoldMessenger.of(context)
    // Sembunyikan pesan lama dulu supaya tidak menumpuk.
    ..hideCurrentSnackBar()
    // showSnackBar = tampilkan pesan baru. SnackBar = pesan singkat di bawah layar
    // (di sini kita sebut "toast").
    ..showSnackBar(
      SnackBar(
        // content = isi pesan: ikon + teks, disusun mendatar dengan Row.
        content: Row(
          children: [
            // Ikon sesuai kondisi. "? :" (ternary) = singkatan if-else: kalau error ikon
            // peringatan merah, kalau tidak ikon centang hijau.
            Icon(
              error ? LucideIcons.circleAlert : LucideIcons.circleCheck,
              size: 20,
              color: error ? AppColors.red : AppColors.green,
            ),
            // Jarak kosong kecil antara ikon dan teks.
            const SizedBox(width: AppSpace.md),
            // Expanded = teks memakai semua ruang sisa dan turun baris kalau panjang.
            Expanded(child: Text(message, style: AppText.body)),
          ],
        ),
      ),
    );
}

// runWithToast membungkus pola yang sering dipakai: jalankan aksi API, kalau
// sukses tampilkan pesan hijau, kalau gagal tampilkan pesan error merah.
// "Future<bool>" = hasilnya (true/false) datang nanti. "async" = boleh pakai
// "await".
/// Menjalankan aksi ke API lalu menampilkan toast berhasil / pesan error dari server.
/// Mengembalikan true jika berhasil.
Future<bool> runWithToast(
  BuildContext context,
  // `Future<void> Function() action` = parameter berupa FUNGSI yang akan
  // dijalankan (aksi API). `String? successMessage` = pesan sukses opsional
  // ("?" = boleh null).
  Future<void> Function() action, {
  String? successMessage,
}) async {
  // try/on = coba jalankan kode di dalam; kalau muncul ApiException, lompat ke
  // blok "on" di bawah.
  try {
    // "await" = tunggu aksi selesai dulu.
    await action();
    // `context.mounted` = apakah layar ini masih ada? (Setelah menunggu, pengguna
    // bisa saja sudah pindah halaman.) Hanya tampilkan toast kalau masih ada dan
    // ada pesan sukses. "&&" = DAN.
    if (context.mounted && successMessage != null) showToast(context, successMessage);
    // Kembalikan true = berhasil.
    return true;
  // "on ApiException catch (error)" = tangkap error dari API dan namai `error`.
  } on ApiException catch (error) {
    // Tampilkan pesan error dari server dalam toast merah.
    if (context.mounted) showToast(context, error.message, error: true);
    // Kembalikan false = gagal.
    return false;
  }
}

// confirmDialog = tampilkan kotak konfirmasi dan tunggu jawaban pengguna.
/// Dialog konfirmasi "Ya / Batal". Mengembalikan true jika user memilih ya.
Future<bool> confirmDialog(
  // `{ ... }` = parameter bernama. "required" = WAJIB diisi. confirmLabel,
  // danger punya nilai bawaan. `danger: true` membuat tombol konfirmasi merah.
  BuildContext context, {
  required String title,
  required String message,
  String confirmLabel = 'Ya',
  bool danger = false,
}) async {
  // showDialog = menampilkan dialog di atas layar. `<bool>` = tipe hasil yang
  // dikembalikan dialog saat ditutup. "await" = tunggu pengguna memilih.
  final result = await showDialog<bool>(
    context: context,
    // builder = fungsi yang membangun isi dialog. AlertDialog = dialog standar
    // dengan judul, isi, dan tombol aksi (actions).
    builder: (context) => AlertDialog(
      title: Text(title),
      content: Text(message),
      // actions = daftar tombol di bagian bawah dialog.
      actions: [
        // TextButton "Batal".
        TextButton(
          // `Navigator.pop(context, false)` = tutup dialog dan kirim hasil false
          // kepada pemanggil.
          onPressed: () => Navigator.pop(context, false),
          style: TextButton.styleFrom(foregroundColor: AppColors.white60),
          child: const Text('Batal'),
        ),
        // FilledButton "Ya" (konfirmasi).
        FilledButton(
          // Tutup dialog dengan hasil true.
          onPressed: () => Navigator.pop(context, true),
          // Kalau `danger` true, gunakan warna merah; kalau tidak, pakai null (gaya
          // bawaan dari tema).
          style: danger
              ? FilledButton.styleFrom(
                  backgroundColor: AppColors.red,
                  foregroundColor: AppColors.canvas,
                )
              : null,
          child: Text(confirmLabel),
        ),
      ],
    ),
  );
  // `result ?? false` = kalau pengguna menutup dialog tanpa memilih (result
  // null), anggap false.
  return result ?? false;
}

// textInputDialog = dialog berisi satu kotak teks. Hasilnya teks yang diisi
// (String?), atau null kalau dibatalkan.
/// Dialog berisi kolom teks (misalnya alasan penolakan). Mengembalikan null jika dibatalkan.
Future<String?> textInputDialog(
  BuildContext context, {
  required String title,
  required String label,
  String confirmLabel = 'Kirim',
  String initialValue = '',
  // `bool required = true` = parameter bernama yang kebetulan bernama
  // "required": menandakan apakah isian wajib diisi.
  bool required = true,
  bool danger = false,
}) {
  // TextEditingController = pengendali isi kotak teks. `text: initialValue` =
  // isi awal.
  final controller = TextEditingController(text: initialValue);
  // GlobalKey<FormState> = "kunci" untuk mengakses Form dari luar, supaya kita
  // bisa menjalankan validasi.
  final formKey = GlobalKey<FormState>();

  // showDialog<String> = tampilkan dialog yang akan mengembalikan teks.
  return showDialog<String>(
    context: context,
    builder: (context) => AlertDialog(
      title: Text(title),
      // Form = pembungkus yang bisa memvalidasi semua isian di dalamnya.
      content: Form(
        // Pasang kunci ke Form.
        key: formKey,
        // TextFormField = kotak isian teks yang ikut divalidasi Form.
        child: TextFormField(
          controller: controller,
          // autofocus = langsung aktif (muncul keyboard) saat dialog terbuka.
          autofocus: true,
          // Boleh sampai 3 baris, mulai dari 1 baris.
          maxLines: 3,
          minLines: 1,
          style: AppText.body,
          // hintText = teks petunjuk di dalam kotak.
          decoration: InputDecoration(hintText: label),
          // validator = pemeriksa isian. Kalau wajib dan kosong, kembalikan pesan error;
          // kalau benar, kembalikan null.
          validator: (value) =>
              required && (value == null || value.trim().isEmpty) ? '$label wajib diisi' : null,
        ),
      ),
      // Tombol-tombol di bagian bawah dialog.
      actions: [
        TextButton(
          // Batal: tutup dialog tanpa hasil (null).
          onPressed: () => Navigator.pop(context),
          style: TextButton.styleFrom(foregroundColor: AppColors.white60),
          child: const Text('Batal'),
        ),
        // Tombol kirim.
        FilledButton(
          // `() { ... }` = fungsi dengan beberapa baris.
          onPressed: () {
            // `formKey.currentState!.validate()` = jalankan validasi; "!" = saya yakin
            // tidak null. Kalau lolos, tutup dialog dan kirim teks yang sudah dirapikan
            // (`trim()` = buang spasi di ujung).
            if (formKey.currentState!.validate()) Navigator.pop(context, controller.text.trim());
          },
          style: danger
              ? FilledButton.styleFrom(
                  backgroundColor: AppColors.red,
                  foregroundColor: AppColors.canvas,
                )
              : null,
          child: Text(confirmLabel),
        ),
      ],
    ),
  );
}
