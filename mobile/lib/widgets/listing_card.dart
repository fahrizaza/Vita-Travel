// ============================================================================
// listing_card.dart  (folder widgets/)
// ----------------------------------------------------------------------------
// FILE INI UNTUK APA?
// Tiga tampilan "kartu" untuk menampilkan data di dalam daftar, plus tombol hati:
// 1. ListingCard   = kartu foto besar dengan panel kaca (untuk buyer: beranda,
//                    jelajah, favorit).
// 2. WishlistButton = tombol hati untuk menambah/menghapus favorit.
// 3. ListingRow    = baris listing yang datar (untuk seller & admin).
// 4. BookingRow    = baris pesanan (daftar pesanan buyer & seller).
// Ada juga dua fungsi bantu: priceUnit() dan openListing().
//
// DIPAKAI OLEH: home_screen, explore_screen, wishlist_screen,
// my_listings_screen, listing_moderation_screen, bookings_screen.
//
// ALUR: layar memberi data (Listing/Booking) -> widget menyusun tampilan ->
// saat disentuh, onTap membuka halaman detail.
// ============================================================================
// "import" = meminjam kode dari paket lain. material = widget siap pakai.
import 'package:flutter/material.dart';
// lucide_icons_flutter = ikon.
import 'package:lucide_icons_flutter/lucide_icons.dart';
// provider = berbagi data antar layar (membaca AuthProvider & WishlistProvider).
import 'package:provider/provider.dart';

// File buatan sendiri: model data, provider, layar detail, service, tema,
// format, dan widget lain di folder widgets/.
import '../models/booking.dart';
import '../models/listing.dart';
import '../providers/auth_provider.dart';
import '../providers/wishlist_provider.dart';
import '../screens/shared/listing_detail_screen.dart';
import '../services/api_service.dart';
import '../theme/app_theme.dart';
import '../utils/format.dart';
import 'common.dart';
import 'dialogs.dart';
import 'photo.dart';

// Fungsi bantu pendek memakai "=>" (arrow = fungsi satu ekspresi). Operator
// "? :" (ternary) = if-else singkat: trip dihargai per orang, selain itu
// (pemandu) per hari.
String priceUnit(Listing listing) => listing.isTrip ? '/orang' : '/hari';

// "void" = tidak mengembalikan nilai. openListing membuka halaman detail.
// BuildContext = posisi layar di pohon widget (dibutuhkan oleh Navigator).
void openListing(BuildContext context, Listing listing) {
  // Navigator.push = buka halaman baru di atas halaman sekarang (seperti menumpuk
  // kartu). Tombol back akan kembali ke halaman sebelumnya.
  Navigator.push(
    context,
    // MaterialPageRoute = jalur perpindahan bergaya Material. builder membuat
    // ListingDetailScreen sambil mengirim id listing yang dipilih.
    MaterialPageRoute(builder: (context) => ListingDetailScreen(listingId: listing.id)),
  );
}

// "class" = cetakan. "extends StatelessWidget" = widget tanpa state: tampilannya
// ditentukan oleh data yang diberikan dan tidak berubah sendiri.
// Widget itu seperti balok LEGO: kartu ini disusun dari banyak balok kecil.
/// Kartu foto besar dengan panel kaca (dipakai buyer di beranda, jelajah, favorit).
class ListingCard extends StatelessWidget {
  // "final" = diisi sekali saat widget dibuat.
  final Listing listing;
  // `double?` = bilangan desimal yang boleh null ("?" = null safety). Null berarti
  // lebar mengikuti ruang yang tersedia.
  final double? width;
  final double height;

  // Konstruktor. "const" = widget bisa dibuat konstan. `super.key` = teruskan
  // penanda unik ke induk. "required" = parameter WAJIB. `this.height = 320` =
  // nilai bawaan 320.
  const ListingCard({super.key, required this.listing, this.width, this.height = 320});

  // "@override" = menimpa fungsi bawaan induk.
  @override
  // "build" = fungsi wajib widget: menyusun tampilan. "context" = posisi widget.
  Widget build(BuildContext context) {
    // context.watch<AuthProvider>() = ambil AuthProvider DAN ikut mendengarkan
    // perubahannya. `user?.isBuyer` = "?." aman null. `?? false` = kalau null
    // anggap false. Jadi isBuyer true hanya kalau yang login adalah buyer.
    final isBuyer = context.watch<AuthProvider>().user?.isBuyer ?? false;

    // SizedBox = kotak berukuran tetap (lebar & tinggi kartu).
    return SizedBox(
      width: width,
      height: height,
      // ClipRRect = memotong isi mengikuti sudut yang melengkung.
      child: ClipRRect(
        borderRadius: AppRadius.card,
        // Stack = menumpuk widget SALING MENIMPA (seperti lapisan transparansi).
        // Urutan: yang pertama paling bawah, yang terakhir paling atas.
        child: Stack(
          // StackFit.expand = semua lapisan melebar memenuhi kartu.
          fit: StackFit.expand,
          children: [
            // Lapisan 1 (paling bawah): foto listing (NetImage dari photo.dart).
            NetImage(listing.imageUrl),
            // Lapisan 2: bayangan gelap bergradasi supaya teks di atas foto terbaca.
            const PhotoShade(),
            // Lapisan 3: area sentuh. Positioned.fill = memenuhi seluruh Stack.
            Positioned.fill(
              // Label untuk pembaca layar, karena area ketuk ini tidak berisi teks.
              // Semantics = informasi untuk pembaca layar. Ditandai sebagai tombol dan diberi
              // label teks.
              child: Semantics(
                button: true,
                // Label gabungan: judul, destinasi, harga. '${...}' = menyisipkan nilai ke teks.
                label:
                    '${listing.title}, ${listing.destinationName}, '
                    '${rupiah(listing.price)} ${priceUnit(listing)}',
                // Material + InkWell = membuat area bisa disentuh dengan efek riak. onTap
                // memanggil openListing untuk membuka halaman detail.
                child: Material(
                  color: Colors.transparent,
                  child: InkWell(onTap: () => openListing(context, listing)),
                ),
              ),
            ),
            // Lapisan 4: label jenis listing di pojok kiri atas. Positioned = menaruh widget
            // di posisi tertentu di dalam Stack (top, left, dst).
            Positioned(
              top: AppSpace.md,
              left: AppSpace.md,
              // GlassPanel = panel kaca blur transparan (photo.dart).
              child: GlassPanel(
                padding: const EdgeInsets.symmetric(horizontal: AppSpace.sm, vertical: AppSpace.xs),
                child: Text(
                  // `toUpperCase()` = ubah semua huruf jadi kapital.
                  listingTypeLabel(listing.type).toUpperCase(),
                  style: AppText.eyebrow.copyWith(color: AppColors.white, fontSize: 11),
                ),
              ),
            ),
            // "if (isBuyer)" di dalam daftar = collection-if: tombol hati hanya tampil
            // untuk buyer.
            if (isBuyer)
              Positioned(
                top: AppSpace.sm,
                right: AppSpace.sm,
                child: WishlistButton(listing: listing),
              ),
            // Lapisan 5: panel info di bagian bawah kartu.
            Positioned(
              left: AppSpace.md,
              right: AppSpace.md,
              bottom: AppSpace.md,
              // ExcludeSemantics dan IgnorePointer = panel ini hanya hiasan: tidak dibaca
              // pembaca layar dan tidak menangkap sentuhan (sentuhan diteruskan ke lapisan
              // area sentuh di bawahnya).
              child: ExcludeSemantics(
                child: IgnorePointer(
                  child: GlassPanel(
                    padding: const EdgeInsets.all(AppSpace.md),
                    // Column = menyusun widget VERTIKAL dari atas ke bawah.
                    child: Column(
                      // Rata kiri.
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        // Teks lokasi, kapital semua. `maxLines: 1` + `overflow: ellipsis` = hanya satu
                        // baris, kalau kepanjangan dipotong dengan "...".
                        Text(
                          '${listing.destinationName}, ${listing.destinationRegion}'.toUpperCase(),
                          style: AppText.eyebrow.copyWith(fontSize: 11),
                          maxLines: 1,
                          overflow: TextOverflow.ellipsis,
                        ),
                        const SizedBox(height: AppSpace.xs),
                        // Judul listing, maksimal 2 baris.
                        Text(
                          listing.title,
                          style: AppText.title,
                          maxLines: 2,
                          overflow: TextOverflow.ellipsis,
                        ),
                        // Jarak kosong vertikal.
                        const SizedBox(height: AppSpace.sm),
                        // Row = menyusun widget MENDATAR: harga di kiri, rating di kanan.
                        Row(
                          children: [
                            // Expanded = harga memakai ruang sisa sehingga rating terdorong ke kanan.
                            Expanded(
                              // Text.rich + TextSpan = satu teks yang terdiri dari beberapa potongan dengan
                              // gaya berbeda (harga tebal, satuan "/orang" tipis).
                              child: Text.rich(
                                TextSpan(
                                  children: [
                                    TextSpan(
                                      text: rupiah(listing.price),
                                      style: AppText.price.copyWith(fontSize: 15),
                                    ),
                                    TextSpan(text: ' ${priceUnit(listing)}', style: AppText.bodySm),
                                  ],
                                ),
                                maxLines: 1,
                                overflow: TextOverflow.ellipsis,
                              ),
                            ),
                            // RatingText (common.dart) = rating ringkas atau "Baru".
                            RatingText(rating: listing.rating, count: listing.reviewCount),
                          ],
                        ),
                      ],
                    ),
                  ),
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }
}

// WishlistButton = tombol hati. Warna oranye kalau sudah favorit.
/// Tombol hati untuk menambah / menghapus favorit.
class WishlistButton extends StatelessWidget {
  // Listing yang akan difavoritkan.
  final Listing listing;

  const WishlistButton({super.key, required this.listing});

  @override
  Widget build(BuildContext context) {
    // context.watch<WishlistProvider>() = ambil provider wishlist dan ikut
    // mendengarkan, sehingga ikon hati otomatis berubah saat daftar favorit berubah.
    final wishlist = context.watch<WishlistProvider>();
    // Apakah listing ini sudah ada di favorit? (true/false)
    final saved = wishlist.contains(listing.id);

    // PhotoIconButton = tombol ikon bulat kecil di atas foto.
    return PhotoIconButton(
      icon: LucideIcons.heart,
      // Ternary: oranye kalau sudah disimpan, putih kalau belum.
      color: saved ? AppColors.accent : AppColors.white,
      tooltip: saved ? 'Hapus dari favorit' : 'Simpan ke favorit',
      // "async" = fungsi ini boleh memakai "await". Dijalankan saat tombol ditekan.
      onPressed: () async {
        // try/on = coba jalankan; kalau ada ApiException, ditangkap di bawah.
        try {
          // await = tunggu server selesai menambah/menghapus favorit. `message` berisi
          // teks hasilnya.
          final message = await wishlist.toggle(listing);
          // `context.mounted` = apakah layar masih ada? Kalau ya, tampilkan toast.
          if (context.mounted) showToast(context, message);
        // Tangkap error dari API dan tampilkan pesan merah.
        } on ApiException catch (error) {
          if (context.mounted) showToast(context, error.message, error: true);
        }
      },
    );
  }
}

// ListingRow = baris listing datar untuk seller & admin.
/// Baris listing yang datar (dipakai seller & admin di halaman data).
class ListingRow extends StatelessWidget {
  final Listing listing;
  // onTap = aksi saat baris disentuh. VoidCallback = fungsi tanpa parameter &
  // tanpa hasil.
  final VoidCallback onTap;
  // trailing = widget opsional di sisi kanan baris (misalnya tombol menu).
  final Widget? trailing;
  // showSeller = apakah nama seller ikut ditampilkan (untuk admin).
  final bool showSeller;

  // Konstruktor dengan beberapa parameter "required" dan nilai bawaan.
  const ListingRow({
    super.key,
    required this.listing,
    required this.onTap,
    this.trailing,
    this.showSeller = false,
  });

  @override
  Widget build(BuildContext context) {
    // Susun teks subjudul dari beberapa bagian lalu gabungkan dengan " · "
    // (`join`). "if (showSeller) ..." menambahkan nama seller hanya kalau perlu.
    final subtitle = [
      listingTypeLabel(listing.type),
      listing.destinationName,
      if (showSeller) listing.sellerName,
    ].join(' · ');

    // InkWell = area yang bisa disentuh dengan efek riak.
    return InkWell(
      onTap: onTap,
      // Container = kotak dengan padding dan garis tipis di bagian bawah.
      child: Container(
        padding: const EdgeInsets.fromLTRB(AppSpace.gutter, AppSpace.lg, AppSpace.sm, AppSpace.lg),
        decoration: const BoxDecoration(
          border: Border(bottom: BorderSide(color: AppColors.white10)),
        ),
        // Row: foto kecil di kiri, teks di kanan.
        child: Row(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // Foto kecil 72x72 dengan sudut tipis.
            ClipRRect(
              borderRadius: AppRadius.small,
              child: NetImage(listing.imageUrl, width: 72, height: 72),
            ),
            const SizedBox(width: AppSpace.lg),
            // Expanded = kolom teks memakai ruang sisa.
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    listing.title,
                    style: AppText.title,
                    maxLines: 2,
                    overflow: TextOverflow.ellipsis,
                  ),
                  const SizedBox(height: AppSpace.xs),
                  Text(
                    subtitle,
                    style: AppText.bodySm,
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                  ),
                  const SizedBox(height: AppSpace.sm),
                  // Wrap = seperti Row tetapi kalau tidak muat, turun ke baris berikutnya.
                  // Isinya: harga dan lencana status.
                  Wrap(
                    spacing: AppSpace.sm,
                    runSpacing: AppSpace.sm,
                    crossAxisAlignment: WrapCrossAlignment.center,
                    children: [
                      Text('${rupiah(listing.price)} ${priceUnit(listing)}', style: AppText.label),
                      StatusBadge(listingStatus(listing.status)),
                    ],
                  ),
                ],
              ),
            ),
            // `?trailing` = elemen "null-aware": hanya ditampilkan kalau trailing tidak
            // null (komentar asli di ujung baris menjelaskan hal yang sama).
            ?trailing, // tanda ? = hanya ditampilkan jika trailing tidak null
          ],
        ),
      ),
    );
  }
}

// BookingRow = baris pesanan. Mirip ListingRow, tetapi menampilkan data Booking.
/// Baris pesanan (daftar pesanan buyer & seller).
class BookingRow extends StatelessWidget {
  final Booking booking;
  final VoidCallback onTap;
  // showBuyer = tampilkan nama pembeli (dipakai seller).
  final bool showBuyer;

  const BookingRow({super.key, required this.booking, required this.onTap, this.showBuyer = false});

  @override
  Widget build(BuildContext context) {
    // Rangkai teks ringkasan pesanan: tanggal, jumlah orang, dan (opsional) nama
    // buyer, digabung dengan " · ".
    final details = [
      formatDate(booking.serviceDate),
      '${booking.participants} orang',
      if (showBuyer) booking.buyerName,
    ].join(' · ');

    return InkWell(
      onTap: onTap,
      child: Container(
        padding: const EdgeInsets.symmetric(horizontal: AppSpace.gutter, vertical: AppSpace.lg),
        decoration: const BoxDecoration(
          border: Border(bottom: BorderSide(color: AppColors.white10)),
        ),
        child: Row(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            ClipRRect(
              borderRadius: AppRadius.small,
              child: NetImage(booking.listingImageUrl, width: 72, height: 72),
            ),
            const SizedBox(width: AppSpace.lg),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  // "Pesanan #id" menyisipkan nomor pesanan ke dalam teks.
                  Text('Pesanan #${booking.id}', style: AppText.eyebrow.copyWith(fontSize: 11)),
                  const SizedBox(height: AppSpace.xs),
                  Text(
                    booking.listingTitle,
                    style: AppText.title,
                    maxLines: 2,
                    overflow: TextOverflow.ellipsis,
                  ),
                  const SizedBox(height: AppSpace.xs),
                  Text(details, style: AppText.bodySm),
                  const SizedBox(height: AppSpace.sm),
                  Wrap(
                    spacing: AppSpace.sm,
                    runSpacing: AppSpace.sm,
                    crossAxisAlignment: WrapCrossAlignment.center,
                    children: [
                      // Total harga dan lencana status pesanan.
                      Text(rupiah(booking.totalPrice), style: AppText.price.copyWith(fontSize: 15)),
                      StatusBadge(bookingStatus(booking.status)),
                    ],
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }
}
