// ============================================================================
// bar_chart.dart  (folder widgets/)
// ----------------------------------------------------------------------------
// FILE INI UNTUK APA?
// Grafik batang pendapatan per bulan, dibuat sendiri tanpa library grafik.
// Tinggi tiap batang = nilai bulan itu dibagi nilai terbesar, dikali tinggi
// maksimal. Bulan terakhir (bulan ini) berwarna oranye. Batang tumbuh dengan
// animasi saat muncul.
//
// DIPAKAI OLEH: sales_report_screen (laporan penjualan seller) dan
// seller_dashboard_screen.
//
// ALUR: layar mengirim data dari API (daftar {month, revenue}) -> widget
// menghitung tinggi batang -> tampil batang + label rupiah + label bulan.
// ============================================================================
// "import" = meminjam kode dari paket lain. material = widget siap pakai.
import 'package:flutter/material.dart';

// Tema (warna/jarak/animasi) dan fungsi format (shortRupiah, monthLabel).
import '../theme/app_theme.dart';
import '../utils/format.dart';

/// Grafik batang sederhana tanpa library: tinggi batang = nilai / nilai terbesar.
/// `data` berisi {month: "2026-06", revenue: 12400000} dari API laporan.
// "class" = cetakan. "extends StatelessWidget" = widget tanpa state: hanya
// menampilkan data yang diberikan, tidak berubah sendiri.
class RevenueBarChart extends StatelessWidget {
  // "final" = diisi sekali. `List<dynamic>` = daftar yang isinya bertipe bebas
  // (di sini Map hasil JSON). height = tinggi area batang (double = desimal).
  final List<dynamic> data;
  final double height;

  // Konstruktor. "const" = widget konstan; `super.key` = teruskan penanda unik
  // ke induk; "required" = WAJIB diisi; `this.height = 160` = nilai bawaan 160.
  const RevenueBarChart({super.key, required this.data, this.height = 160});

  // "@override" = menimpa fungsi milik kelas induk.
  @override
  // "build" = fungsi wajib widget: menyusun tampilan. "context" = posisi widget
  // di pohon widget.
  Widget build(BuildContext context) {
    // Ambil nilai pendapatan dari tiap item lalu jadikan daftar double.
    // `(item['revenue'] as num)` = anggap angka; `.toDouble()` = jadikan desimal.
    final values = data.map((item) => (item['revenue'] as num).toDouble()).toList();
    // Cari nilai terbesar dengan `fold` (menelusuri daftar sambil menyimpan hasil
    // sementara). Mulai dari 0; tiap nilai dibandingkan, yang lebih besar disimpan.
    final maxValue = values.fold<double>(0, (max, value) => value > max ? value : max);
    // MediaQuery.disableAnimationsOf(context) = apakah pengguna mematikan animasi
    // di pengaturan HP? Tanda "!" di depan = kebalikan. Jadi `animate` true kalau
    // animasi diizinkan.
    final animate = !MediaQuery.disableAnimationsOf(context);

    // SizedBox = kotak berukuran tetap. Tingginya area batang + 44 untuk label.
    return SizedBox(
      height: height + 44,
      // Row = menyusun widget MENDATAR; satu kolom per bulan.
      child: Row(
        // Sejajarkan anak ke bagian bawah supaya semua batang berdiri di garis dasar.
        crossAxisAlignment: CrossAxisAlignment.end,
        // children = daftar widget di dalam Row.
        children: [
          // "for" di dalam daftar (collection-for) = ulangi pembuatan widget untuk tiap
          // bulan. `var i` = penghitung dari 0 sampai jumlah data.
          for (var i = 0; i < data.length; i++)
            // Expanded = bagi lebar Row sama rata untuk tiap bulan.
            Expanded(
              // Padding = beri jarak kosong di sekeliling isi.
              child: Padding(
                padding: const EdgeInsets.symmetric(horizontal: AppSpace.xs),
                // Column = menyusun widget VERTIKAL: label rupiah, batang, label bulan.
                child: Column(
                  // Rapatkan isi Column ke bawah.
                  mainAxisAlignment: MainAxisAlignment.end,
                  children: [
                    // Teks nilai rupiah di atas batang. Kalau 0 tampilkan strip "-", kalau tidak
                    // tampilkan nilai singkat (misalnya "8,5 jt"). Operator "? :" = if-else singkat.
                    Text(
                      values[i] == 0 ? '–' : shortRupiah(values[i]),
                      style: AppText.bodySm.copyWith(fontSize: 11),
                      maxLines: 1,
                    ),
                    // Jarak kosong kecil antara teks dan batang.
                    const SizedBox(height: AppSpace.xs),
                    // TweenAnimationBuilder = widget yang menganimasikan angka dari satu nilai ke
                    // nilai lain. Di sini `progress` bergerak 0 -> 1 sehingga batang "tumbuh".
                    TweenAnimationBuilder<double>(
                      // Tween(begin, end) = rentang animasi. Kalau animasi dimatikan, mulai langsung
                      // dari 1 (tidak ada animasi).
                      tween: Tween(begin: animate ? 0 : 1, end: 1),
                      // Lama animasi dan pola kecepatan, diambil dari AppMotion di app_theme.dart.
                      duration: AppMotion.slow,
                      curve: AppMotion.curve,
                      // builder = fungsi yang dipanggil tiap frame animasi, menggambar batangnya.
                      // Container = kotak yang bisa diberi ukuran dan warna; di sini berupa batang.
                      builder: (context, progress, child) => Container(
                        // Tinggi batang. Kalau maxValue 0 (semua kosong), tinggi 2 saja. Kalau tidak:
                        // nilai/max * tinggi * progress, dibatasi `clamp(2, height)` supaya paling
                        // kecil 2 dan paling besar `height`.
                        height: maxValue == 0
                            ? 2
                            : (values[i] / maxValue * height * progress).clamp(2, height),
                        // Bulan terakhir (bulan ini) diberi warna aksen.
                        color: i == data.length - 1 ? AppColors.accent : AppColors.white20,
                      ),
                    ),
                    // Jarak kosong antara batang dan label bulan.
                    const SizedBox(height: AppSpace.sm),
                    // Label bulan di bawah batang.
                    Text(
                      monthLabel(data[i]['month']),
                      style: AppText.bodySm.copyWith(fontSize: 12),
                    ),
                  ],
                ),
              ),
            ),
        ],
      ),
    );
  }
}
