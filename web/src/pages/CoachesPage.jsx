// ====================================================================
// FILE: CoachesPage.jsx
// UNTUK APA : Halaman "Coaches" (alamat /coaches). Ada dua bagian:
//             1) Daftar semua pelatih (coach) dalam bentuk kartu.
//             2) Bagian "Our values" berisi 8 nilai perusahaan.
// DIPAKAI DI : router.jsx, rute path: "coaches" (dimuat secara lazy, yaitu
//             baru diunduh saat halaman ini dikunjungi). Halaman tampil di
//             dalam RootLayout, jadi Header dan Footer sudah ada.
// ALUR SINGKAT : 1) Data pelatih diambil dari data/coaches.js (sebuah array
//                berisi 12 objek: id, name, role, photo, location, bio, dst).
//             2) Bagian judul ditulis langsung di JSX.
//             3) coaches.map(...) membuat satu <CoachCard /> untuk setiap
//                pelatih, jadi menambah pelatih cukup menambah satu objek
//                di data/coaches.js tanpa mengubah file ini.
//             4) Bagian "Our values" ditulis langsung (teks tetap).
//             5) Animasi tidak ditulis di file ini. Atribut data-anim dan
//                data-animation, serta nama kelas, dipakai sebagai "penanda"
//                yang dicari oleh:
//                - animateCoachesPage (animations/sections/pages.js) untuk
//                  judul, headline, deskripsi, dan kartu .coaches-person,
//                - animateHowWorks (animations/sections/shared.js) untuk
//                  bagian "Our values" (.how-works-section),
//                - useEqualHeights di RootLayout, yang menyamakan tinggi
//                  elemen .coaches-person-info__head di desktop.
// ====================================================================
/**
 * Route: /coaches
 */

// import = mengambil sesuatu dari file lain supaya bisa dipakai di sini.
// CoachCard adalah komponen kartu satu pelatih (components/coaches/
// CoachCard.jsx). Ia diambil tanpa kurung kurawal karena itu "export default"
// dari file tersebut.
import CoachCard from "../components/coaches/CoachCard";
// Yang ini memakai kurung kurawal { coaches } karena diambil sebagai "named
// export" (export bernama): file data/coaches.js memberi nama coaches pada
// array datanya. Satu file boleh punya banyak named export, tetapi hanya
// satu export default.
import { coaches } from "../data/coaches";

// export default = "bagikan fungsi ini ke file lain sebagai isi utama file".
// function CoachesPage() = komponen React. Komponen itu seperti cetakan kue:
// dibuat sekali, lalu bisa dipakai berkali-kali. Aturannya: fungsi, namanya
// berawalan huruf besar, dan mengembalikan JSX (kode mirip HTML). Kurung ()
// kosong berarti tidak ada props (data titipan) yang diterima.
export default function CoachesPage() {
  // return = hasil yang digambar ke layar. Tanda kurung ( ) hanya supaya JSX
  // boleh ditulis beberapa baris. Tag <> ... </> adalah Fragment, pembungkus
  // tak terlihat yang tidak menjadi elemen HTML. Dibutuhkan karena JSX hanya
  // boleh punya satu elemen paling luar, sedangkan di sini ada dua saudara:
  // <title> dan <div>.
  return (
    <>
      {/*
        <title> di dalam komponen: React 19 memindahkannya ke <head> halaman, jadi
        tulisan "Coaches" menjadi judul tab browser.
      */}
      <title>Coaches</title>
      {/*
        Pembungkus seluruh halaman. className adalah versi JSX dari atribut HTML
        class (kata "class" sudah dipakai JavaScript untuk hal lain). Nilainya
        nama kelas CSS yang gayanya ada di styles/webflow-shared.css.
        page-padding memberi jarak di atas (4.5rem) supaya isi tidak tertutup
        Header yang menempel di atas layar.
      */}
      <div className="page-padding">
        {/*
          BAGIAN 1: daftar pelatih. <section> adalah tag HTML untuk satu bagian
          halaman. padding-global memberi jarak atas dan bawah (5rem).
        */}
        <section className="coaches-section padding-global">
          {/*
            "container" memberi jarak kiri dan kanan (2.5rem) supaya isi tidak
            menempel ke tepi layar.
          */}
          <div className="container">
            {/* Kepala bagian (judul + deskripsi). Margin bawahnya 4rem. */}
            <div className="head">
              {/*
                "row" adalah baris berisi kolom-kolom berdampingan (CSS-nya display: flex).
                Kelas mobile-column membuat kolom-kolomnya ditumpuk ke bawah di layar HP.
                (Kelas berawalan "mobile-" dipakai CSS khusus layar kecil.)
              */}
              <div className="row mobile-column">
                {/*
                  Kolom kiri yang sempit (column-3, lebarnya sekitar 22,5%). Berisi label
                  kecil "Coaches".
                */}
                <div className="column column-3">
                  {/*
                    Label kecil di atas judul. Atribut data-anim="coaches-page-title" bukan
                    untuk CSS, melainkan penanda: animateCoachesPage mencari elemen ini
                    (querySelector) lalu membuatnya muncul sambil naik pelan-pelan saat halaman
                    terlihat. File animations/reveal.js juga melihat data-anim, tetapi ia
                    mengabaikan nilai yang bukan nama preset-nya, jadi tidak bentrok.
                  */}
                  <div
                    data-anim="coaches-page-title"
                    className="head__title mobile-margin-bottom-24"
                  >
                    {/*
                      <img> menampilkan gambar kecil (logo). src = alamat gambar (ada di folder
                      public). loading="lazy" = gambar diunduh saat hampir terlihat. alt="" =
                      teks pengganti dikosongkan karena gambar hanya hiasan (pembaca layar
                      melewatinya). className = kelas CSS. Tag ditutup /> karena <img> tidak
                      punya isi di dalamnya.
                    */}
                    <img src="/icons/logo-mini.svg" loading="lazy" alt="" className="logo-mini" />
                    <div className="body-md">Coaches</div>
                  </div>
                </div>
                {/* Kolom kanan yang lebar (column-9, lebarnya 75%). Berisi judul dan deskripsi. */}
                <div className="column column-9">
                  <div className="head__description">
                    {/*
                      Judul besar "Our coaches". data-anim="coaches-page-headline" dicari oleh
                      animateCoachesPage: di desktop teksnya muncul seperti diketik huruf demi
                      huruf (splitTypewriter), di HP cukup muncul naik dan memudar masuk.
                      Kelas h2 = ukuran judul; mobile-font-size-36 = ukuran huruf 36px di HP.
                    */}
                    <div data-anim="coaches-page-headline" className="h2 mobile-font-size-36">
                      Our coaches
                    </div>
                    {/*
                      Kalimat deskripsi. data-anim="coaches-page-description" juga dicari oleh
                      animateCoachesPage (di desktop muncul baris demi baris, di HP muncul naik
                      memudar masuk). <br /> adalah pemutus baris
                      (seperti menekan Enter); tag ini ditutup sendiri dengan /> karena tidak
                      punya isi. Kelas mobile-no-br memerintahkan CSS menyembunyikan semua <br />
                      di dalamnya pada layar sempit (lebar maksimum 479px), supaya teks mengalir
                      rapi di HP.
                    */}
                    <div data-anim="coaches-page-description" className="body-xl mobile-no-br">
                      Our fully remote lives, travels, and works all over the world.
                      <br />
                      From India to Indonesia, the Philippines to Portugal, Ukraine to <br />
                      the US; and everywhere else in between.
                    </div>
                  </div>
                </div>
              </div>
            </div>
            {/*
              Wadah daftar kartu pelatih. CSS-nya berupa grid 3 kolom
              (grid-template-columns: 1fr 1fr 1fr), jadi 12 pelatih membentuk 4 baris
              berisi 3 kartu.
            */}
            <div className="coaches">
              {/*
                { ... } di JSX = "sisipkan ekspresi JavaScript di sini".
                coaches.map((coach) => ( ... )) = ulangi untuk setiap isi array coaches:
                fungsi di dalam map dipanggil sekali per pelatih, dengan pelatih itu
                sebagai parameter coach, lalu hasilnya (satu CoachCard) dikumpulkan
                menjadi daftar elemen. "(coach) => ..." adalah arrow function, cara
                singkat menulis fungsi. Isi props di dalamnya:
                - key={coach.id}: label unik untuk tiap elemen dalam daftar. React
                  memakainya untuk melacak elemen mana yang berubah atau berpindah, jadi
                  harus unik dan tetap (id lebih baik dari nomor urut).
                - coach={coach}: mengirim seluruh objek pelatih ke CoachCard sebagai
                  props bernama coach. Di CoachCard dibaca sebagai coach.name, coach.photo,
                  dan seterusnya.
              */}
              {coaches.map((coach) => (
                <CoachCard key={coach.id} coach={coach} />
              ))}
            </div>
          </div>
        </section>
        {/*
          BAGIAN 2: "Our values". Masih di dalam page-padding, bersaudara dengan
          section pelatih di atas. Kelas how-works-section dicari oleh animateHowWorks
          (animations/sections/shared.js). Fungsi animasi yang sama juga dipakai di
          halaman beranda untuk bagian "How it works".
        */}
        <section className="how-works-section padding-global">
          <div className="container">
            {/* Kepala bagian: judul "Our values" di kiri, kalimat pengantar di kanan. */}
            <div className="head">
              {/*
                Baris dua kolom. align-end membuat isinya rata ke bawah (sejajar di
                garis bawah). mobile-column menumpuk kolom di HP.
              */}
              <div className="row align-end mobile-column">
                {/* Kolom kiri selebar setengah (column-6 = 50%). */}
                <div className="column column-6">
                  <div className="head__description mobile-margin-bottom-16">
                    {/*
                      Judul "Our values". Perhatikan atributnya data-animation (bukan data-anim).
                      Ini penanda khusus untuk animateHowWorks yang mencarinya lewat selector
                      [data-animation="how-works-headline"]. Dua atribut ini berbeda fungsi
                      dan tidak boleh tertukar.
                    */}
                    <div data-animation="how-works-headline" className="h2">
                      Our values
                    </div>
                  </div>
                </div>
                {/* Kolom kanan selebar setengah (column-6 = 50%), berisi kalimat pengantar. */}
                <div className="column column-6">
                  <div className="featured-section__head">
                    {/*
                      Kalimat pengantar. data-animation="how-works-description" dicari oleh
                      animateHowWorks. color-white-60 = teks putih agak redup. mobile-no-br =
                      tanda <br /> disembunyikan di layar HP.
                    */}
                    <div
                      data-animation="how-works-description"
                      className="body-md color-white-60 mobile-no-br"
                    >
                      As a company we’ve been inspired to be a link in the chain of <br />
                      happiness in the world. In order to manifest that inspiration, <br />
                      we strive to embody these
                    </div>
                  </div>
                </div>
              </div>
            </div>
            {/*
              Wadah delapan kartu nilai. CSS-nya grid 4 kolom, jadi di desktop 8 kartu
              membentuk 2 baris berisi 4 kartu. Tiap kartu ditulis manual (tanpa map) karena isinya
              teks tetap. Semua kartu punya susunan sama; animateHowWorks mencari bagian
              .how-works-item__head, judul, dan teks di dalam tiap kartu.
            */}
            <div className="how-works">
              {/*
                NILAI 01: Honesty. Susunan satu kartu:
                - how-works-item__head = ikon + nomor urut.
                - how-works-item__body = judul nilai + penjelasan singkat.
                Kelas size-s adalah varian kartu yang lebih kecil (jarak antar isi kartu
                lebih rapat).
              */}
              <div className="how-works-item size-s">
                {/* Kepala kartu: ikon di kiri, nomor di kanan. */}
                <div className="how-works-item__head">
                  {/* Ikon nilai (file SVG di public/icons). alt="" karena hanya hiasan. */}
                  <img
                    src="/icons/coaches-icon-5.svg"
                    loading="lazy"
                    alt=""
                    className="how-works-item__icon"
                  />
                  {/* Nomor urut kartu, ditulis manual sebagai teks "01". */}
                  <div className="how-works-item__count">01</div>
                </div>
                {/*
                  Isi kartu: judul (body-md) lalu penjelasan (body-md color-white-50 =
                  teks putih lebih redup). <br /> memotong baris di titik tertentu, dan
                  mobile-no-br menyembunyikannya di HP. mobile-body-sm mengecilkan huruf
                  di HP.
                */}
                <div className="how-works-item__body">
                  <div className="body-md">Honesty</div>
                  <div className="body-md color-white-50 mobile-no-br mobile-body-sm">
                    Having the courage to be <br />
                    transparent in our feelings and <br />
                    what we do
                  </div>
                </div>
              </div>
              {/* NILAI 02: Self-responsibility. */}
              <div className="how-works-item size-s">
                <div className="how-works-item__head">
                  <img
                    src="/icons/icon-6.svg"
                    loading="lazy"
                    alt=""
                    className="how-works-item__icon"
                  />
                  <div className="how-works-item__count">02</div>
                </div>
                <div className="how-works-item__body">
                  <div className="body-md">Self-responsibility</div>
                  <div className="body-md color-white-50 mobile-no-br mobile-body-sm">
                    Taking responsibility for our <br />
                    situation in life and not <br />
                    engaging in the blame game
                  </div>
                </div>
              </div>
              {/* NILAI 03: Kindness. */}
              <div className="how-works-item size-s">
                <div className="how-works-item__head">
                  <img
                    src="/icons/coaches-icon-7.svg"
                    loading="lazy"
                    alt=""
                    className="how-works-item__icon"
                  />
                  <div className="how-works-item__count">03</div>
                </div>
                <div className="how-works-item__body">
                  <div className="body-md">Kindness</div>
                  <div className="body-md color-white-50 mobile-no-br mobile-body-sm">
                    Show compassion, empathy, <br />
                    and patience to enhance <br />
                    comfort and joy in life.
                  </div>
                </div>
              </div>
              {/* NILAI 04: Dedication. */}
              <div className="how-works-item size-s">
                <div className="how-works-item__head">
                  <img
                    src="/icons/coaches-icon-8.svg"
                    loading="lazy"
                    alt=""
                    className="how-works-item__icon"
                  />
                  <div className="how-works-item__count">04</div>
                </div>
                <div className="how-works-item__body">
                  <div className="body-md">Dedication</div>
                  <div className="body-md color-white-50 mobile-no-br mobile-body-sm">
                    Taking on the challenge of the <br />
                    journey and focus upon the <br />
                    vision we want to manifest
                  </div>
                </div>
              </div>
              {/* NILAI 05: Service. */}
              <div className="how-works-item size-s">
                <div className="how-works-item__head">
                  <img
                    src="/icons/coaches-icon-9.svg"
                    loading="lazy"
                    alt=""
                    className="how-works-item__icon"
                  />
                  <div className="how-works-item__count">05</div>
                </div>
                <div className="how-works-item__body">
                  <div className="body-md">Service</div>
                  <div className="body-md color-white-50 mobile-no-br mobile-body-sm">
                    Placing our gifts and talents at <br />
                    the services of increasing the <br />
                    loving consciousness of the <br />
                    world
                  </div>
                </div>
              </div>
              {/* NILAI 06: Beauty. */}
              <div className="how-works-item size-s">
                <div className="how-works-item__head">
                  <img
                    src="/icons/coaches-icon-10.svg"
                    loading="lazy"
                    alt=""
                    className="how-works-item__icon"
                  />
                  <div className="how-works-item__count">06</div>
                </div>
                <div className="how-works-item__body">
                  <div className="body-md">Beauty</div>
                  <div className="body-md color-white-50 mobile-no-br mobile-body-sm">
                    Expressing openly the core <br />
                    essence that inhabits each <br />
                    one of us
                  </div>
                </div>
              </div>
              {/*
                NILAI 07: Human Wellbeing. Pada judulnya ada <span className="mobile-fw">
                yang membungkus kata "Human". <span> adalah tag teks "sebaris" (tidak
                membuat baris baru). Di layar HP (maks. 479px), kelas mobile-fw mengubahnya
                menjadi display: block dengan lebar 100%, sehingga kata "Human" berdiri
                sendiri di satu baris dan "Wellbeing" turun ke baris berikutnya.
              */}
              <div className="how-works-item size-s">
                <div className="how-works-item__head">
                  <img
                    src="/icons/icon-11.svg"
                    loading="lazy"
                    alt=""
                    className="how-works-item__icon"
                  />
                  <div className="how-works-item__count">07</div>
                </div>
                <div className="how-works-item__body">
                  <div className="body-md">
                    <span className="mobile-fw">Human</span> Wellbeing
                  </div>
                  <div className="body-md color-white-50 mobile-no-br mobile-body-sm">
                    In the end, we are all in the <br />
                    business of human wellbeing
                  </div>
                </div>
              </div>
              {/*
                NILAI 08: Travel and track progress. Pada judulnya ada tulisan &amp;
                (entitas HTML untuk tanda "&"). Hasilnya di layar tetap tampil sebagai
                "&": "Travel & track progress".
              */}
              <div className="how-works-item size-s">
                <div className="how-works-item__head">
                  <img
                    src="/icons/icon-12.svg"
                    loading="lazy"
                    alt=""
                    className="how-works-item__icon"
                  />
                  <div className="how-works-item__count">08</div>
                </div>
                <div className="how-works-item__body">
                  <div className="body-md">Travel &amp; track progress</div>
                  <div className="body-md color-white-50 mobile-no-br mobile-body-sm">
                    Use VITA Journal to reflect <br />
                    and rebook.
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
