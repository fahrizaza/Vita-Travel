// ====================================================================
// FILE: NotFoundPage.jsx
// UNTUK APA : Halaman "404", yaitu halaman yang muncul kalau pengunjung
//             membuka alamat (URL) yang tidak ada di website. Isinya
//             judul, satu kalimat penjelasan, dan tombol "Go Home" untuk
//             kembali ke beranda.
// DIPAKAI DI : router.jsx. Di sana ada rute dengan path: "*" (tanda bintang
//             artinya "cocokkan alamat apa saja yang tidak cocok dengan
//             rute lain"). Rute itu dimuat secara "lazy" (baru diunduh saat
//             dibutuhkan) lewat import("./pages/NotFoundPage"). Halaman ini
//             tampil di dalam RootLayout, jadi Header dan Footer tetap ada.
// ALUR SINGKAT : 1) Pengunjung membuka alamat yang salah, misalnya /abc.
//             2) React Router tidak menemukan rute yang cocok, lalu
//                memakai rute "*" dan menampilkan komponen ini.
//             3) Komponen mengembalikan JSX (kode mirip HTML) berisi
//                judul, teks, dan komponen Button.
//             4) Elemen yang punya atribut data-anim="fade-up" akan
//                dianimasikan muncul pelan-pelan oleh animations/reveal.js
//                saat masuk layar.
// ====================================================================

// import = mengambil sesuatu dari file lain supaya bisa dipakai di file ini.
// Di sini kita mengambil komponen Button (tombol bergaya situs) dari
// file components/ui/Button.jsx. Tanpa import ini, <Button> di bawah tidak
// dikenal. "default" artinya Button adalah isi utama (export default) di
// file itu, jadi ditulis tanpa kurung kurawal.
import Button from "../components/ui/Button";

// export default = "bagikan fungsi ini ke file lain sebagai isi utama file".
// router.jsx memanggilnya lewat import(...).default.
// function NotFoundPage() = komponen React. Komponen itu seperti cetakan
// kue: dibuat sekali, lalu bisa dipakai berkali-kali. Aturannya: berupa
// fungsi, namanya diawali huruf besar, dan mengembalikan JSX.
// Kurung () kosong berarti komponen ini tidak menerima props (data titipan).
export default function NotFoundPage() {
  // return = nilai yang dikeluarkan fungsi, yaitu tampilan yang mau digambar.
  // Tanda kurung ( ) di sekeliling JSX hanya supaya kode boleh ditulis
  // beberapa baris. Tag <> ... </> di bawah disebut Fragment: pembungkus
  // "gaib" yang tidak jadi elemen HTML. Dibutuhkan karena JSX hanya boleh
  // punya satu elemen paling luar, sedangkan kita punya dua saudara:
  // <title> dan <div>.
  return (
    <>
      {/*
        <title> di dalam komponen: React 19 otomatis memindahkan tag ini ke
        bagian <head> halaman, sehingga teks "Page not found | Vita Travel"
        menjadi judul tab browser. Jadi tidak perlu library tambahan.
      */}
      <title>Page not found | Vita Travel</title>
      {/*
        Pembungkus seluruh isi halaman. Perhatikan className: di JSX atribut
        HTML class ditulis className, karena kata "class" sudah dipakai
        JavaScript untuk hal lain. Nilainya nama kelas CSS yang gayanya ada di
        styles/webflow-shared.css. Kelas page-padding memberi jarak di atas
        (padding-top) supaya isi tidak tertutup Header yang menempel di atas layar.
      */}
      <div className="page-padding">
        {/*
          Bagian pembuka halaman. Memakai kelas yang sama dengan halaman hukum
          (Terms dan Privacy), jadi tampilan judulnya serupa. padding-global memberi
          jarak atas dan bawah (5rem), sedangkan "container" memberi jarak kiri dan
          kanan (2.5rem) supaya isi tidak menempel ke tepi layar.
        */}
        <div className="legal-intro padding-global">
          <div className="container">
            <div className="legal-intro__in">
              {/*
                Pembungkus judul. Kelas margin-bottom-16 memberi jarak bawah 1rem
                (16px). Kelas yang diawali "mobile-" dipakai CSS khusus layar HP.
              */}
              <div className="margin-bottom-16 mobile-margin-bottom-8">
                {/*
                  Judul halaman. Atribut data-anim="fade-up" adalah "penanda": file
                  animations/reveal.js mencari semua elemen ber-data-anim, lalu
                  menganimasikannya (muncul sambil naik sedikit) ketika terlihat di layar.
                  Kelas h2 adalah ukuran huruf judul.
                */}
                <div data-anim="fade-up" className="h2 line-height-100">
                  Page not found
                </div>
              </div>
              {/* Pembungkus teks penjelasan, dengan jarak bawah 1.5rem (24px). */}
              <div className="margin-bottom-24">
                {/*
                  Teks penjelasan. data-anim-delay="0.1" menunda animasinya 0,1 detik
                  supaya muncul berurutan setelah judul. color-white-60 membuat teks
                  berwarna putih agak redup.
                */}
                <div data-anim-delay="0.1" data-anim="fade-up" className="body-xl color-white-60">
                  The page you are looking for does not exist or has been moved.
                </div>
              </div>
              {/*
                Pembungkus tombol. Ditunda 0,2 detik, jadi urutannya: judul, teks, lalu
                tombol. (Sebuah elemen biasa seperti div bisa diberi data-anim; tidak harus
                elemen khusus.)
              */}
              <div data-anim-delay="0.2" data-anim="fade-up">
                {/*
                  Komponen Button (lihat components/ui/Button.jsx). Tiga hal yang kita titipkan
                  lewat "props" (atribut yang dibaca komponen sebagai data masukan):
                  - kind="primary" memilih gaya tombol utama (btn-primary).
                  - variant="full-width-mobile" membuat tombol selebar layar di HP.
                  - to="/" membuat Button memakai AppLink (pembungkus Link/NavLink dari
                    react-router), sehingga klik tombol pindah halaman ke beranda "/"
                    tanpa memuat ulang seluruh website.
                  Teks "Go Home" di antara tag pembuka dan penutup masuk ke Button
                  sebagai props.children, lalu ditampilkan sebagai label tombol.
                */}
                <Button kind="primary" variant="full-width-mobile" to="/">
                  Go Home
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
