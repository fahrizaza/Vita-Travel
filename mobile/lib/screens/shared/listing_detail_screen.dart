// ============================================================================
// listing_detail_screen.dart  (folder screens/shared/)
// ----------------------------------------------------------------------------
// FILE INI UNTUK APA?
// Halaman DETAIL sebuah listing (paket trip / jasa pemandu): foto besar,
// judul, label (kategori, tanggal, durasi, kuota), deskripsi, fasilitas,
// penyedia, dan ulasan. Layar ini dipakai BERSAMA oleh semua peran, tetapi
// tombol di bagian bawah berbeda untuk tiap peran:
// - buyer          -> "Pesan sekarang"
// - seller pemilik -> "Edit listing"
// - admin          -> "Tangguhkan" / "Pulihkan"
//
// ISI FILE:
// - ListingDetailScreen = layar utama (mengambil data + bar tombol bawah).
// - _DetailBody         = isi yang bisa digulir.
// - _Reviews            = daftar ulasan.
//
// DIPAKAI OLEH: listing_card.dart (openListing), my_listings_screen,
// listing_moderation_screen.
//
// ALUR GARIS BESAR:
// ListingService.getListing(id) -> AsyncBody menampilkan _DetailBody ->
// tombol bawah dipilih lewat _actionBar sesuai peran.
// ============================================================================
// "import" = meminjam kode dari paket lain. material = widget siap pakai.
import 'package:flutter/material.dart';
// lucide_icons_flutter = ikon.
import 'package:lucide_icons_flutter/lucide_icons.dart';
// provider = berbagi data antar layar.
import 'package:provider/provider.dart';

// File buatan sendiri: model, provider, service, tema, format, widget, dan
// layar formulir (booking dan listing).
import '../../models/listing.dart';
import '../../models/user.dart';
import '../../providers/auth_provider.dart';
import '../../services/admin_service.dart';
import '../../services/listing_service.dart';
import '../../theme/app_theme.dart';
import '../../utils/format.dart';
import '../../widgets/app_button.dart';
import '../../widgets/common.dart';
import '../../widgets/dialogs.dart';
import '../../widgets/listing_card.dart';
import '../../widgets/photo.dart';
import '../../widgets/states.dart';
import '../buyer/booking_form_screen.dart';
import '../seller/listing_form_screen.dart';

// "class" = cetakan. "extends StatefulWidget" = widget yang PUNYA state.
/// Detail paket trip / pemandu. Tombol di bawah berbeda untuk tiap role:
/// buyer → Pesan, seller pemilik → Edit, admin → Tangguhkan / Pulihkan.
class ListingDetailScreen extends StatefulWidget {
  // "final" = diisi sekali. listingId = id listing yang akan ditampilkan.
  final int listingId;

  // Konstruktor: "const", `super.key`, "required" (wajib diisi).
  const ListingDetailScreen({super.key, required this.listingId});

  // "@override" = menimpa fungsi bawaan induk.
  @override
  // createState = membuat objek State. "_" = privat.
  State<ListingDetailScreen> createState() => _ListingDetailScreenState();
}

// State = "otak" StatefulWidget.
class _ListingDetailScreenState extends State<ListingDetailScreen> {
  // "late" = diisi saat pertama dipakai. Future<Listing> = data listing yang
  // datang nanti. `widget.listingId` = nilai dari widget induk.
  late Future<Listing> _future = ListingService.getListing(widget.listingId);
  // _busy = true saat admin sedang memproses penangguhan.
  bool _busy = false;

  // Muat ulang: Future baru di dalam setState. "=>" = fungsi satu baris.
  void _reload() => setState(() => _future = ListingService.getListing(widget.listingId));

  // Moderasi (admin): tangguhkan atau pulihkan. "Future<void>" + "async".
  Future<void> _moderate(Listing listing) async {
    // Kalau status sekarang bukan 'suspended', berarti aksi yang dilakukan adalah
    // MENANGGUHKAN. `!=` = tidak sama dengan.
    final suspend = listing.status != 'suspended';
    // `String?` = teks yang boleh null ("?" = null safety). Menyimpan alasan.
    String? note;
    // Kalau menangguhkan, minta alasan lewat dialog berisi kotak teks.
    if (suspend) {
      // "await" = tunggu pengguna mengisi/membatalkan.
      note = await textInputDialog(
        context,
        title: 'Tangguhkan listing?',
        label: 'Alasan penangguhan',
        confirmLabel: 'Tangguhkan',
        danger: true,
      );
      // null = pengguna membatalkan, jadi berhenti ("return").
      if (note == null) return;
    // Kalau memulihkan, cukup konfirmasi Ya/Batal.
    } else {
      final yes = await confirmDialog(
        context,
        title: 'Pulihkan listing?',
        message: 'Listing akan tampil lagi di pencarian buyer.',
        confirmLabel: 'Pulihkan',
      );
      // Kalau memilih Batal, berhenti. `!yes` = kebalikan dari yes.
      if (!yes) return;
    }
    // `mounted` = apakah layar masih ada? Kalau tidak, hentikan.
    if (!mounted) return;
    // Nyalakan _busy lewat setState (gambar ulang layar).
    setState(() => _busy = true);
    // runWithToast = jalankan aksi API lalu tampilkan toast sukses/error.
    final ok = await runWithToast(
      context,
      // `() => ...` = fungsi kecil berisi aksi API moderasi.
      () => AdminService.moderateListing(listing.id, suspend: suspend, note: note),
      // Pesan sukses menyesuaikan aksi ("? :" = ternary, if-else singkat).
      successMessage: suspend ? 'Listing ditangguhkan' : 'Listing dipulihkan',
    );
    // Matikan _busy (kalau layar masih ada).
    if (mounted) setState(() => _busy = false);
    // Kalau berhasil, muat ulang detail supaya status terbaru tampil.
    if (ok) _reload();
  }

  // Membuka layar edit (untuk seller pemilik).
  Future<void> _edit(Listing listing) async {
    // Navigator.push<bool> = buka halaman baru dan tunggu hasilnya (bool).
    final changed = await Navigator.push<bool>(
      context,
      // MaterialPageRoute = jalur pindah halaman; builder membuat ListingFormScreen
      // yang diisi data listing ini.
      MaterialPageRoute(builder: (context) => ListingFormScreen(listing: listing)),
    );
    // Kalau formulir ditutup dengan hasil true (ada perubahan), muat ulang.
    if (changed == true) _reload();
  }

  // "@override" untuk build.
  @override
  // "build" = fungsi wajib widget: menyusun tampilan.
  Widget build(BuildContext context) {
    // context.watch<AuthProvider>() = ambil AuthProvider dan ikut mendengarkan.
    // `.user!` = "!" yakin tidak null.
    final user = context.watch<AuthProvider>().user!;

    // Scaffold = kerangka layar Material: body (isi) dan bottomNavigationBar.
    return Scaffold(
      // AsyncBody<Listing> = pembungkus loading/error/data. builder membuat
      // _DetailBody setelah data siap.
      body: AsyncBody<Listing>(
        future: _future,
        onRetry: _reload,
        builder: (listing) => _DetailBody(listing: listing, user: user),
      ),
      // bottomNavigationBar = bar yang menempel di bawah layar (harga + tombol).
      // FutureBuilder menunggu Future yang sama untuk tahu data listing.
      bottomNavigationBar: FutureBuilder<Listing>(
        future: _future,
        builder: (context, snapshot) {
          // Kalau data belum ada, tampilkan kotak kosong (`SizedBox.shrink`).
          if (!snapshot.hasData) return const SizedBox.shrink();
          // Buat bar sesuai peran. Hasilnya bisa null (tidak ada tombol).
          final action = _actionBar(snapshot.data!, user);
          // `action ?? const SizedBox.shrink()` = kalau null, pakai kotak kosong.
          return action ?? const SizedBox.shrink();
        },
      ),
    );
  }

  // (Komentar asli: bar harga + tombol di bawah layar.)
  /// Bar harga + tombol yang menempel di bawah layar.
  // `Widget?` = tipe hasil yang boleh null (tidak ada tombol untuk peran lain).
  Widget? _actionBar(Listing listing, User user) {
    // `button` = variabel penampung tombol, awalnya kosong (null).
    Widget? button;
    // Kalau yang membuka buyer:
    if (user.isBuyer) {
      // soldOut = trip yang kursinya habis. "&&" = DAN.
      final soldOut = listing.isTrip && listing.remainingQuota <= 0;
      // AppButton = tombol standar.
      button = AppButton(
        // Teks tombol memakai ternary bersarang: tidak aktif -> 'Tidak tersedia';
        // kursi habis -> 'Kuota penuh'; selain itu 'Pesan sekarang'.
        label: !listing.isActive
            ? 'Tidak tersedia'
            : soldOut
            ? 'Kuota penuh'
            : 'Pesan sekarang',
        // onPressed null = tombol mati (abu). Mati kalau listing tidak aktif ATAU
        // kuota habis. "||" = ATAU.
        onPressed: !listing.isActive || soldOut
            ? null
            // Kalau aktif, buka formulir pemesanan. Navigator.push = buka halaman baru.
            : () => Navigator.push(
                context,
                // MaterialPageRoute = jalur pindah halaman.
                MaterialPageRoute(builder: (context) => BookingFormScreen(listing: listing)),
              ),
      );
    // "else if": seller yang memiliki listing ini (sellerId sama dengan id user).
    } else if (user.isSeller && listing.sellerId == user.id) {
      button = AppButton(
        label: 'Edit listing',
        icon: LucideIcons.pencil,
        onPressed: () => _edit(listing),
      );
    // "else if": admin.
    } else if (user.isAdmin) {
      // suspended = apakah listing sedang ditangguhkan.
      final suspended = listing.status == 'suspended';
      button = AppButton(
        label: suspended ? 'Pulihkan' : 'Tangguhkan',
        icon: suspended ? LucideIcons.refreshCw : LucideIcons.ban,
        // variant = jenis tombol: utama (oranye) untuk pulihkan, danger (merah) untuk
        // tangguhkan.
        variant: suspended ? ButtonVariant.primary : ButtonVariant.danger,
        // loading: _busy = spinner saat memproses.
        loading: _busy,
        onPressed: () => _moderate(listing),
      );
    }
    // Kalau tidak ada tombol, kembalikan null (tidak ada bar).
    if (button == null) return null;

    // Container = kotak latar gelap dengan garis tipis di atas.
    return Container(
      decoration: const BoxDecoration(
        color: AppColors.canvas,
        border: Border(top: BorderSide(color: AppColors.white10)),
      ),
      // SafeArea = hindari area sistem. `top: false` = hanya bagian bawah.
      child: SafeArea(
        top: false,
        // Padding = jarak kosong di sekeliling.
        child: Padding(
          padding: const EdgeInsets.symmetric(horizontal: AppSpace.gutter, vertical: AppSpace.md),
          // Row = harga di kiri, tombol di kanan.
          child: Row(
            children: [
              // Expanded = bagian harga memakai ruang sisa.
              Expanded(
                // Column = harga dan satuan tersusun vertikal. `MainAxisSize.min` = setinggi
                // isinya.
                child: Column(
                  mainAxisSize: MainAxisSize.min,
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    // rupiah(...) = ubah angka jadi "Rp 1.000.000".
                    Text(rupiah(listing.price), style: AppText.price.copyWith(fontSize: 20)),
                    Text(listing.isTrip ? 'per orang' : 'per hari', style: AppText.bodySm),
                  ],
                ),
              ),
              // Tombol sesuai peran.
              button,
            ],
          ),
        ),
      ),
    );
  }
}

// _DetailBody = isi detail. "StatelessWidget" = widget tanpa state.
class _DetailBody extends StatelessWidget {
  // Bahan: listing dan user yang sedang login.
  final Listing listing;
  final User user;

  // Konstruktor privat dengan "required".
  const _DetailBody({required this.listing, required this.user});

  // "@override" + build.
  @override
  // "build" = fungsi wajib widget.
  Widget build(BuildContext context) {
    // Tinggi foto = 60% tinggi layar, dibatasi `clamp` antara 380 dan 560.
    // MediaQuery = info ukuran layar.
    final photoHeight = (MediaQuery.sizeOf(context).height * 0.6).clamp(380.0, 560.0);
    // Daftar label (Tag) di bawah foto. Isinya berbeda untuk trip dan pemandu.
    final tags = [
      Tag(listing.categoryName, icon: LucideIcons.tag),
      // "if ... else" di dalam daftar (collection-if/else). `...[ ]` ("spread") =
      // tuang isi daftar kecil ke daftar besar.
      if (listing.isTrip) ...[
        // `startDate!` = tanda "!" yakin tidak null (trip pasti punya tanggal).
        Tag(formatDate(listing.startDate!), icon: LucideIcons.calendar),
        Tag('${listing.durationDays} hari', icon: LucideIcons.clock),
        Tag('Sisa ${listing.remainingQuota} dari ${listing.quota} kursi', icon: LucideIcons.users),
      ] else ...[
        Tag('Maks. ${listing.quota} orang', icon: LucideIcons.users),
        // `languages ?? '-'` = kalau bahasa kosong, tampilkan strip.
        Tag(listing.languages ?? '-', icon: LucideIcons.languages),
      ],
    ];

    // Stack = menumpuk widget SALING MENIMPA: isi yang bisa digulir di bawah,
    // tombol kembali/favorit di atasnya.
    return Stack(
      children: [
        // ListView = isi yang bisa digulir. `EdgeInsets.zero` = tanpa jarak.
        ListView(
          padding: EdgeInsets.zero,
          children: [
            // (Komentar asli: foto besar dengan panel kaca berisi judul.)
            // Foto besar dengan panel kaca berisi judul
            // SizedBox = kotak setinggi foto.
            SizedBox(
              height: photoHeight,
              // Stack: foto, bayangan, dan panel judul.
              child: Stack(
                fit: StackFit.expand,
                children: [
                  // Foto listing dan bayangan gelap.
                  NetImage(listing.imageUrl),
                  const PhotoShade(),
                  // Positioned = menaruh panel judul di bagian bawah foto.
                  Positioned(
                    left: AppSpace.gutter,
                    right: AppSpace.gutter,
                    bottom: AppSpace.gutter,
                    // GlassPanel = panel kaca blur.
                    child: GlassPanel(
                      padding: const EdgeInsets.all(AppSpace.lg),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          // Teks jenis + destinasi + wilayah dalam huruf kapital. '${...}' = menyisipkan
                          // nilai ke teks.
                          Text(
                            '${listingTypeLabel(listing.type)} · ${listing.destinationName}, ${listing.destinationRegion}'
                                .toUpperCase(),
                            style: AppText.eyebrow,
                          ),
                          const SizedBox(height: AppSpace.sm),
                          // Judul listing.
                          Text(listing.title, style: AppText.h2),
                          const SizedBox(height: AppSpace.md),
                          // RatingText = rating ringkas.
                          RatingText(rating: listing.rating, count: listing.reviewCount),
                        ],
                      ),
                    ),
                  ),
                ],
              ),
            ),
            // Padding berisi bagian informasi di bawah foto.
            Padding(
              padding: const EdgeInsets.all(AppSpace.gutter),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  // Kalau listing tidak aktif, tampilkan kotak peringatan (NoticeBox) berisi
                  // status dan alasan moderasi. "!" di depan = kebalikan.
                  if (!listing.isActive) ...[
                    NoticeBox(
                      title: listingStatus(listing.status).label,
                      // `moderationNote ?? '...'` = kalau tidak ada catatan, pakai teks bawaan.
                      message:
                          listing.moderationNote ?? 'Listing ini sedang tidak menerima pesanan.',
                      color: listingStatus(listing.status).color,
                    ),
                    const SizedBox(height: AppSpace.xl),
                  ],
                  // Wrap = susunan label yang turun baris kalau tidak muat.
                  Wrap(spacing: AppSpace.sm, runSpacing: AppSpace.sm, children: tags),
                  const SizedBox(height: AppSpace.xxl),
                  // Judul bagian "Tentang" dan deskripsi.
                  Text('Tentang', style: AppText.h3),
                  const SizedBox(height: AppSpace.md),
                  Text(listing.description, style: AppText.body.copyWith(color: AppColors.white60)),
                  // Bagian "Termasuk" hanya tampil kalau ada fasilitas.
                  if (listing.includeList.isNotEmpty) ...[
                    const SizedBox(height: AppSpace.xxl),
                    Text('Termasuk', style: AppText.h3),
                    const SizedBox(height: AppSpace.md),
                    // collection-for: satu baris (ikon centang + teks) untuk tiap fasilitas.
                    for (final item in listing.includeList)
                      Padding(
                        padding: const EdgeInsets.only(bottom: AppSpace.sm),
                        child: Row(
                          children: [
                            const Icon(LucideIcons.check, size: 16, color: AppColors.accent),
                            const SizedBox(width: AppSpace.md),
                            Expanded(child: Text(item, style: AppText.body)),
                          ],
                        ),
                      ),
                  ],
                  const SizedBox(height: AppSpace.xxl),
                  // Bagian "Penyedia": ikon toko, nama usaha, dan kota.
                  Text('Penyedia', style: AppText.h3),
                  const SizedBox(height: AppSpace.md),
                  Row(
                    children: [
                      const Icon(LucideIcons.store, size: 20, color: AppColors.white60),
                      const SizedBox(width: AppSpace.md),
                      Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(listing.sellerName, style: AppText.title),
                            Text(listing.sellerCity, style: AppText.bodySm),
                          ],
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: AppSpace.xxl),
                  // _Reviews = bagian ulasan (dibuat di bawah).
                  _Reviews(listing: listing),
                  const SizedBox(height: AppSpace.xl),
                ],
              ),
            ),
          ],
        ),
        // (Komentar asli: tombol kembali & favorit di atas foto.)
        // SafeArea = hindari notch/status bar.
        // Tombol kembali & favorit di atas foto
        SafeArea(
          child: Padding(
            padding: const EdgeInsets.all(AppSpace.md),
            child: Row(
              children: [
                // PhotoIconButton = tombol bulat kecil di atas foto.
                PhotoIconButton(
                  icon: LucideIcons.chevronLeft,
                  tooltip: 'Kembali',
                  // Navigator.pop = tutup halaman ini dan kembali ke halaman sebelumnya.
                  onPressed: () => Navigator.pop(context),
                ),
                // Spacer = ruang kosong yang melebar, mendorong tombol favorit ke kanan.
                const Spacer(),
                // Tombol favorit hanya untuk buyer.
                if (user.isBuyer) WishlistButton(listing: listing),
              ],
            ),
          ),
        ),
      ],
    );
  }
}

// _Reviews = daftar ulasan. "StatelessWidget" = widget tanpa state.
class _Reviews extends StatelessWidget {
  final Listing listing;

  // Konstruktor privat dengan "required".
  const _Reviews({required this.listing});

  // "@override" + build.
  @override
  Widget build(BuildContext context) {
    // Column = menyusun widget VERTIKAL.
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        // Row = judul "Ulasan" di kiri, ringkasan rating di kanan.
        Row(
          crossAxisAlignment: CrossAxisAlignment.end,
          children: [
            Text('Ulasan', style: AppText.h3),
            const Spacer(),
            // Ringkasan hanya tampil kalau sudah ada ulasan.
            if (listing.reviewCount > 0) ...[
              // `toStringAsFixed(1)` = tampilkan satu angka di belakang koma.
              Text(listing.rating.toStringAsFixed(1), style: AppText.h2),
              Text(' / 5 · ${listing.reviewCount} ulasan', style: AppText.bodySm),
            ],
          ],
        ),
        const SizedBox(height: AppSpace.md),
        // Kalau belum ada ulasan, tampilkan teks "Belum ada ulasan."; kalau ada,
        // tampilkan satu kotak untuk tiap ulasan.
        if (listing.reviews.isEmpty)
          Text('Belum ada ulasan.', style: AppText.bodySm)
        else
          // collection-for dalam cabang "else".
          for (final review in listing.reviews)
            // Container = satu kotak ulasan dengan garis tipis di atas.
            Container(
              width: double.infinity,
              padding: const EdgeInsets.symmetric(vertical: AppSpace.lg),
              decoration: const BoxDecoration(
                border: Border(top: BorderSide(color: AppColors.white10)),
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  // Row = nama pembeli di kiri, bintang rating di kanan.
                  Row(
                    children: [
                      Expanded(child: Text(review.buyerName, style: AppText.label)),
                      // `toDouble()` = ubah bilangan bulat jadi desimal untuk RatingStars.
                      RatingStars(review.rating.toDouble()),
                    ],
                  ),
                  // Komentar hanya tampil kalau ada (tidak null). `review.comment!` = "!" yakin
                  // tidak null.
                  if (review.comment != null) ...[
                    const SizedBox(height: AppSpace.sm),
                    Text(review.comment!, style: AppText.body.copyWith(color: AppColors.white60)),
                  ],
                  const SizedBox(height: AppSpace.xs),
                  // Tanggal ulasan: `toIso8601String()` = ubah DateTime jadi teks, lalu
                  // diformat dengan formatDate.
                  Text(
                    formatDate(review.createdAt.toIso8601String()),
                    style: AppText.bodySm.copyWith(fontSize: 12),
                  ),
                ],
              ),
            ),
      ],
    );
  }
}
