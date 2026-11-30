// ============================================================================
// buyer_shell.dart  (folder screens/buyer/)
// ----------------------------------------------------------------------------
// FILE INI UNTUK APA?
// "Kerangka" halaman utama BUYER: navigasi di bagian bawah layar dengan 5 tab
// (Beranda, Jelajah, Favorit, Pesanan, Profil). Seller dan admin tidak memakai
// ini, mereka memakai menu samping (drawer_shell.dart).
//
// DIPAKAI OLEH: role_home.dart (homeFor mengembalikan BuyerShell untuk buyer).
//
// ALUR GARIS BESAR:
// pengguna menyentuh tab -> _openTab(index) mengubah _index lewat setState ->
// build() dijalankan ulang -> body menampilkan halaman tab itu.
// ============================================================================
// "import" = meminjam kode dari paket lain. material = widget siap pakai.
import 'package:flutter/material.dart';
// lucide_icons_flutter = paket ikon.
import 'package:lucide_icons_flutter/lucide_icons.dart';

// File buatan sendiri: tema, dan lima halaman tab (beranda, jelajah, favorit,
// pesanan, profil).
import '../../theme/app_theme.dart';
import '../shared/bookings_screen.dart';
import '../shared/profile_screen.dart';
import 'explore_screen.dart';
import 'home_screen.dart';
import 'wishlist_screen.dart';

// "class" = cetakan. "extends StatefulWidget" = widget yang PUNYA state (data
// berubah): tab mana yang sedang aktif.
/// Halaman utama buyer dengan bottom navigation 5 tab.
class BuyerShell extends StatefulWidget {
  // Konstruktor. "const" = bisa dibuat konstan. `super.key` = teruskan penanda
  // unik widget ke induk.
  const BuyerShell({super.key});

  // "@override" = menimpa fungsi bawaan induk.
  @override
  // createState = membuat objek State. Tanda "_" = privat (hanya di file ini).
  State<BuyerShell> createState() => _BuyerShellState();
}

// State = "otak" StatefulWidget: tempat data berubah dan logikanya.
class _BuyerShellState extends State<BuyerShell> {
  // _index = nomor tab aktif (0 = Beranda). "int" = bilangan bulat. Bukan "final"
  // karena nilainya akan berubah.
  int _index = 0;

  // Fungsi pendek memakai "=>" (arrow = fungsi satu ekspresi). setState =
  // perintah Flutter: "data berubah, gambar ulang layar". Mengubah tab aktif.
  void _openTab(int index) => setState(() => _index = index);

  // "@override" untuk build.
  @override
  // "build" = fungsi wajib widget: menyusun tampilan. Dipanggil ulang tiap
  // setState.
  Widget build(BuildContext context) {
    // Daftar halaman untuk kelima tab, urutannya sama dengan urutan tab di bawah.
    final pages = [
      // Beranda. `onSearchTap: () => _openTab(1)` = fungsi kecil yang dititipkan:
      // kalau kotak pencarian di beranda ditekan, pindah ke tab Jelajah (index 1).
      HomeScreen(onSearchTap: () => _openTab(1)),
      // Jelajah. "const" = widget konstan (tidak berubah).
      const ExploreScreen(),
      // Favorit. Tombol "Mulai menjelajah" juga pindah ke tab Jelajah.
      WishlistScreen(onExplore: () => _openTab(1)),
      // Pesanan Saya (BookingsScreen dipakai bersama oleh seller).
      const BookingsScreen(title: 'Pesanan Saya'),
      // Profil.
      const ProfileScreen(),
    ];

    // Scaffold = kerangka layar Material: tempat body dan bottomNavigationBar.
    return Scaffold(
      // KeyedSubtree: halaman dibuat ulang setiap pindah tab sehingga datanya selalu terbaru.
      // body = isi layar. `pages[_index]` = ambil halaman sesuai tab aktif.
      // ValueKey(_index) = penanda unik yang berubah tiap pindah tab, sehingga
      // Flutter membuat halaman baru dan memuat ulang datanya.
      body: KeyedSubtree(key: ValueKey(_index), child: pages[_index]),
      // bottomNavigationBar = bar navigasi bawah. Dibungkus Container supaya bisa
      // diberi garis tipis di atasnya.
      bottomNavigationBar: Container(
        // decoration = dekorasi kotak. BoxDecoration + Border(top) = garis hanya di sisi
        // atas.
        decoration: const BoxDecoration(
          border: Border(top: BorderSide(color: AppColors.white10)),
        ),
        // BottomNavigationBar = bar tab di bawah layar.
        child: BottomNavigationBar(
          // currentIndex = tab yang sedang aktif (disorot).
          currentIndex: _index,
          // onTap = dipanggil saat tab disentuh, mengirim nomor tab. `_openTab` tanpa
          // kurung = fungsi "dititipkan".
          onTap: _openTab,
          // type fixed = semua tab terlihat dan lebarnya tetap.
          type: BottomNavigationBarType.fixed,
          // Warna dan gaya bar: latar gelap, tanpa bayangan, tab aktif oranye, tab
          // lain abu.
          backgroundColor: AppColors.canvas,
          elevation: 0,
          selectedItemColor: AppColors.accent,
          unselectedItemColor: AppColors.white60,
          selectedLabelStyle: AppText.label.copyWith(fontSize: 11),
          unselectedLabelStyle: AppText.label.copyWith(fontSize: 11),
          // items = daftar tab. Tiap BottomNavigationBarItem berisi ikon dan label.
          // "const" = daftar konstan.
          items: const [
            BottomNavigationBarItem(icon: Icon(LucideIcons.house, size: 22), label: 'Beranda'),
            BottomNavigationBarItem(icon: Icon(LucideIcons.compass, size: 22), label: 'Jelajah'),
            BottomNavigationBarItem(icon: Icon(LucideIcons.heart, size: 22), label: 'Favorit'),
            BottomNavigationBarItem(icon: Icon(LucideIcons.ticket, size: 22), label: 'Pesanan'),
            BottomNavigationBarItem(icon: Icon(LucideIcons.user, size: 22), label: 'Profil'),
          ],
        ),
      ),
    );
  }
}
