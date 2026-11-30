// ====================================================================
// FILE: TuscanyPage.jsx
// UNTUK APA : Halaman detail satu paket retreat: "4 Day Custom Relax Yoga & Outdoor Retreat in
//             Tuscany, Italy". Isinya judul, foto, penjelasan paket, apa saja yang termasuk,
//             jadwal harian, makanan, tim, lokasi, dan kotak harga di samping.
// DIPAKAI DI : web/src/router.jsx. Di sana halaman ini didaftarkan untuk alamat /retreat dan
//              dimuat secara "lazy" (kodenya baru diunduh browser saat pengunjung membuka alamat
//              itu). Hasilnya ditampilkan di dalam RootLayout (komponen yang memasang Header dan
//              Footer), pada tempat <Outlet />.
// ALUR SINGKAT :
//   1. import: mengambil komponen yang dipakai (kartu retreat, menu bagian, tombol, slider
//      foto).
//   2. SECTION_LINKS: daftar menu "lompat ke bagian" (About Retreats, Full Program, dst).
//   3. Fungsi TuscanyPage mengembalikan JSX, yaitu seluruh tampilan halaman. Semuanya dibungkus
//      SectionSpyProvider supaya menu bagian tahu bagian mana yang sedang dibaca.
//   4. Urutan tampilan dari atas ke bawah: intro (breadcrumb, judul, foto), lalu isi (kolom
//      kiri: deskripsi, kolom kanan: kotak harga), lalu "You may also like" (kartu retreat
//      lain).
// CATATAN : Kerangka halaman ini sama dengan PortugalPage dan RomaniaPage; yang berbeda hanya
//           teks, foto, harga, dan retreat yang disarankan di bawah. Animasi masuk dan efek
//           menempel (sticky) untuk halaman ini tidak ditulis di sini, tetapi di
//           animations/sections/pages.js (fungsi animateRetreatPage). Perhatikan: halaman
//           Tuscany memakai alamat /retreat, sesuai nama file asli Webflow (retreat.html).
// ====================================================================
/**
 * Route: /retreat
 */

// import = mengambil sesuatu dari file lain supaya bisa dipakai di file ini. Bentuk import Nama
// from "lokasi" mengambil isi utama (default export) file itu dan memberinya nama Nama. Lokasi
// yang diawali ../ artinya naik satu folder dari folder pages.
// Komponen = potongan tampilan yang bisa dipakai berkali-kali, seperti cetakan kue: dibuat
// sekali, lalu dipakai di banyak tempat.
// FeaturedSection = bagian berisi deretan kartu retreat. Di halaman ini dipakai paling bawah
// untuk "You may also like".
import FeaturedSection from "../components/retreats/FeaturedSection";
// SectionNav = menu navigasi di dalam halaman (About Retreats, Full Program, dst). Tiap menu
// adalah link ke satu bagian; kalau diklik, halaman digulung mulus ke bagian itu, dan menu
// bagian yang sedang dibaca diberi tanda aktif.
import SectionNav from "../components/section-nav/SectionNav";
// SectionSpyProvider = "pengintai bagian". Ia memantau scroll untuk tahu bagian mana yang sedang
// dibaca, lalu membagikan datanya (daftar menu, bagian aktif, dan fungsi untuk menggulung ke
// bagian) ke semua SectionNav yang ada di dalamnya.
import SectionSpyProvider from "../components/section-nav/SectionSpyProvider";
// Button = tombol standar situs (ada ikon bintangnya). Kalau diberi prop to, tombol ini menjadi
// link ke halaman lain di dalam situs.
import Button from "../components/ui/Button";
// MobileSlider = pembungkus foto. Di HP (lebar layar sampai 479px) isinya dijadikan carousel
// yang bisa digeser; di layar yang lebih lebar ia hanya kotak biasa.
import MobileSlider from "../components/ui/MobileSlider";

// const = membuat variabel yang tidak boleh diisi ulang.
// SECTION_LINKS = array (daftar, ditulis dengan [ ]) berisi object (sekumpulan data bernama,
// ditulis dengan { }). Tiap object punya dua isian:
//   target = id bagian di halaman yang dituju (cocok dengan id="about", id="full-program", dan
//     seterusnya di JSX bawah).
//   label = tulisan yang tampil di menu.
// Daftar ini ditaruh di luar fungsi komponen supaya hanya dibuat sekali. SectionSpyProvider
// memakainya sebagai dependensi useEffect; kalau array-nya dibuat baru setiap render, efek itu
// akan terus dijalankan ulang.
const SECTION_LINKS = [
  // Menu 1: tulisan "About Retreats", menggulung ke elemen ber-id "about".
  { target: "about", label: "About Retreats" },
  // Menu 2: tulisan "Full Program", menggulung ke elemen ber-id "full-program".
  { target: "full-program", label: "Full Program" },
  // Menu 3: tulisan "Food", menggulung ke elemen ber-id "food".
  { target: "food", label: "Food" },
  // Menu 4: tulisan "Team", menggulung ke elemen ber-id "team".
  { target: "team", label: "Team" },
  // Menu 5: tulisan "Location", menggulung ke elemen ber-id "location".
  { target: "location", label: "Location" },
];

// export default = "inilah yang diekspor utama dari file ini". router.jsx mengambilnya lewat
// import() lalu memakainya sebagai komponen halaman /retreat.
// function TuscanyPage() = komponen React: fungsi biasa yang namanya diawali huruf besar dan
// mengembalikan JSX (tampilan). Tanda kurung kosong berarti tidak ada props; halaman ini tidak
// menerima data dari luar karena semua isinya sudah tertulis langsung di sini.
export default function TuscanyPage() {
  // return = hasil dari fungsi, yaitu tampilan yang akan digambar React. Tanda kurung ( )
  // membungkus JSX yang ditulis di banyak baris.
  // JSX = cara menulis tampilan yang mirip HTML di dalam JavaScript. Bedanya dengan HTML:
  // atribut class ditulis className, semua tag harus ditutup (misalnya <br /> dan <img ... />),
  // dan nilai JavaScript disisipkan dengan kurung kurawal { }.
  return (
    <>
      {/*
        <> ... </> (tag kosong di baris atas) = Fragment, pembungkus yang tidak terlihat. JSX
        hanya boleh punya satu elemen paling luar. Di sini ada dua saudara (<title> dan
        SectionSpyProvider), jadi keduanya dibungkus Fragment yang tidak menambah elemen apa pun
        ke HTML.
        <title> = judul tab browser. Di React 19, tag <title> yang ditulis di dalam komponen
        otomatis dipindahkan ke <head> dokumen, jadi tab browser menampilkan teks ini
        ("Retreat") selama halaman ini terbuka.
      */}
      <title>Retreat</title>
      {/*
        SectionSpyProvider = pembungkus yang menyediakan data "bagian mana yang sedang dibaca"
        untuk semua SectionNav di dalamnya. Caranya lewat React context, yaitu cara membagikan
        data ke komponen-komponen di bawahnya tanpa mengopernya satu per satu.
        links={SECTION_LINKS} = prop. Prop itu seperti argumen fungsi, tetapi ditulis sebagai
        atribut tag. Tanda { } artinya "isinya nilai JavaScript", di sini konstanta
        SECTION_LINKS di atas.
        Semua yang ada di antara tag pembuka dan tag penutupnya (disebut children) berada di
        bawah penyedia data ini.
      */}
      <SectionSpyProvider links={SECTION_LINKS}>
        {/*
          div = kotak pembungkus umum (tidak punya arti khusus).
          className = nama kelas CSS untuk memberi gaya. Di HTML biasa namanya class, tetapi
          class adalah kata khusus di JavaScript, jadi JSX memakai className. Beberapa kelas
          ditulis dipisah spasi. Aturan gayanya ada di styles/webflow-shared.css dan
          styles/app.css.
          page-padding = memberi jarak kosong di atas (4.5rem) supaya isi halaman tidak tertutup
          header yang menempel di atas layar.
        */}
        <div className="page-padding">
          {/*
            BAGIAN INTRO (paling atas halaman): breadcrumb, judul besar, dan empat foto.
            Pola penamaan kelas di sini: blok__bagian. Contoh retreat-page-intro__head artinya
            "bagian head milik blok retreat-page-intro".
            padding-global = jarak kosong atas dan bawah (5rem).
          */}
          <div className="retreat-page-intro padding-global">
            {/*
              container = pembatas lebar isi; memberi jarak kiri dan kanan (2.5rem di layar
              lebar, 1.25rem di HP) supaya isi tidak menempel ke tepi layar.
            */}
            <div className="container">
              {/*
                retreat-page-intro__in = menyusun isi intro ke bawah (display: flex dengan
                flex-flow: column) dengan jarak antar bagian 3rem.
              */}
              <div className="retreat-page-intro__in">
                {/*
                  retreat-page-intro__head = pembungkus breadcrumb dan judul besar; isinya juga
                  tersusun ke bawah.
                */}
                <div className="retreat-page-intro__head">
                  {/*
                    ul = daftar tak berurut, li = satu butir daftar. role="list" = atribut
                    aksesibilitas yang menegaskan kepada pembaca layar (screen reader) bahwa ini
                    sebuah daftar.
                    breadcrumbs = jejak navigasi "Home > judul halaman". CSS-nya menyusun
                    butir-butirnya mendatar tanpa titik peluru. Catatan: kata "Home" di sini
                    hanya teks biasa, bukan link.
                  */}
                  <ul role="list" className="breadcrumbs">
                    {/*
                      Butir pertama: tulisan "Home". title-xs = teks kecil (0.75rem).
                      color-white-40 = warna putih redup (variabel CSS --white-40).
                    */}
                    <li className="breadcrumbs__item">
                      <div className="title-xs color-white-40">Home</div>
                    </li>
                    {/*
                      Butir kedua: judul halaman ini dengan warna putih penuh (color-white).
                      Hal-hal khusus di teks JSX ini:
                        &amp; = karakter & (ampersand). Tanda & punya arti khusus di HTML/JSX,
                          jadi ditulis lewat kode &amp;.
                        {" "} = satu spasi yang ditulis lewat JavaScript. JSX membuang spasi di
                          ujung baris, jadi spasi sebelum <span> perlu ditulis sebagai {" "}.
                        span dengan kelas mobile-hidden = bagian "Retreat in Tuscany, Italy"
                          disembunyikan di HP (display: none pada lebar sampai 479px), sehingga
                          breadcrumb di HP lebih pendek.
                    */}
                    <li className="breadcrumbs__item">
                      <div className="title-xs color-white">
                        4 Day Custom Relax Yoga &amp; Outdoor{" "}
                        <span className="mobile-hidden">Retreat in Tuscany, Italy</span>
                      </div>
                    </li>
                  </ul>
                  {/*
                    Judul besar halaman. h2 = kelas ukuran huruf besar (3.75rem, tebal); ini
                    <div> biasa, bukan tag <h2>. line-height-100 = di HP jarak antarbaris
                    dirapatkan menjadi 100% (normalnya 110%).
                    <br /> = pindah baris (break); tag ini tidak punya isi sehingga ditutup
                    sendiri dengan />. mobile-no-br = di HP semua <br /> di dalam elemen ini
                    disembunyikan (aturannya di app.css), jadi judul mengalir menjadi satu
                    paragraf.
                  */}
                  <div className="h2 mobile-no-br line-height-100">
                    4 Day Custom Relax Yoga &amp; Outdoor <br />
                    Retreat in Tuscany, Italy
                  </div>
                </div>
                {/*
                  MobileSlider = lihat import di atas: di HP isinya jadi carousel yang bisa
                  digeser, di layar lebar jadi kotak biasa.
                  className="retreat-page-intro__photos" = prop berisi nama kelas CSS;
                  MobileSlider meneruskannya ke elemen pembungkusnya.
                  preset="photos" = pilihan pengaturan carousel. "photos" artinya berputar tanpa
                  ujung (infinite) dan ada titik penanda halaman (dots); daftar presetnya ada di
                  MobileSlider.jsx.
                  Empat <img> di bawah ini adalah foto-foto yang digeser itu. <img> = tag
                  gambar; tag ini tidak punya isi sehingga ditutup sendiri dengan />.
                  Atributnya:
                    src = alamat file gambar. Awalan "/" berarti dari folder public/ (di sini
                      public/images/).
                    loading="lazy" = browser baru mengunduh gambar saat hampir terlihat di
                      layar, supaya halaman lebih cepat dibuka.
                    alt="" = teks pengganti gambar. Dikosongkan artinya gambar dianggap hiasan,
                      jadi pembaca layar melewatinya.
                    className = kelas CSS (retreat-page-intro__photo) untuk mengatur ukuran dan
                      bentuk foto.
                  Keempat foto polanya sama; yang beda hanya src.
                */}
                <MobileSlider className="retreat-page-intro__photos" preset="photos">
                  <img
                    src="/images/retreat-photo-1.webp"
                    loading="lazy"
                    alt=""
                    className="retreat-page-intro__photo"
                  />
                  <img
                    src="/images/retreat-photo-2.webp"
                    loading="lazy"
                    alt=""
                    className="retreat-page-intro__photo"
                  />
                  <img
                    src="/images/retreat-photo-3.webp"
                    loading="lazy"
                    alt=""
                    className="retreat-page-intro__photo"
                  />
                  <img
                    src="/images/retreat-photo-4.webp"
                    loading="lazy"
                    alt=""
                    className="retreat-page-intro__photo"
                  />
                </MobileSlider>
              </div>
            </div>
          </div>
          {/* BAGIAN ISI (di bawah intro). retreat-page-content hanya pembungkus bagian ini. */}
          <div className="retreat-page-content">
            {/*
              container = pembatas lebar isi; memberi jarak kiri dan kanan (2.5rem di layar
              lebar, 1.25rem di HP) supaya isi tidak menempel ke tepi layar.
            */}
            <div className="container">
              {/*
                retreat-page-content__in = baris yang membagi isi menjadi dua kolom berdampingan
                (display: flex): kolom kiri berisi penjelasan retreat, kolom kanan berisi kotak
                info harga.
              */}
              <div className="retreat-page-content__in">
                {/*
                  retreat-page-content__description = KOLOM KIRI. Isinya blok-blok penjelasan
                  yang tersusun ke bawah dengan jarak 4rem, dan memakai sisa lebar yang ada
                  (flex: 1).
                */}
                <div className="retreat-page-content__description">
                  {/*
                    SectionNav = menu bagian (lihat import di atas). Ini salinan pertama: kelas
                    mobile-visible membuatnya hanya tampil di HP (lebar sampai 479px), tepat di
                    atas isi, dan di HP menu ini menempel di atas saat halaman digulir. Salinan
                    kedua untuk layar lebar ada di kolom kanan (kelas mobile-hidden). Keduanya
                    membaca data yang sama dari SectionSpyProvider, jadi bagian yang aktif
                    selalu sama.
                    className di sini adalah prop; SectionNav meneruskannya ke elemen pembungkus
                    menunya. Komponen ini tidak punya isi, jadi ditulis sebagai tag yang menutup
                    dirinya sendiri: <SectionNav ... />.
                  */}
                  <SectionNav className="retreat-page-info__nav mobile-visible" />
                  {/*
                    BAGIAN "About Retreats". id="about" = penanda unik elemen ini; nilainya sama
                    dengan target pertama di SECTION_LINKS. Saat menu "About Retreats" diklik,
                    SectionSpyProvider mencari elemen ini lewat document.getElementById lalu
                    menggulung ke sini.
                    retreat-page-content-item = satu blok isi di kolom kiri (tersusun ke bawah,
                    jarak antar isi 1.5rem).
                  */}
                  <div id="about" className="retreat-page-content-item">
                    {/*
                      h4 = kelas ukuran huruf untuk judul bagian (1.75rem, tebal). Ini <div>
                      biasa yang diberi kelas h4, bukan tag <h4>.
                    */}
                    <div className="h4">About Retreats</div>
                    {/*
                      body-md-regular = ukuran dan tebal huruf untuk paragraf isi.
                      color-white-60 = warna putih agak redup (60%) supaya tidak seterang judul.
                      Paragraf penjelasan berisi teks statis dengan beberapa <br /> (pindah
                      baris).
                    */}
                    <div className="body-md-regular color-white-60">
                      In the wonderful Maremma, enjoy a revitalizing relaxing journey together with
                      Paula and Erico. In a quiet environment in the middle of the countryside, this
                      is a customized private or small group yoga retreat with optional guided
                      outdoor or cultural activities. <br />
                      <br />
                      Paula will prepare a specific yoga and food program tailored to your needs.
                      She is an expert guide who accompanies you from your starting point to
                      achieving your goals.
                      <br />
                      Maremma is rich in culture and different natural environments. Ideal for those
                      seeking tranquility, nature, culture, and good healthy food. <br />
                      This retreat is suitable for all levels and ages and you can choose your own
                      arrival date.
                    </div>
                  </div>
                  {/*
                    BLOK "What's Included In This Package" (apa saja yang termasuk dalam paket).
                    Tidak punya id karena tidak ada di menu bagian.
                  */}
                  <div className="retreat-page-content-item">
                    <div className="h4">What's Included In This Package</div>
                    {/*
                      retreat-page-content-item__included = grid dua kolom (kolom kiri dan kolom
                      kanan) dengan garis tipis di atasnya. mobile-column-1 = di HP berubah
                      menjadi satu kolom.
                    */}
                    <div className="retreat-page-content-item__included mobile-column-1">
                      {/*
                        retreat-page-content-item__included-column = satu kolom daftar. Kolom
                        kiri berisi lima butir.
                      */}
                      <div className="retreat-page-content-item__included-column">
                        {/*
                          Satu butir yang termasuk dalam paket. Strukturnya selalu sama: div
                          luar (retreat-page-content-item__advantages-item) berisi div body-md
                          yang berisi span body-md dengan teksnya. Kelas tambahan di akhir
                          (accomodation, meals, tea, meditation, workshops) menentukan ikon
                          kecil di sebelah kiri lewat CSS (background-image), jadi ikonnya tidak
                          ada di JSX melainkan di CSS.
                          Butir-butir berikutnya memakai pola yang sama; hanya kelas ikon dan
                          teksnya yang berbeda.
                        */}
                        <div className="retreat-page-content-item__advantages-item accomodation">
                          <div className="body-md">
                            <span className="body-md">3 Nights Accommodation</span>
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
                        Kolom kanan: lima butir lagi dengan pola yang sama. Kelas ikonnya:
                        integration-icon, optional, integration, support, wifi.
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
                  {/* BLOK "What Makes This Retreat Special": judul h4 dan satu paragraf teks. */}
                  <div className="retreat-page-content-item">
                    <div className="h4">What Makes This Retreat Special</div>
                    {/* Paragraf teks statis. */}
                    <div className="body-md-regular color-white-60">
                      Is not just a retreat or yoga holiday is more than that, you will be part of
                      the family. <br />
                      The most important thing for me is to arrive deep into the person, what it
                      looks like with <br />
                      the yoga practice, and the experience in this beautiful land.
                    </div>
                  </div>
                  {/*
                    BAGIAN "Full Program". id="full-program" = target menu kedua di
                    SECTION_LINKS.
                  */}
                  <div id="full-program" className="retreat-page-content-item">
                    <div className="h4">Full Program</div>
                    {/*
                      retreat-page-content-item__time = dua info jam yang berdampingan (display:
                      flex): check-in dan check-out. Ikon kecil di kiri masing-masing
                      ditambahkan oleh CSS.
                    */}
                    <div className="retreat-page-content-item__time">
                      {/*
                        Info check-in. span dengan kelas color-white-40 = label "Check-in:"
                        berwarna redup; jamnya (6:00 PM) ditulis di luar span sehingga berwarna
                        normal. Info check-out di bawahnya (time-to) polanya sama.
                      */}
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
                      You can come any time of the year. From May to mid-October you can enjoy the
                      sun the <br />
                      sea and the natural environment between meditation walks and excursions.
                    </div>
                  </div>
                  {/*
                    BLOK "Sample Daily Schedule" (contoh jadwal harian). body-xl = ukuran huruf
                    judul kecil (1.375rem).
                  */}
                  <div className="retreat-page-content-item">
                    <div className="body-xl">Sample Daily Schedule</div>
                    {/*
                      retreat-page-content-item-calendar = grid tiga kolom; tiap sel adalah satu
                      jadwal (jam dan kegiatan).
                    */}
                    <div className="retreat-page-content-item-calendar">
                      {/*
                        Satu sel jadwal: body-lg = jam (huruf lebih besar), body-md
                        color-white-40 = nama kegiatan (warna redup). Sel-sel berikutnya memakai
                        pola yang sama.
                      */}
                      <div className="retreat-page-content-item-calendar__item">
                        <div className="body-lg">09:00</div>
                        <div className="body-md color-white-40">
                          Breakfast for those not participating
                        </div>
                      </div>
                      <div className="retreat-page-content-item-calendar__item">
                        <div className="body-lg">12:00</div>
                        <div className="body-md color-white-40">Group integration session</div>
                      </div>
                      <div className="retreat-page-content-item-calendar__item">
                        <div className="body-lg">14:00</div>
                        <div className="body-md color-white-40">Lunch for non-participants</div>
                      </div>
                      <div className="retreat-page-content-item-calendar__item">
                        <div className="body-lg">18:30</div>
                        <div className="body-md color-white-40">Afternoon snack</div>
                      </div>
                      <div className="retreat-page-content-item-calendar__item">
                        <div className="body-lg">20:00</div>
                        <div className="body-md color-white-40">Group preparation session</div>
                      </div>
                      <div className="retreat-page-content-item-calendar__item">
                        <div className="body-lg">22:00</div>
                        <div className="body-md color-white-40">Nighttime ayahuasca ceremony</div>
                      </div>
                    </div>
                    {/*
                      Paragraf tambahan di bawah jadwal harian (teks statis dengan beberapa <br
                      /> dan {" "}).
                    */}
                    <div className="body-md-regular color-white-60">
                      You can come any time of the year. From May to mid-October you can enjoy the
                      sun the <br />
                      sea and the natural environment between meditation walks and excursions.{" "}
                      <br />
                      <br />
                      The rest of the year you will go to visit Ancient Medieval Villages in the
                      heart of the <br />
                      Maremma between history and nature. You can enjoy the calm and clean air
                      hiking, <br />
                      walking among the olive trees, and having thermal baths.
                    </div>
                  </div>
                  {/* BAGIAN "Food". id="food" = target menu ketiga di SECTION_LINKS. */}
                  <div id="food" className="retreat-page-content-item">
                    <div className="body-xl">Food</div>
                    <div className="body-md-regular color-white-60">
                      Erico and Paula have a great passion for good and healthy eating. Paula is a
                      Natural Bio <br />
                      Vegan Chef, she has experience in natural nutrition based on the use of local
                      products.
                    </div>
                    {/*
                      retreat-page-content-item__included dipakai lagi seperti di blok
                      "Included" (grid dua kolom). Bedanya mobile-column-2: di HP tetap dua
                      kolom (tidak jadi satu kolom seperti mobile-column-1) dan diberi garis
                      pemisah tipis di tengah (aturannya di app.css).
                    */}
                    <div className="retreat-page-content-item__included mobile-column-2">
                      {/*
                        Kolom kiri: judul kecil "Meals Provided" (body-lg) lalu butir-butir
                        makanan. Kelas checkmark pada butir = ikon centang dari CSS.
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
                        Kolom kanan: judul kecil "Diets Catered" (diet yang dilayani) lalu
                        butir-butirnya, polanya sama dengan kolom kiri.
                      */}
                      <div className="retreat-page-content-item__included-column">
                        <div className="body-lg">Diets Catered</div>
                        <div className="retreat-page-content-item__advantages-item checkmark">
                          <div className="body-md">
                            <span className="body-md">Egg-free</span>
                          </div>
                        </div>
                        <div className="retreat-page-content-item__advantages-item checkmark">
                          <div className="body-md">
                            <span className="body-md">Gluten Free</span>
                          </div>
                        </div>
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
                      Empat foto makanan. retreat-page-content-item__photos = grid empat kolom
                      dengan jarak 1.5rem. margin-top-40 = jarak atas 2.5rem;
                      mobile-margin-top-16 = di HP jarak atasnya diganti menjadi 1rem.
                      Ini <img> biasa di dalam <div> (tidak dibungkus MobileSlider), jadi tidak
                      berubah menjadi carousel di HP. Atribut src, loading="lazy", alt="", dan
                      className sama artinya seperti pada foto di bagian intro.
                    */}
                    <div className="retreat-page-content-item__photos margin-top-40 mobile-margin-top-16">
                      <img
                        src="/images/photo-1-2.webp"
                        loading="lazy"
                        alt=""
                        className="retreat-page-content-item__photo"
                      />
                      <img
                        src="/images/photo-2-2.webp"
                        loading="lazy"
                        alt=""
                        className="retreat-page-content-item__photo"
                      />
                      <img
                        src="/images/photo-3-2.webp"
                        loading="lazy"
                        alt=""
                        className="retreat-page-content-item__photo"
                      />
                      <img
                        src="/images/photo-4-2.webp"
                        loading="lazy"
                        alt=""
                        className="retreat-page-content-item__photo"
                      />
                    </div>
                  </div>
                  {/* BAGIAN "Team". id="team" = target menu keempat di SECTION_LINKS. */}
                  <div id="team" className="retreat-page-content-item">
                    <div className="body-xl">Team</div>
                    {/*
                      retreat-page-team = satu profil anggota tim: grid dua kolom (teks di kiri,
                      foto di kanan) dengan garis tipis di atasnya. Di HP kedua kolom ditumpuk
                      ke bawah.
                    */}
                    <div className="retreat-page-team">
                      {/* Kolom kiri (teks). padding-left-0 = tanpa jarak kiri tambahan. */}
                      <div className="retreat-page-team__column padding-left-0">
                        {/* Nama (body-lg) dan jabatan (body-sm) anggota tim. */}
                        <div className="retreat-page-team__head">
                          <div className="body-lg">Maria Paula Medina</div>
                          <div className="body-sm">Meditation Coach</div>
                        </div>
                        {/* Isi perkenalan singkat anggota tim (teks statis). */}
                        <div className="retreat-page-team__body">
                          <div className="body-md-regular color-white-60">
                            Maria Paula Medina is a certified yoga teacher and she's going to lead
                            this yoga retreat.
                            <br />
                            <br />
                            Yoga formed part of her life from the age of 19, and from there she
                            devoted many hours of study and practice in Argentina, Europe, and India
                            for Hatha and Vinyasa yoga.
                          </div>
                        </div>
                      </div>
                      {/*
                        Kolom kanan: bingkai foto (retreat-page-team__visual) berisi satu <img>
                        foto orangnya.
                      */}
                      <div className="retreat-page-team__column">
                        <div className="retreat-page-team__visual">
                          <img
                            src="/images/photo-1-3.webp"
                            loading="lazy"
                            alt=""
                            className="retreat-page-team__photo"
                          />
                        </div>
                      </div>
                    </div>
                    {/*
                      Anggota tim kedua: satu baris retreat-page-team lagi dengan pola yang sama
                      (teks di kiri, foto di kanan).
                    */}
                    <div className="retreat-page-team">
                      <div className="retreat-page-team__column padding-left-0">
                        <div className="retreat-page-team__head">
                          <div className="body-lg">Alex Axinte</div>
                          <div className="body-sm">Facilitator</div>
                        </div>
                        <div className="retreat-page-team__body">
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
                    BAGIAN "Location". id="location" = target menu kelima (terakhir) di
                    SECTION_LINKS. Judulnya "Where we'll meet" (tempat bertemu).
                  */}
                  <div id="location" className="retreat-page-content-item">
                    <div className="h4">Where we’ll meet</div>
                    {/* retreat-page-location = baris alamat; ikon pin di kiri ditambahkan CSS. */}
                    <div className="retreat-page-location">
                      <div className="body-md-regular">
                        Villa Artemisia <br />
                        Strada Poggetti, 4/B, 58011 Capalbio GR, Italy
                      </div>
                    </div>
                    {/*
                      width-625 = membatasi lebar paragraf maksimal 39.0625rem (sekitar 625px)
                      supaya baris teksnya tidak terlalu panjang.
                    */}
                    <div className="width-625">
                      <div className="body-md-regular color-white-60">
                        In a few minutes you can reach and visit Ansedonia and Monte Argentario,
                        Feniglia, Orbetello, and Talamone. The medieval villages of Magliano in
                        Toscana, Sorano, Sovana, and Pitigliano, the thermal baths of Saturnia, the
                        Hermitage of Poggio Conte, the Tarot Garden, and the Maremma Natural Park
                        are some of the beauties not to be missed, and visited.
                      </div>
                    </div>
                    {/*
                      Gambar lokasi selebar kolom. img-fw = lebar 100% dan tampil sebagai blok.
                      mobile-square = di HP gambar dipotong mendekati persegi (object-fit: cover
                      dengan aspect-ratio).
                    */}
                    <img
                      src="/images/retreat-illustration.webp"
                      loading="lazy"
                      alt=""
                      className="img-fw mobile-square"
                    />
                  </div>
                  {/*
                    BLOK "Not Included" (yang tidak termasuk paket). Tidak punya id karena tidak
                    ada di menu bagian.
                  */}
                  <div className="retreat-page-content-item">
                    {/*
                      mobile-font-size-22 = ukuran huruf khusus HP. span dengan kelas
                      color-orange = menandai kata "Not Included" saja dengan warna oranye
                      aksen.
                    */}
                    <div className="body-xl mobile-font-size-22">
                      What's <span className="color-orange">Not Included</span> In This Package
                    </div>
                    {/*
                      Grid dua kolom seperti blok "Included", dan di HP jadi satu kolom
                      (mobile-column-1).
                    */}
                    <div className="retreat-page-content-item__included mobile-column-1">
                      <div className="retreat-page-content-item__included-column">
                        {/*
                          Butir yang tidak termasuk. Pola sama dengan butir "Included"; kelas
                          decline memberi ikon silang lewat CSS. Lima butir berikutnya polanya
                          sama.
                        */}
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
                  retreat-page-content__sidebar = KOLOM KANAN dengan lebar tetap (30.3125rem di
                  layar lebar; di HP 100%). Isinya kotak info harga.
                */}
                <div className="retreat-page-content__sidebar">
                  {/*
                    retreat-page-info = kotak info dengan garis di sisi kiri. CSS-nya position:
                    sticky, dan di layar lebar kode animasi juga menempelkan (pin) kotak ini
                    saat halaman digulir (lihat animateRetreatPage di
                    animations/sections/pages.js), supaya harga dan menu tetap terlihat saat
                    pengunjung membaca kolom kiri.
                  */}
                  <div className="retreat-page-info">
                    {/*
                      Kepala kotak: kata "from" kecil dan harga. Harga ini ditulis langsung di
                      halaman (tidak diambil dari data/retreats.js yang dipakai kartu retreat).
                    */}
                    <div className="retreat-page-info__head">
                      <div className="retreat-page-info__headline">
                        <div className="body-xl color-white-40 mobile-font-size-22">from</div>
                        <div className="h4">$1,328</div>
                      </div>
                    </div>
                    {/*
                      retreat-page-info__details = daftar detail singkat (lokasi, tanggal,
                      jumlah tamu), tersusun ke bawah.
                    */}
                    <div className="retreat-page-info__details">
                      {/* Detail lokasi. Kelas location memberi ikon pin lewat CSS. */}
                      <div className="retreat-page-info-detail location">
                        <div className="body-sm">Province of Grosseto, Tuscany, Italy</div>
                      </div>
                      {/*
                        Detail tanggal. Kelas calendar memberi ikon kalender lewat CSS. {" "} =
                        satu spasi yang ditulis lewat JavaScript (JSX membuang spasi di ujung
                        baris), supaya tanggal dan keterangan durasi di dalam span tidak
                        menempel. span color-white-60 = keterangan durasi berwarna redup.
                      */}
                      <div className="retreat-page-info-detail calendar">
                        <div className="body-sm">
                          Jan 15 - 21, 2026{" "}
                          <span className="color-white-60">(7 days, 6 nights)</span>
                        </div>
                      </div>
                      {/* Detail jumlah tamu. Kelas users memberi ikon orang lewat CSS. */}
                      <div className="retreat-page-info-detail users">
                        <div className="body-sm">12 guests</div>
                      </div>
                    </div>
                    {/*
                      Garis pemisah tipis. Tag div tanpa isi ditulis menutup dirinya sendiri
                      (<div ... />). mobile-hidden = disembunyikan di HP (display: none pada
                      lebar sampai 479px).
                    */}
                    <div className="retreat-page-info__divider mobile-hidden" />
                    {/*
                      Tombol "Get in touch" versi HP: kelas mobile-visible di pembungkusnya
                      membuatnya hanya tampil di HP.
                      Button = komponen tombol (lihat import). Props yang dipakai:
                        kind="primary" = jenis tombol utama (kelas btn-primary).
                        variant="full-width-mobile" = variasi tampilan khusus HP dari ekspor
                          Webflow (daftarnya ada di Button.jsx).
                        to="/contacts" = karena ada prop to, tombol ini menjadi link internal ke
                          halaman /contacts (memakai react-router, tanpa memuat ulang seluruh
                          situs).
                      Tulisan "Get in touch" di antara tag pembuka dan penutup adalah children,
                      yang ditampilkan sebagai label tombol.
                    */}
                    <div className="retreat-page-info__button mobile-visible">
                      <Button kind="primary" variant="full-width-mobile" to="/contacts">
                        Get in touch
                      </Button>
                    </div>
                    {/*
                      SectionNav salinan kedua, untuk layar lebar: kelas mobile-hidden
                      menyembunyikannya di HP (di sana yang dipakai salinan di atas isi).
                    */}
                    <SectionNav className="retreat-page-info__nav mobile-hidden" />
                    {/*
                      Tombol "Get in touch" versi layar lebar (mobile-hidden = tidak tampil di
                      HP). Button di sini tanpa prop variant, jadi memakai tampilan standar,
                      tetap menuju /contacts.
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
            FeaturedSection = deretan kartu retreat (lihat import di atas). Props yang dikirim:
              seeAll = prop tanpa nilai; di JSX itu sama dengan seeAll={true}, artinya tombol
                "See all" ikut ditampilkan (menuju /#retreats di beranda).
              title="You may also like" = judul bagian ini. Teks biasa ditulis dengan tanda
                kutip.
              retreats={["morocco-photo", "morocco"]} = array berisi slug (nama pendek) retreat
                yang ditampilkan. Tiap slug dicari di data/retreats.js lewat getRetreat, lalu
                dijadikan satu kartu (RetreatCard) memakai map di dalam FeaturedSection. Kurung
                kurawal luar = nilai JavaScript, kurung siku di dalamnya = array.
            Komponen ini masih berada di dalam SectionSpyProvider.
          */}
          <FeaturedSection
            seeAll
            title="You may also like"
            retreats={["morocco-photo", "morocco"]}
          />
        </div>
      </SectionSpyProvider>
    </>
  );
}
