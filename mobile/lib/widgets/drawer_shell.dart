// ============================================================================
// drawer_shell.dart  (folder widgets/)
// ----------------------------------------------------------------------------
// FILE INI UNTUK APA?
// "Kerangka" halaman untuk peran SELLER dan ADMIN. Berbeda dengan buyer yang
// punya navigasi bawah 5 tab, seller dan admin memakai MENU SAMPING (Drawer)
// yang bisa digeser dari kiri. Isinya: AppBar di atas, menu samping berisi
// profil singkat + daftar menu + tombol Keluar, dan area isi yang berganti
// sesuai menu yang dipilih.
//
// DIPAKAI OLEH: seller_shell.dart dan admin_shell.dart (keduanya hanya
// mengirim daftar menunya ke DrawerShell).
//
// ALUR GARIS BESAR:
// pengguna memilih menu -> setState mengubah _index -> build() menampilkan
// halaman menu itu. Tombol Keluar -> dialog konfirmasi -> logout -> kembali
// ke LoginScreen.
// ============================================================================
// "import" = meminjam kode dari paket lain. material = widget siap pakai.
import 'package:flutter/material.dart';
// lucide_icons_flutter = paket ikon.
import 'package:lucide_icons_flutter/lucide_icons.dart';
// provider = alat berbagi data; dipakai untuk membaca AuthProvider.
import 'package:provider/provider.dart';

// File buatan kita sendiri: provider login, layar login, tema, fungsi format,
// dialog, dan logo.
import '../providers/auth_provider.dart';
import '../screens/auth/login_screen.dart';
import '../theme/app_theme.dart';
import '../utils/format.dart';
import 'dialogs.dart';
import 'vita_logo.dart';

// DrawerItem = data satu menu: ikon, tulisan, dan halaman tujuan.
// "class" = cetakan objek. "final" = diisi sekali saat dibuat.
class DrawerItem {
  final IconData icon;
  final String label;
  // Widget page = halaman yang akan ditampilkan saat menu dipilih.
  final Widget page;

  // Konstruktor dengan parameter posisi. "const" = objek konstan. `this.icon`
  // = langsung simpan ke field.
  const DrawerItem(this.icon, this.label, this.page);
}

// DrawerShell = kerangka seller/admin. "extends StatefulWidget" = widget yang
// PUNYA state (data yang bisa berubah): di sini menu mana yang sedang dipilih.
/// Kerangka halaman seller & admin: AppBar + menu drawer di samping.
class DrawerShell extends StatefulWidget {
  // items = daftar DrawerItem (menu) dari seller_shell/admin_shell.
  // "List<DrawerItem>" = daftar berisi DrawerItem.
  final List<DrawerItem> items;

  // Konstruktor. `super.key` = meneruskan penanda unik widget ke induk.
  // "required" = parameter WAJIB diisi.
  const DrawerShell({super.key, required this.items});

  // "@override" = menimpa fungsi milik induk.
  @override
  // createState = membuat objek State penyimpan data widget ini. Tanda "_" di
  // depan nama = privat (hanya dipakai di file ini).
  State<DrawerShell> createState() => _DrawerShellState();
}

// State = "otak" StatefulWidget: menyimpan data yang bisa berubah dan fungsi
// build-nya. `<DrawerShell>` = State ini milik DrawerShell.
class _DrawerShellState extends State<DrawerShell> {
  // _index = nomor menu yang sedang dipilih (mulai dari 0 = menu pertama).
  int _index = 0;

  // Fungsi logout. "Future<void>" = butuh waktu, tidak mengembalikan nilai.
  // "async" = boleh pakai "await".
  Future<void> _logout() async {
    // "await" = tunggu pengguna menjawab dialog. confirmDialog dari dialogs.dart
    // mengembalikan true (Ya) atau false (Batal).
    final yes = await confirmDialog(
      context,
      title: 'Keluar dari akun?',
      message: 'Anda perlu login lagi untuk membuka aplikasi.',
      confirmLabel: 'Keluar',
    );
    // Kalau memilih Batal (`!yes`) ATAU layar sudah tidak ada (`!mounted`), keluar
    // saja. "!" = kebalikan, "||" = ATAU.
    if (!yes || !mounted) return;
    // context.read<AuthProvider>() = ambil AuthProvider SEKALI (tanpa ikut
    // mendengarkan perubahan). Lalu panggil logout() untuk menghapus sesi.
    await context.read<AuthProvider>().logout();
    // Cek lagi apakah layar masih ada setelah proses menunggu.
    if (!mounted) return;
    // Navigator = pengatur tumpukan halaman. pushAndRemoveUntil = buka halaman baru
    // dan buang semua halaman sebelumnya.
    Navigator.of(context).pushAndRemoveUntil(
      // MaterialPageRoute = jalur pindah halaman. builder membuat LoginScreen.
      MaterialPageRoute(builder: (context) => const LoginScreen()),
      // `(route) => false` = buang SEMUA halaman lama, sehingga tombol back tidak
      // bisa kembali ke halaman seller/admin.
      (route) => false,
    );
  }

  // "@override" untuk fungsi build milik induk.
  @override
  // "build" = fungsi wajib widget, menyusun tampilan. Dipanggil ulang tiap
  // setState.
  Widget build(BuildContext context) {
    // context.watch<AuthProvider>() = ambil AuthProvider DAN ikut mendengarkan:
    // kalau datanya berubah, build ini dijalankan ulang. `.user!` = tanda "!"
    // berarti kita yakin user tidak null (di layar ini pasti sudah login).
    final user = context.watch<AuthProvider>().user!;
    // `widget.items` = mengambil data dari widget induk (DrawerShell).
    // Ambil menu yang sedang terpilih.
    final current = widget.items[_index];

    // Scaffold = kerangka layar Material: tempat AppBar, Drawer, dan body.
    return Scaffold(
      // AppBar = bar judul di atas. Judulnya = nama menu yang terpilih. Tombol
      // hamburger untuk membuka drawer ditambahkan otomatis oleh Scaffold.
      appBar: AppBar(title: Text(current.label)),
      // Drawer = panel menu yang meluncur dari kiri layar.
      drawer: Drawer(
        // SafeArea = menjaga isi tidak tertutup notch/poni dan status bar.
        child: SafeArea(
          // Column = menyusun widget VERTIKAL: profil, garis, daftar menu, tombol keluar.
          child: Column(
            // Rata kiri.
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              // Padding = jarak di sekeliling bagian profil.
              Padding(
                padding: const EdgeInsets.all(AppSpace.gutter),
                // Column berisi logo, nama, dan peran + email.
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    // Logo teks Vita Travel (dari vita_logo.dart).
                    const VitaWordmark(),
                    const SizedBox(height: AppSpace.xl),
                    // Tampilkan nama usaha kalau ada (`user.seller?.businessName`), kalau tidak
                    // pakai nama user. "?." = aman null; "??" = nilai cadangan.
                    Text(user.seller?.businessName ?? user.name, style: AppText.title),
                    const SizedBox(height: AppSpace.xs),
                    // '${roleLabel(user.role)} · ${user.email}' = menyisipkan hasil fungsi dan
                    // email ke dalam teks.
                    Text('${roleLabel(user.role)} · ${user.email}', style: AppText.bodySm),
                  ],
                ),
              ),
              // Divider = garis pemisah tipis.
              const Divider(),
              const SizedBox(height: AppSpace.sm),
              // Expanded = daftar menu memakai semua ruang sisa di tengah drawer.
              Expanded(
                // ListView = daftar yang bisa digulir.
                child: ListView(
                  children: [
                    // "for" di dalam daftar (collection-for) = buat satu ListTile untuk setiap menu.
                    for (var i = 0; i < widget.items.length; i++)
                      // ListTile = satu baris menu (ikon di kiri + tulisan).
                      ListTile(
                        leading: Icon(widget.items[i].icon, size: 20),
                        title: Text(widget.items[i].label),
                        // selected = menu terpilih ditandai (berwarna oranye + latar abu transparan).
                        selected: i == _index,
                        selectedTileColor: AppColors.white10,
                        shape: const Border(),
                        // onTap = aksi saat baris disentuh.
                        onTap: () {
                          // setState = "data berubah, gambar ulang layar". Ubah _index ke menu yang
                          // disentuh, sehingga body berganti.
                          setState(() => _index = i);
                          Navigator.pop(context); // tutup drawer
                        },
                      ),
                  ],
                ),
              ),
              const Divider(),
              // Tombol "Keluar" di dasar drawer, memanggil _logout. Perhatikan `_logout`
              // tanpa tanda kurung: itu "dititipkan", bukan langsung dijalankan.
              ListTile(
                leading: const Icon(LucideIcons.logOut, size: 20),
                title: const Text('Keluar'),
                onTap: _logout,
              ),
              const SizedBox(height: AppSpace.sm),
            ],
          ),
        ),
      ),
      // KeyedSubtree: halaman dibuat ulang (data dimuat ulang) setiap pindah menu.
      // body = isi utama layar. `current.page` = halaman menu terpilih.
      // ValueKey(_index) = penanda unik yang berubah tiap menu berganti, supaya
      // Flutter membuat halaman baru dan memuat ulang datanya.
      body: KeyedSubtree(key: ValueKey(_index), child: current.page),
    );
  }
}
