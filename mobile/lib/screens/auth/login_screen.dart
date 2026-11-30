// ============================================================================
// login_screen.dart  (folder screens/auth/)
// ----------------------------------------------------------------------------
// FILE INI UNTUK APA?
// Halaman LOGIN: formulir email + password. Latarnya foto dengan lapisan gelap
// dan panel kaca. Ada tautan ke halaman Daftar.
//
// DIPAKAI OLEH: splash_screen (kalau belum login), main.dart (saat sesi habis,
// dengan pesan peringatan), drawer_shell & buyer logout.
//
// ALUR GARIS BESAR:
// 1. Pengguna mengisi email & password.
// 2. Tombol "Masuk" -> _submit(): validasi isian.
// 3. Kalau valid, AuthProvider.login() mengirim ke server.
// 4. Sukses -> toast selamat datang -> openHome (halaman sesuai peran).
//    Gagal  -> toast error merah.
// ============================================================================
// "import" = meminjam kode dari paket lain. material = widget siap pakai.
import 'package:flutter/material.dart';
// lucide_icons_flutter = ikon.
import 'package:lucide_icons_flutter/lucide_icons.dart';
// provider = alat berbagi data antar layar.
import 'package:provider/provider.dart';

// File buatan sendiri: provider login, API, tema, validator, widget form,
// dialog (toast), foto, logo, dan role_home.
import '../../providers/auth_provider.dart';
import '../../services/api_service.dart';
import '../../theme/app_theme.dart';
import '../../utils/validators.dart';
import '../../widgets/app_button.dart';
import '../../widgets/app_text_field.dart';
import '../../widgets/dialogs.dart';
import '../../widgets/photo.dart';
import '../../widgets/vita_logo.dart';
import '../role_home.dart';
// Layar Daftar (untuk tombol "Daftar" di bawah).
import 'register_screen.dart';

// "class" = cetakan. "extends StatefulWidget" = widget yang PUNYA state (data
// berubah): isi kotak dan status loading.
class LoginScreen extends StatefulWidget {
  // (Komentar asli di bawah menjelaskan fungsi field `message`.)
  /// Pesan tambahan, misalnya "Sesi login berakhir".
  // "final" = diisi sekali. `String?` = boleh null ("?" = null safety). Isinya
  // pesan opsional yang ditampilkan di toast saat layar terbuka.
  final String? message;

  // Konstruktor. `super.key` = teruskan penanda unik widget. `this.message` =
  // langsung simpan ke field message.
  const LoginScreen({super.key, this.message});

  // "@override" = menimpa fungsi bawaan induk.
  @override
  // createState = membuat objek State penyimpan data layar. "_" = privat.
  State<LoginScreen> createState() => _LoginScreenState();
}

// State = "otak" StatefulWidget: menyimpan data berubah dan logikanya.
class _LoginScreenState extends State<LoginScreen> {
  // GlobalKey<FormState> = "kunci" untuk mengakses Form dari luar, supaya kita
  // bisa menjalankan validasi seluruh isian sekaligus. "final" = diisi sekali.
  final _formKey = GlobalKey<FormState>();
  // TextEditingController = pengendali isi kotak teks: bisa membaca teks yang
  // diketik lewat `.text`. Satu untuk email, satu untuk password.
  final _email = TextEditingController();
  final _password = TextEditingController();
  // _loading = apakah sedang mengirim login? true = tombol memutar dan terkunci.
  bool _loading = false;

  // "@override" untuk initState.
  @override
  // initState = dijalankan SEKALI saat State dibuat.
  void initState() {
    // Wajib panggil induknya dulu.
    super.initState();
    // Kalau ada pesan (tidak null), tampilkan sebagai toast.
    if (widget.message != null) {
      // addPostFrameCallback = "jalankan ini setelah layar selesai digambar pertama
      // kali". Perlu karena toast butuh layar sudah siap.
      WidgetsBinding.instance.addPostFrameCallback(
        // `(_) => ...` = fungsi kecil dengan parameter yang tidak dipakai.
        // `widget.message!` = ambil dari widget induk; tanda "!" = yakin tidak null.
        (_) => showToast(context, widget.message!, error: true),
      );
    }
  }

  // dispose = dijalankan SEKALI saat layar dibuang. Wajib membersihkan controller
  // supaya tidak boros memori.
  @override
  void dispose() {
    _email.dispose();
    _password.dispose();
    // Panggil dispose milik induk (selalu di akhir).
    super.dispose();
  }

  // Fungsi privat (diawali "_") yang dijalankan saat tombol Masuk ditekan.
  // "Future<void>" = butuh waktu, tidak mengembalikan nilai. "async" = boleh
  // pakai "await".
  Future<void> _submit() async {
    // `_formKey.currentState!.validate()` = jalankan semua validator. Kalau ada
    // yang salah, hasilnya false, lalu `!` (tidak) membuat kita "return" (berhenti).
    if (!_formKey.currentState!.validate()) return;
    // setState = "data berubah, gambar ulang layar": nyalakan loading.
    setState(() => _loading = true);
    // context.read<AuthProvider>() = ambil AuthProvider SEKALI (tanpa mendengarkan).
    final auth = context.read<AuthProvider>();
    // try = coba jalankan; kalau ada ApiException, ditangkap di bawah.
    try {
      // "await" = tunggu login selesai. `.trim()` = buang spasi di ujung email.
      await auth.login(_email.text.trim(), _password.text);
      // `mounted` = apakah layar masih ada? Kalau sudah tidak ada, hentikan.
      if (!mounted) return;
      // Toast selamat datang. '${auth.user!.name}' menyisipkan nama; "!" = yakin
      // tidak null.
      showToast(context, 'Selamat datang, ${auth.user!.name}');
      // Buka halaman utama sesuai peran.
      openHome(context, auth.user!);
    // "on ApiException catch (error)" = tangkap error dari API (misalnya password
    // salah) dan namai `error`.
    } on ApiException catch (error) {
      // Tampilkan pesan error merah dari server (kalau layar masih ada).
      if (mounted) showToast(context, error.message, error: true);
    }
    // Apa pun hasilnya, matikan loading (kalau layar masih ada).
    if (mounted) setState(() => _loading = false);
  }

  // "@override" untuk build.
  @override
  // "build" = fungsi wajib widget, menyusun tampilan.
  Widget build(BuildContext context) {
    // Scaffold = kerangka layar Material.
    return Scaffold(
      // Stack = menumpuk widget SALING MENIMPA seperti lapisan transparansi:
      // foto di bawah, lapisan gelap, lalu formulir paling atas.
      body: Stack(
        // StackFit.expand = semua lapisan memenuhi layar.
        fit: StackFit.expand,
        children: [
          // Lapisan 1: foto latar dari folder assets (Image.asset). BoxFit.cover =
          // menutup penuh.
          Image.asset('assets/images/login-bg.webp', fit: BoxFit.cover),
          // Lapisan teal agar teks putih tetap terbaca di bagian foto yang terang.
          // Lapisan 2: ColoredBox = kotak berwarna teal transparan. `withValues(alpha:
          // 0.45)` = 45% buram.
          ColoredBox(color: AppColors.canvas.withValues(alpha: 0.45)),
          // Lapisan 3: gradasi gelap (PhotoShade dari photo.dart).
          const PhotoShade(),
          // Lapisan 4: formulir. SafeArea = hindari notch/status bar.
          SafeArea(
            // Center = di tengah layar.
            child: Center(
              // SingleChildScrollView = isi bisa digulir (berguna saat keyboard muncul).
              child: SingleChildScrollView(
                // padding = jarak kosong di sekeliling.
                padding: const EdgeInsets.all(AppSpace.gutter),
                // ConstrainedBox + maxWidth 440 = lebar formulir dibatasi supaya tidak terlalu
                // lebar di layar besar.
                child: ConstrainedBox(
                  constraints: const BoxConstraints(maxWidth: 440),
                  // Column = menyusun widget VERTIKAL.
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      // Logo + nama aplikasi.
                      const VitaWordmark(),
                      const SizedBox(height: AppSpace.x3),
                      // Judul besar. "\n" = pindah baris.
                      Text('Jelajahi dunia\nbersama ahlinya.', style: AppText.h1),
                      const SizedBox(height: AppSpace.sm),
                      Text('Pesan paket trip dan pemandu lokal terpercaya.', style: AppText.body),
                      const SizedBox(height: AppSpace.xl),
                      // GlassPanel = panel kaca blur untuk membungkus formulir.
                      GlassPanel(
                        padding: const EdgeInsets.all(AppSpace.xl),
                        // Form = pembungkus yang bisa memvalidasi semua kotak isian di dalamnya.
                        child: Form(
                          // Pasang _formKey supaya kita bisa memanggil validate().
                          key: _formKey,
                          // AutofillGroup = mengelompokkan kolom agar HP bisa menawarkan isi otomatis.
                          child: AutofillGroup(
                            child: Column(
                              // stretch = anak Column dilebarkan memenuhi lebar.
                              crossAxisAlignment: CrossAxisAlignment.stretch,
                              children: [
                                Text('Masuk', style: AppText.h3),
                                const SizedBox(height: AppSpace.xl),
                                // AppTextField (app_text_field.dart) = kotak isian bergaya seragam. controller
                                // = pengendali isi. validator: Validators.email = pemeriksa format email.
                                AppTextField(
                                  label: 'Email',
                                  controller: _email,
                                  hint: 'nama@email.com',
                                  icon: LucideIcons.mail,
                                  keyboardType: TextInputType.emailAddress,
                                  textInputAction: TextInputAction.next,
                                  autofillHints: const [AutofillHints.email],
                                  validator: Validators.email,
                                ),
                                const SizedBox(height: AppSpace.lg),
                                // PasswordField = kotak password dengan tombol tampil/sembunyi.
                                // `Validators.required('Password')` = pemeriksa "wajib diisi".
                                PasswordField(
                                  controller: _password,
                                  textInputAction: TextInputAction.done,
                                  validator: Validators.required('Password'),
                                ),
                                const SizedBox(height: AppSpace.xl),
                                // AppButton = tombol standar. onPressed: _submit (dititipkan, tanpa kurung).
                                // loading: _loading = spinner saat memproses. expand: true = selebar penuh.
                                AppButton(
                                  label: 'Masuk',
                                  onPressed: _submit,
                                  loading: _loading,
                                  expand: true,
                                ),
                              ],
                            ),
                          ),
                        ),
                      ),
                      const SizedBox(height: AppSpace.lg),
                      // Center + TextButton = tautan ke halaman Daftar.
                      Center(
                        child: TextButton(
                          // Navigator.push = buka halaman baru di atas halaman sekarang (seperti
                          // menumpuk kartu).
                          onPressed: () => Navigator.push(
                            context,
                            // MaterialPageRoute = jalur pindah halaman; builder membuat RegisterScreen.
                            MaterialPageRoute(builder: (context) => const RegisterScreen()),
                          ),
                          // Text.rich + TextSpan = satu teks dengan potongan bergaya berbeda:
                          // "Belum punya akun?" abu-abu, "Daftar" oranye dan tebal.
                          child: Text.rich(
                            TextSpan(
                              text: 'Belum punya akun? ',
                              style: AppText.body.copyWith(color: AppColors.white60),
                              children: const [
                                TextSpan(
                                  text: 'Daftar',
                                  style: TextStyle(
                                    color: AppColors.accent,
                                    fontWeight: FontWeight.w600,
                                  ),
                                ),
                              ],
                            ),
                          ),
                        ),
                      ),
                    ],
                  ),
                ),
              ),
            ),
          ),
        ],
      ),
    );
  }
}
