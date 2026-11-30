// ====================================================================
// FILE: HomePage.jsx (web/src/pages/home/)
// UNTUK APA : Ini halaman beranda, yaitu halaman yang tampil saat orang membuka
//             alamat "/". Isinya hanya menyusun section beranda dari atas ke bawah.
//             File ini tidak punya logika sendiri. Tampilan tiap section ada di
//             file komponennya masing-masing.
// DIPAKAI DI : router.jsx. Di sana ada rute index (alamat "/") yang berbunyi
//             { index: true, element: <HomePage /> }. Halaman ini muncul lewat
//             <Outlet /> milik components/layout/RootLayout.jsx, yaitu di antara
//             Header dan Footer.
// ALUR SINGKAT :
//   1. Pengunjung membuka "/", lalu react-router memilih HomePage dan
//      menaruhnya di RootLayout.
//   2. HomePage menggambar 8 section berurutan: Intro, Statistic, About,
//      Featured, Combine, Destination, HowWorks, Practitioners.
//   3. HomePage tidak memanggil animasi sendiri. RootLayout memanggil
//      usePageAnimations (animations/usePageAnimations.js), yang menjalankan
//      initPageAnimations. Fungsi itu mencari elemen tiap section lewat nama
//      kelas CSS dan atribut data-anim atau data-animation, lalu memasang
//      animasi GSAP yang berjalan saat halaman di-scroll.
// ====================================================================

// import = mengambil sesuatu dari file lain supaya bisa dipakai di file ini.
// Bentuknya: import NamaYangDipakai from "lokasi-file". Tanda "./" artinya
// "folder yang sama dengan file ini" (pages/home). AboutSection adalah komponen
// React. Komponen itu seperti cetakan kue: dibuat sekali di AboutSection.jsx,
// lalu bisa dipakai berkali-kali dengan menulis <AboutSection />.
import AboutSection from "./AboutSection";
// Import berikutnya sampai StatisticSection memakai pola yang sama: tiap baris
// mengambil satu section. Nama komponen selalu diawali huruf besar, karena itulah
// cara React membedakan komponen buatan sendiri dari tag HTML biasa seperti <div>.
import CombineSection from "./CombineSection";
import DestinationSection from "./DestinationSection";
// FeaturedSection (daftar retreat unggulan) tidak ada di folder home, jadi
// alamatnya "../../components/retreats/FeaturedSection". "../" artinya naik satu
// folder, jadi "../../" naik dua folder (dari pages/home ke src). Komponen ini
// dipakai bersama oleh beranda dan halaman retreat, sehingga ditaruh di folder
// components.
import FeaturedSection from "../../components/retreats/FeaturedSection";
import HowWorksSection from "./HowWorksSection";
import IntroSection from "./IntroSection";
import PractitionersSection from "./PractitionersSection";
import StatisticSection from "./StatisticSection";

// export default function HomePage() { ... } membuat sebuah komponen:
// - function = fungsi JavaScript. Fungsi yang mengembalikan JSX (tampilan)
//   disebut komponen.
// - export default = "barang utama" file ini yang boleh diambil file lain.
//   Karena itu router.jsx bisa menulis import HomePage from
//   "./pages/home/HomePage".
export default function HomePage() {
  // return = hasil yang digambar komponen ke layar. Tanda kurung ( ) membungkus
  // JSX, yaitu tulisan mirip HTML di dalam JavaScript. Satu komponen hanya boleh
  // mengembalikan SATU elemen paling luar. Karena itu di sini dipakai <> ... </>
  // (disebut fragment), yaitu pembungkus kosong yang tidak menambah elemen apa pun
  // ke halaman.
  return (
    <>
      {/*
        Di React 19, tag title yang ditulis di dalam komponen otomatis dipindahkan
        React ke bagian head dokumen. Hasilnya, tulisan di tab browser menjadi
        "Vita Travel" saat halaman ini tampil.
      */}
      <title>Vita Travel</title>
      {/*
        Section 1: hero di paling atas (judul "Travel", teks pengantar, tombol, gambar
        latar). Tulisan seperti <IntroSection /> artinya "pakai komponen IntroSection di
        sini". Tanda "/>" dipakai karena tag ini tidak punya isi di dalamnya.
      */}
      <IntroSection />
      {/* Section 2: statistik jenis retreat (tiga kartu; di HP jadi slider yang digeser). */}
      <StatisticSection />
      {/* Section 3: "About Us" (penjelasan singkat Vita Travel dan angka pencapaian). */}
      <AboutSection />
      {/*
        Section 4: "Featured Retreats", daftar kartu retreat unggulan. Komponennya ada
        di components/retreats/FeaturedSection.jsx. Nilai yang ditulis di tag ini
        disebut props, yaitu data yang dikirim ke komponen, mirip argumen pada fungsi:
        - title = judul section. Tanda { } artinya "di dalamnya ada kode JavaScript,
          bukan teks biasa". Nilainya berupa JSX (fragment) supaya kata "Retreats"
          bisa dibungkus span. Kelas mobile-fw membuat span itu pindah ke baris
          sendiri saat layar HP (lebar maksimal 479px).
        - retreats = array (daftar) berisi slug (kode pendek) tiap retreat, urutannya
          sama dengan urutan kartu. FeaturedSection mengubah tiap slug jadi data lewat
          getRetreat(slug).
        Section ini punya id="retreats". Tombol "Explore Retreats" dan menu Header
        mengarah ke "/#retreats", lalu hook useHashScroll (hooks/useHashScroll.js)
        menggulung halaman ke elemen ber-id itu.
      */}
      <FeaturedSection
        title={
          <>
            Featured <span className="mobile-fw">Retreats</span>
          </>
        }
        retreats={["romania", "tuscany", "morocco-photo", "morocco", "portugal", "bali"]}
      />
      {/* Section 5: "Combine Retreat" (empat langkah: pilih retreat, stay, transfer, bayar). */}
      <CombineSection />
      {/* Section 6: "Explore by Destination" (peta titik-titik dan tiga daerah tujuan). */}
      <DestinationSection />
      {/*
        Section 7: "How Vita Works" (empat langkah cara kerja Vita). Animasinya juga
        dipakai halaman Coaches.
      */}
      <HowWorksSection />
      {/*
        Section 8: "Practitioners and Coaches" (foto pelatih dan teks pengantar). Ini
        section terakhir; Footer dipasang oleh RootLayout setelahnya.
      */}
      <PractitionersSection />
    </>
  );
}
