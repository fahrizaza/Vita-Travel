// ============================================================================
// common.dart  (folder widgets/)
// ----------------------------------------------------------------------------
// FILE INI UNTUK APA?
// Kumpulan widget kecil yang dipakai berulang di banyak layar. Daripada
// menulis ulang tampilan yang sama, kita bikin sekali di sini:
// - StatusBadge   = lencana status berwarna (misal "Dikonfirmasi").
// - Tag           = label kecil (misal "Paket Trip", "7 hari").
// - SectionHeader = judul bagian + tombol "Lihat semua".
// - StatTile      = kotak angka ringkasan di dashboard.
// - StatGrid      = susunan 2 kolom untuk StatTile.
// - InfoRow       = baris "label ... nilai" di halaman detail.
// - RatingStars   = bintang rating (hanya tampilan).
// - RatingText    = rating ringkas seperti "4.8 (12)" atau "Baru".
// - NoticeBox     = kotak pesan penting (alasan penolakan, info pembayaran).
//
// DIPAKAI OLEH: listing_card, home_screen, dashboard seller/admin,
// booking_detail_screen, listing_detail_screen, dan lain-lain.
//
// Ingat: Widget itu seperti balok LEGO. Widget kecil di sini adalah balok
// yang dipakai ulang untuk membangun layar yang lebih besar.
// ============================================================================
// "import" = meminjam kode dari paket lain. material = widget siap pakai ala
// Google.
import 'package:flutter/material.dart';
// lucide_icons_flutter = paket kumpulan ikon.
import 'package:lucide_icons_flutter/lucide_icons.dart';

// Tema (warna, jarak, gaya teks) dan fungsi format (StatusInfo).
import '../theme/app_theme.dart';
import '../utils/format.dart';

// "class" = cetakan. "extends StatelessWidget" = widget TANPA state: tampilannya
// hanya ditentukan oleh bahan yang diberikan dan tidak berubah sendiri.
/// Badge status berwarna (pesanan, listing, verifikasi).
class StatusBadge extends StatelessWidget {
  // "final" = diisi sekali saat widget dibuat. StatusInfo = berisi label dan
  // warna badge (lihat format.dart).
  final StatusInfo info;

  // Konstruktor. "const" = widget bisa dibuat konstan. `this.info` = posisi
  // pertama, langsung disimpan ke field `info`. `{super.key}` = parameter bernama
  // untuk meneruskan "key" (penanda unik widget) ke kelas induk.
  const StatusBadge(this.info, {super.key});

  // "@override" = menimpa fungsi bawaan kelas induk.
  @override
  // "build" = fungsi wajib di widget: menyusun tampilan, mengembalikan Widget.
  // "context" = posisi widget ini di pohon widget.
  Widget build(BuildContext context) {
    // Container = kotak serbaguna: bisa diberi jarak dalam (padding), dekorasi
    // (warna, garis tepi, sudut), dan isi (child).
    return Container(
      // padding = jarak dalam antara tepi kotak dan isinya. `EdgeInsets.symmetric`
      // = jarak kiri-kanan (horizontal) dan atas-bawah (vertical).
      padding: const EdgeInsets.symmetric(horizontal: AppSpace.sm, vertical: AppSpace.xs),
      // decoration = dekorasi kotak. BoxDecoration = warna latar, garis tepi, sudut.
      decoration: BoxDecoration(
        // `withValues(alpha: 0.12)` = pakai warna status tetapi sangat transparan
        // (12%) sebagai latar.
        color: info.color.withValues(alpha: 0.12),
        // Garis tepi dengan warna yang sama, 60% terlihat.
        border: Border.all(color: info.color.withValues(alpha: 0.6)),
        // Sudut sedikit melengkung (AppRadius.small = 2px).
        borderRadius: AppRadius.small,
      ),
      // child = isi kotak: Text (tulisan label). `copyWith` = salin gaya teks lalu
      // ubah ukuran dan warnanya.
      child: Text(info.label, style: AppText.label.copyWith(fontSize: 12, color: info.color)),
    );
  }
}

// Tag = label kecil dengan garis tepi dan ikon opsional.
/// Label kecil (misalnya "Paket Trip", "7 hari").
class Tag extends StatelessWidget {
  // "String" = teks. IconData? = ikon yang boleh kosong ("?" = null safety).
  final String text;
  final IconData? icon;

  // Konstruktor: `this.text` posisi pertama; `{super.key, this.icon}` bernama.
  const Tag(this.text, {super.key, this.icon});

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: AppSpace.sm, vertical: 6),
      decoration: BoxDecoration(
        border: Border.all(color: AppColors.white20),
        borderRadius: AppRadius.small,
      ),
      // Row = menyusun widget MENDATAR (kiri ke kanan): ikon lalu teks.
      child: Row(
        // `MainAxisSize.min` = Row selebar isinya saja, tidak melebar penuh.
        mainAxisSize: MainAxisSize.min,
        // children = daftar widget di dalam Row.
        children: [
          // "if (icon != null) ...[ ]" = hanya kalau ikon ada, masukkan ikon dan jarak
          // kecilnya. `...` ("spread") = tuang isi daftar kecil ke daftar besar.
          if (icon != null) ...[
            Icon(icon, size: 14, color: AppColors.white60),
            const SizedBox(width: 6),
          ],
          // Teks isi tag.
          Text(text, style: AppText.label.copyWith(fontSize: 12)),
        ],
      ),
    );
  }
}

// SectionHeader = judul bagian di layar (misal "Trip Populer") dengan
// tombol aksi di kanan (misal "Lihat semua").
/// Judul section + tombol "Lihat semua".
class SectionHeader extends StatelessWidget {
  // title wajib; actionLabel (teks tombol) dan onAction (aksi saat ditekan,
  // VoidCallback = fungsi tanpa parameter) boleh kosong.
  final String title;
  final String? actionLabel;
  final VoidCallback? onAction;

  // Konstruktor dengan parameter posisi (title) dan bernama (actionLabel, onAction).
  const SectionHeader(this.title, {super.key, this.actionLabel, this.onAction});

  @override
  Widget build(BuildContext context) {
    // Padding = beri jarak kosong di sekeliling isi. `EdgeInsets.fromLTRB` =
    // jarak kiri, atas, kanan, bawah.
    return Padding(
      padding: const EdgeInsets.fromLTRB(AppSpace.gutter, AppSpace.xxl, AppSpace.sm, AppSpace.md),
      // Row = judul di kiri, tombol di kanan.
      child: Row(
        children: [
          // Expanded = judul memakai semua ruang sisa, mendorong tombol ke kanan.
          Expanded(child: Text(title, style: AppText.h3)),
          // Hanya tampilkan tombol kalau actionLabel diisi (tidak null).
          if (actionLabel != null)
            // TextButton = tombol berupa teks. onPressed = aksi saat ditekan.
            TextButton(
              onPressed: onAction,
              child: Row(
                mainAxisSize: MainAxisSize.min,
                children: [
                  // `actionLabel!` = tanda "!" artinya "pasti tidak null" (aman karena sudah
                  // dicek di atas).
                  Text(actionLabel!),
                  const SizedBox(width: AppSpace.xs),
                  // Ikon panah kanan kecil.
                  const Icon(LucideIcons.arrowRight, size: 16),
                ],
              ),
            ),
        ],
      ),
    );
  }
}

// StatTile = kotak ringkasan angka: ikon, nilai besar, dan keterangan.
/// Kotak angka ringkasan di dashboard.
class StatTile extends StatelessWidget {
  // Field: ikon, label (keterangan), value (angka yang sudah jadi teks), color.
  final IconData icon;
  final String label;
  final String value;
  final Color color;

  // Konstruktor bernama dengan "required". `this.color = AppColors.white` =
  // nilai bawaan putih.
  const StatTile({
    super.key,
    required this.icon,
    required this.label,
    required this.value,
    this.color = AppColors.white,
  });

  @override
  Widget build(BuildContext context) {
    // Container berbingkai tipis (kartu) dengan padding rata semua sisi
    // (`EdgeInsets.all`).
    return Container(
      padding: const EdgeInsets.all(AppSpace.lg),
      decoration: BoxDecoration(
        border: Border.all(color: AppColors.white10),
        borderRadius: AppRadius.card,
      ),
      // Column = menyusun widget VERTIKAL dari atas ke bawah.
      child: Column(
        // Rata kiri.
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          // Ikon. Kalau warna asli putih, ikon dibuat abu agar tidak terlalu mencolok.
          // `? :` = ternary (singkatan if-else).
          Icon(icon, size: 20, color: color == AppColors.white ? AppColors.white60 : color),
          const SizedBox(height: AppSpace.md),
          // FittedBox = kalau angka terlalu lebar, otomatis dikecilkan agar muat.
          FittedBox(
            fit: BoxFit.scaleDown,
            alignment: Alignment.centerLeft,
            // Teks nilai memakai gaya harga (angka rapi) ukuran 22.
            child: Text(value, style: AppText.price.copyWith(fontSize: 22, color: color)),
          ),
          const SizedBox(height: AppSpace.xs),
          // Teks keterangan, maksimal 2 baris.
          Text(label, style: AppText.bodySm, maxLines: 2),
        ],
      ),
    );
  }
}

// StatGrid = susunan kotak 2 kolom.
/// Grid 2 kolom untuk StatTile.
class StatGrid extends StatelessWidget {
  // List<Widget> = daftar widget yang akan disusun.
  final List<Widget> tiles;

  const StatGrid({super.key, required this.tiles});

  @override
  Widget build(BuildContext context) {
    // GridView.count = susunan grid dengan jumlah kolom tetap.
    return GridView.count(
      // Dua kolom.
      crossAxisCount: 2,
      // shrinkWrap: true = tinggi grid hanya sebesar isinya (supaya bisa ditaruh di
      // dalam daftar lain yang sudah bisa digulir).
      shrinkWrap: true,
      // Grid ini tidak bisa digulir sendiri.
      physics: const NeverScrollableScrollPhysics(),
      // Jarak antar baris dan antar kolom.
      mainAxisSpacing: AppSpace.md,
      crossAxisSpacing: AppSpace.md,
      // Perbandingan lebar : tinggi tiap kotak (1.35 = sedikit lebih lebar).
      childAspectRatio: 1.35,
      children: tiles,
    );
  }
}

// InfoRow = baris "label di kiri, nilai di kanan" dengan garis di bawahnya.
/// Baris "label .... nilai" untuk halaman detail.
class InfoRow extends StatelessWidget {
  final String label;
  final String value;
  // emphasize = true bila nilai perlu ditonjolkan (misal total harga).
  final bool emphasize;

  // Konstruktor: label dan value posisi; emphasize bernama dengan nilai bawaan
  // false.
  const InfoRow(this.label, this.value, {super.key, this.emphasize = false});

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.symmetric(vertical: AppSpace.md),
      // Dekorasi: hanya garis tipis di bagian bawah.
      decoration: const BoxDecoration(
        border: Border(bottom: BorderSide(color: AppColors.white10)),
      ),
      // Row: label di kiri, nilai di kanan.
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          // Label memakai ruang sisa (Expanded) sehingga nilai terdorong ke kanan.
          Expanded(child: Text(label, style: AppText.bodySm)),
          const SizedBox(width: AppSpace.lg),
          // Flexible = nilai boleh menyusut kalau teksnya panjang.
          Flexible(
            child: Text(
              value,
              // textAlign: rata kanan.
              textAlign: TextAlign.right,
              // Kalau emphasize true pakai gaya harga yang tebal, kalau tidak gaya biasa.
              style: emphasize ? AppText.price : AppText.body,
            ),
          ),
        ],
      ),
    );
  }
}

// RatingStars = lima bintang; yang terisi sesuai rating.
/// Bintang rating (hanya tampilan).
class RatingStars extends StatelessWidget {
  // double = bilangan desimal (rating bisa 4.5).
  final double rating;
  final double size;

  // Konstruktor: rating posisi, size bernama dengan nilai bawaan 14.
  const RatingStars(this.rating, {super.key, this.size = 14});

  @override
  Widget build(BuildContext context) {
    return Row(
      mainAxisSize: MainAxisSize.min,
      children: [
        // "for" di dalam daftar (collection-for) = ulangi pembuatan ikon bintang
        // 5 kali (i = 1 sampai 5).
        for (var i = 1; i <= 5; i++)
          Icon(
            LucideIcons.star,
            size: size,
            // Bintang oranye kalau nomornya <= rating yang dibulatkan (`round()`),
            // kalau tidak abu transparan.
            color: i <= rating.round() ? AppColors.accent : AppColors.white20,
          ),
      ],
    );
  }
}

// RatingText = tampilan rating ringkas atau "Baru" kalau belum ada ulasan.
/// "★ 4.8 (12)" ringkas, atau "Baru" jika belum ada ulasan.
class RatingText extends StatelessWidget {
  final double rating;
  // count = jumlah ulasan (int = bilangan bulat).
  final int count;

  const RatingText({super.key, required this.rating, required this.count});

  @override
  Widget build(BuildContext context) {
    // Kalau belum ada ulasan, langsung tampilkan "Baru" lalu selesai ("return").
    if (count == 0) return Text('Baru', style: AppText.label.copyWith(color: AppColors.white60));
    return Row(
      mainAxisSize: MainAxisSize.min,
      children: [
        const Icon(LucideIcons.star, size: 14, color: AppColors.accent),
        const SizedBox(width: AppSpace.xs),
        // `toStringAsFixed(1)` = tampilkan angka dengan 1 angka di belakang koma.
        Text(rating.toStringAsFixed(1), style: AppText.label),
        // '$count' = menyisipkan nilai count ke dalam teks.
        Text(' ($count)', style: AppText.label.copyWith(color: AppColors.white60)),
      ],
    );
  }
}

// NoticeBox = kotak pesan penting dengan garis berwarna di sisi kiri.
/// Kotak berisi pesan penting (alasan penolakan, info pembayaran, dll).
class NoticeBox extends StatelessWidget {
  final String title;
  final String message;
  final Color color;
  final IconData icon;

  const NoticeBox({
    super.key,
    required this.title,
    required this.message,
    // Nilai bawaan: warna kuning dan ikon info.
    this.color = AppColors.amber,
    this.icon = LucideIcons.info,
  });

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.all(AppSpace.lg),
      decoration: BoxDecoration(
        // Latar sangat transparan (8%) dari warna pesan.
        color: color.withValues(alpha: 0.08),
        // Hanya garis kiri setebal 2 yang berwarna.
        border: Border(left: BorderSide(color: color, width: 2)),
      ),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Icon(icon, size: 18, color: color),
          const SizedBox(width: AppSpace.md),
          // Expanded = teks memakai ruang sisa di sebelah ikon.
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(title, style: AppText.label.copyWith(color: color)),
                const SizedBox(height: AppSpace.xs),
                Text(message, style: AppText.body),
              ],
            ),
          ),
        ],
      ),
    );
  }
}
