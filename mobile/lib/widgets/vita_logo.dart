// ============================================================================
// vita_logo.dart  (folder widgets/)
// ----------------------------------------------------------------------------
// FILE INI UNTUK APA?
// Logo aplikasi dibuat LANGSUNG DENGAN KODE (digambar, bukan file gambar):
// 1. VitaLogo     = huruf "V" oranye berbentuk poligon.
// 2. _VPainter    = "kuas" yang menggambar bentuk V di kanvas.
// 3. VitaWordmark = logo V + tulisan "Vita Travel".
//
// DIPAKAI OLEH: splash_screen, login_screen, register_screen, drawer_shell.
//
// ALUR: VitaLogo memakai CustomPaint -> _VPainter.paint() menggambar poligon V
// -> hasilnya tampil di dalam kotak berukuran `size`.
// ============================================================================
// "import" = meminjam kode dari paket lain. material = widget siap pakai.
import 'package:flutter/material.dart';

// Tema (warna, jarak, gaya teks).
import '../theme/app_theme.dart';

// "class" = cetakan. "extends StatelessWidget" = widget tanpa state: tampilannya
// hanya bergantung pada data yang diberikan.
/// Logo monogram "V" (bentuknya sama dengan ikon app di assets/icon/app_icon.png).
class VitaLogo extends StatelessWidget {
  // "final" = diisi sekali. `double` = bilangan desimal; size = ukuran sisi logo.
  final double size;
  // "bool" = benar/salah. withBackground = apakah logo diberi latar gelap.
  final bool withBackground;

  // Konstruktor. "const" = bisa dibuat konstan. `super.key` = teruskan penanda
  // unik ke induk. `this.size = 40` = nilai bawaan 40.
  const VitaLogo({super.key, this.size = 40, this.withBackground = true});

  // "@override" = menimpa fungsi bawaan induk.
  @override
  // "build" = fungsi wajib widget, menyusun tampilan.
  Widget build(BuildContext context) {
    // Container = kotak berukuran size x size.
    return Container(
      width: size,
      height: size,
      // "? :" (ternary) = if-else singkat: kalau withBackground true pakai warna
      // latar gelap, kalau tidak `null` (tanpa warna).
      color: withBackground ? AppColors.canvas : null,
      // CustomPaint = widget untuk menggambar sendiri. `painter` = objek yang
      // bertugas menggambar.
      child: CustomPaint(painter: _VPainter()),
    );
  }
}

// _VPainter = "kuas" yang menggambar huruf V. Tanda "_" = privat (hanya dipakai
// di file ini). "extends CustomPainter" = mewarisi kelas dasar untuk menggambar.
class _VPainter extends CustomPainter {
  // (Komentar asli di atas: titik sudut huruf V dalam skala 0..1.) Offset(x, y) =
  // satu titik. Karena skalanya 0 sampai 1, bentuk V otomatis menyesuaikan ukuran.
  // Titik sudut huruf V dalam skala 0..1
  // "static const" = daftar tetap milik class. Ada 7 titik yang dihubungkan
  // berurutan membentuk huruf V.
  static const _points = [
    Offset(0.20, 0.26),
    Offset(0.355, 0.26),
    Offset(0.5, 0.62),
    Offset(0.645, 0.26),
    Offset(0.80, 0.26),
    Offset(0.565, 0.78),
    Offset(0.435, 0.78),
  ];

  // Fungsi paint dipanggil Flutter untuk menggambar. `Canvas` = kanvas,
  // `Size` = ukuran area gambar.
  @override
  void paint(Canvas canvas, Size size) {
    // Path = jalur bentuk. `..` (cascade) = panggil beberapa fungsi pada objek yang
    // sama.
    final path = Path()
      // addPolygon = tambahkan poligon dari daftar titik. `true` = tutup bentuk
      // (titik terakhir disambung ke titik pertama).
      ..addPolygon(
        // Setiap titik dikalikan lebar/tinggi kanvas agar skala 0..1 menjadi piksel
        // sebenarnya. `.map(...)` mengubah tiap titik, `.toList()` jadikan daftar.
        _points.map((point) => Offset(point.dx * size.width, point.dy * size.height)).toList(),
        true,
      );
    // Gambar jalur di kanvas dengan "cat" (Paint) berwarna oranye aksen.
    canvas.drawPath(path, Paint()..color = AppColors.accent);
  }

  // shouldRepaint = apakah perlu menggambar ulang? false karena bentuknya tidak
  // pernah berubah (hemat tenaga).
  @override
  bool shouldRepaint(covariant CustomPainter oldDelegate) => false;
}

// VitaWordmark = logo V ditambah tulisan "Vita Travel" di sebelahnya.
/// Logo + tulisan "Vita Travel".
class VitaWordmark extends StatelessWidget {
  // logoSize = ukuran logo (nilai bawaan 32).
  final double logoSize;

  const VitaWordmark({super.key, this.logoSize = 32});

  @override
  Widget build(BuildContext context) {
    // Row = menyusun widget MENDATAR: logo, jarak, teks.
    return Row(
      // `MainAxisSize.min` = Row selebar isinya saja.
      mainAxisSize: MainAxisSize.min,
      children: [
        // Logo tanpa latar (withBackground: false).
        VitaLogo(size: logoSize, withBackground: false),
        const SizedBox(width: AppSpace.sm),
        // Tulisan nama aplikasi dengan gaya judul tebal. `copyWith` = salin gaya lalu
        // ubah ketebalan.
        Text('Vita Travel', style: AppText.title.copyWith(fontWeight: FontWeight.w700)),
      ],
    );
  }
}
