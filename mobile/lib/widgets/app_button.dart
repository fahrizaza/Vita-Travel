// ============================================================================
// app_button.dart  (folder widgets/)
// ----------------------------------------------------------------------------
// FILE INI UNTUK APA?
// Tombol standar aplikasi, dipakai di hampir semua layar supaya tampilannya
// seragam. Ada 4 jenis (ButtonVariant): primary (oranye), secondary (garis
// tepi), ghost (hanya teks), dan danger (merah, untuk aksi berbahaya seperti
// hapus). Tombol juga bisa menampilkan ikon, memperlebar diri penuh, dan
// menampilkan indikator berputar (loading) sambil mencegah klik ganda.
//
// DIPAKAI OLEH: login_screen, register_screen, booking_form_screen,
// payment_screen, dialogs, dan banyak layar lain.
//
// ALUR: layar membuat AppButton(label: ..., onPressed: ...) -> build() memilih
// jenis tombol Flutter yang sesuai (FilledButton, OutlinedButton, TextButton)
// -> tombol tampil.
// ============================================================================
// "import" = meminjam kode dari paket lain. material = widget siap pakai.
import 'package:flutter/material.dart';

// Import file tema kita sendiri (warna, jarak, dll).
import '../theme/app_theme.dart';

// "enum" = daftar pilihan tetap. ButtonVariant hanya boleh bernilai salah satu
// dari empat jenis ini. Jauh lebih aman daripada memakai teks biasa.
enum ButtonVariant { primary, secondary, ghost, danger }

// "class" = cetakan. "extends" = mewarisi. "StatelessWidget" = widget TANPA
// state: tampilannya hanya ditentukan oleh data yang diberikan kepadanya dan
// tidak berubah sendiri. Cocok untuk tombol yang sederhana.
// Ingat: Widget itu seperti balok LEGO yang disusun jadi layar.
/// Tombol standar app. `loading: true` menampilkan spinner dan mencegah klik ganda.
class AppButton extends StatelessWidget {
  // "final" = diisi sekali saat widget dibuat. Field-field ini adalah "bahan"
  // yang diberikan pemanggil saat membuat tombol.
  // label = tulisan di tombol.
  final String label;
  // VoidCallback = fungsi tanpa parameter dan tanpa hasil (aksi saat tombol
  // ditekan). Tanda "?" (null safety) = boleh null. Kalau null, tombol otomatis
  // tampak nonaktif.
  final VoidCallback? onPressed;
  // variant = jenis tombol (lihat enum di atas).
  final ButtonVariant variant;
  // IconData? = ikon opsional (boleh null) di kiri tulisan.
  final IconData? icon;
  // loading = apakah sedang memproses (tampilkan spinner dan blokir klik).
  final bool loading;
  // expand = apakah tombol dilebarkan memenuhi lebar yang tersedia.
  final bool expand;

  // Konstruktor. "const" = widget bisa dibuat sebagai konstanta (hemat). `super.key`
  // = meneruskan "key" (penanda unik widget) ke induk. "required" = parameter
  // WAJIB diisi. `this.variant = ButtonVariant.primary` = langsung simpan ke
  // field, dengan NILAI BAWAAN primary kalau tidak diisi.
  const AppButton({
    super.key,
    required this.label,
    required this.onPressed,
    this.variant = ButtonVariant.primary,
    this.icon,
    this.loading = false,
    this.expand = false,
  });

  // "@override" = menimpa fungsi bawaan kelas induk.
  @override
  // "build" = fungsi wajib di setiap widget: menyusun tampilan dan mengembalikan
  // Widget. "context" = posisi widget ini di pohon widget (dipakai mengakses
  // tema, navigasi, dll).
  Widget build(BuildContext context) {
    // "switch" ekspresi: pilih warna teks/ikon sesuai jenis tombol. "=>" = hasil
    // untuk tiap kasus.
    final foreground = switch (variant) {
      ButtonVariant.primary => AppColors.onAccent,
      ButtonVariant.danger => AppColors.red,
      ButtonVariant.ghost => AppColors.accent,
      ButtonVariant.secondary => AppColors.white,
    };

    // Isi tombol (apa yang tampak di dalam tombol). Operator "? :" (ternary) =
    // singkatan if-else: kalau loading tampilkan spinner, kalau tidak tampilkan
    // ikon + teks.
    final Widget content = loading
        // SizedBox = kotak dengan ukuran tetap (20x20) supaya spinner kecil dan rapi.
        ? SizedBox(
            width: 20,
            height: 20,
            // CircularProgressIndicator = lingkaran berputar penanda loading.
            child: CircularProgressIndicator(strokeWidth: 2, color: foreground),
          )
        // Row = menyusun widget MENDATAR dari kiri ke kanan.
        : Row(
            // `MainAxisSize.min` = Row hanya selebar isinya (tidak melebar penuh).
            mainAxisSize: MainAxisSize.min,
            // children = daftar widget di dalam Row.
            children: [
              // "if (icon != null)" di dalam daftar = tambahkan ikon hanya kalau ada.
              // `...[ ... ]` ("spread") = tuang isi daftar kecil ini ke daftar besar.
              // Icon = widget ikon; `const SizedBox(width: ...)` = jarak kosong horizontal.
              if (icon != null) ...[Icon(icon, size: 18), const SizedBox(width: AppSpace.sm)],
              // Flexible = membolehkan teks mengecil/dipotong kalau ruang sempit.
              // Text = widget teks. `overflow: TextOverflow.ellipsis` = kalau terlalu
              // panjang, dipotong dengan "...".
              Flexible(child: Text(label, overflow: TextOverflow.ellipsis)),
            ],
          );
    // Kalau sedang loading, aksi tombol dimatikan (null) sehingga tidak bisa
    // ditekan dua kali.
    final onTap = loading ? null : onPressed;

    // Pilih jenis tombol Flutter sesuai variant.
    final Widget button = switch (variant) {
      // FilledButton = tombol berlatar penuh. `child: content` = isi tombol.
      ButtonVariant.primary => FilledButton(onPressed: onTap, child: content),
      // OutlinedButton = tombol dengan garis tepi.
      ButtonVariant.secondary => OutlinedButton(onPressed: onTap, child: content),
      // TextButton = tombol berupa teks saja.
      ButtonVariant.ghost => TextButton(onPressed: onTap, child: content),
      // Danger memakai OutlinedButton juga, tetapi warnanya dibuat merah lewat
      // `style`.
      ButtonVariant.danger => OutlinedButton(
        onPressed: onTap,
        style: OutlinedButton.styleFrom(
          foregroundColor: AppColors.red,
          // `withValues(alpha: 0.5)` = warna merah dibuat 50% transparan untuk garis tepi.
          side: BorderSide(color: AppColors.red.withValues(alpha: 0.5)),
        ),
        child: content,
      ),
    };

    // Kalau expand true, bungkus tombol dengan SizedBox selebar mungkin
    // (`double.infinity`). Kalau tidak, tampilkan tombol apa adanya.
    return expand ? SizedBox(width: double.infinity, child: button) : button;
  }
}
