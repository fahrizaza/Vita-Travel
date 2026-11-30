// ============================================================================
// bookings_screen.dart  (folder screens/shared/)
// ----------------------------------------------------------------------------
// FILE INI UNTUK APA?
// Daftar PESANAN dengan tiga tab: Berjalan, Selesai, Dibatalkan. Layar ini
// dipakai BERSAMA (shared) oleh buyer dan seller. Isi daftarnya diatur oleh
// backend: buyer melihat pesanannya sendiri, seller melihat pesanan masuk.
//
// DIPAKAI OLEH: buyer_shell (tab "Pesanan") dan seller_shell (menu "Pesanan").
//
// ALUR GARIS BESAR:
// BookingService.getBookings() -> AsyncBody menunggu -> TabBarView membagi
// pesanan ke tiga tab -> ketuk baris -> BookingDetailScreen -> kembali ->
// daftar dimuat ulang (status mungkin berubah).
// ============================================================================
// "import" = meminjam kode dari paket lain. material = widget siap pakai.
import 'package:flutter/material.dart';
// lucide_icons_flutter = ikon.
import 'package:lucide_icons_flutter/lucide_icons.dart';
// provider = berbagi data antar layar.
import 'package:provider/provider.dart';

// File buatan sendiri: model, provider, service, tema, widget, dan layar detail.
import '../../models/booking.dart';
import '../../providers/auth_provider.dart';
import '../../services/booking_service.dart';
import '../../theme/app_theme.dart';
import '../../widgets/listing_card.dart';
import '../../widgets/states.dart';
import 'booking_detail_screen.dart';

// "class" = cetakan. "extends StatefulWidget" = widget yang PUNYA state.
/// Daftar pesanan dengan tab Berjalan / Selesai / Dibatalkan.
/// Buyer melihat pesanannya sendiri, seller melihat pesanan masuk (diatur oleh backend).
class BookingsScreen extends StatefulWidget {
  // (Komentar asli: judul besar untuk buyer; kosong untuk seller.)
  /// Judul besar di atas (buyer). Kosongkan jika halaman sudah punya AppBar (seller).
  // `String?` = teks yang boleh null ("?" = null safety). null = tanpa judul
  // besar.
  final String? title;

  // Konstruktor: "const", `super.key`, `this.title` (opsional).
  const BookingsScreen({super.key, this.title});

  // "@override" = menimpa fungsi bawaan induk.
  @override
  // createState = membuat objek State. "_" = privat.
  State<BookingsScreen> createState() => _BookingsScreenState();
}

// State = "otak" StatefulWidget.
class _BookingsScreenState extends State<BookingsScreen> {
  // "late" = diisi saat pertama dipakai. Future<List<Booking>> = daftar pesanan
  // yang datang nanti. Langsung diisi dengan memanggil API.
  late Future<List<Booking>> _future = BookingService.getBookings();

  // Muat ulang: buat Future baru di dalam setState supaya layar digambar ulang.
  // "=>" = fungsi satu baris.
  void _reload() => setState(() => _future = BookingService.getBookings());

  // Membuka detail pesanan. "Future<void>" = butuh waktu; "async" = boleh "await".
  Future<void> _open(Booking booking) async {
    // Navigator.push = buka halaman baru di atas yang sekarang. "await" = tunggu
    // sampai halaman itu ditutup.
    await Navigator.push(
      context,
      // MaterialPageRoute = jalur pindah halaman; builder membuat BookingDetailScreen
      // dengan id pesanan yang dipilih.
      MaterialPageRoute(builder: (context) => BookingDetailScreen(bookingId: booking.id)),
    );
    // Setelah kembali, muat ulang daftar karena status pesanan mungkin berubah.
    _reload(); // status mungkin berubah
  }

  // "@override" untuk build.
  @override
  // "build" = fungsi wajib widget: menyusun tampilan.
  Widget build(BuildContext context) {
    // context.watch<AuthProvider>() = ambil AuthProvider DAN ikut mendengarkan.
    // `user?.isSeller ?? false` = "?." aman null, "??" = kalau null anggap false.
    final isSeller = context.watch<AuthProvider>().user?.isSeller ?? false;
    // Daftar tab. Tiap tab adalah "record" (pasangan): teks judul tab + fungsi
    // penyaring. `(Booking booking) => booking.isOngoing` = fungsi kecil: menerima
    // satu pesanan dan menjawab true/false apakah pesanan itu masuk tab ini.
    final tabs = [
      ('Berjalan', (Booking booking) => booking.isOngoing),
      ('Selesai', (Booking booking) => booking.status == 'completed'),
      ('Dibatalkan', (Booking booking) => booking.status == 'cancelled'),
    ];

    // SafeArea = hindari notch/status bar. `bottom: false` = bagian bawah tidak
    // perlu dihindari.
    return SafeArea(
      bottom: false,
      // `top: widget.title != null` = hindari status bar di atas hanya kalau ada
      // judul besar (kalau tidak, AppBar halaman induk yang mengurusnya).
      top: widget.title != null,
      // DefaultTabController = pengatur tab. length = jumlah tab.
      child: DefaultTabController(
        length: tabs.length,
        // Column = menyusun widget VERTIKAL: judul, TabBar, lalu isi tab.
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // "if" di dalam daftar (collection-if): judul hanya tampil kalau title ada.
            if (widget.title != null)
              // Padding = jarak kosong di sekeliling judul.
              Padding(
                padding: const EdgeInsets.fromLTRB(
                  AppSpace.gutter,
                  AppSpace.lg,
                  AppSpace.gutter,
                  AppSpace.sm,
                ),
                // `widget.title!` = ambil dari widget induk; tanda "!" yakin tidak null.
                child: Text(widget.title!, style: AppText.h1),
              ),
            // TabBar = baris judul tab. `[for (final tab in tabs) Tab(text: tab.$1)]` =
            // buat satu Tab untuk tiap tab; `tab.$1` = elemen pertama record (judul).
            TabBar(tabs: [for (final tab in tabs) Tab(text: tab.$1)]),
            // Expanded = isi tab memakai semua ruang sisa.
            Expanded(
              // AsyncBody<List<Booking>> = pembungkus loading/error/data (states.dart).
              child: AsyncBody<List<Booking>>(
                future: _future,
                onRetry: _reload,
                // TabBarView = isi tab yang bisa digeser kiri-kanan, satu halaman per tab.
                builder: (bookings) => TabBarView(
                  children: [
                    // collection-for: satu _BookingList untuk tiap tab.
                    for (final tab in tabs)
                      _BookingList(
                        // `bookings.where(tab.$2).toList()` = saring pesanan dengan fungsi penyaring
                        // milik tab (elemen kedua record), jadikan daftar.
                        bookings: bookings.where(tab.$2).toList(),
                        // showBuyer: kalau yang membuka seller, baris menampilkan nama pembeli.
                        showBuyer: isSeller,
                        // onTap: _open = dititipkan tanpa kurung (tidak langsung dijalankan).
                        onTap: _open,
                        // onRefresh: fungsi async untuk tarik-layar. `async => _reload()` memanggil
                        // muat ulang.
                        onRefresh: () async => _reload(),
                      ),
                  ],
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }
}

// _BookingList = daftar pesanan satu tab. "StatelessWidget" = widget tanpa
// state: hanya menampilkan data yang diberikan.
class _BookingList extends StatelessWidget {
  // "final" = diisi sekali. Bahan: daftar pesanan, apakah tampilkan pembeli,
  // aksi saat baris diketuk (ValueChanged<Booking> = fungsi yang menerima
  // satu Booking), dan aksi tarik-layar.
  final List<Booking> bookings;
  final bool showBuyer;
  final ValueChanged<Booking> onTap;
  // `Future<void> Function()` = tipe fungsi async tanpa parameter.
  final Future<void> Function() onRefresh;

  // Konstruktor privat dengan "required" (wajib diisi).
  const _BookingList({
    required this.bookings,
    required this.showBuyer,
    required this.onTap,
    required this.onRefresh,
  });

  // "@override" + build.
  @override
  // "build" = fungsi wajib widget.
  Widget build(BuildContext context) {
    // Kalau daftar kosong, tampilkan EmptyState lalu selesai ("return").
    if (bookings.isEmpty) {
      return const EmptyState(
        icon: LucideIcons.ticket,
        title: 'Belum ada pesanan',
        message: 'Pesanan dengan status ini akan muncul di sini.',
      );
    }
    // RefreshIndicator = tarik ke bawah untuk muat ulang.
    return RefreshIndicator(
      onRefresh: onRefresh,
      // ListView.builder = daftar yang membuat item sesuai kebutuhan (hemat untuk
      // daftar panjang).
      child: ListView.builder(
        // itemCount = jumlah item. itemBuilder = pembuat tiap item.
        itemCount: bookings.length,
        // BookingRow (listing_card.dart) = satu baris pesanan. `() => onTap(...)` =
        // fungsi kecil yang memanggil aksi dengan pesanan yang diketuk.
        itemBuilder: (context, index) => BookingRow(
          booking: bookings[index],
          showBuyer: showBuyer,
          onTap: () => onTap(bookings[index]),
        ),
      ),
    );
  }
}
