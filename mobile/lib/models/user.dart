// ============================================================================
// user.dart  (folder models/)
// ----------------------------------------------------------------------------
// FILE INI UNTUK APA?
// Model data pengguna yang sedang login (User) dan profil usaha milik seller
// (SellerProfile). Ada 3 peran (role): buyer, seller, admin. Peran ini yang
// menentukan menu apa yang dilihat pengguna.
//
// DIPAKAI OLEH:
// - auth_provider.dart (menyimpan user yang login)
// - role_home.dart (memilih layar utama sesuai peran)
// - profile_screen, business_profile_screen, seller_shell, dan lain-lain.
//
// ALUR: server kirim JSON -> User.fromJson -> objek User. Kalau JSON punya
// bagian "seller", SellerProfile.fromJson ikut dibuat di dalamnya.
// ============================================================================
// "class" = cetakan untuk membuat objek. Satu User = satu akun.
/// Akun yang sedang login (admin / seller / buyer).
class User {
  // "final" = hanya diisi SEKALI saat objek dibuat, tidak bisa diganti.
  // "int" = bilangan bulat, "String" = teks, "bool" = benar/salah (true/false).
  final int id;
  final String name;
  final String email;
  // "String?" = tanda "?" artinya BOLEH null (kosong). Nomor HP boleh tidak
  // diisi.
  final String? phone;
  // role = peran akun: 'buyer', 'seller', atau 'admin'.
  final String role;
  // isActive = apakah akun aktif. Admin bisa menonaktifkan akun.
  final bool isActive;
  // Tipe SellerProfile? = profil usaha, atau null. Hanya ada kalau role-nya seller.
  final SellerProfile? seller; // hanya terisi untuk role seller

  // Konstruktor: "{ }" = parameter bernama, "required" = WAJIB diisi,
  // "this.id" = langsung simpan ke field `id`.
  User({
    required this.id,
    required this.name,
    required this.email,
    required this.phone,
    required this.role,
    required this.isActive,
    required this.seller,
  });

  // "get" = getter (properti yang dihitung setiap dipanggil), "=>" = fungsi satu
  // baris. Tiga getter ini jawaban cepat untuk "apakah user ini buyer/seller/admin?".
  bool get isBuyer => role == 'buyer';
  bool get isSeller => role == 'seller';
  bool get isAdmin => role == 'admin';

  // "factory" = konstruktor khusus yang bisa mengolah data dulu.
  // "Map<String, dynamic>" = kamus kunci-nilai hasil membaca JSON.
  factory User.fromJson(Map<String, dynamic> json) {
    return User(
      id: json['id'],
      name: json['name'],
      email: json['email'],
      phone: json['phone'],
      role: json['role'],
      // "??" = kalau kiri null, pakai kanan (true).
      isActive: json['is_active'] ?? true,
      // Operator "? :" (ternary) = singkatan if-else: kalau json['seller'] kosong
      // (null), hasilnya null; kalau tidak, buat SellerProfile dari datanya.
      seller: json['seller'] == null ? null : SellerProfile.fromJson(json['seller']),
    );
  }
}

// SellerProfile = data usaha seller: nama usaha, kota, rekening bank (untuk
// menerima transfer), dan status verifikasi oleh admin.
/// Data usaha milik seller.
class SellerProfile {
  final String businessName;
  final String city;
  // Field dengan "?" boleh kosong (null).
  final String? description;
  final String? bankName;
  final String? bankAccountNumber;
  final String? bankAccountName;
  // Status verifikasi: pending (menunggu), approved (disetujui), rejected (ditolak).
  final String verificationStatus; // pending | approved | rejected
  // Alasan penolakan; hanya terisi kalau admin menolak.
  final String? rejectionReason;

  // Konstruktor SellerProfile (polanya sama seperti User di atas).
  SellerProfile({
    required this.businessName,
    required this.city,
    required this.description,
    required this.bankName,
    required this.bankAccountNumber,
    required this.bankAccountName,
    required this.verificationStatus,
    required this.rejectionReason,
  });

  // Getter: true kalau seller sudah disetujui admin.
  bool get isApproved => verificationStatus == 'approved';

  // Membuat SellerProfile dari JSON.
  factory SellerProfile.fromJson(Map<String, dynamic> json) {
    return SellerProfile(
      businessName: json['business_name'],
      city: json['city'],
      description: json['description'],
      bankName: json['bank_name'],
      bankAccountNumber: json['bank_account_number'],
      bankAccountName: json['bank_account_name'],
      verificationStatus: json['verification_status'],
      rejectionReason: json['rejection_reason'],
    );
  }
}
