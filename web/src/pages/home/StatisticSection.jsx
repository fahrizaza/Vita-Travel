// ====================================================================
// FILE: StatisticSection.jsx (web/src/pages/home/)
// UNTUK APA : Section "Retreats" di beranda: judul "We've vetted retreats in more
//             than 100 countries" dan tiga kartu jenis retreat (Introvert, Yoga,
//             Detox) lengkap dengan jumlah negara dan gambar.
// DIPAKAI DI : HomePage.jsx (section kedua, setelah IntroSection).
// ALUR SINGKAT :
//   1. Komponen hanya mengembalikan markup (JSX), tanpa state atau hook sendiri.
//   2. Tiga kartu dibungkus MobileSlider (components/ui/MobileSlider.jsx). Di
//      desktop MobileSlider hanya div biasa; di HP (lebar maksimal 479px) ia
//      menjadi carousel yang bisa digeser.
//   3. Atribut data-anim di file ini menandai elemen yang akan dianimasikan oleh
//      animateStatistic (animations/sections/home.js), mencakup judul, tiga
//      kartu, dan garis-garis pembatas yang "ditarik" saat di-scroll.
//   4. Nama data-anim di sini bukan preset milik animations/reveal.js, jadi
//      initReveal melewatinya.
// ====================================================================

// import = mengambil sesuatu dari file lain. MobileSlider adalah komponen buatan
// situs ini: ia menampilkan anak-anaknya sebagai carousel di layar HP dan sebagai
// div biasa di layar lain. "../../" artinya naik dua folder (dari pages/home ke
// src), lalu masuk ke components/ui.
import MobileSlider from "../../components/ui/MobileSlider";

// export default function StatisticSection() { ... } membuat komponen React (fungsi
// yang mengembalikan tampilan). "export default" membuat komponen ini bisa diimpor
// file lain, misalnya HomePage.jsx menulis import StatisticSection from
// "./StatisticSection".
export default function StatisticSection() {
  // return ( ... ) = tampilan yang digambar komponen, ditulis dengan JSX (mirip HTML di
  // dalam JavaScript). Beberapa aturan JSX yang muncul di file ini:
  // - className dipakai sebagai pengganti class di HTML, karena class sudah dipakai
  //   JavaScript. Nilainya nama kelas CSS (aturannya ada di styles/webflow-shared.css).
  // - Tag yang tidak punya isi ditulis menutup sendiri, misalnya <img ... /> dan <br />.
  // - data-anim adalah atribut data-*: atribut buatan sendiri yang tidak mengubah
  //   tampilan, hanya menandai elemen supaya bisa ditemukan JavaScript.
  // - Kelas berawalan "mobile-" hanya berlaku di layar HP.
  // Elemen paling luar adalah <section>, jadi tidak perlu fragment <>. animateStatistic
  // memakai section.statistic-section ini sebagai pemicu ScrollTrigger: semua animasi
  // section dimainkan sekali ketika bagian atasnya mencapai 88% tinggi layar.
  return (
    <section className="statistic-section padding-global">
      {/*
        Bagian judul: container (jarak kiri-kanan) membungkus .head. Tata letaknya sama
        dengan section About: row dengan dua kolom (column-3 lebar 22.5% dan column-9 lebar
        75%). Di HP kolom menumpuk karena kelas mobile-column.
      */}
      <div className="container">
        <div className="head">
          <div className="row mobile-column">
            <div className="column column-3">
              {/*
                Label kecil "Retreats". data-anim="statistic-head-title" dicari animateStatistic
                lewat helper find (mencari [data-anim="..."]). Elemen mulai transparan dan turun
                40px, lalu naik dan memudar masuk.
              */}
              <div data-anim="statistic-head-title" className="head__title mobile-margin-bottom-24">
                {/*
                  Logo kecil. Atribut tag img:
                  - src = lokasi gambar. Awalan "/" artinya dari folder public/, jadi file aslinya
                    public/icons/logo-mini.svg.
                  - loading="lazy" = gambar baru diunduh saat hampir terlihat (kebalikan "eager").
                  - alt="" = teks pengganti dikosongkan karena gambar ini hanya hiasan.
                */}
                <img src="/icons/logo-mini.svg" loading="lazy" alt="" className="logo-mini" />
                <div className="body-md">Retreats</div>
              </div>
            </div>
            <div className="column column-9">
              <div className="head__description">
                {/*
                  Kalimat judul besar. data-anim="statistic-h2" diproses animateStatistic: di
                  desktop teks dipecah per huruf lalu muncul satu per satu seperti diketik
                  (splitTypewriter); di HP seluruh teks naik dan memudar masuk. Kelas mobile-no-br
                  menyembunyikan tag <br /> (pindah baris paksa) di HP supaya teks mengalir wajar.
                */}
                <div data-anim="statistic-h2" className="h2 mobile-font-size-36 mobile-no-br">
                  We've vetted retreats in <br />
                  more than 100 countries <br />
                  See for yourself
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      {/*
        Pembungkus kartu dan garis. statistic__wrapper memakai position: relative, sehingga
        garis pembatas (statistic__border, position: absolute) diletakkan relatif terhadap
        pembungkus ini.
      */}
      <div className="statistic__wrapper">
        {/*
          MobileSlider = komponen yang membungkus tiga kartu di bawah. Props (data yang
          dikirim ke komponen):
          - className="statistic__items" = kelas CSS yang dipasang pada wadah (grid tiga
            kolom di desktop).
          - preset="cards" = pilihan pengaturan carousel di HP: variableWidth (tiap kartu
            memakai lebar dari CSS-nya sendiri).
          Isi di antara tag pembuka dan penutup (tiga div kartu) menjadi props children.
          Komentar JSX di antara anak-anak ini tidak ikut dihitung sebagai anak.
        */}
        <MobileSlider className="statistic__items" preset="cards">
          {/*
            Kartu 1 (Introvert Retreats). data-anim="statistic-item-1" ditemukan oleh
            animateStatistic, yang lalu mencari bagian-bagian di dalam kartu: judul
            (statistic-item-title), subjudul (statistic-item-subtitle), dan gambar
            (statistic-item-illustration). Nama bagian yang sama dipakai di ketiga kartu,
            tidak bentrok karena pencarian dilakukan di dalam masing-masing kartu.
            Judul dan subjudul mulai transparan dan 30px di bawah, gambar mulai transparan dan
            40px di kiri, lalu semuanya masuk bergantian.
          */}
          <div data-anim="statistic-item-1" className="statistic-item">
            <div className="statistic-item__head">
              <div data-anim="statistic-item-title" className="body-lg-semibold">
                Introvert Retreats
              </div>
              <div data-anim="statistic-item-subtitle" className="body-md color-white-50">
                / 78+ Countries
              </div>
            </div>
            {/* Bagian gambar kartu. */}
            <div className="statistic-item__visual">
              {/*
                Gambar kartu. Atribut data-anim="statistic-item-illustration" menandai gambar
                ini untuk diluncurkan dari kiri oleh animateStatistic.
              */}
              <img
                src="/images/statistic-1.webp"
                loading="lazy"
                data-anim="statistic-item-illustration"
                alt=""
                className="statistic-item__illustration"
              />
            </div>
            {/*
              Garis pembatas tegak di sisi kanan kartu 1 (div kosong, lebar 1px lewat CSS).
              animateStatistic mengatur tingginya 0%, lalu "menariknya" turun sampai penuh
              (calc(100% - 2px)) saat section masuk layar.
            */}
            <div
              data-anim="statistic-border-right-1"
              className="statistic__border statistic__border--right"
            />
          </div>
          {/*
            Kartu 2 (Yoga Retreats). Polanya sama persis dengan kartu 1: judul, subjudul,
            gambar, dan garis pembatas kanan (statistic-border-right-2).
          */}
          <div data-anim="statistic-item-2" className="statistic-item">
            <div className="statistic-item__head">
              <div data-anim="statistic-item-title" className="body-lg-semibold">
                Yoga Retreats
              </div>
              <div data-anim="statistic-item-subtitle" className="body-md color-white-50">
                / 89+ Countries
              </div>
            </div>
            <div className="statistic-item__visual">
              <img
                src="/images/statistic-2.webp"
                loading="lazy"
                data-anim="statistic-item-illustration"
                alt=""
                className="statistic-item__illustration"
              />
            </div>
            <div
              data-anim="statistic-border-right-2"
              className="statistic__border statistic__border--right"
            />
          </div>
          {/*
            Kartu 3 (Detox). Polanya sama, tetapi tanpa garis pembatas kanan karena ini
            kartu terakhir.
          */}
          <div data-anim="statistic-item-3" className="statistic-item">
            <div className="statistic-item__head">
              <div data-anim="statistic-item-title" className="body-lg-semibold">
                Detox
              </div>
              <div data-anim="statistic-item-subtitle" className="body-md color-white-50">
                / 56+ Countries
              </div>
            </div>
            <div className="statistic-item__visual">
              <img
                src="/images/statistic-3.webp"
                loading="lazy"
                data-anim="statistic-item-illustration"
                alt=""
                className="statistic-item__illustration"
              />
            </div>
          </div>
        </MobileSlider>
        {/*
          Garis pembatas mendatar di sisi atas pembungkus (statistic__border--top). Di
          animateStatistic lebarnya diatur 0%, lalu "ditarik" sampai 100%.
        */}
        <div
          data-anim="statistic-border-top"
          className="statistic__border statistic__border--top"
        />
        {/* Garis pembatas mendatar di sisi bawah pembungkus, bekerja sama seperti garis atas. */}
        <div
          data-anim="statistic-border-bottom"
          className="statistic__border statistic__border--bottom"
        />
      </div>
    </section>
  );
}
