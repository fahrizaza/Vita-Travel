// ============================================================================
// splash_screen.dart  (folder screens/)
// ----------------------------------------------------------------------------
// FILE INI UNTUK APA?
// Layar PEMBUKA (splash) yang tampil pertama kali: logo + nama aplikasi +
// indikator berputar. Sambil menampilkan itu, aplikasi diam-diam mengecek
// apakah ada token login yang tersimpan di HP.
//
// DIPAKAI OLEH: main.dart (sebagai `home` MaterialApp).
//
// ALUR GARIS BESAR:
// 1. initState -> _start().
// 2. _start() memanggil AuthProvider.restoreSession() (cek token ke server).
// 3. Kalau tidak ada user -> pindah ke LoginScreen.
//    Kalau ada user       -> openHome (halaman sesuai peran).
// 4. Kalau server tidak bisa dihubungi -> tampil pesan error + tombol
//    "Coba lagi".
// ============================================================================
// "import" = meminjam kode dari paket lain. material = widget siap pakai.
import 'package:flutter/material.dart';
// provider = berbagi data antar layar (membaca AuthProvider).
import 'package:provider/provider.dart';

// File buatan sendiri: AuthProvider, ApiService (ApiException), tema, tombol,
// logo, layar login, dan role_home (openHome).
import '../providers/auth_provider.dart';
import '../services/api_service.dart';
import '../theme/app_theme.dart';
import '../widgets/app_button.dart';
import '../widgets/vita_logo.dart';
import 'auth/login_screen.dart';
import 'role_home.dart';

// "class" = cetakan. "extends StatefulWidget" = widget yang PUNYA state (data
// yang bisa berubah). Dipakai karena layar ini punya `_error` yang berubah.
/// Halaman pertama: cek token tersimpan, lalu arahkan ke login atau halaman utama.
class SplashScreen extends StatefulWidget {
  // Konstruktor. "const" = bisa dibuat konstan. `super.key` = teruskan penanda
  // unik widget ke induk.
  const SplashScreen({super.key});

  // "@override" = menimpa fungsi bawaan induk.
  @override
  // createState = membuat objek State yang menyimpan data layar ini. Tanda "_"
  // di depan nama = privat (hanya dipakai di file ini).
  State<SplashScreen> createState() => _SplashScreenState();
}

// State = "otak" StatefulWidget: tempat data berubah dan logikanya.
// `<SplashScreen>` = State ini milik SplashScreen.
class _SplashScreenState extends State<SplashScreen> {
  // `String?` = teks yang boleh null ("?" = null safety). null berarti tidak ada
  // error. Kalau ada isinya, layar menampilkan pesan error.
  String? _error;

  // "@override" untuk initState.
  @override
  // initState = dijalankan SEKALI saat State pertama kali dibuat. Tempat yang
  // tepat untuk memulai pekerjaan awal.
  void initState() {
    // Wajib memanggil initState milik induk lebih dulu.
    super.initState();
    // Mulai proses pengecekan sesi.
    _start();
  }

  // "Future<void>" = fungsi yang butuh waktu & tidak mengembalikan nilai.
  // "async" = boleh memakai "await" (menunggu pekerjaan lama selesai).
  Future<void> _start() async {
    // setState = perintah Flutter: "data berubah, gambar ulang layar". Di sini
    // kita hapus error lama (jadi null) supaya spinner kembali tampil.
    setState(() => _error = null);
    // context.read<AuthProvider>() = ambil AuthProvider SEKALI, tanpa ikut
    // mendengarkan perubahan. "context" = posisi layar ini di pohon widget.
    final auth = context.read<AuthProvider>();
    // try = coba jalankan; kalau ada error, ditangkap blok "on" di bawah.
    try {
      // "await" = tunggu pengecekan token ke server selesai.
      await auth.restoreSession();
    // "on ApiException catch (error)" = tangkap error dari API (misalnya server
    // mati) dan beri nama `error`.
    } on ApiException catch (error) {
      // Simpan pesan error supaya tampil di layar, lalu "return" = hentikan fungsi.
      setState(() => _error = error.message);
      return;
    }
    // `mounted` = apakah layar ini masih ada? `!mounted` = sudah tidak ada. Setelah
    // menunggu, pengguna mungkin sudah menutup aplikasi, jadi cek dulu.
    if (!mounted) return;

    // Ambil data user hasil pengecekan. `final` = diisi sekali.
    final user = auth.user;
    // null = tidak ada sesi login yang valid.
    if (user == null) {
      // pushReplacement = ganti halaman sekarang dengan halaman baru (splash
      // tidak bisa dikembalikan lewat tombol back).
      Navigator.of(
        context,
      ).pushReplacement(MaterialPageRoute(builder: (context) => const LoginScreen()));
    // Selain itu (ada user), buka halaman utama sesuai peran lewat openHome.
    } else {
      openHome(context, user);
    }
  }

  // "@override" untuk build.
  @override
  // "build" = fungsi wajib widget: menyusun tampilan. Dipanggil ulang tiap
  // setState.
  Widget build(BuildContext context) {
    // Scaffold = kerangka layar Material (tempat body, AppBar, dll).
    return Scaffold(
      // Center = menaruh isi di tengah layar.
      body: Center(
        // Padding = jarak kosong di sekeliling isi.
        child: Padding(
          padding: const EdgeInsets.all(AppSpace.x3),
          // Column = menyusun widget VERTIKAL dari atas ke bawah.
          child: Column(
            // `MainAxisSize.min` = Column hanya setinggi isinya.
            mainAxisSize: MainAxisSize.min,
            // children = daftar widget di dalam Column.
            children: [
              // Logo aplikasi ukuran 88.
              const VitaLogo(size: 88),
              // SizedBox = kotak kosong sebagai jarak antar widget.
              const SizedBox(height: AppSpace.lg),
              // Teks nama aplikasi dengan gaya judul (AppText.h2 dari tema).
              Text('Vita Travel', style: AppText.h2),
              const SizedBox(height: AppSpace.xs),
              // Teks slogan.
              Text('Paket trip & pemandu lokal', style: AppText.bodySm),
              const SizedBox(height: AppSpace.x3),
              // Kalau _error masih kosong (null), tampilkan spinner loading; kalau ada
              // error, tampilkan pesan dan tombol coba lagi. Ini "collection-if/else".
              if (_error == null)
                const SizedBox(
                  width: 24,
                  height: 24,
                  // CircularProgressIndicator = lingkaran berputar.
                  child: CircularProgressIndicator(strokeWidth: 2),
                )
              // "else ...[ ]" = bagian untuk kondisi error. `...` ("spread") = tuang isi
              // daftar kecil ke daftar besar.
              else ...[
                // `_error!` = tanda "!" artinya "saya yakin tidak null" (aman karena di
                // cabang ini pasti ada isinya).
                Text(_error!, style: AppText.bodySm, textAlign: TextAlign.center),
                const SizedBox(height: AppSpace.lg),
                // Tombol "Coba lagi": `onPressed: _start` memanggil lagi _start. Tidak ada
                // tanda kurung, artinya fungsi "dititipkan", bukan langsung dijalankan.
                AppButton(label: 'Coba lagi', onPressed: _start, variant: ButtonVariant.secondary),
              ],
            ],
          ),
        ),
      ),
    );
  }
}
