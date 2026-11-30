// ============================================================================
// main.dart
// ----------------------------------------------------------------------------
// FILE INI UNTUK APA?
// Ini PINTU MASUK aplikasi Vita Travel. Saat aplikasi dibuka, Flutter mencari
// fungsi `main()` di file ini dan menjalankannya pertama kali.
//
// APA YANG DIKERJAKAN FILE INI?
// 1. Menyiapkan format tanggal Bahasa Indonesia.
// 2. Memasang "Provider" (tempat menyimpan data yang dipakai banyak layar,
//    yaitu data login dan data wishlist).
// 3. Membuat MaterialApp: kerangka utama aplikasi (judul, tema gelap, bahasa,
//    dan layar pertama yang tampil yaitu SplashScreen).
// 4. Mengatur apa yang terjadi kalau sesi login habis (token ditolak server):
//    pengguna otomatis dibawa kembali ke halaman login.
//
// ALUR GARIS BESAR:
// main() -> runApp() -> VitaTravelApp -> MaterialApp -> SplashScreen
//        -> (cek login) -> halaman sesuai peran (buyer / seller / admin)
// ============================================================================
// "import" = meminjam kode dari paket lain. Paket material berisi widget siap
// pakai ala Google (tombol, teks, kotak input, dll).
import 'package:flutter/material.dart';
// Paket localizations: berisi terjemahan teks bawaan Flutter (nama tombol,
// kalender, dll) supaya bisa tampil dalam Bahasa Indonesia.
import 'package:flutter_localizations/flutter_localizations.dart';
// Paket intl dipakai untuk format tanggal/angka. File ini berisi fungsi
// `initializeDateFormatting` untuk memuat nama hari & bulan sesuai bahasa.
import 'package:intl/date_symbol_data_local.dart';
// Paket provider: alat untuk berbagi data (state) ke banyak layar sekaligus.
import 'package:provider/provider.dart';

// Import di bawah ini memakai alamat relatif: file buatan kita sendiri di
// dalam folder lib/ (bukan paket dari luar).
// AuthProvider = penyimpan data login (siapa yang sedang masuk).
import 'providers/auth_provider.dart';
// WishlistProvider = penyimpan daftar favorit milik buyer.
import 'providers/wishlist_provider.dart';
// LoginScreen = halaman login.
import 'screens/auth/login_screen.dart';
// SplashScreen = layar pembuka (logo) yang mengecek apakah pengguna sudah login.
import 'screens/splash_screen.dart';
// ApiService = kelas pemanggil REST API; di sini kita pakai untuk mendeteksi
// token yang ditolak server.
import 'services/api_service.dart';
// buildAppTheme = fungsi yang membuat tema gelap aplikasi (warna, font, dll).
import 'theme/app_theme.dart';

// "final" = variabel yang nilainya hanya boleh diisi SEKALI, lalu tidak bisa
// diganti lagi.
// GlobalKey<NavigatorState> = "kunci" untuk mengendalikan Navigator (pengatur
// tumpukan halaman) dari mana saja, bahkan dari luar widget. Berguna saat
// sesi habis dan kita perlu pindah ke halaman login tanpa punya `context`.
/// Dipakai untuk pindah ke halaman login dari luar widget (saat sesi habis).
final navigatorKey = GlobalKey<NavigatorState>();

// "Future<void>" = fungsi yang selesainya butuh waktu dan tidak mengembalikan
// nilai ("void" = kosong). "async" = fungsi ini boleh memakai "await"
// (menunggu pekerjaan yang lama selesai dulu).
// main() = fungsi pertama yang dijalankan saat aplikasi dibuka.
Future<void> main() async {
  // Wajib dipanggil kalau sebelum runApp() kita sudah mengerjakan hal "async".
  // Ini memastikan Flutter sudah siap dulu.
  WidgetsFlutterBinding.ensureInitialized();
  // "await" = tunggu sampai pekerjaan ini selesai baru lanjut ke baris berikut.
  // Di sini memuat data nama hari & bulan untuk locale 'id_ID'.
  await initializeDateFormatting('id_ID'); // nama hari & bulan dalam Bahasa Indonesia

  // runApp = menyalakan aplikasi dan memasang widget paling atas ke layar.
  // Ingat: "Widget" itu seperti balok LEGO. Layar dibangun dengan menyusun
  // widget-widget kecil.
  runApp(
    // MultiProvider = membungkus aplikasi dengan BANYAK provider sekaligus.
    // Hasilnya, semua layar di bawahnya bisa membaca data login dan wishlist.
    MultiProvider(
      // Daftar provider yang disediakan untuk seluruh aplikasi.
      providers: [
        // ChangeNotifierProvider = membuat satu objek AuthProvider dan memberi tahu
        // layar-layar yang "mendengarkan" kalau isinya berubah.
        // `create: (context) => ...` = fungsi yang dipanggil untuk membuat objeknya.
        // "=>" (arrow) = cara singkat menulis fungsi yang isinya satu ekspresi.
        ChangeNotifierProvider(create: (context) => AuthProvider()),
        // Sama seperti di atas, tapi untuk data wishlist.
        ChangeNotifierProvider(create: (context) => WishlistProvider()),
      ],
      // "child" = widget yang dibungkus provider. "const" = widget ini tidak
      // pernah berubah, jadi Flutter tidak perlu membuatnya berulang-ulang (hemat).
      child: const VitaTravelApp(),
    ),
  );
}

// "class" = cetakan/blueprint untuk membuat objek. "extends" = mewarisi:
// VitaTravelApp mengambil semua sifat StatefulWidget.
// StatefulWidget = widget yang PUNYA state (data yang bisa berubah). Dipakai di
// sini karena kita perlu `initState` untuk memasang pendeteksi sesi habis.
class VitaTravelApp extends StatefulWidget {
  // Konstruktor (fungsi pembuat objek). "const" = objeknya bisa dibuat sekali
  // saja. `super.key` = meneruskan "key" (penanda unik widget) ke kelas induk.
  const VitaTravelApp({super.key});

  // "@override" = tanda bahwa kita menimpa (mengganti) fungsi milik kelas induk.
  @override
  // createState = membuat objek State yang menyimpan data widget ini.
  // Tanda "_" di depan nama (_VitaTravelAppState) artinya PRIVAT: hanya bisa
  // dipakai di dalam file ini.
  State<VitaTravelApp> createState() => _VitaTravelAppState();
}

// State = "otak" dari StatefulWidget: tempat menyimpan data yang bisa
// berubah dan menjalankan logikanya. `<VitaTravelApp>` memberi tahu State ini
// milik widget yang mana.
class _VitaTravelAppState extends State<VitaTravelApp> {
  @override
  // initState = dijalankan SEKALI saat State pertama kali dibuat.
  void initState() {
    // super.initState() = jalankan dulu initState bawaan induknya (wajib).
    super.initState();
    // Kita titipkan fungsi `_onSessionExpired` ke ApiService. Nanti kalau server
    // menjawab 401 (token tidak valid / kadaluarsa), ApiService akan memanggil
    // fungsi ini. Perhatikan: tidak ada tanda kurung (), artinya fungsinya
    // "dititipkan", bukan "dijalankan sekarang".
    ApiService.onUnauthorized = _onSessionExpired;
  }

  /// Token ditolak server (401): hapus sesi lalu kembali ke halaman login.
  // Fungsi ini dipanggil saat sesi habis. "Future<void> ... async" = fungsi
  // yang boleh memakai await.
  Future<void> _onSessionExpired() async {
    // context.read<AuthProvider>() = mengambil objek AuthProvider SEKALI saja,
    // tanpa ikut "mendengarkan" perubahan. "context" = posisi widget ini di
    // pohon widget; lewat context kita bisa menemukan Provider di atasnya.
    final auth = context.read<AuthProvider>();
    // Kalau memang tidak ada yang login (user kosong/null), tidak ada yang perlu
    // dilakukan, keluar saja. "null" = kosong / tidak ada nilai.
    if (auth.user == null) return;
    // Kosongkan daftar wishlist supaya tidak bocor ke akun lain.
    context.read<WishlistProvider>().clear();
    // Hapus token dan data user dari penyimpanan (logout).
    await auth.logout();
    // navigatorKey.currentState = Navigator yang sedang aktif. Tanda "?." artinya
    // "kalau tidak null, baru panggil fungsinya" (aman dari error null).
    // pushAndRemoveUntil = buka halaman baru DAN buang halaman-halaman lama.
    navigatorKey.currentState?.pushAndRemoveUntil(
      // MaterialPageRoute = "jalur" perpindahan halaman bergaya Material.
      MaterialPageRoute(
        // "builder" = fungsi yang membangun halaman tujuan, yaitu LoginScreen dengan
        // pesan peringatan bahwa sesi berakhir.
        builder: (context) => const LoginScreen(message: 'Sesi login berakhir, silakan login lagi'),
      ),
      // Kondisi `(route) => false` artinya: SEMUA halaman lama dibuang, jadi
      // pengguna tidak bisa menekan tombol back untuk kembali ke halaman sebelumnya.
      (route) => false,
    );
  }

  // "build" = fungsi yang WAJIB ada di widget. Isinya menyusun tampilan.
  // Flutter memanggil build() setiap kali tampilan perlu digambar ulang.
  // Fungsi ini mengembalikan Widget (balok LEGO yang akan ditampilkan).
  @override
  Widget build(BuildContext context) {
    // MaterialApp = widget kerangka utama aplikasi bergaya Material Design.
    // Dia mengurus tema, navigasi, bahasa, dan halaman awal.
    return MaterialApp(
      // Judul aplikasi (terlihat di task switcher Android).
      title: 'Vita Travel',
      // Sembunyikan pita "DEBUG" di pojok kanan atas layar.
      debugShowCheckedModeBanner: false,
      // Pasang navigatorKey tadi supaya kita bisa pindah halaman dari luar widget.
      navigatorKey: navigatorKey,
      // Tema gelap aplikasi, dibuat oleh fungsi buildAppTheme() di app_theme.dart.
      theme: buildAppTheme(),
      // Bahasa utama: Indonesia (id) negara Indonesia (ID).
      locale: const Locale('id', 'ID'),
      // Daftar bahasa yang didukung aplikasi: Indonesia dan Inggris.
      supportedLocales: const [Locale('id', 'ID'), Locale('en')],
      // Delegate = "penerjemah" teks bawaan Flutter (tombol OK, kalender, dll).
      localizationsDelegates: const [
        GlobalMaterialLocalizations.delegate,
        GlobalWidgetsLocalizations.delegate,
        GlobalCupertinoLocalizations.delegate,
      ],
      // Layar pertama yang tampil: SplashScreen (layar pembuka).
      home: const SplashScreen(),
    );
  }
}
