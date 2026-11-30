// ============================================================================
// wishlist_screen.dart  (folder screens/buyer/)
// ----------------------------------------------------------------------------
// FILE INI UNTUK APA?
// Tab FAVORIT milik buyer: menampilkan daftar listing yang ditandai hati.
// Datanya berasal dari WishlistProvider, sehingga kalau hati ditekan di layar
// lain, daftar di sini ikut berubah.
//
// DIPAKAI OLEH: buyer_shell.dart (tab ketiga).
//
// ALUR GARIS BESAR:
// initState -> load() ambil favorit dari server -> build() memilih tampilan:
// loading / error / kosong / daftar kartu. Tarik layar ke bawah = muat ulang.
// ============================================================================
// "import" = meminjam kode dari paket lain. material = widget siap pakai.
import 'package:flutter/material.dart';
// lucide_icons_flutter = ikon.
import 'package:lucide_icons_flutter/lucide_icons.dart';
// provider = berbagi data antar layar (context.watch/read).
import 'package:provider/provider.dart';

// File buatan sendiri: WishlistProvider, tema, kartu listing, dan widget
// kondisi (LoadingList, ErrorState, EmptyState).
import '../../providers/wishlist_provider.dart';
import '../../theme/app_theme.dart';
import '../../widgets/listing_card.dart';
import '../../widgets/states.dart';

// "class" = cetakan. "extends StatefulWidget" = widget yang PUNYA state. (State
// dibutuhkan di sini untuk menjalankan initState.)
/// Daftar listing favorit (data dari WishlistProvider).
class WishlistScreen extends StatefulWidget {
  // "final" = diisi sekali. VoidCallback = fungsi tanpa parameter dan tanpa hasil.
  // Dipanggil saat tombol "Mulai menjelajah" ditekan (pindah ke tab Jelajah).
  final VoidCallback onExplore;

  // Konstruktor. "const" = bisa konstan. `super.key` = penanda unik ke induk.
  // "required" = parameter WAJIB diisi.
  const WishlistScreen({super.key, required this.onExplore});

  // "@override" = menimpa fungsi bawaan induk.
  @override
  // createState = membuat objek State. Tanda "_" = privat.
  State<WishlistScreen> createState() => _WishlistScreenState();
}

// State = "otak" StatefulWidget. Di sini tidak ada data sendiri (semua ada di
// WishlistProvider), hanya logika memuat data.
class _WishlistScreenState extends State<WishlistScreen> {
  // "@override" untuk initState.
  @override
  // initState = dijalankan SEKALI saat State dibuat.
  void initState() {
    // Wajib panggil initState induk dulu.
    super.initState();
    // (Komentar asli di bawah: muat ulang setiap kali tab dibuka.)
    // Muat ulang setiap kali tab dibuka.
    // addPostFrameCallback = "jalankan setelah layar selesai digambar pertama
    // kali" (aman untuk memicu perubahan data). `(_) => ...` = fungsi kecil.
    // context.read<WishlistProvider>() = ambil provider SEKALI (tanpa mendengarkan),
    // lalu load() meminta daftar favorit ke server.
    WidgetsBinding.instance.addPostFrameCallback((_) => context.read<WishlistProvider>().load());
  }

  // "@override" untuk build.
  @override
  // "build" = fungsi wajib widget: menyusun tampilan.
  Widget build(BuildContext context) {
    // context.watch<WishlistProvider>() = ambil provider DAN ikut mendengarkan:
    // kalau datanya berubah, build ini jalan ulang.
    final wishlist = context.watch<WishlistProvider>();

    // `Widget body;` = variabel yang akan diisi sesuai kondisi di bawah.
    // (Widget itu seperti balok LEGO.)
    Widget body;
    // Kalau sedang memuat dan daftar masih kosong -> kerangka loading.
    // "&&" = DAN.
    if (wishlist.loading && wishlist.items.isEmpty) {
      body = const LoadingList();
    // Kalau ada error -> ErrorState. `wishlist.error!` = tanda "!" yakin tidak null.
    // `onRetry: wishlist.load` = tombol "Coba lagi" memanggil load.
    } else if (wishlist.error != null) {
      body = ErrorState(message: wishlist.error!, onRetry: wishlist.load);
    // Kalau daftar kosong -> EmptyState (ikon hati, judul, pesan, tombol).
    } else if (wishlist.items.isEmpty) {
      body = EmptyState(
        icon: LucideIcons.heart,
        title: 'Belum ada favorit',
        message: 'Ketuk ikon hati pada trip atau pemandu untuk menyimpannya di sini.',
        actionLabel: 'Mulai menjelajah',
        // `widget.onExplore` = mengambil fungsi dari widget induk (WishlistScreen).
        onAction: widget.onExplore,
      );
    // Selain itu -> tampilkan daftar kartu.
    } else {
      // RefreshIndicator = fitur tarik ke bawah untuk muat ulang. onRefresh =
      // fungsi yang dijalankan.
      body = RefreshIndicator(
        onRefresh: wishlist.load,
        // ListView.separated = daftar yang bisa digulir dengan pemisah antar item.
        child: ListView.separated(
          // padding fromLTRB = jarak kiri, atas, kanan, bawah.
          padding: const EdgeInsets.fromLTRB(
            AppSpace.gutter,
            AppSpace.sm,
            AppSpace.gutter,
            AppSpace.x3,
          ),
          // itemCount = jumlah item.
          itemCount: wishlist.items.length,
          // separatorBuilder = pembuat pemisah (jarak kosong setinggi AppSpace.lg).
          separatorBuilder: (context, index) => const SizedBox(height: AppSpace.lg),
          // itemBuilder = pembuat tiap item: satu ListingCard untuk tiap listing.
          itemBuilder: (context, index) => ListingCard(listing: wishlist.items[index], height: 300),
        ),
      );
    }

    // SafeArea = hindari notch/status bar. `bottom: false` = bagian bawah tidak
    // perlu dihindari (sudah ada bar navigasi).
    return SafeArea(
      bottom: false,
      // Column = menyusun widget VERTIKAL: judul lalu isi.
      child: Column(
        // Rata kiri.
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          // Padding = jarak kosong di sekeliling judul.
          Padding(
            padding: const EdgeInsets.fromLTRB(
              AppSpace.gutter,
              AppSpace.lg,
              AppSpace.gutter,
              AppSpace.md,
            ),
            // Judul halaman "Favorit".
            child: Text('Favorit', style: AppText.h1),
          ),
          // Expanded = isi (body) memakai semua ruang sisa di bawah judul.
          Expanded(child: body),
        ],
      ),
    );
  }
}
