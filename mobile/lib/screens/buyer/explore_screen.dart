// ============================================================================
// explore_screen.dart  (folder screens/buyer/)
// ----------------------------------------------------------------------------
// FILE INI UNTUK APA?
// Tab JELAJAH: mencari listing dengan kata kunci dan filter (jenis, kategori,
// destinasi, rentang harga, urutan). Juga bisa dibuka dari kartu destinasi di
// beranda (mode "standalone" dengan AppBar sendiri).
//
// ISI FILE:
// - ExploreFilter       = penyimpan pilihan filter yang sedang aktif.
// - ExploreScreen       = layar utama pencarian.
// - _FilterSheet        = lembar filter yang muncul dari bawah layar.
//
// DIPAKAI OLEH: buyer_shell (tab kedua) dan home_screen (kartu destinasi).
//
// ALUR GARIS BESAR:
// ketik pencarian / pilih filter -> _reload() membuat Future baru ->
// AsyncBody menampilkan loading, lalu daftar ListingCard.
// ============================================================================
// "import" = meminjam kode dari paket lain. dart:async berisi Timer (pengatur
// waktu) dan Future.
import 'dart:async';

// material = widget siap pakai.
import 'package:flutter/material.dart';
// services berisi FilteringTextInputFormatter (membatasi ketikan hanya angka).
import 'package:flutter/services.dart';
// lucide_icons_flutter = ikon.
import 'package:lucide_icons_flutter/lucide_icons.dart';

// File buatan sendiri: model, service, tema, dan widget.
import '../../models/listing.dart';
import '../../models/master_data.dart';
import '../../services/listing_service.dart';
import '../../services/master_service.dart';
import '../../theme/app_theme.dart';
import '../../widgets/app_button.dart';
import '../../widgets/app_text_field.dart';
import '../../widgets/listing_card.dart';
import '../../widgets/states.dart';

// (Komentar asli di bawah: pilihan filter yang sedang aktif.)
// "class" = cetakan. ExploreFilter hanya "wadah data" (tanpa tampilan).
/// Pilihan filter yang sedang aktif.
class ExploreFilter {
  // "int?" = bilangan bulat yang boleh null ("?" = null safety). null = filter
  // itu tidak dipakai. Field ini tidak "final" supaya bisa diubah.
  int? categoryId;
  int? destinationId;
  int? minPrice;
  int? maxPrice;
  // sort = urutan hasil. Bawaan 'newest' (terbaru).
  String sort = 'newest';

  // "get" = getter (properti yang dihitung): jumlah filter yang aktif, tampil di
  // lencana tombol filter. `[...]` = daftar. `.where(...)` = saring yang tidak
  // null. `.length` = hitung. Ditambah 1 kalau urutan bukan 'newest'.
  int get activeCount =>
      [categoryId, destinationId, minPrice, maxPrice].where((value) => value != null).length +
      (sort == 'newest' ? 0 : 1);
}

// ExploreScreen = layar pencarian. "extends StatefulWidget" = widget yang PUNYA
// state (data yang berubah-ubah).
/// Pencarian listing dengan filter jenis, kategori, destinasi, harga, dan urutan.
class ExploreScreen extends StatefulWidget {
  // (Komentar asli di bawah: diisi saat dibuka dari kartu destinasi di beranda.)
  /// Diisi saat dibuka dari kartu destinasi di beranda.
  // "final" = diisi sekali. Destination? = destinasi awal, boleh null.
  final Destination? initialDestination;

  // Konstruktor: "const", `super.key`, `this.initialDestination` (opsional).
  const ExploreScreen({super.key, this.initialDestination});

  // "@override" = menimpa fungsi bawaan induk.
  @override
  // createState = membuat objek State. "_" = privat.
  State<ExploreScreen> createState() => _ExploreScreenState();
}

// State = "otak" StatefulWidget.
class _ExploreScreenState extends State<ExploreScreen> {
  // TextEditingController = pengendali isi kotak pencarian.
  final _search = TextEditingController();
  // Objek filter yang sedang aktif.
  final _filter = ExploreFilter();
  // _type = jenis yang dipilih: 'trip', 'guide', atau null (semua).
  String? _type; // null = semua
  // Timer? = pengatur waktu untuk "debounce" (menunda pencarian sampai pengguna
  // berhenti mengetik).
  Timer? _debounce;
  // "late" = variabel diisi nanti (di initState), bukan saat dibuat.
  // Future<List<Listing>> = hasil pencarian yang datang nanti (daftar Listing).
  late Future<List<Listing>> _future;

  // "@override" untuk initState.
  @override
  // initState = dijalankan SEKALI saat State dibuat.
  void initState() {
    // Wajib panggil induknya.
    super.initState();
    // Kalau dibuka dari kartu destinasi, langsung pakai filter destinasi itu.
    // "?." = aman null.
    _filter.destinationId = widget.initialDestination?.id;
    // Mulai pencarian pertama.
    _future = _load();
  }

  // "@override" untuk dispose.
  @override
  // dispose = dijalankan SEKALI saat layar dibuang.
  void dispose() {
    // Batalkan timer yang masih jalan. Bersihkan juga controller pencarian.
    _debounce?.cancel();
    _search.dispose();
    super.dispose();
  }

  // Mengambil data dari server lewat ListingService dengan semua filter. Fungsi
  // ini TIDAK memakai async; ia langsung mengembalikan Future.
  Future<List<Listing>> _load() {
    return ListingService.getListings(
      search: _search.text.trim(),
      type: _type,
      categoryId: _filter.categoryId,
      destinationId: _filter.destinationId,
      minPrice: _filter.minPrice,
      maxPrice: _filter.maxPrice,
      sort: _filter.sort,
    );
  }

  // Memuat ulang: bikin Future baru di dalam setState supaya layar digambar ulang.
  // "=>" = fungsi satu baris.
  void _reload() => setState(() => _future = _load());

  // (Komentar asli di bawah: debounce 400 ms.)
  /// Tunggu user berhenti mengetik 400 ms sebelum mencari.
  // Dipanggil tiap isi kotak pencarian berubah. Parameter `_` tidak dipakai.
  void _onSearchChanged(String _) {
    // Batalkan timer sebelumnya (kalau pengguna masih mengetik).
    _debounce?.cancel();
    // Buat timer baru 400 milidetik; kalau tidak ada ketikan baru, jalankan _reload.
    _debounce = Timer(const Duration(milliseconds: 400), _reload);
  }

  // Membuka lembar filter. "Future<void>" + "async" + "await" = tunggu sampai
  // lembar ditutup.
  Future<void> _openFilter() async {
    // showModalBottomSheet = panel yang muncul dari bawah. `<bool>` = tipe hasil.
    final applied = await showModalBottomSheet<bool>(
      context: context,
      // isScrollControlled: true = tinggi panel boleh menyesuaikan isi/keyboard.
      isScrollControlled: true,
      // builder membuat isi panel: _FilterSheet (dibuat di bawah).
      builder: (context) => _FilterSheet(filter: _filter),
    );
    // Kalau pengguna menekan "Terapkan" (hasil true), muat ulang.
    if (applied == true) _reload();
  }

  // "@override" untuk build.
  @override
  // "build" = fungsi wajib widget: menyusun tampilan.
  Widget build(BuildContext context) {
    // standalone = true kalau dibuka dari kartu destinasi (butuh AppBar sendiri).
    final standalone = widget.initialDestination != null;

    // content = isi layar. SafeArea = hindari notch/status bar. `bottom: false`.
    final content = SafeArea(
      bottom: false,
      // Column = menyusun widget VERTIKAL: bagian atas (pencarian), lalu hasil.
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          // Padding = jarak di sekeliling bagian atas.
          Padding(
            padding: const EdgeInsets.fromLTRB(AppSpace.gutter, AppSpace.lg, AppSpace.gutter, 0),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                // Judul "Jelajah" hanya tampil bila bukan standalone. `...[ ]` = "spread".
                if (!standalone) ...[
                  Text('Jelajah', style: AppText.h1),
                  const SizedBox(height: AppSpace.lg),
                ],
                // Row = menyusun MENDATAR: kotak pencarian dan tombol filter.
                Row(
                  children: [
                    // Expanded = kotak pencarian memakai ruang sisa.
                    Expanded(
                      // TextField = kotak isian teks. onChanged: _onSearchChanged = dititipkan tanpa
                      // kurung.
                      child: TextField(
                        controller: _search,
                        onChanged: _onSearchChanged,
                        style: AppText.body,
                        textInputAction: TextInputAction.search,
                        // InputDecoration = tampilan kotak: teks petunjuk (hintText) dan ikon cari.
                        decoration: const InputDecoration(
                          hintText: 'Cari judul atau destinasi',
                          prefixIcon: Icon(LucideIcons.search, size: 18),
                        ),
                      ),
                    ),
                    const SizedBox(width: AppSpace.sm),
                    // Badge = lencana kecil di pojok tombol. isLabelVisible = tampil hanya kalau
                    // ada filter aktif; label = jumlahnya.
                    Badge(
                      isLabelVisible: _filter.activeCount > 0,
                      label: Text('${_filter.activeCount}'),
                      backgroundColor: AppColors.accent,
                      textColor: AppColors.onAccent,
                      // SizedBox 52x52 = ukuran tombol filter.
                      child: SizedBox(
                        width: 52,
                        height: 52,
                        // OutlinedButton = tombol bergaris tepi. onPressed: _openFilter.
                        child: OutlinedButton(
                          onPressed: _openFilter,
                          style: OutlinedButton.styleFrom(
                            padding: EdgeInsets.zero,
                            minimumSize: const Size(52, 52),
                          ),
                          child: const Icon(LucideIcons.slidersHorizontal, size: 20),
                        ),
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: AppSpace.md),
                // Wrap = susunan yang turun baris kalau tidak muat. Berisi tombol pilihan
                // jenis (chip).
                Wrap(
                  spacing: AppSpace.sm,
                  children: [
                    // "for" di dalam daftar (collection-for). Daftar konstan berisi "record" Dart:
                    // `(null, 'Semua')` = pasangan nilai: kode jenis dan teks tampilannya.
                    for (final option in const [
                      (null, 'Semua'),
                      ('trip', 'Paket Trip'),
                      ('guide', 'Pemandu'),
                    ])
                      // ChoiceChip = tombol pilihan kecil. Dibaca: `option.$1` = elemen pertama
                      // record (kode jenis), `option.$2` = elemen kedua (teks).
                      ChoiceChip(
                        label: Text(option.$2),
                        // selected = true kalau jenis ini yang sedang aktif.
                        selected: _type == option.$1,
                        // onSelected = saat disentuh: simpan jenis baru dan muat ulang hasil.
                        onSelected: (_) {
                          setState(() => _type = option.$1);
                          _reload();
                        },
                      ),
                  ],
                ),
              ],
            ),
          ),
          // Jarak kosong.
          const SizedBox(height: AppSpace.md),
          // Expanded = daftar hasil memakai semua ruang sisa.
          Expanded(
            // AsyncBody<List<Listing>> = pembungkus loading/error/data (states.dart).
            child: AsyncBody<List<Listing>>(
              // future = hasil pencarian yang ditunggu. onRetry = tombol "Coba lagi".
              future: _future,
              onRetry: _reload,
              // builder dijalankan saat data sudah ada; `listings` = daftar hasil.
              builder: (listings) {
                // Kalau kosong, tampilkan EmptyState lalu selesai ("return").
                if (listings.isEmpty) {
                  return const EmptyState(
                    icon: LucideIcons.searchX,
                    title: 'Tidak ada hasil',
                    message: 'Coba kata kunci lain atau ubah filter.',
                  );
                }
                // Kalau ada hasil, tampilkan ListView.separated (daftar dengan pemisah).
                return ListView.separated(
                  padding: const EdgeInsets.fromLTRB(
                    AppSpace.gutter,
                    AppSpace.sm,
                    AppSpace.gutter,
                    AppSpace.x3,
                  ),
                  // itemCount = jumlah hasil + 1, karena item pertama dipakai untuk teks
                  // "N hasil".
                  itemCount: listings.length + 1,
                  // separatorBuilder = jarak antar item.
                  separatorBuilder: (context, index) => const SizedBox(height: AppSpace.lg),
                  // itemBuilder = pembuat tiap item, `index` = urutan.
                  itemBuilder: (context, index) {
                    // Item pertama (index 0) = teks jumlah hasil.
                    if (index == 0) {
                      return Text('${listings.length} hasil', style: AppText.bodySm);
                    }
                    // Item lainnya = kartu listing. `index - 1` karena item 0 dipakai teks.
                    return ListingCard(listing: listings[index - 1], height: 300);
                  },
                );
              },
            ),
          ),
        ],
      ),
    );

    // Kalau bukan standalone, kembalikan content apa adanya (ada di dalam
    // BuyerShell). Kalau standalone, bungkus dengan Scaffold + AppBar.
    if (!standalone) return content;
    return Scaffold(
      appBar: AppBar(title: Text('Destinasi ${widget.initialDestination!.name}')),
      body: content,
    );
  }
}

// (Komentar asli di bawah: lembar filter dari bawah layar.)
// _FilterSheet = panel filter. "extends StatefulWidget" = punya state.
/// Lembar filter dari bawah layar.
class _FilterSheet extends StatefulWidget {
  // Filter yang akan diubah (objek bersama dengan ExploreScreen).
  final ExploreFilter filter;

  // Konstruktor privat dengan "required".
  const _FilterSheet({required this.filter});

  // "@override" = menimpa fungsi bawaan induk.
  @override
  // createState = membuat objek State.
  State<_FilterSheet> createState() => _FilterSheetState();
}

// State = "otak" panel filter.
class _FilterSheetState extends State<_FilterSheet> {
  // "late final" = diisi nanti, sekali saja. Ini "record" bertipe
  // `(List<Category>, List<Destination>)` = pasangan dua daftar sekaligus.
  // _loadOptions mengambil kategori & destinasi dari server.
  late final Future<(List<Category>, List<Destination>)> _options = _loadOptions();
  // Salin nilai awal dari filter yang aktif supaya perubahan baru tersimpan
  // saat "Terapkan".
  late int? _categoryId = widget.filter.categoryId;
  late int? _destinationId = widget.filter.destinationId;
  late String _sort = widget.filter.sort;
  // TextEditingController dengan isi awal. `?.toString() ?? ''` = kalau ada
  // harga, ubah jadi teks; kalau null, pakai teks kosong.
  late final _minPrice = TextEditingController(text: widget.filter.minPrice?.toString() ?? '');
  late final _maxPrice = TextEditingController(text: widget.filter.maxPrice?.toString() ?? '');

  // Mengambil kedua daftar. `async` = boleh `await`; hasilnya record (kurung).
  Future<(List<Category>, List<Destination>)> _loadOptions() async {
    // Tunggu kategori lalu destinasi, kembalikan sebagai satu pasangan.
    return (await MasterService.getCategories(), await MasterService.getDestinations());
  }

  // "@override" untuk dispose.
  @override
  // Bersihkan controller harga saat panel ditutup.
  void dispose() {
    _minPrice.dispose();
    _maxPrice.dispose();
    super.dispose();
  }

  // Terapkan pilihan ke objek filter. `..` (cascade) = ubah beberapa field pada
  // objek yang sama berturut-turut.
  void _apply() {
    widget.filter
      ..categoryId = _categoryId
      ..destinationId = _destinationId
      // `int.tryParse` = ubah teks jadi angka; kalau gagal/kosong hasilnya null.
      ..minPrice = int.tryParse(_minPrice.text)
      ..maxPrice = int.tryParse(_maxPrice.text)
      ..sort = _sort;
    // Tutup panel dan kirim true ("sudah diterapkan") ke pemanggil.
    Navigator.pop(context, true);
  }

  // Reset semua pilihan ke awal. setState = gambar ulang layar.
  void _reset() {
    setState(() {
      _categoryId = null;
      _destinationId = null;
      _sort = 'newest';
      // `.clear()` = kosongkan kotak teks.
      _minPrice.clear();
      _maxPrice.clear();
    });
  }

  // "@override" untuk build.
  @override
  // "build" = fungsi wajib widget, menyusun tampilan.
  Widget build(BuildContext context) {
    // Padding bawah = tinggi keyboard (`viewInsetsOf`), supaya isi panel naik
    // saat keyboard muncul.
    return Padding(
      padding: EdgeInsets.only(bottom: MediaQuery.viewInsetsOf(context).bottom),
      // FutureBuilder = menunggu Future (_options) lalu membangun tampilan.
      child: FutureBuilder(
        future: _options,
        builder: (context, snapshot) {
          // Kalau data belum ada, tampilkan lingkaran loading di tengah.
          if (!snapshot.hasData) {
            return const SizedBox(height: 240, child: Center(child: CircularProgressIndicator()));
          }
          // "Destructuring record": ambil dua isi pasangan sekaligus menjadi
          // variabel `categories` dan `destinations`. `snapshot.data!` = "!" yakin tidak null.
          final (categories, destinations) = snapshot.data!;
          // SingleChildScrollView = isi bisa digulir.
          return SingleChildScrollView(
            padding: const EdgeInsets.fromLTRB(
              AppSpace.gutter,
              0,
              AppSpace.gutter,
              AppSpace.gutter,
            ),
            // Column = menyusun VERTIKAL semua kolom filter.
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                // Baris judul "Filter" + tombol Reset.
                Row(
                  children: [
                    Expanded(child: Text('Filter', style: AppText.h3)),
                    TextButton(onPressed: _reset, child: const Text('Reset')),
                  ],
                ),
                const SizedBox(height: AppSpace.lg),
                // AppDropdown<int?> = kotak pilihan (app_text_field.dart). `<int?>` = tipe
                // nilai pilihan: bilangan bulat yang boleh null (null = "Semua").
                AppDropdown<int?>(
                  label: 'Kategori',
                  value: _categoryId,
                  // items = daftar pilihan: "Semua kategori" lalu satu per kategori (collection-for).
                  items: [
                    const DropdownMenuItem(value: null, child: Text('Semua kategori')),
                    for (final category in categories)
                      DropdownMenuItem(value: category.id, child: Text(category.name)),
                  ],
                  // onChanged: simpan pilihan baru lewat setState.
                  onChanged: (value) => setState(() => _categoryId = value),
                ),
                const SizedBox(height: AppSpace.lg),
                // Dropdown destinasi, polanya sama.
                AppDropdown<int?>(
                  label: 'Destinasi',
                  value: _destinationId,
                  items: [
                    const DropdownMenuItem(value: null, child: Text('Semua destinasi')),
                    for (final destination in destinations)
                      DropdownMenuItem(value: destination.id, child: Text(destination.name)),
                  ],
                  onChanged: (value) => setState(() => _destinationId = value),
                ),
                const SizedBox(height: AppSpace.lg),
                // Dua kotak harga (min dan maks) berdampingan.
                Row(
                  children: [
                    Expanded(
                      child: AppTextField(
                        label: 'Harga min (Rp)',
                        controller: _minPrice,
                        keyboardType: TextInputType.number,
                        // inputFormatters = hanya boleh mengetik angka (`digitsOnly`).
                        inputFormatters: [FilteringTextInputFormatter.digitsOnly],
                      ),
                    ),
                    const SizedBox(width: AppSpace.md),
                    Expanded(
                      child: AppTextField(
                        label: 'Harga maks (Rp)',
                        controller: _maxPrice,
                        keyboardType: TextInputType.number,
                        inputFormatters: [FilteringTextInputFormatter.digitsOnly],
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: AppSpace.lg),
                // Dropdown urutan dengan empat opsi tetap.
                AppDropdown<String>(
                  label: 'Urutkan',
                  value: _sort,
                  items: const [
                    DropdownMenuItem(value: 'newest', child: Text('Terbaru')),
                    DropdownMenuItem(value: 'rating', child: Text('Rating tertinggi')),
                    DropdownMenuItem(value: 'price_low', child: Text('Harga terendah')),
                    DropdownMenuItem(value: 'price_high', child: Text('Harga tertinggi')),
                  ],
                  // `value ?? 'newest'` = kalau null pakai 'newest'.
                  onChanged: (value) => setState(() => _sort = value ?? 'newest'),
                ),
                const SizedBox(height: AppSpace.xl),
                // Tombol terapkan, memanggil _apply.
                AppButton(label: 'Terapkan filter', onPressed: _apply, expand: true),
              ],
            ),
          );
        },
      ),
    );
  }
}
