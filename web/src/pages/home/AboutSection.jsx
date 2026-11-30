// ====================================================================
// FILE: AboutSection.jsx (web/src/pages/home/)
// UNTUK APA : Section "About Us" di beranda: judul besar, paragraf pengantar Vita
//             Travel, satu gambar ilustrasi, dan dua kartu angka (jumlah negara
//             dan jumlah retreat).
// DIPAKAI DI : HomePage.jsx (section ketiga, setelah StatisticSection).
// ALUR SINGKAT :
//   1. Komponen ini hanya mengembalikan markup (JSX). Tidak ada state, hook, atau
//      komponen lain yang diimpor.
//   2. Elemen yang perlu bergerak diberi atribut penanda: data-anim atau
//      data-animation. Nilainya adalah nama bebas (misalnya "about-head").
//   3. Fungsi animateAbout (animations/sections/home.js) mencari penanda itu
//      dengan querySelector di dalam section.about-section. Elemen disiapkan
//      dalam keadaan tersembunyi, lalu satu ScrollTrigger (pemicu saat di-scroll)
//      memainkan semuanya sebagai satu timeline ketika bagian atas section
//      mencapai 88% tinggi layar.
//   4. Atribut data-anim di file ini bukan nama preset milik reveal.js, jadi
//      initReveal melewatinya. Hanya animateAbout yang mengurusnya.
// ====================================================================

// export default function AboutSection() { ... } membuat komponen React (fungsi yang
// mengembalikan tampilan). "export default" membuat komponen ini bisa diimpor file
// lain, misalnya HomePage.jsx menulis import AboutSection from "./AboutSection".
export default function AboutSection() {
  // return ( ... ) = tampilan yang digambar komponen, ditulis dengan JSX (mirip HTML di
  // dalam JavaScript). Beberapa aturan JSX yang muncul di file ini:
  // - className dipakai sebagai pengganti class di HTML, karena class sudah dipakai
  //   JavaScript. Nilainya nama kelas CSS (aturannya ada di styles/webflow-shared.css).
  //   Beberapa kelas dipisah spasi.
  // - Tag yang tidak punya isi ditulis menutup sendiri, misalnya <img ... /> dan <br />.
  // - Atribut berawalan data- (data-anim, data-animation) adalah atribut buatan sendiri
  //   yang tidak mengubah tampilan. Fungsinya menandai elemen supaya bisa ditemukan JS.
  // - Kelas berawalan "mobile-" hanya berlaku di layar HP (lebar maksimal 479px).
  // Elemen paling luar di sini adalah <section>, jadi tidak perlu fragment <>. Kelas
  // padding-global memberi jarak atas dan bawah (5rem di desktop).
  return (
    <section className="about-section padding-global">
      {/*
        container membungkus isi dan memberi jarak kiri-kanan (2.5rem di desktop, 1.25rem
        di HP). Di dalamnya ada dua bagian: .head (judul section) dan .about (isi utama).
      */}
      <div className="container">
        <div className="head">
          {/*
            Judul section memakai tata letak dua kolom. row adalah baris flex (kolom berjajar
            ke samping). column-3 lebarnya 22.5% dan column-9 lebarnya 75%. Di HP kelas
            mobile-column membuat baris menjadi menurun ke bawah dan kolomnya melebar penuh.
          */}
          <div className="row mobile-column">
            <div className="column column-3">
              {/*
                Label kecil "About Us". data-anim="about-section-head" bukan nama preset di
                animations/reveal.js, jadi hanya dikenali animateAbout. Fungsi itu mengambilnya lewat
                helper byAnim (mencari [data-anim="..."]): elemen mulai transparan dan turun 40px,
                lalu naik dan memudar masuk saat section terlihat.
              */}
              <div data-anim="about-section-head" className="head__title mobile-margin-bottom-24">
                {/*
                  Logo kecil. Atribut tag img:
                  - src = lokasi gambar. Awalan "/" artinya dari folder public/, jadi file aslinya
                    public/icons/logo-mini.svg.
                  - loading="lazy" = gambar baru diunduh saat hampir terlihat, supaya halaman
                    lebih ringan (kebalikan "eager").
                  - alt="" = teks pengganti dikosongkan, tanda gambar ini hanya hiasan sehingga
                    pembaca layar melewatinya.
                */}
                <img src="/icons/logo-mini.svg" loading="lazy" alt="" className="logo-mini" />
                {/* Tulisan label di samping logo. body-md hanyalah kelas CSS untuk ukuran teks. */}
                <div className="body-md">About Us</div>
              </div>
            </div>
            {/* Kolom kanan (lebar 75%) berisi kalimat judul besar. */}
            <div className="column column-9">
              <div className="head__description">
                {/*
                  Kalimat judul. data-anim="about-head-description" diproses animateAbout: di desktop
                  teksnya dipecah per huruf (splitTypewriter di animations/split.js) lalu huruf
                  muncul satu per satu seperti diketik; di HP seluruh teks hanya naik dan memudar
                  masuk. Kelas mobile-no-br menyembunyikan semua <br /> di HP (aturan di app.css),
                  jadi baris tidak dipatahkan paksa di layar kecil.
                */}
                <div
                  data-anim="about-head-description"
                  className="h2 mobile-font-size-36 mobile-no-br"
                >
                  Not just trips experiences that <br />
                  nurture body and soul
                </div>
              </div>
            </div>
          </div>
        </div>
        {/* Bagian isi utama: dua kolom, gambar ilustrasi (about__visual) dan teks (about__content). */}
        <div className="about">
          <div className="about__visual">
            {/*
              Gambar ilustrasi. Atribut data-animation="about-illustration" dicari lewat helper
              byAnimation (mencari [data-animation="..."]). Dua nama atribut dipakai bergantian
              di file ini, tetapi tugasnya sama saja: menandai elemen. Gambar mulai transparan
              dan bergeser 40px ke kiri, lalu meluncur ke posisi aslinya sambil memudar masuk.
            */}
            <img
              src="/images/illustration-about.jpg"
              loading="lazy"
              data-animation="about-illustration"
              alt=""
              className="about__illustration"
            />
          </div>
          {/* Kolom teks: paragraf pengantar (about__head) dan dua kartu angka (about__items). */}
          <div className="about__content">
            <div className="about__head">
              {/*
                Paragraf pengantar. Sepuluh &nbsp; di awal teks adalah spasi yang tidak boleh
                dipotong, dipakai sebagai "indentasi" baris pertama. Saat teks dipecah untuk
                animasi, animateAbout memakai opsi keepIndent: true supaya indentasi itu tetap
                ada. Di desktop tiap baris naik dari bawah dan hurufnya mulai redup lalu menyala
                putih (splitLinesAndChars dan BRIGHTEN). Di HP hurufnya redup lalu menyala setelah
                teks naik dan memudar masuk. Tanda <br /> memaksa pindah baris.
              */}
              <div data-animation="about-head" className="body-xl mobile-font-size-22 mobile-no-br">
                &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;Vita Travel &nbsp;is a
                premium wellness travel marketplace <br />
                that blends the ease of booking with the feel of an editorial <br />
                magazine. Discover curated programs, match them with <br />
                exceptional stays, and book seamlessly.
              </div>
            </div>
            {/*
              Dua kartu angka (about-item). Baris angka dan keterangan di tiap kartu dipecah per
              baris oleh splitLines, lalu tiap baris naik dari bawah bergantian (efek "masking").
            */}
            <div className="about__items">
              {/*
                Kartu 1: "100+ Total countries travelled". Angka (h3) dan keterangan (body-l)
                berada di about-item__head, sedangkan kalimat di bagian bawah ada di about-item__footer.
                Penanda data-animation bernomor (about-item-head-1, about-item-description-1)
                dibaca dalam loop di animateAbout: n = 1 untuk kartu ini dan n = 2 untuk kartu kedua.
              */}
              <div className="about-item">
                <div className="about-item__head">
                  <div data-animation="about-item-head-1" className="h3">
                    100+
                  </div>
                  <div data-animation="about-item-description-1" className="body-l">
                    Total countries <br />
                    travelled
                  </div>
                </div>
                <div className="about-item__footer">
                  <div data-animation="about-item-footer" className="body-md color-white-60">
                    Trusted by travelers looking for more than ordinary vacations.
                  </div>
                </div>
              </div>
              {/* Kartu 2: "1 472+ Total retreats attended", dengan baris logo di bagian bawahnya. */}
              <div className="about-item">
                <div className="about-item__head">
                  <div data-animation="about-item-head-2" className="h3">
                    1 472+
                  </div>
                  <div data-animation="about-item-description-2" className="body-l">
                    Total retreats <br />
                    attended
                  </div>
                </div>
                <div className="about-item__footer">
                  {/*
                    Baris logo. Berbeda dengan teks, animateAbout tidak memecah elemen ini. Ia mengambil
                    semua img di dalam [data-animation="about-item-footer-logos"], menyetelnya transparan
                    dan 20px di bawah, lalu memunculkan satu per satu berselang 0.12 detik. Logo
                    ketiga memakai kelas mobile-hidden, jadi hanya tampil di desktop.
                  */}
                  <div data-animation="about-item-footer-logos" className="about-item__logos">
                    <img
                      src="/icons/logo-1.svg"
                      loading="lazy"
                      alt=""
                      className="about-item__logo"
                    />
                    <img
                      src="/icons/logo-2.svg"
                      loading="lazy"
                      alt=""
                      className="about-item__logo"
                    />
                    <img
                      src="/icons/logo-3.svg"
                      loading="lazy"
                      alt=""
                      className="about-item__logo mobile-hidden"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
