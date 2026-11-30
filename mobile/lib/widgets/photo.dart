// ============================================================================
// photo.dart  (folder widgets/)
// ----------------------------------------------------------------------------
// FILE INI UNTUK APA?
// Widget-widget pembantu untuk menampilkan FOTO:
// 1. NetImage        = gambar dari internet (alamat dari backend), lengkap
//                      dengan tampilan pengganti saat belum ada gambar atau
//                      gagal dimuat, dan efek muncul perlahan (fade in).
// 2. GlassPanel      = panel "kaca" transparan yang memburamkan foto di
//                      belakangnya (efek blur).
// 3. PhotoShade      = bayangan gelap bergradasi di atas foto.
// 4. PhotoIconButton = tombol ikon bulat kecil di atas foto (kembali, favorit).
//
// DIPAKAI OLEH: listing_card, listing_detail_screen, home_screen,
// image_picker_field, booking_detail_screen, dan lain-lain.
// ============================================================================
// "import" = meminjam kode dari paket lain. dart:ui berisi ImageFilter, dipakai
// untuk efek blur.
import 'dart:ui';

// material = widget siap pakai ala Google.
import 'package:flutter/material.dart';
// lucide_icons_flutter = ikon.
import 'package:lucide_icons_flutter/lucide_icons.dart';

// Tema (warna, jarak, animasi).
import '../theme/app_theme.dart';

// "class" = cetakan. "extends StatelessWidget" = widget tanpa state: tampilannya
// hanya bergantung pada data yang diberikan.
/// Gambar dari URL backend, dengan tampilan saat memuat dan saat gagal.
class NetImage extends StatelessWidget {
  // "final" = diisi sekali. `String?` = teks yang boleh null ("?" = null safety).
  // Null berarti belum ada foto.
  final String? url;
  // BoxFit = cara gambar menyesuaikan kotak (cover = menutup penuh, bagian
  // berlebih dipotong).
  final BoxFit fit;
  // width/height = lebar dan tinggi opsional.
  final double? width;
  final double? height;

  // Konstruktor. `this.url` posisi pertama. `{super.key, this.fit = BoxFit.cover,
  // ...}` = parameter bernama; fit punya nilai bawaan cover.
  const NetImage(this.url, {super.key, this.fit = BoxFit.cover, this.width, this.height});

  // "@override" = menimpa fungsi bawaan induk.
  @override
  // "build" = fungsi wajib widget, menyusun tampilan.
  Widget build(BuildContext context) {
    // Siapkan tampilan pengganti (placeholder): kotak gelap dengan ikon gambar.
    // Dipakai saat url kosong, sedang gagal dimuat, dll.
    final placeholder = Container(
      width: width,
      height: height,
      color: AppColors.sunken,
      alignment: Alignment.center,
      child: const Icon(LucideIcons.image, color: AppColors.iconMuted),
    );
    // Kalau tidak ada url, tampilkan placeholder lalu selesai ("return").
    if (url == null) return placeholder;

    // Image.network = widget gambar dari internet.
    return Image.network(
      // `url!` = tanda "!" artinya kita yakin tidak null (sudah dicek di atas).
      url!,
      width: width,
      height: height,
      fit: fit,
      // errorBuilder = dijalankan kalau gambar gagal dimuat: tampilkan placeholder.
      // Tiga parameter fungsi dipakai atau tidak, namanya tetap harus ditulis.
      errorBuilder: (context, error, stackTrace) => placeholder,
      // frameBuilder = dijalankan tiap frame gambar. Dipakai untuk efek fade in.
      frameBuilder: (context, child, frame, loadedSync) {
        // Kalau gambar langsung siap (sudah di cache), tampilkan tanpa animasi.
        if (loadedSync) return child;
        // Foto muncul perlahan setelah selesai dimuat.
        // AnimatedOpacity = widget yang mengubah transparansi dengan animasi halus.
        return AnimatedOpacity(
          // frame == null artinya belum ada frame: transparan (0). Setelah ada: penuh (1).
          opacity: frame == null ? 0 : 1,
          duration: AppMotion.slow,
          curve: AppMotion.curve,
          child: child,
        );
      },
    );
  }
}

// GlassPanel = panel kaca. Dibuat dengan ClipRRect (potong sudut) dan
// BackdropFilter (memburamkan apa yang ada DI BELAKANG panel).
/// Panel kaca (blur) yang diletakkan di atas foto.
/// Isi panel diberi latar teal transparan supaya teks putih tetap terbaca di foto yang terang.
class GlassPanel extends StatelessWidget {
  // Widget child = isi panel. EdgeInsetsGeometry = jenis jarak dalam (padding).
  final Widget child;
  final EdgeInsetsGeometry padding;

  // Konstruktor. `this.padding = const EdgeInsets.all(AppSpace.lg)` = nilai
  // bawaan: jarak 16 di semua sisi.
  const GlassPanel({
    super.key,
    required this.child,
    this.padding = const EdgeInsets.all(AppSpace.lg),
  });

  @override
  Widget build(BuildContext context) {
    // ClipRRect memotong sudut agar blur tidak keluar dari bentuk panel.
    return ClipRRect(
      borderRadius: AppRadius.card,
      // BackdropFilter = menerapkan filter ke area di belakang widget ini.
      child: BackdropFilter(
        // ImageFilter.blur = efek buram. sigmaX/sigmaY = tingkat keburaman.
        filter: ImageFilter.blur(sigmaX: 16, sigmaY: 16),
        // Container = kotak berisi: padding, warna latar teal setengah transparan
        // (supaya teks putih tetap terbaca di foto terang), dan garis tepi.
        child: Container(
          padding: padding,
          decoration: BoxDecoration(
            // `withValues(alpha: 0.45)` = warna dibuat 45% buram.
            color: AppColors.canvas.withValues(alpha: 0.45),
            borderRadius: AppRadius.card,
            border: Border.all(color: AppColors.white20),
          ),
          child: child,
        ),
      ),
    );
  }
}

// PhotoShade = lapisan gradasi gelap di atas foto.
/// Gradasi gelap di bagian bawah foto agar panel & teks di atasnya kontras.
class PhotoShade extends StatelessWidget {
  // Konstruktor const tanpa bahan apa pun (hanya `key`).
  const PhotoShade({super.key});

  @override
  Widget build(BuildContext context) {
    // DecoratedBox = kotak yang hanya berisi dekorasi (tanpa ukuran khusus).
    return const DecoratedBox(
      decoration: BoxDecoration(
        // LinearGradient = peralihan warna lurus dari atas ke bawah. colors = warna
        // pada tiap titik, stops = posisi titiknya (0 = atas, 1 = bawah): gelap sedikit
        // di atas, bening di tengah, gelap pekat di bawah.
        gradient: LinearGradient(
          begin: Alignment.topCenter,
          end: Alignment.bottomCenter,
          colors: [Color(0x730D2E37), Color(0x000D2E37), Color(0xCC0D2E37)],
          stops: [0, 0.35, 1],
        ),
      ),
    );
  }
}

// PhotoIconButton = tombol ikon bulat kecil di atas foto.
/// Tombol ikon bulat kecil di atas foto (kembali, favorit).
class PhotoIconButton extends StatelessWidget {
  // VoidCallback = fungsi tanpa parameter dan tanpa hasil (aksi saat ditekan).
  // tooltip = teks bantuan saat tombol ditahan.
  final IconData icon;
  final VoidCallback onPressed;
  final String tooltip;
  final Color color;

  // Konstruktor dengan beberapa "required" dan nilai bawaan warna putih.
  const PhotoIconButton({
    super.key,
    required this.icon,
    required this.onPressed,
    required this.tooltip,
    this.color = AppColors.white,
  });

  @override
  Widget build(BuildContext context) {
    // ClipRRect + BackdropFilter = tombol berlatar kaca blur.
    return ClipRRect(
      borderRadius: AppRadius.small,
      child: BackdropFilter(
        filter: ImageFilter.blur(sigmaX: 12, sigmaY: 12),
        // Material = menyediakan "bahan" untuk efek riak. Warna teal transparan 40%.
        child: Material(
          color: AppColors.canvas.withValues(alpha: 0.4),
          // IconButton = tombol berbentuk ikon.
          child: IconButton(
            tooltip: tooltip,
            onPressed: onPressed,
            icon: Icon(icon, size: 20, color: color),
          ),
        ),
      ),
    );
  }
}
