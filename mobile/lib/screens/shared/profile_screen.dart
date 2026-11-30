// ============================================================================
// profile_screen.dart  (folder screens/shared/)
// ----------------------------------------------------------------------------
// FILE INI UNTUK APA?
// Berisi tiga layar akun (dipakai semua peran):
// 1. ProfileScreen        = halaman profil: avatar inisial, nama, email, peran,
//                           dan menu (Edit profil, Ganti password, Keluar).
// 2. EditProfileScreen    = formulir ubah nama & nomor HP.
// 3. ChangePasswordScreen = formulir ganti password.
// (_MenuTile = baris menu kecil yang dipakai ProfileScreen.)
//
// DIPAKAI OLEH: buyer_shell (tab "Profil"); seller/admin punya menu serupa
// lewat drawer_shell.
//
// ALUR GARIS BESAR:
// ProfileScreen -> ketuk menu -> Navigator.push ke layar formulir -> simpan
// via AuthProvider -> kembali. "Keluar" -> dialog -> logout -> LoginScreen.
// ============================================================================
// "import" = meminjam kode dari paket lain. material = widget siap pakai.
import 'package:flutter/material.dart';
// lucide_icons_flutter = ikon.
import 'package:lucide_icons_flutter/lucide_icons.dart';
// provider = berbagi data antar layar.
import 'package:provider/provider.dart';

// File buatan sendiri: provider, tema, format, validator, tombol, kotak isian,
// dialog, dan layar login.
import '../../providers/auth_provider.dart';
import '../../providers/wishlist_provider.dart';
import '../../theme/app_theme.dart';
import '../../utils/format.dart';
import '../../utils/validators.dart';
import '../../widgets/app_button.dart';
import '../../widgets/app_text_field.dart';
import '../../widgets/dialogs.dart';
import '../auth/login_screen.dart';

// "class" = cetakan. "extends StatelessWidget" = widget TANPA state: tampilannya
// ditentukan oleh data yang dibaca dari provider dan tidak punya data
// berubah sendiri.
/// Profil akun (semua role): edit data, ganti password, keluar.
class ProfileScreen extends StatelessWidget {
  // Konstruktor. "const" = bisa dibuat konstan. `super.key` = teruskan penanda
  // unik widget ke induk.
  const ProfileScreen({super.key});

  // Fungsi privat untuk keluar akun. Menerima `context` karena StatelessWidget
  // tidak punya `context` sendiri di luar build. "Future<void>" + "async".
  Future<void> _logout(BuildContext context) async {
    // confirmDialog = dialog "Ya / Batal" (dialogs.dart). "await" = tunggu jawaban.
    final yes = await confirmDialog(
      context,
      title: 'Keluar dari akun?',
      message: 'Anda perlu login lagi untuk membuka aplikasi.',
      confirmLabel: 'Keluar',
    );
    // Kalau memilih Batal (`!yes`) ATAU layar sudah tidak ada (`!context.mounted`),
    // berhenti. "||" = ATAU.
    if (!yes || !context.mounted) return;
    // context.read<WishlistProvider>() = ambil provider SEKALI. `.clear()` =
    // kosongkan favorit supaya tidak bocor ke akun lain.
    context.read<WishlistProvider>().clear();
    // Hapus sesi login (token dan data user).
    await context.read<AuthProvider>().logout();
    // Cek lagi apakah layar masih ada.
    if (!context.mounted) return;
    // pushAndRemoveUntil = buka halaman baru DAN buang semua halaman sebelumnya.
    Navigator.of(context).pushAndRemoveUntil(
      // MaterialPageRoute = jalur pindah halaman; builder membuat LoginScreen.
      MaterialPageRoute(builder: (context) => const LoginScreen()),
      // `(route) => false` = buang SEMUA halaman lama; tombol back tidak bisa kembali.
      (route) => false,
    );
  }

  // "@override" = menimpa fungsi bawaan induk.
  @override
  // "build" = fungsi wajib widget: menyusun tampilan.
  Widget build(BuildContext context) {
    // context.watch<AuthProvider>() = ambil AuthProvider DAN ikut mendengarkan,
    // sehingga profil ikut berubah kalau data user berubah. `.user!` = tanda "!"
    // yakin tidak null (di layar ini pasti sudah login).
    final user = context.watch<AuthProvider>().user!;
    // Hitung inisial untuk avatar, dibaca dari atas ke bawah: `trim()` buang spasi
    // ujung -> `split(' ')` pecah per kata -> `take(2)` ambil dua kata pertama ->
    // `map(...)` ambil huruf pertama tiap kata (`word[0]`) lalu jadikan kapital ->
    // `join()` gabungkan jadi satu teks. Contoh: "Budi Santoso" menjadi "BS".
    final initials = user.name
        .trim()
        .split(' ')
        .take(2)
        .map((word) => word[0].toUpperCase())
        .join();

    // SafeArea = hindari notch/status bar.
    return SafeArea(
      // ListView = daftar vertikal yang bisa digulir.
      child: ListView(
        // padding = jarak kosong di sekeliling isi.
        padding: const EdgeInsets.all(AppSpace.gutter),
        children: [
          // Row = menyusun widget MENDATAR: avatar di kiri, teks di kanan.
          Row(
            children: [
              // CircleAvatar = lingkaran berisi teks/gambar. radius = jari-jari.
              CircleAvatar(
                radius: 32,
                backgroundColor: AppColors.accent,
                // Teks inisial di tengah avatar.
                child: Text(initials, style: AppText.h3.copyWith(color: AppColors.onAccent)),
              ),
              // SizedBox = kotak kosong sebagai jarak.
              const SizedBox(width: AppSpace.lg),
              // Expanded = kolom teks memakai ruang sisa.
              Expanded(
                // Column = nama, email, dan peran tersusun vertikal.
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(user.name, style: AppText.h3),
                    Text(user.email, style: AppText.bodySm),
                    const SizedBox(height: AppSpace.xs),
                    Text(
                      // Peran dalam huruf kapital (`toUpperCase`), warna oranye.
                      roleLabel(user.role).toUpperCase(),
                      style: AppText.eyebrow.copyWith(color: AppColors.accent),
                    ),
                  ],
                ),
              ),
            ],
          ),
          const SizedBox(height: AppSpace.xxl),
          // Divider = garis pemisah.
          const Divider(),
          // _MenuTile = baris menu (dibuat di bawah). Tiap menu punya ikon, label, dan
          // aksi saat disentuh.
          _MenuTile(
            icon: LucideIcons.userPen,
            label: 'Edit profil',
            // onTap membuka EditProfileScreen. Navigator.push = buka halaman baru di atas
            // halaman sekarang.
            onTap: () => Navigator.push(
              context,
              // MaterialPageRoute = jalur pindah halaman. `const EditProfileScreen()` =
              // layar yang akan dibuka.
              MaterialPageRoute(builder: (context) => const EditProfileScreen()),
            ),
          ),
          _MenuTile(
            icon: LucideIcons.lock,
            label: 'Ganti password',
            onTap: () => Navigator.push(
              context,
              MaterialPageRoute(builder: (context) => const ChangePasswordScreen()),
            ),
          ),
          // Menu Keluar: `() => _logout(context)` = fungsi kecil yang memanggil _logout.
          _MenuTile(icon: LucideIcons.logOut, label: 'Keluar', onTap: () => _logout(context)),
        ],
      ),
    );
  }
}

// _MenuTile = baris menu dengan ikon, label, dan panah. Tanda "_" = privat.
class _MenuTile extends StatelessWidget {
  // "final" = diisi sekali. IconData = ikon. VoidCallback = fungsi tanpa
  // parameter dan tanpa hasil.
  final IconData icon;
  final String label;
  final VoidCallback onTap;

  // Konstruktor privat dengan "required".
  const _MenuTile({required this.icon, required this.label, required this.onTap});

  // "@override" + build.
  @override
  Widget build(BuildContext context) {
    // Column berisi satu ListTile dan garis pemisah di bawahnya.
    return Column(
      children: [
        // ListTile = satu baris menu: ikon di kiri (leading), teks (title), panah di
        // kanan (trailing).
        ListTile(
          // `EdgeInsets.zero` = tanpa jarak dalam.
          contentPadding: EdgeInsets.zero,
          leading: Icon(icon, size: 20),
          title: Text(label),
          trailing: const Icon(LucideIcons.chevronRight, size: 18),
          // onTap = aksi saat baris disentuh.
          onTap: onTap,
        ),
        const Divider(),
      ],
    );
  }
}

// EditProfileScreen = formulir ubah profil. "extends StatefulWidget" = widget
// yang PUNYA state (isi kotak dan status loading).
class EditProfileScreen extends StatefulWidget {
  // Konstruktor const.
  const EditProfileScreen({super.key});

  // "@override" untuk createState.
  @override
  // createState = membuat objek State. "_" = privat.
  State<EditProfileScreen> createState() => _EditProfileScreenState();
}

// State = "otak" StatefulWidget.
class _EditProfileScreenState extends State<EditProfileScreen> {
  // GlobalKey<FormState> = "kunci" untuk menjalankan validasi Form dari luar.
  final _formKey = GlobalKey<FormState>();
  // "late final" = diisi nanti (saat pertama dipakai) dan sekali saja.
  // TextEditingController = pengendali isi kotak. `text:` = isi awal, diambil
  // dari data user yang sedang login.
  late final _name = TextEditingController(text: context.read<AuthProvider>().user!.name);
  // `phone ?? ''` = kalau nomor HP null, pakai teks kosong.
  late final _phone = TextEditingController(text: context.read<AuthProvider>().user!.phone ?? '');
  // _loading = true saat sedang menyimpan.
  bool _loading = false;

  // "@override" untuk dispose.
  @override
  // dispose = dijalankan SEKALI saat layar dibuang. Controller wajib dibersihkan.
  void dispose() {
    _name.dispose();
    _phone.dispose();
    // Panggil dispose milik induk.
    super.dispose();
  }

  // Fungsi privat saat tombol Simpan ditekan. "async" = boleh "await".
  Future<void> _save() async {
    // Validasi isian; kalau ada yang salah, berhenti.
    if (!_formKey.currentState!.validate()) return;
    // setState = "data berubah, gambar ulang layar": nyalakan loading.
    setState(() => _loading = true);
    // runWithToast = jalankan aksi API lalu tampilkan toast sukses/error.
    final ok = await runWithToast(
      context,
      // `() => ...` = fungsi kecil berisi aksi: updateProfile lewat AuthProvider.
      () => context.read<AuthProvider>().updateProfile(
        // `.trim()` = buang spasi di ujung teks.
        name: _name.text.trim(),
        phone: _phone.text.trim(),
      ),
      successMessage: 'Profil berhasil diperbarui',
    );
    // `mounted` = apakah layar masih ada?
    if (!mounted) return;
    setState(() => _loading = false);
    // Kalau sukses, tutup halaman (Navigator.pop).
    if (ok) Navigator.pop(context);
  }

  // "@override" untuk build.
  @override
  // "build" = fungsi wajib widget: menyusun tampilan.
  Widget build(BuildContext context) {
    // Scaffold = kerangka layar Material.
    return Scaffold(
      // AppBar = bar judul di atas.
      appBar: AppBar(title: const Text('Edit Profil')),
      // Form = pembungkus yang bisa memvalidasi semua isian di dalamnya.
      body: Form(
        key: _formKey,
        child: ListView(
          padding: const EdgeInsets.all(AppSpace.gutter),
          children: [
            // AppTextField = kotak isian bergaya seragam (app_text_field.dart).
            // validator: Validators.minLength('Nama', 3) = minimal 3 karakter.
            AppTextField(
              label: 'Nama lengkap',
              controller: _name,
              icon: LucideIcons.user,
              validator: Validators.minLength('Nama', 3),
            ),
            const SizedBox(height: AppSpace.lg),
            AppTextField(
              label: 'Nomor HP',
              controller: _phone,
              icon: LucideIcons.phone,
              keyboardType: TextInputType.phone,
              validator: Validators.phone,
            ),
            const SizedBox(height: AppSpace.xl),
            // AppButton = tombol standar. onPressed: _save (dititipkan tanpa kurung).
            AppButton(label: 'Simpan', onPressed: _save, loading: _loading, expand: true),
          ],
        ),
      ),
    );
  }
}

// ChangePasswordScreen = formulir ganti password (StatefulWidget).
class ChangePasswordScreen extends StatefulWidget {
  const ChangePasswordScreen({super.key});
// Konstruktor const.

  @override
  // createState.
  State<ChangePasswordScreen> createState() => _ChangePasswordScreenState();
}

// State untuk ganti password.
class _ChangePasswordScreenState extends State<ChangePasswordScreen> {
  // Kunci validasi Form.
  final _formKey = GlobalKey<FormState>();
  // Controller untuk password lama dan baru.
  final _oldPassword = TextEditingController();
  final _newPassword = TextEditingController();
  // Status loading.
  bool _loading = false;

  // dispose: bersihkan kedua controller.
  @override
  void dispose() {
    _oldPassword.dispose();
    _newPassword.dispose();
    super.dispose();
  }

  // Fungsi privat saat tombol Simpan ditekan.
  Future<void> _save() async {
    if (!_formKey.currentState!.validate()) return;
    setState(() => _loading = true);
    // runWithToast: jalankan changePassword lalu tampilkan toast.
    final ok = await runWithToast(
      context,
      // `() => ...changePassword(lama, baru)` = fungsi kecil berisi aksi API.
      () => context.read<AuthProvider>().changePassword(_oldPassword.text, _newPassword.text),
      successMessage: 'Password berhasil diganti',
    );
    if (!mounted) return;
    setState(() => _loading = false);
    if (ok) Navigator.pop(context);
  }

  @override
  Widget build(BuildContext context) {
    // Scaffold + AppBar + Form berisi dua PasswordField.
    return Scaffold(
      appBar: AppBar(title: const Text('Ganti Password')),
      body: Form(
        key: _formKey,
        child: ListView(
          padding: const EdgeInsets.all(AppSpace.gutter),
          children: [
            // PasswordField = kotak password dengan tombol tampil/sembunyi.
            PasswordField(
              label: 'Password lama',
              controller: _oldPassword,
              validator: Validators.required('Password lama'),
            ),
            const SizedBox(height: AppSpace.lg),
            PasswordField(
              label: 'Password baru',
              controller: _newPassword,
              validator: Validators.password,
            ),
            const SizedBox(height: AppSpace.xs),
            // Teks petunjuk aturan password.
            Text('Minimal 8 karakter, berisi huruf dan angka.', style: AppText.bodySm),
            const SizedBox(height: AppSpace.xl),
            // AppButton "Simpan password".
            AppButton(label: 'Simpan password', onPressed: _save, loading: _loading, expand: true),
          ],
        ),
      ),
    );
  }
}
