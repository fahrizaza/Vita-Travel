// ====================================================================
// FILE: IntroSection.jsx (web/src/pages/home/)
// UNTUK APA : Section pertama beranda, biasa disebut "hero": judul besar "Travel",
//             kalimat pengantar, tombol "Explore Retreats", dan gambar latar.
// DIPAKAI DI : HomePage.jsx (section paling atas).
// ALUR SINGKAT :
//   1. Komponen ini hanya mengembalikan markup (JSX). Tidak ada state atau hook
//      di dalamnya.
//   2. Judul, kalimat pengantar, dan tombol versi desktop punya atribut data-anim.
//      Atribut itu dibaca animations/reveal.js (initReveal) untuk membuat efek
//      muncul saat halaman dibuka.
//   3. Tombol versi HP (di luar kolom teks) dianimasikan oleh animateIntro di
//      animations/sections/home.js.
//   4. Dua versi gambar latar (desktop dan HP) sama-sama ada di halaman. CSS yang
//      memilih mana yang tampil, lewat kelas mobile-hidden dan mobile-visible.
// ====================================================================

// import = mengambil sesuatu dari file lain. Button adalah komponen tombol milik
// situs (components/ui/Button.jsx): tombol dengan ikon bintang, yang bisa berupa
// link ke halaman atau bagian halaman lain. "../../" artinya naik dua folder
// (dari pages/home ke src), lalu masuk ke components/ui.
import Button from "../../components/ui/Button";

// export default function IntroSection() { ... } membuat komponen (fungsi yang
// mengembalikan tampilan). "export default" membuat komponen ini bisa diimpor
// file lain, misalnya HomePage.jsx menulis import IntroSection from
// "./IntroSection".
export default function IntroSection() {
  // return ( ... ) = tampilan yang digambar komponen, ditulis dengan JSX (mirip HTML
  // di dalam JavaScript). Beberapa aturan JSX yang muncul di file ini:
  // - className dipakai sebagai pengganti class di HTML, karena class sudah dipakai
  //   JavaScript. Nilainya adalah nama-nama kelas CSS yang aturannya ada di
  //   styles/webflow-shared.css (hasil ekspor Webflow). Beberapa kelas dipisah
  //   spasi, misalnya "intro__button mobile-hidden".
  // - Tag yang tidak punya isi ditulis menutup sendiri, misalnya <img ... /> dan
  //   <br />.
  // - Elemen paling luar di sini adalah <section>, jadi tidak perlu fragment <>.
  // Kelas yang berawalan "mobile-" hanya berlaku di layar HP (lebar maksimal 479px).
  return (
    <section className="intro">
      {/*
        Tiga div bersarang (container, intro__in, intro__text) hanya pembungkus untuk
        penataan CSS. container memberi jarak kiri-kanan (2.5rem di desktop, 1.25rem di
        HP), sedangkan intro__text menampung teks hero.
      */}
      <div className="container">
        <div className="intro__in">
          <div className="intro__text">
            {/*
              data-anim="fade-up-big" adalah atribut data-*: atribut buatan sendiri yang boleh
              diberi nama dan nilai apa saja, biasanya dipakai untuk "menandai" elemen bagi
              JavaScript. animations/reveal.js mencari semua elemen [data-anim]. Karena nilai
              "fade-up-big" ada di daftar PRESETS di sana, elemen ini mulai tersembunyi dan
              bergeser 200px ke bawah, lalu naik ke posisi aslinya saat terlihat di layar.
              Kelas h1 di sini hanya nama kelas CSS untuk ukuran teks yang sangat besar,
              bukan tag h1.
            */}
            <div data-anim="fade-up-big" className="h1 mobile-margin-bottom-16 intro__headline">
              Travel
            </div>
            {/*
              Pembungkus untuk kalimat pengantar. margin-bottom-32 memberi jarak ke bawah.
              z-index-3 menaikkan lapisannya (z-index: 4 dan position: relative di CSS)
              supaya teks tampil di atas gambar latar.
            */}
            <div className="margin-bottom-32 z-index-3">
              {/*
                Kalimat pengantar. data-anim="fade-up" juga dibaca initReveal (naik 40px sambil
                memudar masuk). data-anim-delay="0.1" menunda animasinya 0.1 detik; atribut
                data-anim-delay dibaca sebagai dataset.animDelay lalu dipakai sebagai delay GSAP.
                Di dalam teksnya, <br /> memaksa pindah baris dan &nbsp; adalah spasi yang tidak
                boleh dipotong menjadi baris baru.
              */}
              <div data-anim-delay="0.1" data-anim="fade-up" className="body-xxl">
                With purpose. Book retreats, active <br />
                tours, and boutique stays &nbsp;in one place.
              </div>
            </div>
            {/*
              Pembungkus tombol versi desktop. mobile-hidden menyembunyikannya di layar HP.
              Jedanya (data-anim-delay="0.2") lebih lama dari kalimat di atas (0.1), jadi
              tombol muncul belakangan.
            */}
            <div
              data-anim-delay="0.2"
              data-anim="fade-up"
              className="intro__button mobile-hidden z-index-3"
            >
              {/*
                Memakai komponen Button yang diimpor di bagian atas file. Nilai yang ditulis di
                tag adalah props (data yang dikirim ke komponen):
                - kind="primary" = gaya tombol utama (ada juga "secondary").
                - variant="full-width-mobile" = varian Webflow: tombol melebar penuh di layar HP.
                - to="/#retreats" = tujuan link di dalam situs. "/" adalah beranda dan
                  "#retreats" menunjuk elemen ber-id "retreats" (section Featured Retreats).
                  Karena ada to, Button memakai AppLink (komponen link react-router), bukan
                  tag a biasa.
                Tulisan "Explore Retreats" di antara tag pembuka dan penutup menjadi props
                children, yaitu label tombol.
              */}
              <Button kind="primary" variant="full-width-mobile" to="/#retreats">
                Explore Retreats
              </Button>
            </div>
          </div>
        </div>
      </div>
      {/*
        Salinan kedua tombol yang khusus untuk HP: mobile-visible hanya tampil di layar
        HP. Posisinya di luar kolom teks (anak langsung section) dan tidak punya
        data-anim. Animasinya dibuat animateIntro (animations/sections/home.js): di HP
        tombol ini mulai transparan lalu naik dan memudar masuk setelah jeda 0.3 detik.
        Di desktop animateIntro tidak melakukan apa-apa.
      */}
      <div className="intro__button mobile-visible z-index-3">
        <Button kind="primary" variant="full-width-mobile" to="/#retreats">
          Explore Retreats
        </Button>
      </div>
      {/*
        Gambar latar bagian atas untuk desktop. Penjelasan atribut tag img:
        - src = lokasi file gambar. Awalan "/" artinya dari folder public/, jadi file
          aslinya public/images/bg-part-1.webp.
        - loading="eager" = gambar langsung diunduh (kebalikan "lazy"). Dipakai karena
          hero ada di bagian paling atas halaman dan langsung terlihat.
        - alt="" = teks pengganti gambar dikosongkan, tanda bahwa gambar ini hanya
          hiasan sehingga pembaca layar melewatinya.
        - Kelas intro-bg-part--1 menempelkan gambar di bagian atas section
          (position: absolute), dan mobile-hidden menyembunyikannya di HP.
      */}
      <img
        src="/images/bg-part-1.webp"
        loading="eager"
        alt=""
        className="intro-bg-part intro-bg-part--1 mobile-hidden"
      />
      {/*
        Pasangan untuk HP: gambar bagian atas yang lebih kecil (mobile-bg-part-1.webp).
        Karena kelasnya mobile-visible, gambar ini hanya tampil di layar HP.
      */}
      <img
        src="/images/mobile-bg-part-1.webp"
        loading="eager"
        alt=""
        className="intro-bg-part intro-bg-part--1 mobile-visible"
      />
      {/*
        Lapisan gelap tipis di atas gambar latar. Divnya kosong, jadi ditulis menutup
        sendiri. Di CSS, kelas intro-bg-dark awalnya display: none dan baru tampil
        (warna hitam transparan) di layar HP.
      */}
      <div className="intro-bg-dark" />
      {/*
        Gambar latar bagian bawah untuk desktop. Kelas intro-bg-part--2 menempelkannya
        ke dasar section dengan z-index 3. Polanya sama dengan bagian atas: satu versi
        desktop (mobile-hidden) dan satu versi HP (mobile-visible) di bawah ini.
      */}
      <img
        src="/images/bg-part-2.webp"
        loading="eager"
        alt=""
        className="intro-bg-part intro-bg-part--2 mobile-hidden"
      />
      {/*
        Gambar latar bagian bawah versi HP (mobile-bg-part-2.webp), hanya tampil di
        layar HP.
      */}
      <img
        src="/images/mobile-bg-part-2.webp"
        loading="eager"
        alt=""
        className="intro-bg-part intro-bg-part--2 mobile-visible"
      />
    </section>
  );
}
