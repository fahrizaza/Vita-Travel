// ============================================================================
// api_service.dart  (folder services/)
// ----------------------------------------------------------------------------
// FILE INI UNTUK APA?
// Ini "KURIR" aplikasi. SEMUA permintaan ke server backend (REST API Express
// di port 3001) lewat file ini. Layar atau service lain tidak memanggil
// internet sendiri-sendiri, tapi menitipkannya ke ApiService.
//
// Apa yang diurus file ini?
// - Membuat alamat lengkap (URL) dari config.dart + path (misal /auth/login).
// - Menempelkan token login di header "Authorization".
// - Mengirim request GET, POST, PUT, PATCH, DELETE, dan upload gambar.
// - Mengubah jawaban server (JSON) jadi data Dart.
// - Melempar ApiException berisi pesan yang ramah kalau ada masalah.
// - Memberi tahu aplikasi kalau token ditolak (401) agar kembali ke login.
//
// Format jawaban server kalau sukses: { success, message, data }.
// Yang dikembalikan ke pemanggil hanya bagian `data`.
//
// DIPAKAI OLEH: semua file di folder services/ dan providers/.
//
// ALUR GARIS BESAR:
// pemanggil -> ApiService.get/post/... -> _send() -> kirim lewat paket http
// -> terima jawaban -> jsonDecode -> sukses: return data / gagal: ApiException.
// ============================================================================
// "import" = meminjam kode dari paket lain.
// dart:async berisi Future dan TimeoutException (untuk request yang kelamaan).
import 'dart:async';
// dart:convert berisi jsonEncode (Map -> teks JSON) dan jsonDecode (teks JSON
// -> Map).
import 'dart:convert';
// dart:typed_data berisi Uint8List: daftar byte, dipakai untuk isi file gambar.
import 'dart:typed_data';

// Paket http = alat untuk mengirim request ke internet. "as http" = beri
// nama panggilan `http` supaya kodenya jelas (http.get, http.post, ...).
import 'package:http/http.dart' as http;
// http_parser berisi MediaType, untuk menyebut jenis file (image/png dst)
// saat upload.
import 'package:http_parser/http_parser.dart';

// config.dart berisi `apiUrl`, alamat dasar server.
import '../config.dart';

// Error khusus dari API. "class" = cetakan objek. "implements Exception" =
// kelas ini diakui Dart sebagai jenis error (Exception), jadi bisa dilempar
// dengan "throw" dan ditangkap dengan "catch".
/// Error dari API: berisi pesan dari server (sudah dalam Bahasa Indonesia).
class ApiException implements Exception {
  // "final" = diisi sekali saat objek dibuat. message = pesan untuk pengguna.
  // "int?" = tanda "?" artinya boleh null: kode status HTTP (404, 401, dst),
  // bisa kosong kalau tidak ada.
  final String message;
  final int? statusCode;

  // Konstruktor. `this.message` = langsung simpan ke field message.
  // Tanda [ ] = parameter POSISI yang OPSIONAL (boleh tidak diisi), beda dari
  // { } yang bernama.
  ApiException(this.message, [this.statusCode]);

  // "@override" = menimpa fungsi bawaan kelas induk. toString menentukan
  // teks apa yang muncul kalau error dicetak: di sini langsung pesannya.
  @override
  String toString() => message;
}

// PickedImage = bungkus kecil untuk gambar yang dipilih pengguna dari galeri.
/// Gambar yang dipilih user, siap diupload.
class PickedImage {
  // bytes = isi file gambar (deretan angka byte), name = nama file.
  final Uint8List bytes;
  final String name;
  // mimeType = jenis file, misalnya 'image/png'.
  final String mimeType; // image/jpeg | image/png | image/webp

  PickedImage({required this.bytes, required this.name, required this.mimeType});
}

// ApiService = kelas pengirim request. Semua anggotanya "static": milik
// class-nya, jadi dipanggil langsung `ApiService.get(...)` tanpa membuat objek.
/// Semua request ke backend lewat class ini.
/// Response sukses dari server: { success, message, data } → yang dikembalikan hanya `data`.
class ApiService {
  // Token JWT disimpan di sini setelah login. "static String?" = teks yang
  // boleh null (null = belum login).
  /// Token JWT dari login, dikirim di header Authorization.
  static String? token;

  // onUnauthorized = tempat "titip fungsi". `void Function()?` = tipe fungsi
  // yang tidak menerima apa-apa, tidak mengembalikan apa-apa, dan boleh null.
  // main.dart mengisinya dengan fungsi "kembali ke login".
  /// Dipanggil saat server membalas 401 (token kedaluwarsa), supaya app kembali ke halaman login.
  static void Function()? onUnauthorized;

  // GET = minta data dari server. "Future<dynamic>" = hasilnya datang nanti
  // (butuh waktu), tipenya bebas. `{Map<String, String?>? query}` = parameter
  // bernama opsional untuk filter di URL (misalnya ?search=bali).
  static Future<dynamic> get(String path, {Map<String, String?>? query}) {
    // `_send(...)` mengirim request. `() => http.get(...)` = fungsi kecil tanpa
    // nama; ia membuat request-nya, lalu _send() yang menjalankan dan memeriksa
    // hasilnya. `_uri`, `_headers` = fungsi privat (diawali "_") di bawah.
    return _send(() => http.get(_uri(path, query), headers: _headers()));
  }

  // POST = kirim data baru ke server. `[Map<String, dynamic>? body]` =
  // parameter opsional berupa isi data yang dikirim.
  static Future<dynamic> post(String path, [Map<String, dynamic>? body]) {
    // `jsonEncode(body ?? {})` = ubah Map jadi teks JSON. "??" = kalau body null,
    // pakai Map kosong {}.
    return _send(() => http.post(_uri(path), headers: _headers(), body: jsonEncode(body ?? {})));
  }

  // PUT = kirim data pengganti (edit) ke server.
  static Future<dynamic> put(String path, [Map<String, dynamic>? body]) {
    return _send(() => http.put(_uri(path), headers: _headers(), body: jsonEncode(body ?? {})));
  }

  // PATCH = ubah sebagian data di server.
  static Future<dynamic> patch(String path, [Map<String, dynamic>? body]) {
    return _send(() => http.patch(_uri(path), headers: _headers(), body: jsonEncode(body ?? {})));
  }

  // DELETE = hapus data di server.
  static Future<dynamic> delete(String path) {
    return _send(() => http.delete(_uri(path), headers: _headers()));
  }

  // Upload = kirim teks + satu gambar sekaligus (multipart/form-data, seperti
  // formulir web yang ada tombol "pilih file").
  /// Request multipart/form-data: field teks + satu gambar (nama field "image").
  static Future<dynamic> upload(
    String method,
    String path, {
    required Map<String, String> fields,
    PickedImage? image,
  }) {
    // `async` = di dalam fungsi kecil ini boleh pakai await.
    return _send(() async {
      // Buat request multipart dengan method (POST/PUT/PATCH) dan alamat tujuan.
      final request = http.MultipartRequest(method, _uri(path));
      // Tambahkan header. json: false karena isinya bukan JSON murni.
      request.headers.addAll(_headers(json: false));
      // Isi field teks formulir (misalnya judul, harga).
      request.fields.addAll(fields);
      // Kalau pengguna memilih gambar (tidak null), lampirkan sebagai file.
      if (image != null) {
        // "image" adalah nama field yang diharapkan backend untuk file gambarnya.
        request.files.add(
          http.MultipartFile.fromBytes(
            'image',
            image.bytes,
            filename: image.name,
            contentType: MediaType.parse(image.mimeType),
          ),
        );
      }
      // Kirim request, tunggu selesai, lalu ubah jadi Response biasa
      // supaya bisa diproses sama seperti request lainnya oleh _send().
      return http.Response.fromStream(await request.send());
    });
  }

  // Membuat URL lengkap. `static Uri` = hasilnya objek alamat (Uri). Tanda "_"
  // di depan = privat (hanya dipakai di file ini).
  static Uri _uri(String path, [Map<String, String?>? query]) {
    // '$apiUrl$path' = menggabungkan alamat dasar dengan path. Tanda "$" =
    // menyisipkan nilai variabel ke dalam teks.
    final uri = Uri.parse('$apiUrl$path');
    // Kalau tidak ada filter, langsung pakai URL polos.
    if (query == null) return uri;
    // Parameter kosong tidak ikut dikirim.
    // Membuat Map parameter. Di dalam {} ada "collection for" dan "collection if":
    // ulangi untuk setiap pasangan di `query`, dan hanya ikutkan kalau nilainya
    // tidak null dan tidak kosong.
    final params = <String, String>{
      for (final entry in query.entries)
        // `entry.value!` = tanda "!" memaksa dianggap tidak null (aman karena baru
        // dicek di depan).
        if (entry.value != null && entry.value!.isNotEmpty) entry.key: entry.value!,
    };
    // Pasang parameter ke URL jadi bentuk ?kunci=nilai&kunci2=nilai2.
    return uri.replace(queryParameters: params);
  }

  // Membuat header (info tambahan yang dikirim bersama request).
  static Map<String, String> _headers({bool json = true}) {
    // Di dalam Map ini ada "if": entri hanya dimasukkan kalau syaratnya benar.
    return {
      // Beri tahu server bahwa isi yang dikirim berupa JSON.
      if (json) 'Content-Type': 'application/json',
      // Kalau sudah login, kirim token dengan awalan "Bearer ". Server membaca ini
      // untuk tahu siapa yang mengirim.
      if (token != null) 'Authorization': 'Bearer $token',
    };
  }

  // _send = pusat pengiriman. Menerima "fungsi pembuat request" (supaya
  // _send yang mengendalikan error dan timeout), lalu mengurus semuanya.
  static Future<dynamic> _send(Future<http.Response> Function() request) async {
    // `final http.Response response;` = variabel diisi nanti, sekali saja.
    final http.Response response;
    // try = coba jalankan; kalau ada error, lompat ke "catch" yang cocok.
    try {
      // `await` = tunggu jawaban server. `.timeout(20 detik)` = kalau kelamaan
      // dianggap gagal. "const Duration" = lama waktu yang nilainya tetap.
      response = await request().timeout(const Duration(seconds: 20));
    // "on TimeoutException" = tangkap error khusus "kelamaan menunggu".
    } on TimeoutException {
      // "throw" = lemparkan error. Kita bungkus menjadi ApiException dengan
      // pesan yang ramah.
      throw ApiException('Server tidak merespons, coba lagi');
    // `catch (_)` = tangkap error APA PUN yang tersisa (misalnya server mati atau
    // tidak ada internet). Tanda "_" = nama variabelnya tidak dipakai.
    } catch (_) {
      throw ApiException('Tidak dapat terhubung ke server. Pastikan backend sudah berjalan.');
    }

    // Siapkan wadah untuk isi jawaban (Map hasil JSON).
    final Map<String, dynamic> body;
    try {
      // jsonDecode = ubah teks JSON dari server menjadi Map Dart.
      body = jsonDecode(response.body);
    } catch (_) {
      // Kalau isi jawaban bukan JSON yang benar, lempar error.
      throw ApiException('Respons server tidak valid', response.statusCode);
    }

    // Status HTTP 200-299 artinya sukses. Kalau sukses, kembalikan bagian `data`.
    if (response.statusCode >= 200 && response.statusCode < 300) {
      return body['data'];
    }
    // 401 = tidak berwenang (token salah/kedaluwarsa). Kalau kita memang
    // sedang punya token, berarti sesi habis, jadi panggil fungsi yang dititipkan
    // di onUnauthorized (kembali ke halaman login).
    if (response.statusCode == 401 && token != null) {
      // "?.call()" = kalau fungsinya ada (tidak null), jalankan.
      onUnauthorized?.call();
    }
    // Selain sukses: lempar ApiException berisi pesan dari server. `??` = kalau
    // server tidak kirim pesan, pakai teks cadangan 'Terjadi kesalahan'.
    throw ApiException(body['message'] ?? 'Terjadi kesalahan', response.statusCode);
  }
}
