// ====================================================================
// FILE: MoroccoPage.jsx
// UNTUK APA : Halaman detail satu paket retreat, dengan judul
//             "Morocco Holiday & Desert Moon".
//             Isinya: judul, foto, penjelasan paket, jadwal, makanan, tim,
//             lokasi, harga, dan tombol "Get in touch".
// DIPAKAI DI : router.jsx. Di sana ada baris { path: "morocco", lazy: ... } yang
//             artinya: kalau pengunjung membuka alamat /morocco, komponen di
//             file ini yang ditampilkan. "lazy" = file ini baru diunduh
//             browser saat alamat /morocco pertama kali dibuka. Halaman tampil
//             di dalam RootLayout (tempat <Outlet />), jadi Header dan Footer
//             sudah disediakan layout dan tidak ditulis lagi di sini.
// ALUR SINGKAT :
//   1. File ini mengekspor satu komponen React, yaitu fungsi MoroccoPage.
//   2. Seluruh isi halaman dibungkus SectionSpyProvider. Pembungkus ini yang
//      tahu "pengunjung sedang berada di section yang mana", supaya menu
//      "About Retreats / Full Program / Food / Team / Location" bisa
//      menyorot link yang aktif dan bisa menggulung (scroll) ke section.
//   3. Susunan halaman dari atas ke bawah: bagian intro (breadcrumb, judul,
//      4 foto), bagian konten (kolom kiri berisi deskripsi, kolom kanan
//      berisi harga dan menu), lalu "You may also like" (kartu retreat lain).
// CATATAN :
//   - Semua teks di halaman ini statis (ditulis langsung di kode). Tidak ada
//     useState, tidak ada pengambilan data. Daftar seperti "What's Included"
//     ditulis satu per satu, tidak memakai map.
//   - Nama class (className) berasal dari CSS hasil ekspor Webflow di
//     styles/webflow-shared.css. Animasi masuk (fade in dari bawah) dan
//     sidebar yang menempel saat di-scroll dipasang dari luar file ini oleh
//     animations/sections/pages.js, yang mencari elemen lewat nama class-nya.
//     Jadi jangan asal mengganti nama class di file ini.
//   - Halaman paket lain di folder yang sama (BaliPage, MoroccoPhotoPage) strukturnya
//     mirip, tetapi isi teks dan fotonya berbeda.
// ====================================================================
/**
 * Route: /morocco
 */

// import = mengambil sesuatu dari file lain supaya bisa dipakai di file ini.
// Bentuk "import Nama from 'lokasi-file'" mengambil export default file itu,
// dan Nama boleh bebas. Tanda "../" berarti naik satu folder (dari pages/ ke
// src/), lalu masuk ke components/...
// FeaturedSection = bagian "Featured Retreats" / "You may also like": sebuah
// grid berisi kartu-kartu retreat. Props = data yang dikirim ke komponen
// lewat atribut di tag-nya (seperti argumen pada fungsi). FeaturedSection
// menerima props title, retreats (daftar slug), dan seeAll.
import FeaturedSection from "../components/retreats/FeaturedSection";
// SectionNav = daftar link menu di dalam halaman ("About Retreats", "Full
// Program", dst). Data link dan section aktifnya diambil dari
// SectionSpyProvider, jadi SectionNav harus dipakai di dalam pembungkus itu.
import SectionNav from "../components/section-nav/SectionNav";
// SectionSpyProvider = pembungkus yang menyimpan section mana yang sedang
// aktif di dalam state (useState = "ingatan" milik komponen), memantau scroll
// halaman, dan menyediakan fungsi scrollToSection untuk SectionNav. Datanya
// dibagikan ke komponen di dalamnya lewat React Context.
import SectionSpyProvider from "../components/section-nav/SectionSpyProvider";
// Button = tombol standar situs (ada ikon bintang kecil). Kalau diberi prop
// "to", tombol ini jadi link ke halaman lain di dalam situs.
import Button from "../components/ui/Button";
// MobileSlider = pembungkus untuk kumpulan elemen. Di layar HP (lebar
// maksimal 479px) isinya ditampilkan sebagai carousel yang bisa digeser.
// Di layar yang lebih lebar isinya hanya ditaruh di dalam div biasa.
import MobileSlider from "../components/ui/MobileSlider";

// SECTION_LINKS = daftar menu navigasi di dalam halaman.
// const = variabel yang nilainya tidak boleh diganti. Tanda [ ] membuat array
// (daftar). Nama ditulis HURUF_BESAR sebagai kebiasaan untuk konstanta.
// Daftar ini ditaruh di luar fungsi komponen supaya hanya dibuat sekali.
// Alasannya: SectionSpyProvider memakai "links" sebagai dependensi useEffect
// dan useMemo. useEffect = kode yang dijalankan setelah tampilan muncul;
// array dependensi = daftar nilai yang kalau berubah membuat efeknya diulang.
// Kalau array baru dibuat di setiap render, nilainya dianggap selalu berubah
// dan efek itu akan dijalankan ulang terus.
const SECTION_LINKS = [
  // Satu tanda { } = satu objek (kumpulan pasangan nama: nilai). target = id
  // elemen section di halaman ini (lihat id="about" di bawah). label = tulisan
  // yang tampil di menu. Empat objek berikutnya mengikuti pola yang sama.
  { target: "about", label: "About Retreats" },
  { target: "full-program", label: "Full Program" },
  { target: "food", label: "Food" },
  { target: "team", label: "Team" },
  { target: "location", label: "Location" },
];

// export default = "yang diekspor file ini adalah satu hal utama ini".
// router.jsx mengambilnya lewat .default, jadi tidak perlu menyebut nama.
// function MoroccoPage() = komponen React. Komponen itu seperti cetakan kue:
// ditulis sekali, lalu React memakainya untuk membuat tampilan. Aturannya,
// nama komponen diawali huruf kapital. Tanda kurung () kosong berarti
// komponen ini tidak menerima props (data titipan dari luar).
export default function MoroccoPage() {
  // return = hasil yang diberikan komponen, yaitu tampilan halaman dalam bentuk
  // JSX. JSX itu sintaks yang mirip HTML tetapi ditulis di dalam JavaScript.
  // Beberapa perbedaan dengan HTML biasa:
  //   - className dipakai menggantikan "class" (karena "class" sudah punya arti
  //     lain di JavaScript).
  //   - Tag yang tidak punya isi harus ditutup sendiri, misalnya <img ... />
  //     dan <br />.
  //   - Tanda { } menyisipkan nilai atau kode JavaScript, misalnya
  //     links={SECTION_LINKS}. Komentar di dalam JSX pun dibungkus kurung
  //     kurawal, seperti komentar-komentar di bawah ini.
  // Komponen hanya boleh mengembalikan SATU elemen paling luar. Karena itu
  // dipakai <> ... </> yang disebut Fragment, yaitu pembungkus tak terlihat
  // yang tidak menambah elemen HTML apa pun ke halaman.
  return (
    <>
      {/*
        <title> di dalam komponen: di React 19 tag ini otomatis dipindahkan ke
        <head> dokumen, sehingga tulisan di tab browser berubah menjadi judul ini.
        &amp; adalah kode HTML untuk tanda "&" (JSX membolehkan kode ini di dalam
        teks), jadi judulnya terbaca "Morocco Holiday & Desert Moon".
      */}
      <title>Morocco Holiday &amp; Desert Moon</title>
      {/*
        SectionSpyProvider membungkus seluruh isi halaman. Prop links diberi array
        SECTION_LINKS (tanda { } = nilai JavaScript, bukan teks biasa). Semua
        elemen di dalamnya (termasuk dua SectionNav) menjadi "anak" (children)
        pembungkus ini, jadi mereka bisa membaca data section aktif.
      */}
      <SectionSpyProvider links={SECTION_LINKS}>
        {/*
          div = kotak pembungkus umum. className="page-padding" memberi jarak di
          bagian atas (aturannya ada di CSS) supaya isi halaman tidak tertutup
          Header yang menempel di atas layar.
        */}
        <div className="page-padding">
          {/*
            BAGIAN INTRO (atas halaman). Class "padding-global" pada div ini memberi
            jarak atas dan bawah. Div "container" di dalamnya memberi jarak kiri dan
            kanan supaya isi tidak mepet ke tepi layar.
          */}
          <div className="retreat-page-intro padding-global">
            <div className="container">
              <div className="retreat-page-intro__in">
                {/* Kepala intro: breadcrumb (jejak halaman) dan judul besar. */}
                <div className="retreat-page-intro__head">
                  {/*
                    ul = daftar, li = satu butir daftar. Ini breadcrumb: "Home" lalu judul
                    halaman ini. role="list" memberi tahu pembaca layar bahwa ini daftar
                    (CSS menghilangkan titik-titik daftarnya, dan itu bisa membuat sebagian
                    pembaca layar tidak lagi menganggapnya sebagai daftar).
                  */}
                  <ul role="list" className="breadcrumbs">
                    <li className="breadcrumbs__item">
                      <div className="title-xs color-white-40">Home</div>
                    </li>
                    <li className="breadcrumbs__item">
                      <div className="title-xs color-white">Morocco Holiday &amp; Desert Moon</div>
                    </li>
                  </ul>
                  {/*
                    Judul utama halaman. Ditulis dengan div + class "h2" (tampilan ukuran
                    judul diatur CSS, bukan lewat tag <h2>). "mobile-no-br" artinya semua
                    <br /> di dalam elemen ini disembunyikan di layar HP (aturan ada di
                    app.css), supaya teks mengalir normal di layar kecil.
                  */}
                  <div className="h2 mobile-no-br line-height-100">
                    Morocco Holiday &amp; Desert Moon
                  </div>
                </div>
                {/*
                  MobileSlider berisi 4 foto. className diteruskan ke pembungkusnya.
                  preset="photos" memilih pengaturan carousel khusus foto (bisa berputar
                  terus dan ada titik penunjuk). Carousel hanya aktif di layar HP; di layar
                  yang lebih lebar keempat foto hanya ditaruh di dalam div biasa.
                */}
                <MobileSlider className="retreat-page-intro__photos" preset="photos">
                  {/*
                    <img> = gambar. Atribut yang dipakai:
                      src     : lokasi file. "/images/..." berarti file di folder public/images
                                (disajikan dari akar situs).
                      loading : "lazy" artinya browser baru mengunduh gambar saat hampir
                                terlihat di layar, supaya halaman cepat dibuka.
                      alt     : teks pengganti. Dikosongkan (alt="") karena foto ini hiasan,
                                jadi pembaca layar melewatinya.
                      className: nama class CSS untuk ukuran dan gaya foto.
                    Tag <img ... /> ditutup sendiri karena tidak punya isi. Tiga foto
                    berikutnya sama persis, hanya src-nya yang berbeda.
                  */}
                  <img
                    src="/images/morocco-photo-1.webp"
                    loading="lazy"
                    alt=""
                    className="retreat-page-intro__photo"
                  />
                  <img
                    src="/images/morocco-photo-2.webp"
                    loading="lazy"
                    alt=""
                    className="retreat-page-intro__photo"
                  />
                  <img
                    src="/images/morocco-photo-3.webp"
                    loading="lazy"
                    alt=""
                    className="retreat-page-intro__photo"
                  />
                  <img
                    src="/images/morocco-photo-4.webp"
                    loading="lazy"
                    alt=""
                    className="retreat-page-intro__photo"
                  />
                </MobileSlider>
              </div>
            </div>
          </div>
          {/*
            BAGIAN KONTEN. Dibagi dua kolom: kiri = "retreat-page-content__description"
            (semua penjelasan paket), kanan = "retreat-page-content__sidebar"
            (harga, detail singkat, menu, tombol).
          */}
          <div className="retreat-page-content">
            <div className="container">
              <div className="retreat-page-content__in">
                {/*
                  KOLOM KIRI. Isinya section-section berurutan. Tiap section dibungkus div
                  dengan class "retreat-page-content-item".
                */}
                <div className="retreat-page-content__description">
                  {/*
                    SectionNav versi HP. Prop className diteruskan ke div pembungkus menu.
                    "mobile-visible" = disembunyikan di layar biasa dan baru tampil di layar
                    HP (maks. 479px). Tag ditutup sendiri (/>) karena tidak punya isi; daftar
                    linknya diambil SectionNav sendiri dari SectionSpyProvider.
                    Ada satu SectionNav lagi di kolom kanan untuk layar lebar.
                  */}
                  <SectionNav className="retreat-page-info__nav mobile-visible" />
                  {/*
                    SECTION 1: About Retreats. Atribut id="about" harus sama dengan target
                    "about" di SECTION_LINKS. Dengan id ini SectionSpyProvider bisa menemukan
                    section lewat document.getElementById dan menggulung ke sini.
                  */}
                  <div id="about" className="retreat-page-content-item">
                    <div className="h4">About Retreats</div>
                    {/*
                      Paragraf deskripsi. <br /> = pindah baris paksa (tag tanpa isi, jadi
                      ditulis menutup sendiri). Class "color-white-60" = teks putih agak pudar.
                    */}
                    <div className="body-md-regular color-white-60">
                      Have you ever experienced the most absolute silence, so deep that it
                      penetrates your very soul? <br />
                      You have the chance to live this all-encompassing experience with us and the
                      nomads of the Sahara Desert. Practice Surya Namaskar on waking up as the sun
                      rises over the towering sand dunes, sit in silence, eyes closed, and listen to
                      the breath of the desert.
                    </div>
                  </div>
                  {/*
                    SECTION 2: What's Included In This Package (isi paket). Judul memakai
                    class "h4" (gaya judul tingkat 4 dari CSS).
                  */}
                  <div className="retreat-page-content-item">
                    <div className="h4">What's Included In This Package</div>
                    {/*
                      Daftar paket dibuat dengan grid (kisi) berisi dua kolom. "mobile-column-1"
                      membuat daftar ini jadi 1 kolom saja di layar HP.
                    */}
                    <div className="retreat-page-content-item__included mobile-column-1">
                      {/* Kolom pertama: lima butir isi paket. */}
                      <div className="retreat-page-content-item__included-column">
                        {/*
                          Satu butir daftar. Class "retreat-page-content-item__advantages-item"
                          adalah gaya dasar butir. Class kedua ("accomodation") memilih gambar ikon
                          di CSS, jadi tiap butir punya ikon yang berbeda. Teksnya ditaruh di div
                          "body-md" lalu span "body-md" (span = elemen teks sebaris). Empat butir
                          berikutnya memakai pola yang sama dengan ikon dan teks yang berbeda.
                        */}
                        <div className="retreat-page-content-item__advantages-item accomodation">
                          <div className="body-md">
                            <span className="body-md">7 nights accommodation</span>
                          </div>
                        </div>
                        <div className="retreat-page-content-item__advantages-item meals">
                          <div className="body-md">
                            <span className="body-md">3 daily delicious and nutritious meals</span>
                          </div>
                        </div>
                        <div className="retreat-page-content-item__advantages-item tea">
                          <div className="body-md">
                            <span className="body-md">
                              Water, tea, coffee served throughout the day
                            </span>
                          </div>
                        </div>
                        <div className="retreat-page-content-item__advantages-item meditation">
                          <div className="body-md">
                            <span className="body-md">Daily meditation classes</span>
                          </div>
                        </div>
                        <div className="retreat-page-content-item__advantages-item workshops">
                          <div className="body-md">
                            <span className="body-md">Specialized workshops</span>
                          </div>
                        </div>
                      </div>
                      {/*
                        Kolom kedua: lima butir isi paket lainnya, polanya sama dengan kolom
                        pertama.
                      */}
                      <div className="retreat-page-content-item__included-column">
                        <div className="retreat-page-content-item__advantages-item integration-icon">
                          <div className="body-md">
                            <span className="body-md">
                              Three integration sessions during the retreat
                            </span>
                          </div>
                        </div>
                        <div className="retreat-page-content-item__advantages-item optional">
                          <div className="body-md">
                            <span className="body-md">Optional sessions with ancestral tools</span>
                          </div>
                        </div>
                        <div className="retreat-page-content-item__advantages-item integration">
                          <div className="body-md">
                            <span className="body-md">Post retreat online integration</span>
                          </div>
                        </div>
                        <div className="retreat-page-content-item__advantages-item support">
                          <div className="body-md">
                            <span className="body-md">
                              Pre and post retreat support from our team
                            </span>
                          </div>
                        </div>
                        <div className="retreat-page-content-item__advantages-item wifi">
                          <div className="body-md">
                            <span className="body-md">Wifi connection</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                  {/*
                    SECTION 3: What Makes This Retreat Special (keunggulan retreat). Hanya
                    berisi judul dan satu paragraf teks. Di dalam paragraf ada {" "} = satu
                    spasi yang ditulis lewat JavaScript. JSX membuang spasi di ujung baris,
                    jadi tanpa {" "} spasi sebelum <br /> akan hilang.
                  */}
                  <div className="retreat-page-content-item">
                    <div className="h4">What Makes This Retreat Special</div>
                    <div className="body-md-regular color-white-60">
                      There is a peaceful silence, when the desert dispenses its coolness in the
                      evening, <br />
                      giving us the impression that we have now reached the quiet harbor and the
                      sails are <br />
                      lowered. <br />
                      There is the silence of the noontime, when under the beating sun, thoughts and{" "}
                      <br />
                      movements cease" And there is the deep silence, when at night we hold our
                      breath and <br />
                      eavesdrop.
                    </div>
                  </div>
                  {/*
                    SECTION 4: Full Program. id="full-program" cocok dengan target di
                    SECTION_LINKS. Isinya jam check-in dan check-out lalu satu paragraf.
                    Catatan: paragraf ini menyebut "15-Day Tour", padahal kotak harga di
                    kolom kanan menulis 8 hari 7 malam. Teks aslinya dibiarkan apa adanya.
                  */}
                  <div id="full-program" className="retreat-page-content-item">
                    <div className="h4">Full Program</div>
                    {/*
                      Dua kotak jam. span "color-white-40" membuat label ("Check-in: ") lebih
                      pudar daripada jamnya. Jamnya ditulis sebagai teks biasa setelah span.
                    */}
                    <div className="retreat-page-content-item__time">
                      <div className="retreat-page-content-item__time-from">
                        <span className="color-white-40">Check-in: </span>
                        6:00 PM
                      </div>
                      <div className="retreat-page-content-item__time-to">
                        <span className="color-white-40">Check-out: </span>
                        4:00 PM
                      </div>
                    </div>
                    <div className="body-md-regular color-white-60">
                      Experience the Magic of Morocco: 15-Day Tour of Cities, Culture, and <br />
                      Nature and Photography
                    </div>
                  </div>
                  {/*
                    Sample Daily Schedule (contoh jadwal harian). Ini bagian dari section
                    Full Program, bukan section baru (tidak punya id).
                  */}
                  <div className="retreat-page-content-item">
                    <div className="body-xl">Sample Daily Schedule</div>
                    {/*
                      Jadwal ditampilkan sebagai grid 3 kolom (aturan dasar di CSS). Satu kotak
                      = satu hari: "Day N" (class "body-lg") dan keterangannya (class "body-md").
                      Ada 6 kotak: Day 1, 2, 3, 4-5, 6, dan 7. Sebagian keterangan memakai
                      <br /> (pindah baris).
                    */}
                    <div className="retreat-page-content-item-calendar">
                      <div className="retreat-page-content-item-calendar__item">
                        <div className="body-lg">Day 1</div>
                        <div className="body-md color-white-40">
                          Reception at Marrakech <br />
                          airport.
                        </div>
                      </div>
                      <div className="retreat-page-content-item-calendar__item">
                        <div className="body-lg">Day 2</div>
                        <div className="body-md color-white-40">
                          Morning departure from Marrakech for M'hamid.
                        </div>
                      </div>
                      <div className="retreat-page-content-item-calendar__item">
                        <div className="body-lg">Day 3</div>
                        <div className="body-md color-white-40">
                          Departure from the fixed bivouac with the nomadic team.
                        </div>
                      </div>
                      <div className="retreat-page-content-item-calendar__item">
                        <div className="body-lg">Day 4-5</div>
                        <div className="body-md color-white-40">
                          Today our destination will be Zmila. On the way to the magnificent howling
                          dunes of Erg Zahar!
                        </div>
                      </div>
                      <div className="retreat-page-content-item-calendar__item">
                        <div className="body-lg">Day 6</div>
                        <div className="body-md color-white-40">
                          We wake up as the sun rises and leave the Erg Zahar to <br />
                          head towards the Erg Ait <br />
                          Outnir.
                        </div>
                      </div>
                      <div className="retreat-page-content-item-calendar__item">
                        <div className="body-lg">Day 7</div>
                        <div className="body-md color-white-40">
                          Return through the landscapes of the Draa Valley to reach the M'hamid
                          civilization.
                        </div>
                      </div>
                    </div>
                    {/*
                      Paragraf di bawah grid jadwal: cerita singkat tentang kegiatan di gurun
                      (menginap di kemah, latihan yoga dan meditasi, berjalan di gurun bersama kamel).
                    */}
                    <div className="body-md-regular color-white-60">
                      We will spend the first night here in a permanent camp run by nomads. <br />
                      Each morning we will do an Asana, Pranayama, and Meditation practice. <br />
                      We will then walk into the desert following the pace dictated by the camels'
                      gait. <br />
                      The nomads will take care of us, cook our meals, and carry our luggage on the
                      camels. <br />
                      There will be many opportunities to practice silence and meditation. <br />
                      The Sahara is a place of peace and transformation
                    </div>
                  </div>
                  {/*
                    SECTION 5: Food. id="food" cocok dengan target di SECTION_LINKS. Isinya
                    satu paragraf, dua daftar (makanan yang disediakan dan diet yang dilayani),
                    lalu empat foto.
                  */}
                  <div id="food" className="retreat-page-content-item">
                    <div className="body-xl">Food</div>
                    <div className="body-md-regular color-white-60">
                      Food will be vegetarian and vegan options cooked by the nomads. <br />
                      All daily meals are included in the package. It is amazing how our friends the
                      Nomads <br />
                      are able to cook such delicious meals in the middle of the desert. They are
                      even able to <br />
                      bake the bread in the hot sand, they are amazing and everything taste so
                      delicious.
                    </div>
                    {/*
                      Grid dua kolom lagi. Berbeda dengan "mobile-column-1", class
                      "mobile-column-2" membuat daftar ini tetap 2 kolom di layar HP. Aturannya
                      ada di app.css: class ini juga menggambar garis tipis tegak di tengah,
                      di antara kedua kolom.
                    */}
                    <div className="retreat-page-content-item__included mobile-column-2">
                      {/*
                        Kolom "Meals Provided". Class "checkmark" pada butir memasang ikon centang
                        dari CSS (berbeda dengan ikon di section "What's Included").
                      */}
                      <div className="retreat-page-content-item__included-column">
                        <div className="body-lg">Meals Provided</div>
                        <div className="retreat-page-content-item__advantages-item checkmark">
                          <div className="body-md">
                            <span className="body-md">Breakfast</span>
                          </div>
                        </div>
                        <div className="retreat-page-content-item__advantages-item checkmark">
                          <div className="body-md">
                            <span className="body-md">Lunch</span>
                          </div>
                        </div>
                        <div className="retreat-page-content-item__advantages-item checkmark">
                          <div className="body-md">
                            <span className="body-md">Dinner</span>
                          </div>
                        </div>
                        <div className="retreat-page-content-item__advantages-item checkmark">
                          <div className="body-md">
                            <span className="body-md">Snacks</span>
                          </div>
                        </div>
                      </div>
                      {/*
                        Kolom "Diets Catered" (diet yang dilayani), polanya sama dengan kolom
                        sebelumnya.
                      */}
                      <div className="retreat-page-content-item__included-column">
                        <div className="body-lg">Diets Catered</div>
                        <div className="retreat-page-content-item__advantages-item checkmark">
                          <div className="body-md">
                            <span className="body-md">Vegan</span>
                          </div>
                        </div>
                        <div className="retreat-page-content-item__advantages-item checkmark">
                          <div className="body-md">
                            <span className="body-md">Vegetarian</span>
                          </div>
                        </div>
                      </div>
                    </div>
                    {/*
                      Empat foto makanan, berjajar dalam grid 4 kolom. Class "margin-top-40"
                      memberi jarak atas, "mobile-margin-top-16" mengubah jaraknya di layar HP.
                      Atribut <img> sama seperti foto di bagian intro (src, loading="lazy",
                      alt kosong karena hiasan, className).
                    */}
                    <div className="retreat-page-content-item__photos margin-top-40 mobile-margin-top-16">
                      <img
                        src="/images/photo-1-6.webp"
                        loading="lazy"
                        alt=""
                        className="retreat-page-content-item__photo"
                      />
                      <img
                        src="/images/photo-2-5.webp"
                        loading="lazy"
                        alt=""
                        className="retreat-page-content-item__photo"
                      />
                      <img
                        src="/images/photo-3-5.webp"
                        loading="lazy"
                        alt=""
                        className="retreat-page-content-item__photo"
                      />
                      <img
                        src="/images/photo-4-5.webp"
                        loading="lazy"
                        alt=""
                        className="retreat-page-content-item__photo"
                      />
                    </div>
                  </div>
                  {/*
                    SECTION 6: Team. id="team" cocok dengan target di SECTION_LINKS. Isinya
                    satu orang pemandu: nama, jabatan, bio singkat, dan fotonya.
                  */}
                  <div id="team" className="retreat-page-content-item">
                    <div className="body-xl">Team</div>
                    {/*
                      Tata letak tim dibagi dua kolom: kiri teks (nama, jabatan, bio) dan kanan
                      foto. "padding-left-0" menghapus jarak kiri pada kolom teks.
                    */}
                    <div className="retreat-page-team">
                      {/* Kolom kiri: kepala (nama dan jabatan) lalu badan (bio). */}
                      <div className="retreat-page-team__column padding-left-0">
                        <div className="retreat-page-team__head">
                          <div className="body-lg">Alex Axinte</div>
                          <div className="body-sm">Facilitator</div>
                        </div>
                        <div className="retreat-page-team__body">
                          {/*
                            Isi bio. Dua <br /> berurutan dipakai untuk membuat satu baris kosong
                            di antara dua paragraf.
                          */}
                          <div className="body-md-regular color-white-60">
                            My journey into the world of inner transformation began eight years ago,
                            when life invited me to radically shift paths.
                            <br />
                            <br />
                            After my divorce, I found myself raising my one-year-old daughter on my
                            own — a moment that became both a challenge and a deep calling. I knew
                            that in order to show up fully for her, I had to change myself first.
                          </div>
                        </div>
                      </div>
                      {/* Kolom kanan: foto pemandu. */}
                      <div className="retreat-page-team__column">
                        <div className="retreat-page-team__visual">
                          <img
                            src="/images/photo-2.webp"
                            loading="lazy"
                            alt=""
                            className="retreat-page-team__photo"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                  {/*
                    SECTION 7: Location. id="location" cocok dengan target di SECTION_LINKS.
                    Isinya nama tempat, satu paragraf, dan foto lebar penuh.
                  */}
                  <div id="location" className="retreat-page-content-item">
                    <div className="h4">Where we’ll meet</div>
                    {/* Kotak nama lokasi. */}
                    <div className="retreat-page-location">
                      <div className="body-md-regular">Marrakesh, Marrakesh-Safi, Morocco</div>
                    </div>
                    {/*
                      "width-625" membatasi lebar paragraf (sekitar 39 rem) supaya baris teks
                      tidak terlalu panjang; max-width 100% menjaganya tetap muat di layar kecil.
                    */}
                    <div className="width-625">
                      <div className="body-md-regular color-white-60">
                        We will spend thefirst and last night in the beautiful city of Marrakech,
                        with its famous medina. The other nights we will be on journeys accompanied
                        by nomads from the Sahara desert. Each night they will set up camp and we
                        will sleep in traditional <br />
                        Berber tents made of camel hair, which are large and comfortable.
                      </div>
                    </div>
                    {/*
                      Foto lokasi. "img-fw" membuat lebarnya 100% dari wadah. "mobile-square"
                      mengubah bentuk foto di layar HP menjadi hampir persegi (dipotong dengan
                      object-fit: cover).
                    */}
                    <img
                      src="/images/morocco-location-photo.webp"
                      loading="lazy"
                      alt=""
                      className="img-fw mobile-square"
                    />
                  </div>
                  {/*
                    SECTION 8: What's Not Included (yang tidak termasuk paket). Tidak punya
                    id, jadi tidak ada di menu.
                  */}
                  <div className="retreat-page-content-item">
                    {/*
                      Judul dengan kata yang diwarnai. span "color-orange" membuat tulisan "Not
                      Included" berwarna aksen (oranye), sementara teks lain di judul tetap
                      putih. Class "mobile-font-size-22" mengatur ukuran huruf khusus di HP.
                    */}
                    <div className="body-xl mobile-font-size-22">
                      What's <span className="color-orange">Not Included</span> In This Package
                    </div>
                    {/*
                      Grid dua kolom berisi enam butir, 3 di kolom kiri dan 3 di kolom kanan.
                      Class "decline" pada butir memasang ikon silang dari CSS.
                    */}
                    <div className="retreat-page-content-item__included mobile-column-1">
                      <div className="retreat-page-content-item__included-column">
                        <div className="retreat-page-content-item__advantages-item decline">
                          <div className="body-md">
                            <span className="body-md">Airport transfers</span>
                          </div>
                        </div>
                        <div className="retreat-page-content-item__advantages-item decline">
                          <div className="body-md">
                            <span className="body-md">Flights costs</span>
                          </div>
                        </div>
                        <div className="retreat-page-content-item__advantages-item decline">
                          <div className="body-md">
                            <span className="body-md">Travel insurance</span>
                          </div>
                        </div>
                      </div>
                      <div className="retreat-page-content-item__included-column">
                        <div className="retreat-page-content-item__advantages-item decline">
                          <div className="body-md">
                            <span className="body-md">Visa fee</span>
                          </div>
                        </div>
                        <div className="retreat-page-content-item__advantages-item decline">
                          <div className="body-md">
                            <span className="body-md">Additional treatments</span>
                          </div>
                        </div>
                        <div className="retreat-page-content-item__advantages-item decline">
                          <div className="body-md">
                            <span className="body-md">Additional activities not included</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                {/*
                  KOLOM KANAN (sidebar). Berisi kartu info: harga, detail singkat, menu
                  section, dan tombol. Kartu ini ("retreat-page-info") di layar lebar
                  dibuat menempel (pin) di layar saat halaman digulung; itu diatur oleh
                  animations/sections/pages.js, bukan oleh file ini.
                */}
                <div className="retreat-page-content__sidebar">
                  {/* Kartu info retreat. */}
                  <div className="retreat-page-info">
                    <div className="retreat-page-info__head">
                      {/*
                        Harga. Kata "from" diberi warna pudar (color-white-40), angkanya memakai
                        class "h4". Harga ditulis langsung sebagai teks di file ini; angka yang
                        sama juga ada terpisah di data/retreats.js untuk kartu di halaman lain,
                        jadi kalau harga berubah, kedua tempat harus diubah.
                      */}
                      <div className="retreat-page-info__headline">
                        <div className="body-xl color-white-40 mobile-font-size-22">from</div>
                        <div className="h4">$3,829</div>
                      </div>
                    </div>
                    {/*
                      Tiga detail singkat: lokasi, waktu, dan jumlah peserta. Class kedua
                      ("location", "calendar", "users") memasang ikon yang sesuai lewat CSS.
                      Catatan: tulisan "12 guests" di sini berbeda dari data/retreats.js (di
                      sana "6 guests"); kode aslinya dibiarkan.
                    */}
                    <div className="retreat-page-info__details">
                      <div className="retreat-page-info-detail location">
                        <div className="body-sm">Marrakesh, Marrakesh-Safi, Morocco</div>
                      </div>
                      <div className="retreat-page-info-detail calendar">
                        {/*
                          Teks tanggal. {" "} = menyisipkan satu spasi lewat JavaScript. Ini perlu
                          karena JSX membuang spasi di ujung baris; tanpa {" "} tulisan "2026" dan
                          "(8 days, 7 nights)" akan menempel.
                        */}
                        <div className="body-sm">
                          April 12 - 20, 2026{" "}
                          <span className="color-white-60">(8 days, 7 nights)</span>
                        </div>
                      </div>
                      <div className="retreat-page-info-detail users">
                        <div className="body-sm">12 guests</div>
                      </div>
                    </div>
                    {/*
                      Garis pemisah. Elemen kosong ditutup sendiri (/>); garisnya digambar oleh
                      CSS (tinggi 1px). "mobile-hidden" = disembunyikan di layar HP.
                    */}
                    <div className="retreat-page-info__divider mobile-hidden" />
                    {/*
                      Tombol untuk layar HP saja ("mobile-visible"). Tombol ini sengaja ada
                      dua kali dalam kartu (satu untuk HP di sini, satu untuk layar lebar di
                      bawah), dan CSS yang menentukan salah satunya tampil.
                    */}
                    <div className="retreat-page-info__button mobile-visible">
                      {/*
                        Button dengan props:
                          kind="primary"             : gaya tombol utama (class btn-primary).
                          variant="full-width-mobile": varian dari Webflow, lebar penuh di HP.
                          to="/contacts"             : tujuan link. Karena memakai "to", Button
                                                       memakai AppLink (komponen link react-router)
                                                       sehingga pindah halaman tanpa memuat
                                                       ulang seluruh situs.
                        Tulisan "Get in touch" di antara tag pembuka dan penutup adalah children,
                        yaitu isi yang dibungkus Button.
                      */}
                      <Button kind="primary" variant="full-width-mobile" to="/contacts">
                        Get in touch
                      </Button>
                    </div>
                    {/*
                      SectionNav versi layar lebar (bagian dari sidebar). "mobile-hidden" =
                      disembunyikan di layar HP, karena di HP yang tampil versi bar di atas konten.
                    */}
                    <SectionNav className="retreat-page-info__nav mobile-hidden" />
                    {/*
                      Tombol "Get in touch" untuk layar lebar ("mobile-hidden" = tidak tampil
                      di HP). Tidak memakai prop variant, jadi tanpa varian Webflow tambahan.
                    */}
                    <div className="retreat-page-info__button mobile-hidden">
                      <Button kind="primary" to="/contacts">
                        Get in touch
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          {/*
            FeaturedSection = kartu-kartu retreat lain di bagian bawah halaman.
              seeAll: prop tanpa nilai. Di JSX, menulis nama prop saja berarti
                seeAll={true}. Efeknya FeaturedSection menampilkan tombol "See all"
                yang menuju bagian #retreats di halaman utama.
              title="You may also like": judul bagian ini (teks biasa).
              retreats={["portugal", "bali"]}: array berisi slug (nama pendek)
                retreat. FeaturedSection mengubah tiap slug menjadi data lengkap lewat
                getRetreat di data/retreats.js, lalu menampilkannya sebagai satu
                RetreatCard. Kalau slug tidak ada di data, akan muncul error.
          */}
          <FeaturedSection seeAll title="You may also like" retreats={["portugal", "bali"]} />
        </div>
      </SectionSpyProvider>
    </>
  );
}
