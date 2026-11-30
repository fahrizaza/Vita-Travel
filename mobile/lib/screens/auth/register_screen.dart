// ============================================================================
// register_screen.dart  (folder screens/auth/)
// ----------------------------------------------------------------------------
// FILE INI UNTUK APA?
// Halaman DAFTAR AKUN. Pengguna memilih tujuan: "Berwisata" (jadi buyer) atau
// "Menjual jasa" (jadi seller). Kalau seller, muncul tambahan isian nama usaha
// dan kota. Semua isian divalidasi sebelum dikirim.
//
// DIPAKAI OLEH: login_screen (tautan "Daftar").
//
// ALUR GARIS BESAR:
// 1. Pengguna memilih peran dan mengisi formulir.
// 2. Tombol "Daftar" -> _submit(): validasi isian.
// 3. Valid -> AuthProvider.register() kirim ke server.
// 4. Sukses -> toast -> openHome. Gagal -> toast error.
// Seller baru harus menunggu verifikasi admin.
// ============================================================================
// "import" = meminjam kode dari paket lain. material = widget siap pakai.
import 'package:flutter/material.dart';
// lucide_icons_flutter = ikon.
import 'package:lucide_icons_flutter/lucide_icons.dart';
// provider = berbagi data antar layar.
import 'package:provider/provider.dart';

// File buatan sendiri: provider login, API, tema, validator, tombol, kotak
// isian, dialog, dan role_home.
import '../../providers/auth_provider.dart';
import '../../services/api_service.dart';
import '../../theme/app_theme.dart';
import '../../utils/validators.dart';
import '../../widgets/app_button.dart';
import '../../widgets/app_text_field.dart';
import '../../widgets/dialogs.dart';
import '../role_home.dart';

// "class" = cetakan. "extends StatefulWidget" = widget yang PUNYA state (data
// yang berubah-ubah: peran terpilih, isi kotak, status loading).
class RegisterScreen extends StatefulWidget {
  // Konstruktor. "const" = bisa dibuat konstan. `super.key` = teruskan penanda
  // unik widget ke induk.
  const RegisterScreen({super.key});

  // "@override" = menimpa fungsi bawaan induk.
  @override
  // createState = membuat objek State. Tanda "_" = privat.
  State<RegisterScreen> createState() => _RegisterScreenState();
}

// State = "otak" StatefulWidget: tempat menyimpan data yang berubah dan logikanya.
class _RegisterScreenState extends State<RegisterScreen> {
  // GlobalKey<FormState> = "kunci" untuk menjalankan validasi seluruh Form dari
  // luar. "final" = diisi sekali.
  final _formKey = GlobalKey<FormState>();
  // TextEditingController = pengendali isi kotak teks (membaca lewat `.text`).
  // Satu controller untuk tiap kotak isian.
  final _name = TextEditingController();
  final _email = TextEditingController();
  final _phone = TextEditingController();
  final _password = TextEditingController();
  final _confirmPassword = TextEditingController();
  final _businessName = TextEditingController();
  final _city = TextEditingController();
  // _role = peran yang dipilih: 'buyer' (bawaan) atau 'seller'. Bukan "final"
  // karena nilainya berubah saat pengguna memilih.
  String _role = 'buyer';
  // _loading = true saat sedang mengirim data ke server.
  bool _loading = false;

  // "@override" untuk dispose.
  @override
  // dispose = dijalankan SEKALI saat layar dibuang. Controller wajib dibersihkan
  // supaya tidak boros memori.
  void dispose() {
    // "for ... in [ ... ]" = ulangi untuk setiap controller di daftar, lalu
    // dispose satu per satu.
    for (final controller in [
      _name,
      _email,
      _phone,
      _password,
      _confirmPassword,
      _businessName,
      _city,
    ]) {
      controller.dispose();
    }
    // Panggil dispose milik induk (selalu di akhir).
    super.dispose();
  }

  // Fungsi privat yang dijalankan saat tombol Daftar ditekan.
  // "Future<void>" = butuh waktu. "async" = boleh pakai "await".
  Future<void> _submit() async {
    // Jalankan validasi semua isian. Kalau ada yang salah, hasilnya false, dan
    // `!` (kebalikan) membuat fungsi berhenti ("return").
    if (!_formKey.currentState!.validate()) return;
    // setState = "data berubah, gambar ulang layar": nyalakan loading.
    setState(() => _loading = true);
    // context.read<AuthProvider>() = ambil AuthProvider sekali (tanpa mendengarkan).
    final auth = context.read<AuthProvider>();
    // try = coba jalankan; error API ditangkap di bawah.
    try {
      // "await" = tunggu pendaftaran selesai. Kita kirim Map (pasangan kunci-nilai)
      // berisi semua isian. `.trim()` = buang spasi di ujung teks.
      await auth.register({
        'name': _name.text.trim(),
        'email': _email.text.trim(),
        'phone': _phone.text.trim(),
        'password': _password.text,
        'role': _role,
        // "if" di dalam Map: pasangan ini hanya ikut dikirim kalau perannya seller
        // (nama usaha dan kota).
        if (_role == 'seller') 'business_name': _businessName.text.trim(),
        if (_role == 'seller') 'city': _city.text.trim(),
      });
      // `mounted` = apakah layar masih ada? Kalau tidak, hentikan.
      if (!mounted) return;
      // Toast sukses. Pesannya berbeda untuk seller (menunggu verifikasi) dan buyer.
      // "? :" (ternary) = singkatan if-else.
      showToast(
        context,
        _role == 'seller' ? 'Akun dibuat, menunggu verifikasi admin' : 'Akun berhasil dibuat',
      );
      // Buka halaman utama sesuai peran. `auth.user!` = "!" yakin tidak null.
      openHome(context, auth.user!);
    // "on ApiException catch (error)" = tangkap error dari API dan namai `error`.
    } on ApiException catch (error) {
      // Tampilkan pesan error merah dari server.
      if (mounted) showToast(context, error.message, error: true);
    }
    // Apa pun hasilnya, matikan loading kalau layar masih ada.
    if (mounted) setState(() => _loading = false);
  }

  // "@override" untuk build.
  @override
  // "build" = fungsi wajib widget, menyusun tampilan. Dipanggil ulang tiap
  // setState.
  Widget build(BuildContext context) {
    // Apakah peran terpilih adalah seller? Dipakai untuk menampilkan isian tambahan.
    final isSeller = _role == 'seller';

    // Scaffold = kerangka layar Material.
    return Scaffold(
      // AppBar = bar judul di atas layar.
      appBar: AppBar(title: const Text('Daftar Akun')),
      // SafeArea = hindari notch/status bar.
      body: SafeArea(
        // Form = pembungkus yang bisa memvalidasi semua isian di dalamnya.
        child: Form(
          // Pasang _formKey agar validate() bisa dipanggil.
          key: _formKey,
          // ListView = daftar vertikal yang bisa digulir (cocok untuk formulir panjang).
          child: ListView(
            // padding = jarak kosong di sekeliling isi.
            padding: const EdgeInsets.all(AppSpace.gutter),
            children: [
              // Label kecil di atas pilihan peran.
              Text('Saya ingin…', style: AppText.label.copyWith(color: AppColors.white60)),
              const SizedBox(height: AppSpace.sm),
              // Row = menyusun widget MENDATAR: dua pilihan peran berdampingan.
              Row(
                children: [
                  // Expanded = tiap pilihan mendapat lebar sama rata.
                  Expanded(
                    // _RoleOption = widget kartu pilihan peran (didefinisikan di bawah).
                    child: _RoleOption(
                      icon: LucideIcons.compass,
                      title: 'Berwisata',
                      subtitle: 'Pesan trip & pemandu',
                      // selected = apakah kartu ini yang sedang terpilih.
                      selected: !isSeller,
                      // onTap = aksi saat disentuh: setState mengganti _role menjadi 'buyer'.
                      onTap: () => setState(() => _role = 'buyer'),
                    ),
                  ),
                  const SizedBox(width: AppSpace.md),
                  Expanded(
                    child: _RoleOption(
                      icon: LucideIcons.store,
                      title: 'Menjual jasa',
                      subtitle: 'Saya penyedia travel',
                      selected: isSeller,
                      onTap: () => setState(() => _role = 'seller'),
                    ),
                  ),
                ],
              ),
              const SizedBox(height: AppSpace.xl),
              // AppTextField = kotak isian bergaya seragam. validator = pemeriksa isian:
              // `Validators.minLength('Nama', 3)` = minimal 3 karakter.
              AppTextField(
                label: 'Nama lengkap',
                controller: _name,
                icon: LucideIcons.user,
                textInputAction: TextInputAction.next,
                validator: Validators.minLength('Nama', 3),
              ),
              const SizedBox(height: AppSpace.lg),
              AppTextField(
                label: 'Email',
                controller: _email,
                icon: LucideIcons.mail,
                hint: 'nama@email.com',
                keyboardType: TextInputType.emailAddress,
                textInputAction: TextInputAction.next,
                validator: Validators.email,
              ),
              const SizedBox(height: AppSpace.lg),
              AppTextField(
                label: 'Nomor HP',
                controller: _phone,
                icon: LucideIcons.phone,
                hint: '081234567890',
                keyboardType: TextInputType.phone,
                textInputAction: TextInputAction.next,
                validator: Validators.phone,
              ),
              // "if (isSeller) ...[ ]" = collection-if: bagian ini (nama usaha & kota)
              // hanya tampil kalau memilih seller. `...` ("spread") = tuang isi daftar kecil
              // ke daftar besar.
              if (isSeller) ...[
                const SizedBox(height: AppSpace.lg),
                AppTextField(
                  label: 'Nama usaha',
                  controller: _businessName,
                  icon: LucideIcons.store,
                  textInputAction: TextInputAction.next,
                  validator: Validators.minLength('Nama usaha', 3),
                ),
                const SizedBox(height: AppSpace.lg),
                AppTextField(
                  label: 'Kota',
                  controller: _city,
                  icon: LucideIcons.mapPin,
                  textInputAction: TextInputAction.next,
                  validator: Validators.minLength('Kota', 2),
                ),
              ],
              const SizedBox(height: AppSpace.lg),
              // PasswordField = kotak password dengan tombol tampil/sembunyi.
              PasswordField(
                controller: _password,
                textInputAction: TextInputAction.next,
                validator: Validators.password,
              ),
              const SizedBox(height: AppSpace.xs),
              // Teks petunjuk aturan password.
              Text('Minimal 8 karakter, berisi huruf dan angka.', style: AppText.bodySm),
              const SizedBox(height: AppSpace.lg),
              // Kotak ulangi password.
              PasswordField(
                label: 'Ulangi password',
                controller: _confirmPassword,
                textInputAction: TextInputAction.done,
                // Validator tulisan sendiri: `(value) => ...` = fungsi kecil tanpa nama.
                // Kalau isinya tidak sama dengan password, tampilkan pesan; kalau sama, null.
                validator: (value) => value != _password.text ? 'Password tidak sama' : null,
              ),
              // Catatan khusus seller (akan diperiksa admin). `const _SellerNote()` =
              // widget kecil di bawah file ini.
              if (isSeller) ...[const SizedBox(height: AppSpace.xl), const _SellerNote()],
              const SizedBox(height: AppSpace.xl),
              // Tombol daftar: onPressed: _submit (dititipkan, tanpa kurung), loading
              // menampilkan spinner, expand = selebar penuh.
              AppButton(label: 'Daftar', onPressed: _submit, loading: _loading, expand: true),
            ],
          ),
        ),
      ),
    );
  }
}

// _RoleOption = kartu pilihan peran. Tanda "_" = privat. "StatelessWidget" =
// widget tanpa state: tampilannya hanya dari data yang diberikan.
class _RoleOption extends StatelessWidget {
  // "final" = diisi sekali. Bahan kartu: ikon, judul, subjudul, apakah terpilih,
  // dan aksi saat disentuh (VoidCallback = fungsi tanpa parameter).
  final IconData icon;
  final String title;
  final String subtitle;
  final bool selected;
  final VoidCallback onTap;

  // Konstruktor privat dengan "required" (wajib diisi).
  const _RoleOption({
    required this.icon,
    required this.title,
    required this.subtitle,
    required this.selected,
    required this.onTap,
  });

  // "@override" + build = menyusun tampilan kartu.
  @override
  Widget build(BuildContext context) {
    // Semantics = info untuk pembaca layar: kartu ditandai sebagai tombol dan
    // apakah sedang terpilih.
    return Semantics(
      selected: selected,
      button: true,
      // InkWell = area yang bisa disentuh dengan efek riak.
      child: InkWell(
        onTap: onTap,
        borderRadius: AppRadius.card,
        // AnimatedContainer = Container yang berubah dengan animasi halus (saat
        // terpilih/tidak). duration = lama animasi.
        child: AnimatedContainer(
          duration: AppMotion.fast,
          padding: const EdgeInsets.all(AppSpace.lg),
          decoration: BoxDecoration(
            // Ternary: kalau terpilih, latar oranye transparan; kalau tidak, tanpa warna
            // (`null`).
            color: selected ? AppColors.accent.withValues(alpha: 0.1) : null,
            // Garis tepi oranye kalau terpilih, abu kalau tidak.
            border: Border.all(color: selected ? AppColors.accent : AppColors.white20),
            borderRadius: AppRadius.card,
          ),
          // Column = ikon, judul, subjudul tersusun vertikal.
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Icon(icon, color: selected ? AppColors.accent : AppColors.white60),
              const SizedBox(height: AppSpace.md),
              Text(title, style: AppText.title),
              Text(subtitle, style: AppText.bodySm),
            ],
          ),
        ),
      ),
    );
  }
}

// _SellerNote = teks catatan untuk calon seller.
class _SellerNote extends StatelessWidget {
  // Konstruktor const privat tanpa bahan.
  const _SellerNote();

  @override
  Widget build(BuildContext context) {
    // Text dengan dua potongan string berurutan yang digabung otomatis oleh Dart
    // menjadi satu kalimat.
    return Text(
      'Akun seller akan diperiksa admin terlebih dahulu. Setelah disetujui, Anda bisa mulai '
      'menambahkan paket trip atau jasa pemandu.',
      style: AppText.bodySm,
    );
  }
}
