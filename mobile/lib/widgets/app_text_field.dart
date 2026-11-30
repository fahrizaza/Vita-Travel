// ============================================================================
// app_text_field.dart  (folder widgets/)
// ----------------------------------------------------------------------------
// FILE INI UNTUK APA?
// Berisi tiga widget formulir bergaya seragam:
// 1. AppTextField  = kotak isian teks dengan label di atasnya.
// 2. PasswordField = kotak isian password dengan tombol mata (tampil/sembunyi).
// 3. AppDropdown   = kotak pilihan (dropdown) dengan gaya yang sama.
//
// DIPAKAI OLEH: login_screen, register_screen, booking_form_screen,
// listing_form_screen, business_profile_screen, payment_screen, profile_screen,
// dan dialog-dialog.
//
// ALUR: layar membuat widget ini di dalam sebuah Form -> pengguna mengisi ->
// validator (dari validators.dart) dijalankan -> pesan error muncul kalau salah.
// ============================================================================
// "import" = meminjam kode dari paket lain. material = widget siap pakai.
import 'package:flutter/material.dart';
// services berisi TextInputFormatter (pembatas isian, misalnya hanya angka).
import 'package:flutter/services.dart';
// lucide_icons_flutter = paket kumpulan ikon (kunci, mata, panah, dll).
import 'package:lucide_icons_flutter/lucide_icons.dart';

// Tema kita sendiri (warna, jarak, gaya teks).
import '../theme/app_theme.dart';

// "class" = cetakan. "extends StatelessWidget" = widget tanpa state: tampilannya
// ditentukan oleh bahan yang diberikan dan tidak berubah sendiri.
// Widget itu seperti balok LEGO yang disusun jadi layar.
/// Input teks dengan label di atasnya.
class AppTextField extends StatelessWidget {
  // "final" = diisi sekali saat widget dibuat. Field-field ini adalah "bahan"
  // dari pemanggil.
  // "String" = teks. label = tulisan di atas kotak isian.
  final String label;
  // TextEditingController = "pengendali" isi kotak: lewat ini kita bisa
  // membaca atau mengubah teks yang diketik. Tanda "?" (null safety) = boleh null.
  final TextEditingController? controller;
  // hint = teks petunjuk abu-abu di dalam kotak sebelum diisi.
  final String? hint;
  // validator = fungsi pemeriksa isian: terima teks, kembalikan pesan error atau
  // null kalau benar.
  final String? Function(String?)? validator;
  // keyboardType = jenis keyboard (angka, email, dll).
  final TextInputType? keyboardType;
  // textInputAction = tombol aksi di keyboard (Next, Done, dll).
  final TextInputAction? textInputAction;
  // icon = ikon di kiri kotak. suffix = widget di kanan kotak (misalnya tombol mata).
  final IconData? icon;
  final Widget? suffix;
  // bool = benar/salah. obscureText = true menyamarkan teks jadi titik-titik
  // (untuk password).
  final bool obscureText;
  // maxLines = jumlah baris maksimal (1 = satu baris).
  final int maxLines;
  // readOnly = hanya bisa dibaca, tidak bisa diketik (dipakai untuk kotak
  // pilih tanggal).
  final bool readOnly;
  // onTap = aksi saat kotak disentuh.
  final VoidCallback? onTap;
  // ValueChanged<String> = fungsi yang dipanggil tiap isi berubah, menerima
  // teks terbaru.
  final ValueChanged<String>? onChanged;
  // inputFormatters = daftar aturan pembatas ketikan.
  final List<TextInputFormatter>? inputFormatters;
  // autofillHints = petunjuk untuk fitur isi otomatis (misalnya email/password).
  final Iterable<String>? autofillHints;

  // Konstruktor. "const" = widget bisa dibuat konstan. `super.key` = teruskan
  // penanda unik widget ke induk. "required" = parameter WAJIB diisi.
  // `this.obscureText = false` = langsung disimpan ke field dengan nilai bawaan
  // false.
  const AppTextField({
    super.key,
    required this.label,
    this.controller,
    this.hint,
    this.validator,
    this.keyboardType,
    this.textInputAction,
    this.icon,
    this.suffix,
    this.obscureText = false,
    this.maxLines = 1,
    this.readOnly = false,
    this.onTap,
    this.onChanged,
    this.inputFormatters,
    this.autofillHints,
  });

  // "@override" = menimpa fungsi milik kelas induk.
  @override
  // "build" = fungsi wajib widget, menyusun tampilan. "context" = posisi widget
  // ini di pohon widget.
  Widget build(BuildContext context) {
    // Column = menyusun widget VERTIKAL dari atas ke bawah. Di sini: label di atas,
    // kotak isian di bawahnya.
    return Column(
      // Rata kiri (start) untuk semua anak Column.
      crossAxisAlignment: CrossAxisAlignment.start,
      // children = daftar widget di dalam Column.
      children: [
        // Teks label. `copyWith` = salin gaya teks lalu ubah warnanya jadi putih 60%.
        Text(label, style: AppText.label.copyWith(color: AppColors.white60)),
        // Jarak kosong vertikal setinggi AppSpace.sm. "const" = tidak berubah.
        const SizedBox(height: AppSpace.sm),
        // TextFormField = kotak isian yang bisa ikut divalidasi oleh Form.
        TextFormField(
          // Sambungkan controller dan validator dari bahan yang diterima.
          controller: controller,
          validator: validator,
          // Pesan error diperbarui saat user mengetik (hilang begitu input sudah benar).
          autovalidateMode: AutovalidateMode.onUserInteraction,
          // Pengaturan keyboard dan perilaku kotak.
          keyboardType: keyboardType,
          textInputAction: textInputAction,
          obscureText: obscureText,
          maxLines: maxLines,
          readOnly: readOnly,
          onTap: onTap,
          onChanged: onChanged,
          inputFormatters: inputFormatters,
          autofillHints: autofillHints,
          // style = gaya teks yang diketik. cursorColor = warna kursor.
          style: AppText.body,
          cursorColor: AppColors.accent,
          // InputDecoration = tampilan kotak (hint, ikon). Sisanya (warna, garis tepi)
          // diatur oleh tema di app_theme.dart.
          decoration: InputDecoration(
            hintText: hint,
            // Kalau icon null, jangan tampilkan apa-apa; kalau ada, tampilkan Icon
            // berukuran 18. "? :" (ternary) = singkatan if-else.
            prefixIcon: icon == null ? null : Icon(icon, size: 18),
            suffixIcon: suffix,
          ),
        ),
      ],
    );
  }
}

// PasswordField = kotak password. Dibuat StatefulWidget karena perlu
// MENGINGAT apakah password sedang disembunyikan atau tidak (data yang
// berubah-ubah disebut "state").
// "StatefulWidget" = widget yang punya state.
/// Input password dengan tombol tampil/sembunyi.
class PasswordField extends StatefulWidget {
  final String label;
  final TextEditingController controller;
  final String? Function(String?)? validator;
  final TextInputAction? textInputAction;

  // Konstruktor. `this.label = 'Password'` = nilai bawaan label.
  const PasswordField({
    super.key,
    required this.controller,
    this.label = 'Password',
    this.validator,
    this.textInputAction,
  });

  // createState = membuat objek State yang menyimpan data widget ini. Tanda "_"
  // di depan nama class = privat (hanya dipakai di file ini).
  @override
  State<PasswordField> createState() => _PasswordFieldState();
}

// State = "otak" StatefulWidget: tempat data yang bisa berubah dan fungsi
// build-nya. `<PasswordField>` = State ini milik widget PasswordField.
class _PasswordFieldState extends State<PasswordField> {
  // _hidden = true berarti password disembunyikan. Karena bukan "final", nilainya
  // boleh diubah. Tanda "_" = privat.
  bool _hidden = true;

  // "@override" menimpa fungsi build milik induk.
  @override
  // Fungsi build dipanggil Flutter setiap kali tampilan perlu digambar ulang
  // (misalnya setelah setState).
  Widget build(BuildContext context) {
    // Kita memakai ulang AppTextField di atas supaya gayanya sama.
    // `widget.label` = mengambil nilai dari widget induk (PasswordField).
    return AppTextField(
      label: widget.label,
      controller: widget.controller,
      validator: widget.validator,
      textInputAction: widget.textInputAction,
      // Ikon gembok dari paket lucide.
      icon: LucideIcons.lock,
      // Sembunyikan teks kalau _hidden true.
      obscureText: _hidden,
      // Petunjuk bahwa ini kolom password (untuk fitur isi otomatis/password manager).
      autofillHints: const [AutofillHints.password],
      // Tombol di kanan kotak untuk menampilkan/menyembunyikan password.
      // IconButton = tombol berbentuk ikon.
      suffix: IconButton(
        // tooltip = teks bantuan saat tombol ditahan. Ternary memilih teks sesuai
        // kondisi _hidden.
        tooltip: _hidden ? 'Tampilkan password' : 'Sembunyikan password',
        // Ikon mata terbuka atau mata dicoret, tergantung _hidden.
        icon: Icon(_hidden ? LucideIcons.eye : LucideIcons.eyeOff, size: 18),
        // "setState" = perintah Flutter: "data sudah berubah, gambar ulang layar".
        // `!_hidden` = balikkan nilainya (true jadi false, false jadi true).
        // `() => ...` = fungsi singkat yang dijalankan saat tombol ditekan.
        onPressed: () => setState(() => _hidden = !_hidden),
      ),
    );
  }
}

// AppDropdown<T> = kotak pilihan. `<T>` = "tipe generik": T bisa berupa tipe
// apa saja (int, String, ...) sehingga widget ini bisa dipakai untuk berbagai
// jenis pilihan.
/// Pilihan dropdown dengan gaya yang sama seperti AppTextField.
class AppDropdown<T> extends StatelessWidget {
  // "final" = bahan dari pemanggil. label = tulisan di atas.
  final String label;
  // value = pilihan yang sedang terpilih (boleh null kalau belum memilih).
  final T? value;
  // items = daftar pilihan. DropdownMenuItem = satu baris pilihan.
  final List<DropdownMenuItem<T>> items;
  // onChanged = fungsi yang dipanggil saat pengguna memilih sesuatu.
  final ValueChanged<T?> onChanged;
  // validator = pemeriksa isian untuk dropdown.
  final String? Function(T?)? validator;
  // hint = teks petunjuk sebelum ada pilihan.
  final String? hint;

  // Konstruktor AppDropdown (polanya sama seperti di atas).
  const AppDropdown({
    super.key,
    required this.label,
    required this.value,
    required this.items,
    required this.onChanged,
    this.validator,
    this.hint,
  });

  // "@override" + build = menyusun tampilan dropdown.
  @override
  Widget build(BuildContext context) {
    // Column: label di atas, dropdown di bawahnya.
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(label, style: AppText.label.copyWith(color: AppColors.white60)),
        const SizedBox(height: AppSpace.sm),
        // DropdownButtonFormField = dropdown yang bisa ikut divalidasi oleh Form.
        // `<T>` meneruskan tipe generik.
        DropdownButtonFormField<T>(
          // initialValue = pilihan awal.
          initialValue: value,
          items: items,
          onChanged: onChanged,
          validator: validator,
          // Validasi ulang tiap kali pengguna berinteraksi.
          autovalidateMode: AutovalidateMode.onUserInteraction,
          // Kalau hint null, tidak tampil; kalau ada, tampilkan sebagai Text.
          // Tanda "!" pada `hint!` = "saya yakin ini tidak null" (aman karena baru dicek).
          hint: hint == null
              ? null
              : Text(hint!, style: AppText.body.copyWith(color: AppColors.white40)),
          // Warna latar daftar pilihan yang muncul.
          dropdownColor: AppColors.sunken,
          style: AppText.body,
          // Ikon panah bawah di kanan dropdown.
          icon: const Icon(LucideIcons.chevronDown, size: 18),
          // isExpanded = dropdown memenuhi lebar yang tersedia.
          isExpanded: true,
        ),
      ],
    );
  }
}
