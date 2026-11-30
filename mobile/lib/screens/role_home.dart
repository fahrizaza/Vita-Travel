// ============================================================================
// role_home.dart  (folder screens/)
// ----------------------------------------------------------------------------
// FILE INI UNTUK APA?
// "Penunjuk jalan" berdasarkan PERAN (role). Aplikasi ini punya 3 peran:
// buyer (navigasi bawah 5 tab), seller (menu samping), dan admin (menu samping).
// File ini menentukan halaman utama mana yang dibuka setelah login/daftar,
// dan membuka halaman itu.
//
// DIPAKAI OLEH: splash_screen, login_screen, register_screen.
//
// ALUR GARIS BESAR:
// openHome(context, user) -> homeFor(user) memilih layar sesuai role ->
// Navigator membuka layar itu dan membuang halaman sebelumnya (login/splash).
// ============================================================================
// "import" = meminjam kode dari paket lain. material = widget siap pakai.
import 'package:flutter/material.dart';
// provider = alat berbagi data; di sini dipakai untuk context.read.
import 'package:provider/provider.dart';

// File buatan sendiri: model User, WishlistProvider, dan tiga "shell"
// (kerangka halaman utama) milik admin, buyer, dan seller.
import '../models/user.dart';
import '../providers/wishlist_provider.dart';
import 'admin/admin_shell.dart';
import 'buyer/buyer_shell.dart';
import 'seller/seller_shell.dart';

// Fungsi yang mengembalikan Widget (layar) sesuai peran user.
// "Widget" = balok LEGO penyusun tampilan.
/// Pembatasan tampilan per role: setiap role punya halaman utama sendiri.
// `Widget homeFor(User user)` = menerima objek User, mengembalikan Widget.
Widget homeFor(User user) {
  // "switch" ekspresi: cocokkan `user.role` ke tiap kasus; "=>" memberi hasilnya.
  return switch (user.role) {
    // Kalau role 'admin' -> AdminShell. "const" = widget konstan.
    'admin' => const AdminShell(),
    'seller' => const SellerShell(),
    // Tanda "_" = "selain semua di atas" (kasus cadangan) -> buyer.
    _ => const BuyerShell(),
  };
}

// Membuka halaman utama dan menghapus riwayat halaman sebelumnya.
// "void" = tidak mengembalikan nilai. BuildContext = posisi layar di pohon
// widget.
/// Buka halaman utama sesuai role dan hapus riwayat halaman sebelumnya (login/splash).
// Fungsi menerima context dan user yang baru login.
void openHome(BuildContext context, User user) {
  // Kalau yang login buyer, muat daftar favoritnya dari server lebih dulu.
  // context.read<WishlistProvider>() = ambil provider SEKALI (tanpa mendengarkan
  // perubahan), lalu panggil load().
  if (user.isBuyer) context.read<WishlistProvider>().load();
  // Navigator.of(context) = pengatur tumpukan halaman. pushAndRemoveUntil =
  // buka halaman baru DAN buang halaman-halaman lama.
  Navigator.of(
    context,
  // MaterialPageRoute = jalur perpindahan halaman. builder membuat layar tujuan
  // lewat homeFor. `(route) => false` = buang SEMUA halaman sebelumnya, jadi
  // tombol back tidak kembali ke halaman login.
  ).pushAndRemoveUntil(MaterialPageRoute(builder: (context) => homeFor(user)), (route) => false);
}
