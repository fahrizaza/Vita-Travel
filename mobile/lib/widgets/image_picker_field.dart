// ============================================================================
// image_picker_field.dart  (folder widgets/)
// ----------------------------------------------------------------------------
// FILE INI UNTUK APA?
// Kotak untuk MEMILIH FOTO plus pratinjaunya. Dipakai saat seller mengunggah
// foto listing, admin mengunggah foto destinasi, atau buyer mengunggah bukti
// transfer. Foto yang dipilih dicek dulu: tipe harus JPG/PNG/WEBP dan ukuran
// maksimal 2 MB (sama dengan batas di backend).
//
// DIPAKAI OLEH: listing_form_screen, destinations_screen, payment_screen.
//
// ALUR:
// pengguna menyentuh kotak -> (di HP: pilih kamera/galeri) -> pilih foto ->
// cek tipe dan ukuran -> kalau lolos, onPicked(...) mengirim PickedImage
// ke layar pemanggil.
// ============================================================================
// "import" = meminjam kode dari paket lain. foundation berisi `kIsWeb`
// (apakah aplikasi jalan di browser?).
import 'package:flutter/foundation.dart';
// material = widget siap pakai.
import 'package:flutter/material.dart';
// image_picker = paket untuk memilih foto dari galeri atau kamera.
import 'package:image_picker/image_picker.dart';
// lucide_icons_flutter = ikon.
import 'package:lucide_icons_flutter/lucide_icons.dart';

// File kita sendiri: ApiService (berisi PickedImage), tema, dialog (showToast),
// dan photo (NetImage, penampil gambar dari internet).
import '../services/api_service.dart';
import '../theme/app_theme.dart';
import 'dialogs.dart';
import 'photo.dart';

// "const" = nilai tetap. Tanda "_" = privat. Batas ukuran 2 MB = 2 x 1024 x
// 1024 byte.
const _maxImageBytes = 2 * 1024 * 1024; // 2 MB, sama dengan batas di backend
// Map (kamus) ekstensi file -> jenis MIME. Hanya empat format yang diizinkan.
const _allowedTypes = {
  'jpg': 'image/jpeg',
  'jpeg': 'image/jpeg',
  'png': 'image/png',
  'webp': 'image/webp',
};

// "class" = cetakan. "extends StatelessWidget" = widget tanpa state; isi
// fotonya disimpan oleh layar pemanggil lewat `picked`.
/// Kotak pilih foto + pratinjau. Foto dicek tipe (JPG/PNG/WEBP) dan ukurannya (maks 2 MB).
class ImagePickerField extends StatelessWidget {
  // "final" = diisi sekali. label = judul kotak.
  final String label;
  // picked = foto yang baru dipilih. Tanda "?" (null safety) = boleh null
  // (belum memilih).
  final PickedImage? picked;
  // currentUrl = alamat foto lama saat mode edit.
  final String? currentUrl; // foto lama saat mode edit
  // ValueChanged<PickedImage> = fungsi yang dipanggil saat foto berhasil dipilih.
  final ValueChanged<PickedImage> onPicked;
  // errorText = pesan error di bawah kotak (merah), boleh kosong.
  final String? errorText;
  // aspectRatio = perbandingan lebar : tinggi kotak (16/10 = melebar).
  final double aspectRatio;

  // Konstruktor: "const", `super.key`, "required" (wajib diisi), dan nilai bawaan
  // `this.aspectRatio = 16 / 10`.
  const ImagePickerField({
    super.key,
    required this.label,
    required this.picked,
    required this.onPicked,
    this.currentUrl,
    this.errorText,
    this.aspectRatio = 16 / 10,
  });

  // Fungsi privat (diawali "_") untuk memilih foto. "Future<void>" = butuh waktu.
  // "async" = boleh pakai "await".
  Future<void> _choose(BuildContext context) async {
    // ImageSource = sumber foto: galeri atau kamera. Awalnya galeri.
    ImageSource source = ImageSource.gallery;
    // Di HP, tawarkan pilihan kamera atau galeri.
    // `!kIsWeb` = bukan di browser. Di HP kita tawarkan pilihan kamera/galeri.
    if (!kIsWeb) {
      // showModalBottomSheet = panel yang muncul dari bawah layar. "await" =
      // tunggu pengguna memilih. `<ImageSource>` = tipe hasil yang dikembalikan.
      final chosen = await showModalBottomSheet<ImageSource>(
        context: context,
        // builder = fungsi pembuat isi panel. SafeArea = hindari area sistem.
        builder: (context) => SafeArea(
          child: Column(
            // Column setinggi isinya saja (`MainAxisSize.min`).
            mainAxisSize: MainAxisSize.min,
            children: [
              // ListTile = satu baris pilihan: ikon + teks. onTap = aksi saat disentuh;
              // `Navigator.pop(context, ImageSource.gallery)` = tutup panel dan kirim
              // pilihan "galeri".
              ListTile(
                leading: const Icon(LucideIcons.image),
                title: const Text('Pilih dari galeri'),
                onTap: () => Navigator.pop(context, ImageSource.gallery),
              ),
              ListTile(
                leading: const Icon(LucideIcons.camera),
                title: const Text('Ambil foto'),
                onTap: () => Navigator.pop(context, ImageSource.camera),
              ),
            ],
          ),
        ),
      );
      // Kalau pengguna menutup panel tanpa memilih (null), keluar saja ("return").
      if (chosen == null) return;
      // Ganti sumber foto dengan pilihan pengguna.
      source = chosen;
    }

    // Buka galeri/kamera. maxWidth 1600 = perkecil foto lebar maksimal 1600 px,
    // imageQuality 85 = kompres supaya ukurannya lebih kecil.
    final file = await ImagePicker().pickImage(source: source, maxWidth: 1600, imageQuality: 85);
    // null = pengguna membatalkan pemilihan.
    if (file == null) return;

    // Ambil ekstensi file (misal "png"): pecah nama berdasarkan titik, ambil
    // bagian terakhir, jadikan huruf kecil.
    final extension = file.name.split('.').last.toLowerCase();
    // Tentukan jenis MIME: pakai dari file kalau ada, kalau tidak cari di
    // _allowedTypes. `??` = nilai cadangan.
    final mimeType = file.mimeType ?? _allowedTypes[extension];
    // Tolak kalau jenisnya tidak diketahui (null) atau tidak termasuk yang
    // diizinkan. "||" = ATAU, "!" = kebalikan.
    if (mimeType == null || !_allowedTypes.containsValue(mimeType)) {
      // `context.mounted` = apakah layar masih ada? Baru tampilkan toast kalau ya.
      if (context.mounted) {
        showToast(context, 'Format gambar harus JPG, PNG, atau WEBP', error: true);
      }
      return;
    }
    // Baca isi file jadi deretan byte (Uint8List).
    final bytes = await file.readAsBytes();
    // Tolak kalau ukuran melebihi batas 2 MB.
    if (bytes.length > _maxImageBytes) {
      if (context.mounted) showToast(context, 'Ukuran gambar maksimal 2 MB', error: true);
      return;
    }
    // Semua pemeriksaan lolos: kirim foto ke layar pemanggil lewat onPicked.
    onPicked(PickedImage(bytes: bytes, name: file.name, mimeType: mimeType));
  }

  // "@override" = menimpa fungsi milik induk.
  @override
  // "build" = fungsi wajib widget untuk menyusun tampilan.
  Widget build(BuildContext context) {
    // Sudah ada gambar kalau ada foto baru atau foto lama.
    final hasImage = picked != null || currentUrl != null;
    // Warna garis tepi: merah kalau ada error, abu kalau normal.
    final borderColor = errorText != null ? AppColors.red : AppColors.white20;

    // Column = susunan vertikal: label, kotak foto, tombol ganti, pesan error.
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        // Teks label di atas kotak.
        Text(label, style: AppText.label.copyWith(color: AppColors.white60)),
        const SizedBox(height: AppSpace.sm),
        // Semantics = informasi untuk pembaca layar (aksesibilitas): menandai
        // kotak ini sebagai tombol dan menyebut fungsinya.
        Semantics(
          button: true,
          label: hasImage ? 'Ganti foto' : 'Pilih foto',
          // InkWell = membuat area bisa disentuh dengan efek riak. onTap memanggil
          // _choose.
          child: InkWell(
            onTap: () => _choose(context),
            borderRadius: AppRadius.card,
            // AspectRatio = menjaga perbandingan lebar : tinggi kotak.
            child: AspectRatio(
              aspectRatio: aspectRatio,
              // Container = kotak berlatar gelap dan bergaris tepi.
              child: Container(
                decoration: BoxDecoration(
                  color: AppColors.sunken,
                  border: Border.all(color: borderColor),
                  borderRadius: AppRadius.card,
                ),
                // clipBehavior = potong isi yang keluar dari sudut melengkung.
                clipBehavior: Clip.antiAlias,
                // Tentukan isi kotak dengan ternary bersarang ("? :" = singkatan if-else):
                // 1) kalau ada foto baru, tampilkan dari memori;
                // 2) kalau tidak, tapi ada foto lama, tampilkan dari internet;
                // 3) kalau tidak ada keduanya, tampilkan ikon dan petunjuk "Pilih foto".
                child: picked != null
                    // `picked!` = tanda "!" = yakin tidak null. Image.memory menampilkan gambar
                    // dari byte. BoxFit.cover = isi penuh kotak dengan memotong yang berlebih.
                    ? Image.memory(picked!.bytes, fit: BoxFit.cover)
                    : currentUrl != null
                    // NetImage (photo.dart) = gambar dari alamat internet.
                    ? NetImage(currentUrl)
                    // Tampilan kosong: ikon + teks petunjuk, disusun vertikal dan di tengah.
                    : Column(
                        mainAxisAlignment: MainAxisAlignment.center,
                        children: [
                          const Icon(LucideIcons.imagePlus, size: 28, color: AppColors.white60),
                          const SizedBox(height: AppSpace.sm),
                          Text('Pilih foto', style: AppText.label),
                          const SizedBox(height: AppSpace.xs),
                          Text('JPG, PNG, atau WEBP · maks 2 MB', style: AppText.bodySm),
                        ],
                      ),
              ),
            ),
          ),
        ),
        // Kalau sudah ada gambar, tampilkan tombol kecil "Ganti foto".
        // "if" tanpa kurung kurawal di dalam daftar = collection-if.
        if (hasImage)
          // TextButton.icon = tombol teks dengan ikon di sampingnya.
          TextButton.icon(
            onPressed: () => _choose(context),
            icon: const Icon(LucideIcons.refreshCw, size: 16),
            label: const Text('Ganti foto'),
          ),
        // Kalau ada pesan error, tampilkan teks merah di bawah kotak.
        if (errorText != null)
          Padding(
            padding: const EdgeInsets.only(top: AppSpace.xs),
            // `errorText!` = "!" = yakin tidak null (sudah dicek).
            child: Text(errorText!, style: AppText.bodySm.copyWith(color: AppColors.red)),
          ),
      ],
    );
  }
}
