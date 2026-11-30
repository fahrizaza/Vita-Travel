// ============================================================================
// app_theme.dart  (folder theme/)
// ----------------------------------------------------------------------------
// FILE INI UNTUK APA?
// Ini "BUKU PEDOMAN TAMPILAN" aplikasi. Semua warna, ukuran huruf, jarak,
// lengkungan sudut, dan lama animasi disimpan di sini, lalu dipakai di semua
// layar. Keuntungannya: kalau mau mengganti warna oranye, cukup ubah di satu
// tempat dan seluruh aplikasi ikut berubah. Tema aplikasi ini GELAP (latar
// teal gelap, aksen oranye).
//
// ISI FILE (dari atas ke bawah):
// 1. AppColors      = daftar warna.
// 2. AppText        = gaya huruf (ukuran, ketebalan, warna).
// 3. AppSpace       = ukuran jarak (kelipatan 4).
// 4. AppRadius      = tingkat kelengkungan sudut.
// 5. AppMotion      = lama animasi.
// 6. buildAppTheme  = menggabungkan semuanya jadi ThemeData yang dipasang di
//                     MaterialApp (lihat main.dart). Dengan ThemeData, tombol,
//                     kotak input, dialog, dll otomatis tampil seragam tanpa
//                     perlu diatur satu per satu.
//
// DIPAKAI OLEH: hampir semua file layar dan widget (AppColors.accent, dst).
// ============================================================================
// "import" = meminjam kode dari paket lain. Paket material berisi widget siap
// pakai ala Google, termasuk Color, TextStyle, ThemeData, dan lain-lain.
import 'package:flutter/material.dart';

// "class" = cetakan/blueprint. AppColors hanya "wadah" yang isinya warna-warna.
// Semua isinya "static" (milik class-nya, dipanggil tanpa membuat objek,
// misalnya `AppColors.accent`). "const" = nilai tetap yang sudah pasti saat
// dikompilasi, tidak bisa diubah.
// `Color(0xFF0D2E37)` = warna dalam kode heksadesimal: 2 digit pertama (FF)
// adalah tingkat keburaman (FF = penuh), lalu 2 digit merah, hijau, biru.
/// Warna Vita Travel (diambil dari token website: --brand-green, --brand-accent, --white-xx).
class AppColors {
  static const canvas = Color(0xFF0D2E37); // latar utama (teal gelap)
  static const sunken = Color(0xFF0A252C); // input, drawer, dialog
  static const iconMuted = Color(0xFF3D585F);

  // Putih dalam beberapa tingkat transparansi. "white60" artinya putih 60%.
  // Digit pertama kode warna (99, 66, 33, 1A) menentukan seberapa transparan.
  // Putih transparan cocok di latar gelap untuk teks sekunder, garis, dll.
  static const white = Color(0xFFFFFFFF);
  static const white60 = Color(0x99FFFFFF); // teks sekunder
  static const white40 = Color(0x66FFFFFF); // placeholder / nonaktif
  static const white20 = Color(0x33FFFFFF); // garis tegas
  static const white10 = Color(0x1AFFFFFF); // garis pemisah

  // Warna aksen oranye untuk tombol utama dan hal yang perlu ditonjolkan.
  static const accent = Color(0xFFFB9826); // oranye: tombol utama
  static const accentPressed = Color(0xFFFA8805);
  // `onAccent = canvas`: warna teks di atas tombol oranye memakai warna latar
  // gelap (karena putih di atas oranye kurang kontras sehingga susah dibaca).
  static const onAccent = canvas; // teks di atas oranye (putih tidak lolos kontras)

  // Warna status (kuning, biru, hijau, merah) untuk badge pesanan dsb.
  // Warna status, semuanya kontras >= 4.5:1 di atas canvas
  static const amber = Color(0xFFF5B841);
  static const sky = Color(0xFF6CC4F5);
  static const green = Color(0xFF4CD39B);
  static const red = Color(0xFFFF6B6B);
}

// AppText = kumpulan gaya huruf. "TextStyle" = objek yang mengatur tampilan teks.
/// Skala tipografi Plus Jakarta Sans.
class AppText {
  // Nama keluarga font. Tanda "_" di depan = privat (hanya dipakai di file ini).
  static const _font = 'PlusJakartaSans';

  // display = gaya huruf paling besar (judul besar). Parameter yang dipakai:
  // fontFamily = jenis huruf, fontSize = ukuran, height = tinggi baris (kelipatan
  // ukuran), fontWeight = ketebalan (w700 = tebal), letterSpacing = jarak antar
  // huruf, color = warna.
  static const display = TextStyle(
    fontFamily: _font,
    fontSize: 40,
    height: 1.1,
    fontWeight: FontWeight.w700,
    letterSpacing: -0.8,
    color: AppColors.white,
  );
  // h1 = judul tingkat 1.
  static const h1 = TextStyle(
    fontFamily: _font,
    fontSize: 32,
    height: 1.18,
    fontWeight: FontWeight.w700,
    letterSpacing: -0.5,
    color: AppColors.white,
  );
  // h2 = judul tingkat 2.
  static const h2 = TextStyle(
    fontFamily: _font,
    fontSize: 24,
    height: 1.25,
    fontWeight: FontWeight.w700,
    letterSpacing: -0.3,
    color: AppColors.white,
  );
  // h3 = judul tingkat 3.
  static const h3 = TextStyle(
    fontFamily: _font,
    fontSize: 20,
    height: 1.3,
    fontWeight: FontWeight.w600,
    color: AppColors.white,
  );
  // title = judul kecil (misalnya judul di AppBar atau kartu).
  static const title = TextStyle(
    fontFamily: _font,
    fontSize: 17,
    height: 1.4,
    fontWeight: FontWeight.w600,
    color: AppColors.white,
  );
  // body = teks isi biasa.
  static const body = TextStyle(
    fontFamily: _font,
    fontSize: 15,
    height: 1.47,
    fontWeight: FontWeight.w400,
    color: AppColors.white,
  );
  // bodySm = teks isi yang lebih kecil, warnanya putih 60% (teks sekunder).
  static const bodySm = TextStyle(
    fontFamily: _font,
    fontSize: 13,
    height: 1.4,
    fontWeight: FontWeight.w400,
    color: AppColors.white60,
  );
  // label = teks kecil untuk label (tebal sedang).
  static const label = TextStyle(
    fontFamily: _font,
    fontSize: 13,
    height: 1.3,
    fontWeight: FontWeight.w600,
    color: AppColors.white,
  );

  // eyebrow = label kecil di atas judul, jarak antar huruf agak renggang.
  /// Label kecil huruf kapital (seperti label section di website).
  static const eyebrow = TextStyle(
    fontFamily: _font,
    fontSize: 12,
    height: 1.33,
    fontWeight: FontWeight.w600,
    letterSpacing: 1,
    color: AppColors.white60,
  );

  // price = gaya untuk harga. `FontFeature.tabularFigures()` membuat semua angka
  // punya lebar sama sehingga deretan harga rapi lurus.
  /// Angka/harga: digit sama lebar supaya rapi saat disusun.
  static const price = TextStyle(
    fontFamily: _font,
    fontSize: 17,
    height: 1.3,
    fontWeight: FontWeight.w700,
    color: AppColors.white,
    fontFeatures: [FontFeature.tabularFigures()],
  );
}

// AppSpace = ukuran jarak yang konsisten (kelipatan 4). "4.0" = bilangan
// desimal (double). Contoh: AppSpace.lg = 16. Dipakai untuk padding dan
// SizedBox supaya jarak antar elemen seragam di seluruh aplikasi.
/// Jarak (kelipatan 4).
class AppSpace {
  static const xs = 4.0;
  static const sm = 8.0;
  static const md = 12.0;
  static const lg = 16.0;
  static const gutter = 20.0; // jarak tepi layar
  static const xl = 24.0;
  static const xxl = 32.0;
  static const x3 = 40.0;
  static const x4 = 56.0;
}

// AppRadius = kelengkungan sudut. `BorderRadius.all(Radius.circular(2))` =
// sudut melengkung 2 piksel (sangat tegas, hampir siku).
/// Sudut tegas: 2px untuk tombol/input/badge, 4px untuk kartu & panel.
class AppRadius {
  static const small = BorderRadius.all(Radius.circular(2));
  static const card = BorderRadius.all(Radius.circular(4));
}

// AppMotion = lama animasi. "Duration(milliseconds: 150)" = 150 milidetik
// (0,15 detik). `curve` = pola kecepatan animasi: easeOutCubic = cepat di
// awal lalu melambat halus di akhir.
/// Durasi animasi.
class AppMotion {
  static const fast = Duration(milliseconds: 150);
  static const base = Duration(milliseconds: 250);
  static const slow = Duration(milliseconds: 400);
  static const curve = Curves.easeOutCubic;
}

// Fungsi pembuat tema aplikasi. Mengembalikan "ThemeData": paket aturan
// tampilan untuk seluruh aplikasi.
ThemeData buildAppTheme() {
  // ColorScheme = skema warna dasar. `.dark` = versi tema gelap.
  // primary = warna utama, onPrimary = warna teks di atas warna utama,
  // surface = warna latar, error = warna kesalahan, outline = warna garis.
  // `const` di depan variabel ini berarti nilainya tetap (tidak berubah).
  const scheme = ColorScheme.dark(
    primary: AppColors.accent,
    onPrimary: AppColors.onAccent,
    secondary: AppColors.accent,
    onSecondary: AppColors.onAccent,
    surface: AppColors.canvas,
    onSurface: AppColors.white,
    error: AppColors.red,
    onError: AppColors.canvas,
    outline: AppColors.white20,
    outlineVariant: AppColors.white10,
  );

  // Bentuk tombol (persegi dengan sudut tipis) dan ukuran minimum tombol
  // (lebar 64, tinggi 52). Dibuat sekali di sini supaya dipakai ulang oleh
  // semua jenis tombol di bawah.
  const buttonShape = RoundedRectangleBorder(borderRadius: AppRadius.small);
  const buttonSize = Size(64, 52);
  // `copyWith` = salin gaya yang sudah ada dengan mengubah sebagian (di sini
  // ukuran huruf jadi 15). "final" = variabel diisi sekali.
  final buttonText = AppText.label.copyWith(fontSize: 15);

  // Fungsi kecil di dalam fungsi: membuat garis tepi kotak input.
  // `[double width = 1]` = parameter opsional berbalut [ ] dengan nilai bawaan 1.
  OutlineInputBorder border(Color color, [double width = 1]) => OutlineInputBorder(
    borderRadius: AppRadius.small,
    borderSide: BorderSide(color: color, width: width),
  );

  // Mulai menyusun ThemeData. Tiap baris di dalamnya mengatur satu aspek.
  return ThemeData(
    // Pakai desain Material 3 (versi terbaru gaya Material).
    useMaterial3: true,
    // Tema gelap.
    brightness: Brightness.dark,
    // Pasang skema warna yang dibuat di atas.
    colorScheme: scheme,
    // Font bawaan seluruh aplikasi: Plus Jakarta Sans.
    fontFamily: 'PlusJakartaSans',
    // Warna latar belakang semua layar (Scaffold).
    scaffoldBackgroundColor: AppColors.canvas,
    // Efek riak saat disentuh (ripple).
    splashFactory: InkRipple.splashFactory,
    // textTheme = pemetaan gaya teks Material ke gaya buatan kita (AppText).
    // Jadi `Theme.of(context).textTheme.bodyLarge` akan memakai AppText.body.
    textTheme: const TextTheme(
      displayLarge: AppText.display,
      headlineLarge: AppText.h1,
      headlineMedium: AppText.h2,
      headlineSmall: AppText.h3,
      titleLarge: AppText.h3,
      titleMedium: AppText.title,
      titleSmall: AppText.label,
      bodyLarge: AppText.body,
      bodyMedium: AppText.body,
      bodySmall: AppText.bodySm,
      labelLarge: AppText.label,
    ),
    // Tema AppBar (bar judul di atas layar): latar gelap, tanpa bayangan
    // (elevation 0), judul rata kiri, ada garis tipis di bawahnya.
    appBarTheme: const AppBarTheme(
      backgroundColor: AppColors.canvas,
      surfaceTintColor: Colors.transparent,
      foregroundColor: AppColors.white,
      elevation: 0,
      scrolledUnderElevation: 0,
      centerTitle: false,
      titleTextStyle: AppText.title,
      shape: Border(bottom: BorderSide(color: AppColors.white10)),
    ),
    // Tema tombol utama (FilledButton): latar oranye, teks gelap, saat dinonaktifkan
    // jadi abu transparan.
    filledButtonTheme: FilledButtonThemeData(
      style: FilledButton.styleFrom(
        backgroundColor: AppColors.accent,
        foregroundColor: AppColors.onAccent,
        disabledBackgroundColor: AppColors.white10,
        disabledForegroundColor: AppColors.white40,
        minimumSize: buttonSize,
        padding: const EdgeInsets.symmetric(horizontal: AppSpace.xl),
        shape: buttonShape,
        textStyle: buttonText,
      ).copyWith(overlayColor: const WidgetStatePropertyAll(AppColors.accentPressed)),
    ),
    // Tema tombol bergaris tepi (OutlinedButton): teks putih, garis putih tipis.
    outlinedButtonTheme: OutlinedButtonThemeData(
      style: OutlinedButton.styleFrom(
        foregroundColor: AppColors.white,
        minimumSize: buttonSize,
        padding: const EdgeInsets.symmetric(horizontal: AppSpace.xl),
        side: const BorderSide(color: AppColors.white20),
        shape: buttonShape,
        textStyle: buttonText,
      ),
    ),
    // Tema tombol teks (TextButton): hanya teks oranye tanpa kotak.
    textButtonTheme: TextButtonThemeData(
      style: TextButton.styleFrom(
        foregroundColor: AppColors.accent,
        shape: buttonShape,
        textStyle: buttonText,
      ),
    ),
    // Tema kotak input (TextField): latar gelap, garis tepi, warna petunjuk
    // (hint), dan pesan error. Border berbeda untuk kondisi normal, sedang diketik
    // (focused), dan error.
    inputDecorationTheme: InputDecorationTheme(
      filled: true,
      fillColor: AppColors.sunken,
      contentPadding: const EdgeInsets.symmetric(horizontal: AppSpace.lg, vertical: 15),
      hintStyle: AppText.body.copyWith(color: AppColors.white40),
      prefixIconColor: AppColors.white60,
      suffixIconColor: AppColors.white60,
      errorStyle: AppText.bodySm.copyWith(color: AppColors.red),
      errorMaxLines: 2,
      border: border(AppColors.white20),
      enabledBorder: border(AppColors.white20),
      focusedBorder: border(AppColors.accent, 1.5),
      errorBorder: border(AppColors.red),
      focusedErrorBorder: border(AppColors.red, 1.5),
    ),
    // Garis pemisah (Divider) tipis berwarna putih transparan.
    dividerTheme: const DividerThemeData(color: AppColors.white10, thickness: 1, space: 1),
    // Indikator loading berputar berwarna oranye.
    progressIndicatorTheme: const ProgressIndicatorThemeData(color: AppColors.accent),
    // SnackBar = pesan singkat yang muncul di bawah layar. Dibuat melayang
    // (floating) dengan sudut tipis dan garis tepi.
    snackBarTheme: SnackBarThemeData(
      backgroundColor: AppColors.sunken,
      contentTextStyle: AppText.body,
      behavior: SnackBarBehavior.floating,
      shape: const RoundedRectangleBorder(
        borderRadius: AppRadius.card,
        side: BorderSide(color: AppColors.white20),
      ),
    ),
    // Tema dialog (kotak pop-up konfirmasi).
    dialogTheme: const DialogThemeData(
      backgroundColor: AppColors.sunken,
      surfaceTintColor: Colors.transparent,
      shape: RoundedRectangleBorder(
        borderRadius: AppRadius.card,
        side: BorderSide(color: AppColors.white10),
      ),
      titleTextStyle: AppText.h3,
      contentTextStyle: AppText.body,
    ),
    // Tema bottom sheet (panel yang muncul dari bawah) dengan pegangan geser.
    bottomSheetTheme: const BottomSheetThemeData(
      backgroundColor: AppColors.sunken,
      surfaceTintColor: Colors.transparent,
      shape: RoundedRectangleBorder(borderRadius: AppRadius.card),
      showDragHandle: true,
      dragHandleColor: AppColors.white20,
    ),
    // Tema Drawer (menu samping untuk seller dan admin).
    drawerTheme: const DrawerThemeData(
      backgroundColor: AppColors.sunken,
      surfaceTintColor: Colors.transparent,
      shape: RoundedRectangleBorder(),
    ),
    // Tema ListTile (baris daftar: ikon + teks), termasuk warna saat terpilih.
    listTileTheme: const ListTileThemeData(
      iconColor: AppColors.white60,
      textColor: AppColors.white,
      selectedColor: AppColors.accent,
      titleTextStyle: AppText.body,
      subtitleTextStyle: AppText.bodySm,
    ),
    // Tema TabBar (tab di bagian atas), indikator tab oranye.
    tabBarTheme: const TabBarThemeData(
      labelColor: AppColors.white,
      unselectedLabelColor: AppColors.white60,
      labelStyle: AppText.label,
      unselectedLabelStyle: AppText.label,
      indicatorColor: AppColors.accent,
      indicatorSize: TabBarIndicatorSize.tab,
      dividerColor: AppColors.white10,
    ),
    // Tema Chip (tombol pilihan kecil untuk filter). Saat dipilih, latar jadi oranye.
    chipTheme: ChipThemeData(
      backgroundColor: Colors.transparent,
      selectedColor: AppColors.accent,
      labelStyle: AppText.label,
      secondaryLabelStyle: AppText.label.copyWith(color: AppColors.onAccent),
      side: const BorderSide(color: AppColors.white20),
      shape: const RoundedRectangleBorder(borderRadius: AppRadius.small),
      showCheckmark: false,
      padding: const EdgeInsets.symmetric(horizontal: AppSpace.sm, vertical: AppSpace.sm),
    ),
    // Tema Switch (saklar on/off). Warnanya bergantung pada "state": sedang aktif,
    // sedang nonaktif, dan sebagainya.
    switchTheme: SwitchThemeData(
      // `resolveWith((states) {...})` = menentukan warna sesuai kondisi saklar.
      // `states` = kumpulan kondisi saat ini (disabled / selected).
      thumbColor: WidgetStateProperty.resolveWith((states) {
        // Kalau saklar nonaktif (tidak bisa disentuh), bulatan dibuat pudar.
        if (states.contains(WidgetState.disabled)) return AppColors.white40;
        // Operator "? :" (ternary) = singkatan if-else: kalau selected pakai warna
        // onAccent, kalau tidak pakai white60.
        return states.contains(WidgetState.selected) ? AppColors.onAccent : AppColors.white60;
      }),
      trackColor: WidgetStateProperty.resolveWith((states) {
        final selected = states.contains(WidgetState.selected);
        // (Komentar asli di atas menjelaskan bahwa switch yang tidak bisa diubah dibuat pudar.)
        // Switch yang tidak bisa diubah dibuat pudar.
        if (states.contains(WidgetState.disabled)) {
          // `withValues(alpha: 0.3)` = buat warna lebih transparan (30%).
          return selected ? AppColors.accent.withValues(alpha: 0.3) : AppColors.white10;
        }
        return selected ? AppColors.accent : AppColors.white10;
      }),
      trackOutlineColor: const WidgetStatePropertyAll(AppColors.white20),
    ),
    // Tema DatePicker (dialog pilih tanggal).
    datePickerTheme: const DatePickerThemeData(
      backgroundColor: AppColors.sunken,
      surfaceTintColor: Colors.transparent,
      shape: RoundedRectangleBorder(borderRadius: AppRadius.card),
    ),
    // Tema PopupMenu (menu kecil yang muncul saat menekan titik tiga).
    popupMenuTheme: const PopupMenuThemeData(
      color: AppColors.sunken,
      surfaceTintColor: Colors.transparent,
      shape: RoundedRectangleBorder(
        borderRadius: AppRadius.card,
        side: BorderSide(color: AppColors.white10),
      ),
      textStyle: AppText.body,
    ),
    // Tema tombol melayang (FloatingActionButton), misalnya tombol "+" di layar seller.
    floatingActionButtonTheme: const FloatingActionButtonThemeData(
      backgroundColor: AppColors.accent,
      foregroundColor: AppColors.onAccent,
      shape: RoundedRectangleBorder(borderRadius: AppRadius.small),
    ),
  );
}
