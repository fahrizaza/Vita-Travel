// ============================================================================
// states.dart  (folder widgets/)
// ----------------------------------------------------------------------------
// FILE INI UNTUK APA?
// Widget untuk tiga KONDISI tampilan data dari internet:
// 1. AsyncBody  = pembungkus yang otomatis memilih tampilan: sedang memuat
//                 (LoadingList), gagal (ErrorState), atau berhasil (data).
// 2. LoadingList = kerangka abu-abu berkedip saat data sedang dimuat.
// 3. EmptyState  = tampilan "data kosong" dengan ikon, judul, pesan, dan
//                  tombol opsional.
// 4. ErrorState  = tampilan gagal memuat dengan tombol "Coba lagi".
//
// DIPAKAI OLEH: hampir semua layar yang mengambil data dari API.
//
// ALUR: layar memberi Future (hasil panggilan API) ke AsyncBody -> menunggu ->
// loading / error / data yang ditampilkan lewat builder.
// ============================================================================
// "import" = meminjam kode dari paket lain. material = widget siap pakai.
import 'package:flutter/material.dart';
// lucide_icons_flutter = ikon.
import 'package:lucide_icons_flutter/lucide_icons.dart';

// Tema dan AppButton (tombol standar kita).
import '../theme/app_theme.dart';
import 'app_button.dart';

// "class" = cetakan. `AsyncBody<T>` = "generik": T adalah tipe data apa pun
// yang dihasilkan Future (daftar Listing, objek Booking, dll). Jadi satu widget
// bisa dipakai untuk semua jenis data.
// "extends StatelessWidget" = widget tanpa state.
/// Menampilkan loading / error / data dari sebuah Future (data dari API).
class AsyncBody<T> extends StatelessWidget {
  // "final" = diisi sekali. Future<T> = hasil yang datang nanti (dari API).
  final Future<T> future;
  // builder = FUNGSI yang menerima data dan mengembalikan Widget untuk
  // ditampilkan kalau sukses.
  final Widget Function(T data) builder;
  // onRetry = aksi saat tombol "Coba lagi" ditekan. VoidCallback = fungsi tanpa
  // parameter dan tanpa hasil.
  final VoidCallback onRetry;

  // Konstruktor: "const", `super.key` (penanda unik), "required" (wajib diisi).
  const AsyncBody({super.key, required this.future, required this.builder, required this.onRetry});

  // "@override" = menimpa fungsi bawaan induk.
  @override
  // "build" = fungsi wajib widget, menyusun tampilan.
  Widget build(BuildContext context) {
    // FutureBuilder = widget yang MENUNGGU sebuah Future lalu membangun ulang
    // tampilan sesuai statusnya. Cocok untuk data dari internet.
    return FutureBuilder<T>(
      future: future,
      // builder dijalankan setiap status berubah. `snapshot` = "foto" kondisi Future
      // saat ini (sedang menunggu / error / sudah ada data).
      builder: (context, snapshot) {
        // Kalau belum selesai (`!= done`), tampilkan kerangka loading. "return" =
        // hasilkan widget ini dan hentikan fungsi.
        if (snapshot.connectionState != ConnectionState.done) return const LoadingList();
        // Kalau ada error, tampilkan ErrorState berisi pesan error.
        if (snapshot.hasError) {
          return ErrorState(message: snapshot.error.toString(), onRetry: onRetry);
        }
        // Kalau sukses, panggil builder milik pemanggil. `snapshot.data as T` =
        // anggap datanya bertipe T.
        return builder(snapshot.data as T);
      },
    );
  }
}

// LoadingList = kerangka berkedip. Dibuat StatefulWidget karena butuh
// animasi yang terus berjalan (data yang berubah-ubah = state).
/// Kerangka abu-abu berkedip saat data sedang dimuat.
class LoadingList extends StatefulWidget {
  // count = jumlah baris kerangka (int = bilangan bulat).
  final int count;

  // Konstruktor; `this.count = 4` = nilai bawaan 4.
  const LoadingList({super.key, this.count = 4});

  // createState = membuat objek State yang menyimpan data animasi. Tanda "_" =
  // privat (hanya dipakai di file ini).
  @override
  State<LoadingList> createState() => _LoadingListState();
}

// State = "otak" StatefulWidget. `with SingleTickerProviderStateMixin` =
// "mixin" (tempelan kemampuan) yang memberi State sebuah "jam" (ticker) untuk
// menggerakkan animasi.
class _LoadingListState extends State<LoadingList> with SingleTickerProviderStateMixin {
  // "late final" = variabel yang diisi nanti (saat pertama dipakai) dan hanya
  // sekali. AnimationController = pengendali animasi (mulai, berhenti, ulang).
  late final AnimationController _controller = AnimationController(
    // vsync: this = sambungkan animasi ke jam milik State ini.
    vsync: this,
    // Durasi satu putaran animasi: 1100 milidetik (1,1 detik).
    duration: const Duration(milliseconds: 1100),
  );

  // didChangeDependencies = dipanggil Flutter saat State pertama kali terpasang
  // dan saat pengaturan sekitarnya berubah.
  @override
  void didChangeDependencies() {
    // Wajib memanggil versi induk dulu.
    super.didChangeDependencies();
    // Hormati setelan "kurangi gerakan" di HP.
    // Kalau pengguna mengaktifkan "kurangi gerakan" di HP, jangan beranimasi:
    // tahan di tengah-tengah (0.5).
    if (MediaQuery.disableAnimationsOf(context)) {
      _controller.value = 0.5;
    // Kalau tidak, dan animasi belum berjalan, jalankan berulang-ulang
    // (`reverse: true` = maju lalu mundur).
    } else if (!_controller.isAnimating) {
      _controller.repeat(reverse: true);
    }
  }

  // dispose = dijalankan sekali saat widget dibuang. Wajib membersihkan
  // controller supaya tidak boros memori.
  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  // "@override" + build = menyusun tampilan kerangka loading.
  @override
  Widget build(BuildContext context) {
    // FadeTransition = widget yang transparansinya digerakkan animasi.
    return FadeTransition(
      // Tween = rentang nilai (0.35 sampai 0.8) yang dianimasikan oleh _controller.
      opacity: Tween(begin: 0.35, end: 0.8).animate(_controller),
      // ListView.separated = daftar yang bisa digulir dengan pemisah di antara item.
      child: ListView.separated(
        // NeverScrollableScrollPhysics = daftar ini tidak bisa digulir manual.
        physics: const NeverScrollableScrollPhysics(),
        padding: const EdgeInsets.all(AppSpace.gutter),
        // itemCount = jumlah item. `widget.count` = nilai dari widget induk.
        itemCount: widget.count,
        // separatorBuilder = pembuat pemisah (jarak kosong).
        separatorBuilder: (context, index) => const SizedBox(height: AppSpace.lg),
        // itemBuilder = pembuat tiap baris kerangka: kotak foto + dua garis teks.
        itemBuilder: (context, index) => Row(
          children: [
            Container(width: 72, height: 72, color: AppColors.white10),
            const SizedBox(width: AppSpace.lg),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Container(height: 14, color: AppColors.white10),
                  const SizedBox(height: AppSpace.sm),
                  // FractionallySizedBox = lebar 60% dari lebar yang tersedia (garis teks kedua
                  // lebih pendek supaya terlihat natural).
                  FractionallySizedBox(
                    widthFactor: 0.6,
                    child: Container(height: 12, color: AppColors.white10),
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

// EmptyState = tampilan saat data kosong (misal daftar favorit masih kosong).
class EmptyState extends StatelessWidget {
  final IconData icon;
  final String title;
  final String message;
  // `String?` = boleh null ("?" = null safety). Tombol aksi hanya tampil kalau ada.
  final String? actionLabel;
  final VoidCallback? onAction;

  // Konstruktor dengan beberapa parameter "required".
  const EmptyState({
    super.key,
    required this.icon,
    required this.title,
    required this.message,
    this.actionLabel,
    this.onAction,
  });

  // "@override" + build.
  @override
  Widget build(BuildContext context) {
    // Center = menaruh isi di tengah layar.
    return Center(
      // SingleChildScrollView = isi bisa digulir kalau layar kecil.
      child: SingleChildScrollView(
        padding: const EdgeInsets.all(AppSpace.x3),
        // Column = menyusun widget VERTIKAL. `MainAxisSize.min` = setinggi isinya.
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            Icon(icon, size: 40, color: AppColors.white40),
            const SizedBox(height: AppSpace.lg),
            Text(title, style: AppText.h3, textAlign: TextAlign.center),
            const SizedBox(height: AppSpace.sm),
            Text(message, style: AppText.bodySm, textAlign: TextAlign.center),
            // Kalau actionLabel ada, tampilkan jarak dan tombol. `...[ ]` = tuang isi daftar
            // kecil ke daftar besar. `actionLabel!` = "!" yakin tidak null.
            if (actionLabel != null) ...[
              const SizedBox(height: AppSpace.xl),
              AppButton(label: actionLabel!, onPressed: onAction, variant: ButtonVariant.secondary),
            ],
          ],
        ),
      ),
    );
  }
}

// ErrorState = EmptyState khusus untuk kegagalan: ikon awan putus, pesan, dan
// tombol "Coba lagi". Dibuat dengan memakai ulang EmptyState.
class ErrorState extends StatelessWidget {
  final String message;
  final VoidCallback onRetry;

  const ErrorState({super.key, required this.message, required this.onRetry});

  @override
  Widget build(BuildContext context) {
    return EmptyState(
      icon: LucideIcons.cloudOff,
      title: 'Gagal memuat data',
      message: message,
      actionLabel: 'Coba lagi',
      onAction: onRetry,
    );
  }
}
