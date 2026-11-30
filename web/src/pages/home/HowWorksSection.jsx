// ====================================================================
// FILE: HowWorksSection.jsx (web/src/pages/home/)
// UNTUK APA : Section "How Vita Works": judul, satu kalimat penjelasan, dan empat
//             kartu langkah (01 sampai 04) berisi ikon, judul, dan deskripsi.
// DIPAKAI DI : HomePage.jsx (section ketujuh, setelah Destination).
// ALUR SINGKAT :
//   1. Komponen ini hanya mengembalikan markup (JSX), tanpa state, hook, atau import.
//   2. Animasinya dibuat animateHowWorks di animations/sections/shared.js. Fungsi
//      itu dipakai bersama halaman Coaches, karena CoachesPage.jsx juga punya
//      section berkelas how-works-section.
//   3. animateHowWorks mencari elemen lewat kelas dan lewat atribut data-animation:
//      - judul: [data-animation="how-works-headline"]
//      - kalimat penjelasan: [data-animation="how-works-description"]
//      - tiap kartu: kelas .how-works-item, lalu .how-works-item__head (ikon dan
//        nomor), judul dengan selector ".how-works-item__body .body-md:not(.color-white-50)",
//        dan deskripsi dengan ".how-works-item__body .body-md.color-white-50".
//      Jadi kelas color-white-50 itulah yang membedakan deskripsi dari judul.
//   4. Atribut data-animation bernomor di tiap kartu (how-works-item-1,
//      how-works-item-head-1, dan seterusnya) tidak dibaca oleh kode animasi
//      yang ada sekarang. Animasi kartu bekerja lewat nama kelas.
// ====================================================================

// export default function HowWorksSection() { ... } membuat komponen React (fungsi
// yang mengembalikan tampilan). "export default" membuat komponen ini bisa diimpor
// file lain, misalnya HomePage.jsx menulis import HowWorksSection from
// "./HowWorksSection".
export default function HowWorksSection() {
  // return ( ... ) = tampilan yang digambar komponen, ditulis dengan JSX (mirip HTML di
  // dalam JavaScript). Beberapa aturan JSX yang muncul di file ini:
  // - className dipakai sebagai pengganti class di HTML, karena class sudah dipakai
  //   JavaScript. Nilainya nama kelas CSS (aturannya ada di styles/webflow-shared.css).
  //   Beberapa kelas dipisah spasi.
  // - Tag yang tidak punya isi ditulis menutup sendiri, misalnya <img ... />. Tag <br />
  //   memaksa pindah baris.
  // - &amp; adalah cara menulis tanda "&" di dalam markup.
  // - data-animation adalah atribut data-*: atribut buatan sendiri yang tidak mengubah
  //   tampilan, hanya menandai elemen supaya bisa ditemukan JavaScript.
  // - Kelas berawalan "mobile-" hanya berlaku di layar HP (lebar maksimal 479px).
  // Elemen paling luar di sini adalah <section>, jadi tidak perlu fragment <>. Kelas
  // padding-global memberi jarak atas dan bawah (5rem di desktop).
  return (
    <section className="how-works-section padding-global">
      {/*
        container membungkus isi dan memberi jarak kiri-kanan. Di dalamnya ada .head (judul
        dan penjelasan) dan .how-works (empat kartu langkah).
      */}
      <div className="container">
        <div className="head">
          {/*
            Bagian judul memakai dua kolom sama lebar (column-6 masing-masing 50%). row adalah
            baris flex; align-end menyejajarkan kolom ke bawah. Di HP kelas mobile-column
            membuat kolom menumpuk ke bawah.
          */}
          <div className="row align-end mobile-column">
            <div className="column column-6">
              <div className="head__description mobile-margin-bottom-16">
                {/*
                  Judul "How Vita Works". data-animation="how-works-headline" dicari animateHowWorks:
                  di desktop teks dipecah per baris dan naik dari bawah, di HP seluruh teks naik dan
                  memudar masuk. mobile-h3 mengecilkan ukuran huruf judul di HP.
                */}
                <div data-animation="how-works-headline" className="h2 mobile-h3">
                  How Vita Works
                </div>
              </div>
            </div>
            {/*
              Kolom kanan. Kelas featured-section__head juga dipakai di section Featured Retreats
              (components/retreats/FeaturedSection.jsx), jadi kolom ini mendapat aturan CSS yang
              sama dengan bagian itu.
            */}
            <div className="column column-6">
              <div className="featured-section__head">
                {/*
                  Kalimat penjelasan. data-animation="how-works-description" dianimasikan sama seperti
                  judul. Kelas color-white-60 memberi warna putih 60%. Di dalam teks, <br /> memaksa
                  pindah baris.
                */}
                <div data-animation="how-works-description" className="body-md color-white-60">
                  Browse certified experts with verified <br />
                  credentials and guest testimonials.
                </div>
              </div>
            </div>
          </div>
        </div>
        {/*
          Wadah empat kartu langkah (how-works-item). Keempatnya punya pola yang sama: kepala
          (ikon + nomor) dan isi (judul + deskripsi).
        */}
        <div className="how-works">
          {/*
            Kartu 1. Atribut data-animation di sini (how-works-item-1 dan sejenisnya) hanya
            penanda; animasi kartu dilakukan lewat kelas, lihat penjelasan di bagian atas file.
          */}
          <div data-animation="how-works-item-1" className="how-works-item">
            {/*
              Kepala kartu: ikon dan nomor langkah. animateHowWorks mengambil .how-works-item__head
              ini lalu menaikkannya dengan efek memudar masuk.
            */}
            <div data-animation="how-works-item-head-1" className="how-works-item__head">
              {/*
                Ikon langkah. Atribut tag img:
                - src = lokasi gambar. Awalan "/" artinya dari folder public/, jadi file aslinya
                  public/icons/home-icon-1.svg.
                - loading="lazy" = gambar baru diunduh saat hampir terlihat (kebalikan "eager").
                - alt="" = teks pengganti dikosongkan karena gambar ini hanya hiasan.
              */}
              <img
                src="/icons/home-icon-1.svg"
                loading="lazy"
                alt=""
                className="how-works-item__icon"
              />
              {/* Nomor langkah ("01"). */}
              <div className="how-works-item__count">01</div>
            </div>
            {/*
              Isi kartu: judul (body-md biasa) dan deskripsi (body-md color-white-50). Kelas
              color-white-50 (putih 50%) inilah yang dipakai animateHowWorks untuk membedakan
              deskripsi dari judul.
            */}
            <div className="how-works-item__body">
              {/*
                Judul kartu 1: "Tell us your goals". Bagian pertama dibungkus span berkelas
                mobile-fw. Di HP kelas itu membuat span melebar penuh dan tampil sebagai blok
                sendiri, sehingga bagian pertama judul berada di baris sendiri.
              */}
              <div data-animation="how-works-item-title-1" className="body-md">
                <span className="mobile-fw">Tell us your </span>
                goals
              </div>
              {/*
                Deskripsi kartu 1. mobile-no-br menyembunyikan tag <br /> di HP, supaya teks
                mengalir wajar di layar kecil.
              */}
              <div
                data-animation="how-works-item-description-1"
                className="body-md color-white-50 mobile-no-br"
              >
                Trusted by travelers looking for <br />
                more than ordinary vacations.
              </div>
            </div>
          </div>
          {/*
            Kartu 2 ("Get curated matches"). Pola sama dengan kartu 1: kepala (ikon dan nomor
            02) dan isi (judul dan deskripsi), memakai home-icon-2.svg.
          */}
          <div data-animation="how-works-item-2" className="how-works-item">
            <div data-animation="how-works-item-head-2" className="how-works-item__head">
              <img
                src="/icons/home-icon-2.svg"
                loading="lazy"
                alt=""
                className="how-works-item__icon"
              />
              <div className="how-works-item__count">02</div>
            </div>
            <div className="how-works-item__body">
              <div data-animation="how-works-item-title-2" className="body-md">
                <span className="mobile-fw">Get curated</span> matches
              </div>
              <div
                data-animation="how-works-item-description-2"
                className="body-md color-white-50 mobile-no-br"
              >
                We recommend retreats and <br />
                stays that fit.
              </div>
            </div>
          </div>
          {/* Kartu 3 ("Customize your package"). Pola sama, memakai home-icon-3.svg dan nomor 03. */}
          <div data-animation="how-works-item-3" className="how-works-item">
            <div data-animation="how-works-item-head-3" className="how-works-item__head">
              <img
                src="/icons/home-icon-3.svg"
                loading="lazy"
                alt=""
                className="how-works-item__icon"
              />
              <div className="how-works-item__count">03</div>
            </div>
            <div className="how-works-item__body">
              <div data-animation="how-works-item-title-3" className="body-md">
                <span className="mobile-fw">Customize your</span> package
              </div>
              <div
                data-animation="how-works-item-description-3"
                className="body-md color-white-50 mobile-no-br"
              >
                Add transfers, spa, and <br />
                extras in one checkout.
              </div>
            </div>
          </div>
          {/*
            Kartu 4 ("Travel and track progress"; "&amp;" di kode tampil sebagai &). Pola sama,
            memakai home-icon-4.svg dan nomor 04.
          */}
          <div data-animation="how-works-item-4" className="how-works-item">
            <div data-animation="how-works-item-head-4" className="how-works-item__head">
              <img
                src="/icons/home-icon-4.svg"
                loading="lazy"
                alt=""
                className="how-works-item__icon"
              />
              <div className="how-works-item__count">04</div>
            </div>
            <div className="how-works-item__body">
              <div data-animation="how-works-item-title-4" className="body-md">
                <span className="mobile-fw">Travel &amp; track</span> progress
              </div>
              <div
                data-animation="how-works-item-description-4"
                className="body-md color-white-50 mobile-no-br"
              >
                Use VITA Journal to reflect <br />
                and rebook.
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
