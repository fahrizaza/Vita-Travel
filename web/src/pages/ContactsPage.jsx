// ====================================================================
// FILE: ContactsPage.jsx
// UNTUK APA : Halaman "Contacts" (alamat /contacts). Isinya dua kolom:
//             kolom kiri berupa gambar ilustrasi, kolom kanan berupa
//             formulir kontak (Name, Email, Message). Komponen ini hanya
//             menyusun kerangka halaman; formulirnya sendiri ada di
//             komponen ContactPanel.
// DIPAKAI DI : router.jsx, rute path: "contacts". Rute ini juga punya
//             handle: { footerVariant: "simplified" }. RootLayout membaca
//             handle itu (lewat useMatches) lalu memberi tahu Footer untuk
//             tampil dalam versi sederhana.
// ALUR SINGKAT : 1) Pengunjung membuka /contacts, lalu komponen ini
//                dimuat (lazy) dan digambar di dalam RootLayout.
//             2) Kolom kiri menampilkan gambar <img>. Kolom kanan
//                memanggil <ContactPanel />, yaitu formulir yang menyimpan
//                isian, memeriksa isinya, lalu mengirimnya.
//             3) Setelah halaman tampil, animations/sections/pages.js
//                (fungsi animateContactsPage) mencari elemen di halaman ini
//                lewat nama kelasnya (.contact-us, .contact-us__visual,
//                .contact-us__dec--1, .contact-us__dec--2) lalu
//                menganimasikannya. Jadi nama kelas di file ini tidak boleh
//                sembarangan diganti.
// ====================================================================
/**
 * Route: /contacts
 */

// import = mengambil sesuatu dari file lain supaya bisa dipakai di sini.
// ContactPanel adalah komponen formulir kontak (components/contact/
// ContactPanel.jsx). "default" artinya ia diambil tanpa kurung kurawal.
import ContactPanel from "../components/contact/ContactPanel";

// export default = "bagikan fungsi ini ke file lain sebagai isi utama file".
// function ContactsPage() = komponen React: fungsi dengan nama berawalan
// huruf besar yang mengembalikan JSX (kode mirip HTML). Komponen itu seperti
// cetakan kue: dibuat sekali, lalu bisa dipakai berkali-kali. Kurung () kosong
// berarti tidak ada props (data titipan) yang diterima.
export default function ContactsPage() {
  // return = hasil yang digambar ke layar. Tanda kurung ( ) hanya supaya JSX
  // boleh ditulis beberapa baris. Tag <> ... </> adalah Fragment, yaitu
  // pembungkus tak terlihat (tidak menjadi elemen HTML) karena JSX hanya boleh
  // punya satu elemen paling luar, sedangkan di sini ada dua saudara: <title>
  // dan <div>.
  return (
    <>
      {/*
        <title> di dalam komponen: React 19 memindahkannya ke <head> halaman,
        jadi tulisan "Contacts" menjadi judul tab browser.
      */}
      <title>Contacts</title>
      {/*
        Pembungkus seluruh halaman. className adalah versi JSX dari atribut HTML
        class (kata "class" sudah dipakai JavaScript untuk hal lain). Nilainya
        nama kelas CSS yang gayanya ada di styles/webflow-shared.css.
        page-padding memberi jarak di atas (4.5rem) supaya isi tidak tertutup
        Header yang menempel di atas layar.
      */}
      <div className="page-padding">
        {/* Bagian "contact-us": satu blok besar berisi dua kolom. */}
        <div className="contact-us">
          {/*
            Baris yang menyusun dua kolom berdampingan (CSS-nya display: flex).
            Tiga anak langsungnya: kolom gambar, kolom formulir, dan garis dekorasi.
          */}
          <div className="contact-us__in">
            {/* KOLOM KIRI: gambar ilustrasi dan satu garis dekorasi vertikal. */}
            <div className="contact-us__column">
              {/*
                Kotak pembungkus gambar. animateContactsPage menganimasikannya muncul
                dari kiri.
              */}
              <div className="contact-us__visual">
                {/*
                  <img> menampilkan gambar. Atribut-atributnya:
                  - src: alamat gambar utama (ada di folder public/images).
                  - loading="lazy": gambar baru diunduh ketika hampir terlihat, supaya
                    halaman terasa lebih ringan.
                  - srcSet + sizes: daftar versi gambar dengan lebar berbeda (500w, 800w,
                    1080w, 1280w; "w" artinya lebar dalam piksel). Browser memilih versi yang
                    paling pas untuk layar pengunjung, jadi HP tidak perlu mengunduh gambar
                    yang besar. sizes="100vw" memberi tahu browser bahwa lebar tampil gambar
                    dianggap 100% lebar layar (vw = viewport width) saat memilih.
                  - alt="": teks pengganti dikosongkan karena gambar ini hanya hiasan;
                    pembaca layar akan melewatinya.
                  - className="contact-us__illustration": kelas CSS untuk gayanya.
                  Perhatikan tag ini ditutup dengan /> karena <img> tidak punya isi di dalamnya.
                */}
                <img
                  src="/images/illustration-contact.webp"
                  loading="lazy"
                  sizes="100vw"
                  srcSet="/images/illustration-contact-p-500.webp 500w, /images/illustration-contact-p-800.webp 800w, /images/illustration-contact-p-1080.webp 1080w, /images/illustration-contact.webp 1280w"
                  alt=""
                  className="contact-us__illustration"
                />
              </div>
              {/*
                Garis dekorasi vertikal di tepi kanan kolom kiri. Elemen kosong yang
                ditutup sendiri (/>), tingginya dianimasikan dari 0% ke 100% oleh
                animateContactsPage (hanya di desktop).
              */}
              <div className="contact-us__dec contact-us__dec--1" />
            </div>
            {/* KOLOM KANAN: formulir kontak. */}
            <div className="contact-us__column">
              {/*
                Memakai komponen ContactPanel yang di-import di atas, ditulis seperti
                tag HTML. Tidak ada props yang dikirim, karena semua data formulir
                (isian, status kirim) disimpan sendiri di dalam ContactPanel.
              */}
              <ContactPanel />
            </div>
            {/*
              Garis dekorasi horizontal di tepi bawah blok. Lebarnya dianimasikan dari
              0% ke 100% oleh animateContactsPage (hanya di desktop).
            */}
            <div className="contact-us__dec contact-us__dec--2" />
          </div>
        </div>
      </div>
    </>
  );
}
