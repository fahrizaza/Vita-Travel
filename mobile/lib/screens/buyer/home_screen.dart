// ============================================================================
// home_screen.dart  (folder screens/buyer/)
// ----------------------------------------------------------------------------
// FILE INI UNTUK APA?
// Tab BERANDA milik buyer. Isinya dari atas ke bawah:
// 1. Carousel foto besar (bergeser otomatis tiap 5 detik) + sapaan "Halo, nama".
// 2. Kotak pencarian (membuka tab Jelajah).
// 3. Daftar "Paket Trip" (geser mendatar).
// 4. Daftar "Pemandu Lokal" (geser mendatar).
// 5. Daftar "Destinasi" (kartu foto; ketuk untuk menjelajah destinasi itu).
//
// DIPAKAI OLEH: buyer_shell.dart (tab pertama).
//
// ALUR GARIS BESAR:
// _load() mengambil listing (urut rating) dan destinasi dari server ->
// AsyncBody menunggu -> builder menyusun bagian-bagian beranda.
// Tarik layar ke bawah = muat ulang.
// ============================================================================
// "import" = meminjam kode dari paket lain. dart:async berisi Timer dan Future.
import 'dart:async';

// material = widget siap pakai.
import 'package:flutter/material.dart';
// lucide_icons_flutter = ikon.
import 'package:lucide_icons_flutter/lucide_icons.dart';
// provider = berbagi data antar layar (membaca AuthProvider untuk nama user).
import 'package:provider/provider.dart';

// File buatan sendiri: model, provider, service, tema, format, dan widget.
import '../../models/listing.dart';
import '../../models/master_data.dart';
import '../../providers/auth_provider.dart';
import '../../services/listing_service.dart';
import '../../services/master_service.dart';
import '../../theme/app_theme.dart';
import '../../utils/format.dart';
import '../../widgets/common.dart';
import '../../widgets/listing_card.dart';
import '../../widgets/photo.dart';
import '../../widgets/states.dart';
import '../../widgets/vita_logo.dart';
import 'explore_screen.dart';

// _HomeData = "wadah" kecil untuk menyatukan dua hasil sekaligus (listing dan
// destinasi) supaya bisa diserahkan ke satu Future. Tanda "_" = privat.
/// Data beranda: listing (urut rating) + destinasi.
class _HomeData {
  // "final" = diisi sekali. `List<Listing>` = daftar berisi Listing.
  final List<Listing> listings;
  final List<Destination> destinations;

  // Konstruktor posisi: `this.listings` langsung simpan ke field.
  _HomeData(this.listings, this.destinations);
}

// "class" = cetakan. HomeScreen "extends StatefulWidget" = widget yang PUNYA
// state (data berubah).
class HomeScreen extends StatefulWidget {
  // onSearchTap = fungsi yang dipanggil saat kotak pencarian atau "Semua" ditekan
  // (pindah ke tab Jelajah). VoidCallback = fungsi tanpa parameter dan hasil.
  final VoidCallback onSearchTap;

  // Konstruktor: "const", `super.key`, "required".
  const HomeScreen({super.key, required this.onSearchTap});

  // "@override" = menimpa fungsi bawaan induk.
  @override
  // createState = membuat objek State.
  State<HomeScreen> createState() => _HomeScreenState();
}

// State = "otak" StatefulWidget.
class _HomeScreenState extends State<HomeScreen> {
  // "late" = diisi nanti saat pertama dipakai. Future<_HomeData> = hasil yang
  // datang nanti. Langsung diisi dengan memanggil _load().
  late Future<_HomeData> _future = _load();

  // Mengambil data beranda. "async" = boleh pakai "await".
  Future<_HomeData> _load() async {
    // Ambil listing diurutkan berdasarkan rating. "await" = tunggu selesai.
    final listings = await ListingService.getListings(sort: 'rating');
    // Lalu ambil daftar destinasi.
    final destinations = await MasterService.getDestinations();
    // Bungkus keduanya dalam _HomeData dan kembalikan.
    return _HomeData(listings, destinations);
  }

  // Muat ulang (dipakai tarik-layar dan tombol "Coba lagi").
  Future<void> _refresh() async {
    // Buat Future baru di dalam setState supaya layar digambar ulang.
    setState(() => _future = _load());
    // Tunggu sampai selesai (supaya animasi tarik-layar berhenti pada waktunya).
    await _future;
  }

  // "@override" untuk build.
  @override
  // "build" = fungsi wajib widget: menyusun tampilan.
  Widget build(BuildContext context) {
    // AsyncBody<_HomeData> = pembungkus loading/error/data (states.dart).
    return AsyncBody<_HomeData>(
      // future = data yang ditunggu. onRetry = aksi tombol "Coba lagi".
      future: _future,
      onRetry: _refresh,
      // builder = fungsi yang dijalankan saat data siap; `data` = _HomeData.
      builder: (data) {
        // Pisahkan listing: `.where(...)` menyaring, `.toList()` jadikan daftar.
        // Trip = isTrip true; pemandu = isTrip false ("!" = kebalikan).
        final trips = data.listings.where((listing) => listing.isTrip).toList();
        final guides = data.listings.where((listing) => !listing.isTrip).toList();

        // RefreshIndicator = tarik ke bawah untuk muat ulang.
        return RefreshIndicator(
          onRefresh: _refresh,
          // ListView = daftar vertikal yang bisa digulir.
          child: ListView(
            // `EdgeInsets.zero` = tanpa jarak (carousel penuh sampai tepi layar).
            padding: EdgeInsets.zero,
            children: [
              // Carousel foto besar. `.take(4)` = ambil 4 listing teratas.
              _HeroCarousel(listings: data.listings.take(4).toList()),
              // Padding = jarak di sekeliling kotak pencarian.
              Padding(
                padding: const EdgeInsets.fromLTRB(
                  AppSpace.gutter,
                  AppSpace.xl,
                  AppSpace.gutter,
                  0,
                ),
                // Kotak pencarian. `widget.onSearchTap` = fungsi dari widget induk.
                child: _SearchBox(onTap: widget.onSearchTap),
              ),
              // "if (...) ...[ ]" = collection-if: bagian ini hanya tampil kalau datanya
              // ada. `...` ("spread") = tuang isi daftar kecil ke daftar besar.
              if (trips.isNotEmpty) ...[
                // SectionHeader = judul bagian + tombol "Semua" (common.dart).
                SectionHeader('Paket Trip', actionLabel: 'Semua', onAction: widget.onSearchTap),
                // Daftar mendatar kartu trip, lebar kartu 280.
                _HorizontalList(listings: trips, cardWidth: 280),
              ],
              // Bagian pemandu (polanya sama).
              if (guides.isNotEmpty) ...[
                SectionHeader('Pemandu Lokal', actionLabel: 'Semua', onAction: widget.onSearchTap),
                _HorizontalList(listings: guides, cardWidth: 230),
              ],
              // Bagian destinasi.
              if (data.destinations.isNotEmpty) ...[
                const SectionHeader('Destinasi'),
                _DestinationList(destinations: data.destinations),
              ],
              // Jarak kosong di dasar halaman.
              const SizedBox(height: AppSpace.x3),
            ],
          ),
        );
      },
    );
  }
}

// _HeroCarousel = foto besar yang bergeser otomatis. StatefulWidget karena
// punya timer dan nomor halaman (state).
/// Foto besar yang bergeser otomatis setiap 5 detik.
class _HeroCarousel extends StatefulWidget {
  // Daftar listing yang ditampilkan di carousel.
  final List<Listing> listings;

  // Konstruktor privat dengan "required".
  const _HeroCarousel({required this.listings});

  @override
  State<_HeroCarousel> createState() => _HeroCarouselState();
}

// State untuk carousel.
class _HeroCarouselState extends State<_HeroCarousel> {
  // PageController = pengendali PageView (untuk berpindah halaman lewat kode).
  final _controller = PageController();
  // Timer? = pengatur waktu berulang, boleh null.
  Timer? _timer;
  // _page = nomor halaman yang sedang tampil.
  int _page = 0;

  // "@override" untuk didChangeDependencies.
  @override
  // didChangeDependencies = dipanggil saat State terpasang dan saat pengaturan
  // sekitarnya berubah (misalnya setelan "kurangi gerakan").
  void didChangeDependencies() {
    // Wajib panggil versi induk.
    super.didChangeDependencies();
    // Batalkan timer lama (kalau ada) supaya tidak menumpuk.
    _timer?.cancel();
    // (Komentar asli di bawah menjelaskan kondisi "kurangi gerakan".)
    // Tidak bergeser otomatis jika user mengaktifkan "kurangi gerakan".
    // Buat timer hanya kalau animasi diizinkan DAN ada lebih dari 1 listing.
    // "&&" = DAN, "!" = kebalikan.
    if (!MediaQuery.disableAnimationsOf(context) && widget.listings.length > 1) {
      // Timer.periodic = jalankan fungsi berulang tiap 5 detik. `(_) {...}` = fungsi
      // dengan parameter yang tidak dipakai.
      _timer = Timer.periodic(const Duration(seconds: 5), (_) {
        // Kalau PageView belum terpasang (`hasClients` false), lewati.
        if (!_controller.hasClients) return;
        // Hitung halaman berikutnya. `%` (modulo) = sisa bagi, supaya setelah halaman
        // terakhir kembali ke 0.
        final next = (_page + 1) % widget.listings.length;
        // animateToPage = geser ke halaman `next` dengan animasi halus.
        _controller.animateToPage(next, duration: AppMotion.slow, curve: Curves.easeInOutCubic);
      });
    }
  }

  // "@override" untuk dispose.
  @override
  // dispose = dijalankan SEKALI saat widget dibuang. Timer dan controller wajib
  // dibersihkan.
  void dispose() {
    _timer?.cancel();
    _controller.dispose();
    // Panggil dispose milik induk.
    super.dispose();
  }

  // "@override" untuk build.
  @override
  // "build" = fungsi wajib widget: menyusun tampilan.
  Widget build(BuildContext context) {
    // context.watch<AuthProvider>() = ambil AuthProvider DAN ikut mendengarkan.
    // `.user` = data user (boleh null).
    final user = context.watch<AuthProvider>().user;
    // Tinggi carousel = 62% tinggi layar. MediaQuery = info ukuran layar.
    final height = MediaQuery.sizeOf(context).height * 0.62;

    // Kalau tidak ada listing, tampilkan ruang kosong setinggi status bar + 80.
    if (widget.listings.isEmpty) return SizedBox(height: MediaQuery.paddingOf(context).top + 80);

    // SizedBox = kotak berukuran tetap. `height.clamp(420, 560)` = batasi tinggi
    // antara 420 dan 560.
    return SizedBox(
      height: height.clamp(420, 560),
      // Stack = menumpuk widget SALING MENIMPA: foto, sapaan, lalu indikator halaman.
      child: Stack(
        children: [
          // PageView.builder = halaman yang bisa digeser mendatar. Tiap halaman dibangun
          // oleh itemBuilder.
          PageView.builder(
            // controller = pengendali yang dipakai timer.
            controller: _controller,
            itemCount: widget.listings.length,
            // onPageChanged = saat halaman berganti, simpan nomornya (setState = gambar ulang).
            onPageChanged: (page) => setState(() => _page = page),
            // itemBuilder = pembuat tiap halaman; `index` = urutannya.
            itemBuilder: (context, index) {
              final listing = widget.listings[index];
              // GestureDetector = pendeteksi sentuhan. onTap membuka detail listing.
              return GestureDetector(
                onTap: () => openListing(context, listing),
                // Stack kecil: foto, bayangan, dan panel info.
                child: Stack(
                  fit: StackFit.expand,
                  children: [
                    // Foto listing dan bayangan gelap.
                    NetImage(listing.imageUrl),
                    const PhotoShade(),
                    // Positioned = menaruh panel info di bagian bawah foto.
                    Positioned(
                      left: AppSpace.gutter,
                      right: AppSpace.gutter,
                      bottom: AppSpace.xl + 12,
                      // GlassPanel = panel kaca blur berisi jenis, judul, harga, rating.
                      child: GlassPanel(
                        padding: const EdgeInsets.all(AppSpace.lg),
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            // Teks jenis + destinasi dalam huruf kapital (`toUpperCase`).
                            Text(
                              '${listingTypeLabel(listing.type)} · ${listing.destinationName}'
                                  .toUpperCase(),
                              style: AppText.eyebrow,
                            ),
                            const SizedBox(height: AppSpace.xs),
                            // Judul listing (maks 2 baris).
                            Text(
                              listing.title,
                              style: AppText.h2,
                              maxLines: 2,
                              overflow: TextOverflow.ellipsis,
                            ),
                            const SizedBox(height: AppSpace.md),
                            // Row = harga di kiri, rating di kanan. `Spacer` = ruang kosong yang melebar,
                            // mendorong rating ke kanan.
                            Row(
                              children: [
                                Text(rupiah(listing.price), style: AppText.price),
                                Text(' ${priceUnit(listing)}', style: AppText.bodySm),
                                const Spacer(),
                                RatingText(rating: listing.rating, count: listing.reviewCount),
                              ],
                            ),
                          ],
                        ),
                      ),
                    ),
                  ],
                ),
              );
            },
          ),
          // (Komentar asli: sapaan + logo di atas foto.)
          // SafeArea = hindari notch/status bar.
          // Sapaan + logo di atas foto
          SafeArea(
            child: Padding(
              padding: const EdgeInsets.fromLTRB(AppSpace.gutter, AppSpace.md, AppSpace.gutter, 0),
              child: Row(
                children: [
                  // Logo kecil tanpa latar.
                  const VitaLogo(size: 32, withBackground: false),
                  const SizedBox(width: AppSpace.sm),
                  Expanded(
                    // Sapaan: `user?.name.split(' ').first ?? ''` = ambil kata pertama dari nama
                    // (nama depan). "?." aman null, "??" = teks kosong kalau null.
                    child: Text(
                      'Halo, ${user?.name.split(' ').first ?? ''}',
                      style: AppText.title,
                      overflow: TextOverflow.ellipsis,
                    ),
                  ),
                ],
              ),
            ),
          ),
          // (Komentar asli: indikator halaman.)
          // Indikator halaman
          // Titik-titik penanda halaman di bagian bawah carousel.
          Positioned(
            left: 0,
            right: 0,
            bottom: AppSpace.md,
            child: Row(
              mainAxisAlignment: MainAxisAlignment.center,
              children: [
                // collection-for: satu batang kecil untuk tiap listing.
                for (var i = 0; i < widget.listings.length; i++)
                  // AnimatedContainer = Container yang berubah halus. Halaman aktif dibuat lebih
                  // panjang (20) dan oranye; yang lain pendek (6) dan abu.
                  AnimatedContainer(
                    duration: AppMotion.base,
                    curve: AppMotion.curve,
                    margin: const EdgeInsets.symmetric(horizontal: 3),
                    width: i == _page ? 20 : 6,
                    height: 2,
                    color: i == _page ? AppColors.accent : AppColors.white40,
                  ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}

// _SearchBox = kotak pencarian palsu (hanya tampilan) yang membuka tab Jelajah
// saat disentuh. "StatelessWidget" = widget tanpa state.
/// Kotak pencarian yang membuka tab Jelajah.
class _SearchBox extends StatelessWidget {
  // Aksi saat disentuh.
  final VoidCallback onTap;

  // Konstruktor privat dengan "required".
  const _SearchBox({required this.onTap});

  // "@override" + build.
  @override
  Widget build(BuildContext context) {
    // Semantics = info untuk pembaca layar: ditandai sebagai tombol dan diberi label.
    return Semantics(
      button: true,
      label: 'Cari trip atau pemandu',
      // InkWell = area bisa disentuh dengan efek riak.
      child: InkWell(
        onTap: onTap,
        borderRadius: AppRadius.small,
        // Container = kotak berlatar gelap dan bergaris tepi, isinya ikon dan teks.
        child: Container(
          padding: const EdgeInsets.symmetric(horizontal: AppSpace.lg, vertical: 15),
          decoration: BoxDecoration(
            color: AppColors.sunken,
            border: Border.all(color: AppColors.white20),
            borderRadius: AppRadius.small,
          ),
          // Row = ikon cari dan teks petunjuk berdampingan.
          child: Row(
            children: [
              const Icon(LucideIcons.search, size: 18, color: AppColors.white60),
              const SizedBox(width: AppSpace.md),
              Text(
                'Mau ke mana? Cari trip atau pemandu',
                style: AppText.body.copyWith(color: AppColors.white40),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

// _HorizontalList = daftar kartu yang digeser mendatar (untuk trip & pemandu).
class _HorizontalList extends StatelessWidget {
  final List<Listing> listings;
  // double = bilangan desimal; cardWidth = lebar tiap kartu.
  final double cardWidth;

  const _HorizontalList({required this.listings, required this.cardWidth});

  @override
  Widget build(BuildContext context) {
    // SizedBox tinggi tetap 320 supaya ListView mendatar punya batas tinggi.
    return SizedBox(
      height: 320,
      // ListView.separated = daftar dengan pemisah. scrollDirection: Axis.horizontal
      // = digulir ke samping.
      child: ListView.separated(
        scrollDirection: Axis.horizontal,
        padding: const EdgeInsets.symmetric(horizontal: AppSpace.gutter),
        // itemCount = jumlah kartu. separatorBuilder = jarak antar kartu.
        itemCount: listings.length,
        separatorBuilder: (context, index) => const SizedBox(width: AppSpace.md),
        // itemBuilder = membuat satu ListingCard untuk tiap listing.
        itemBuilder: (context, index) => ListingCard(listing: listings[index], width: cardWidth),
      ),
    );
  }
}

// _DestinationList = daftar kartu destinasi yang digeser mendatar.
class _DestinationList extends StatelessWidget {
  final List<Destination> destinations;

  const _DestinationList({required this.destinations});

  @override
  Widget build(BuildContext context) {
    return SizedBox(
      height: 180,
      child: ListView.separated(
        scrollDirection: Axis.horizontal,
        padding: const EdgeInsets.symmetric(horizontal: AppSpace.gutter),
        itemCount: destinations.length,
        separatorBuilder: (context, index) => const SizedBox(width: AppSpace.md),
        // itemBuilder dengan kurung kurawal: boleh berisi beberapa baris kode.
        itemBuilder: (context, index) {
          // Ambil satu destinasi dari daftar.
          final destination = destinations[index];
          // Setiap kartu lebar 150.
          return SizedBox(
            width: 150,
            // ClipRRect = potong isi mengikuti sudut melengkung.
            child: ClipRRect(
              borderRadius: AppRadius.card,
              // Stack = foto, bayangan, teks, dan area sentuh bertumpuk.
              child: Stack(
                fit: StackFit.expand,
                children: [
                  // Foto destinasi dan bayangan gelap.
                  NetImage(destination.imageUrl),
                  const PhotoShade(),
                  // Nama dan jumlah listing di bagian bawah kartu.
                  Positioned(
                    left: AppSpace.md,
                    right: AppSpace.md,
                    bottom: AppSpace.md,
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(destination.name, style: AppText.title),
                        Text(
                          '${destination.listingCount} listing',
                          style: AppText.bodySm.copyWith(color: AppColors.white),
                        ),
                      ],
                    ),
                  ),
                  // Lapisan area sentuh yang memenuhi kartu (Positioned.fill).
                  Positioned.fill(
                    child: Material(
                      color: Colors.transparent,
                      child: InkWell(
                        // Saat disentuh, buka ExploreScreen dengan destinasi ini sebagai filter awal.
                        // Navigator.push = buka halaman baru di atas yang sekarang.
                        onTap: () => Navigator.push(
                          context,
                          // MaterialPageRoute = jalur pindah halaman; builder membuat ExploreScreen.
                          MaterialPageRoute(
                            builder: (context) => ExploreScreen(initialDestination: destination),
                          ),
                        ),
                      ),
                    ),
                  ),
                ],
              ),
            ),
          );
        },
      ),
    );
  }
}
