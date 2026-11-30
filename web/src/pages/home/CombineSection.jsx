// ====================================================================
// FILE: CombineSection.jsx (web/src/pages/home/)
// UNTUK APA : Section "Combine Retreat": judul, tiga label ("+ Stay", "+ Transfers",
//             "+ Extras"), satu paragraf penjelasan, dan empat langkah (01 sampai 04)
//             dalam bentuk grid yang dipisah garis-garis tipis.
// DIPAKAI DI : HomePage.jsx (section kelima, setelah Featured Retreats).
// ALUR SINGKAT :
//   1. Komponen ini hanya mengembalikan markup (JSX), tanpa state, hook, atau import.
//   2. Teks dan garis yang perlu bergerak diberi atribut data-animation (judul,
//      label, paragraf, tiap langkah) atau kelas khusus (garis combine__dec dan
//      combine-step__dec).
//   3. animateCombine (animations/sections/home.js) mencari elemen-elemen itu.
//      Ia menemukan section ini lewat [data-animation="combine-headline"] lalu
//      .closest("section"). Setelah itu satu ScrollTrigger memainkan semuanya
//      berurutan: judul dan label naik, garis mendatar ditarik, paragraf naik dan
//      menyala, garis tegak ditarik, lalu keempat langkah naik satu per satu.
// ====================================================================

// export default function CombineSection() { ... } membuat komponen React (fungsi
// yang mengembalikan tampilan). "export default" membuat komponen ini bisa diimpor
// file lain, misalnya HomePage.jsx menulis import CombineSection from
// "./CombineSection".
export default function CombineSection() {
  // return ( ... ) = tampilan yang digambar komponen, ditulis dengan JSX (mirip HTML di
  // dalam JavaScript). Beberapa aturan JSX yang muncul di file ini:
  // - className dipakai sebagai pengganti class di HTML, karena class sudah dipakai
  //   JavaScript. Nilainya nama kelas CSS (aturannya ada di styles/webflow-shared.css).
  //   Beberapa kelas dipisah spasi.
  // - Tag yang tidak punya isi ditulis menutup sendiri, misalnya <div ... /> yang
  //   kosong dan <br />. <br /> memaksa pindah baris.
  // - &amp; adalah cara menulis tanda "&" di dalam markup.
  // - data-animation adalah atribut data-*: atribut buatan sendiri yang tidak mengubah
  //   tampilan, hanya menandai elemen supaya bisa ditemukan JavaScript.
  // - Kelas berawalan "mobile-" hanya berlaku di layar HP (lebar maksimal 479px).
  // Elemen paling luar di sini adalah <section>, jadi tidak perlu fragment <>. Section
  // ini tidak memakai atribut data-anim, jadi animations/reveal.js tidak menyentuhnya.
  return (
    <section className="combine-section">
      {/*
        Pembungkus isi section. Isinya ada dua bagian: .container (judul dan tiga label) dan
        .combine__steps (grid langkah-langkah, termasuk dua garis mendatar di bagian paling akhir).
      */}
      <div className="combine">
        {/* container memberi jarak kiri-kanan (2.5rem di desktop, 1.25rem di HP). */}
        <div className="container">
          {/*
            Bagian judul. Kelas margin-bottom-40 memberi jarak ke bawah 2.5rem, dan di HP diganti
            oleh mobile-margin-bottom-24. row membuat kolom berjajar ke samping, dan column-12
            melebar penuh.
          */}
          <div className="head margin-bottom-40 mobile-margin-bottom-24">
            <div className="row align-end">
              <div className="column column-12">
                <div className="head__description">
                  {/*
                    Judul "Combine Retreat". Atribut data-animation="combine-headline" dipakai dua kali
                    oleh animateCombine: untuk menemukan section ini, dan untuk memecah teksnya per baris
                    (splitLines). Baris itu naik dari bawah saat section terlihat. Kelas mobile-h3
                    mengecilkan ukuran huruf judul ini di HP.
                  */}
                  <div data-animation="combine-headline" className="h2 mobile-h3">
                    Combine Retreat
                  </div>
                </div>
              </div>
            </div>
          </div>
          {/*
            Tiga label di bawah judul, ditumpuk ke bawah (display: flex, flex-flow: column). Tiap
            label memakai data-animation="combine-title-item-N" (N = 1, 2, 3) yang dicari
            animateCombine, dipecah per baris, dan dimunculkan berselang 0.15 detik.
          */}
          <div className="combine__items">
            <div className="combine__item">
              {/*
                Label 1: "+ Stay". Tanda + ada di span berkelas color-white-40, yaitu putih dengan
                kecerahan 40% (lebih redup dari teksnya). Label 2 dan 3 sama persis, hanya beda kata.
              */}
              <div data-animation="combine-title-item-1" className="h3 mobile-h4">
                <span className="color-white-40">+</span>
                Stay
              </div>
            </div>
            <div className="combine__item">
              <div data-animation="combine-title-item-2" className="h3 mobile-h4">
                <span className="color-white-40">+</span>
                Transfers
              </div>
            </div>
            <div className="combine__item">
              <div data-animation="combine-title-item-3" className="h3 mobile-h4">
                <span className="color-white-40">+</span>
                Extras
              </div>
            </div>
          </div>
        </div>
        {/*
          Grid langkah-langkah. Di CSS combine__steps adalah grid dengan 6 kolom sama lebar
          (display: grid). Di desktop sel paragraf memakai 2 kolom dan tiap langkah 1 kolom,
          jadi 2 + 4 = 6 kolom dalam satu baris. Di HP paragraf melebar 6 kolom dan tiap langkah
          3 kolom, sehingga langkah tersusun 2 x 2.
        */}
        <div className="combine__steps">
          {/*
            Sel paragraf penjelasan. Atribut id berisi kode panjang (w-node-...) buatan
            Webflow. Kode itu dipakai sebagai selector di styles/webflow-shared.css untuk
            mengatur grid-area (jumlah kolom yang dipakai sel ini), jadi id ini jangan diubah.
            Kelas sizel-l di CSS menghilangkan garis atas dan kiri sel ini.
          */}
          <div
            id="w-node-_0fd1fee5-61de-d397-8ba0-18cea3a58873-a5f18ca8"
            className="combine-step sizel-l"
          >
            {/*
              Paragraf penjelasan. animateCombine memecahnya jadi baris dan huruf
              (splitLinesAndChars): tiap baris naik dari bawah dan hurufnya mulai redup lalu
              menyala putih. Tanda <br /> memaksa pindah baris.
            */}
            <div data-animation="combine-description" className="body-xl">
              Combine Retreat into one seamless <br />
              checkout. Instant confirmations where <br />
              available, or concierge support for <br />
              bespoke itineraries.
            </div>
          </div>
          {/*
            Langkah 1 ("Choose Retreat"). data-animation="combine-step-1" ditemukan animateCombine;
            nomor 1 sampai 4 dipakai untuk memanggil keempat langkah dalam loop. Id w-node-...
            punya tujuan yang sama dengan sel paragraf: mengatur lebar sel di grid. Isi langkah:
            head (nomor + kata "Step"), body (teks langkah), dan garis-garis hiasan.
          */}
          <div
            data-animation="combine-step-1"
            id="w-node-_069708ba-15da-f97a-0c87-ca2ec9682d77-a5f18ca8"
            className="combine-step"
          >
            {/*
              Kepala langkah: nomor besar (h3, "01") dan subjudul kecil "Step". Kelas title-xs
              color-white-50 hanyalah kelas ukuran teks dan warna putih 50%. animateCombine
              memecah .combine-step__head per baris, lalu menaikkannya.
            */}
            <div className="combine-step__head">
              <div className="h3 mobile-font-size-36">01</div>
              <div className="combine-step__subtitle">
                <div className="title-xs color-white-50">Step</div>
              </div>
            </div>
            {/*
              Isi langkah: teks pendek "Choose Retreat" dengan <br /> di tengah. animateCombine
              mengambilnya lewat selector ".combine-step__body .body-lg" dan memecahnya per baris.
            */}
            <div className="combine-step__body">
              <div className="body-lg mobile-body-md">
                Choose <br />
                Retreat
              </div>
            </div>
            {/*
              Dua div kosong sebagai garis hiasan (tebal 1px, warna putih 10% lewat CSS). Kelas
              combine-step__dec--1 adalah garis tegak di sisi kiri sel yang ditarik turun oleh
              animateCombine (tinggi 0% lalu menjadi 100%). Kelas combine-step__dec--5 tidak
              disentuh animateCombine (hanya nomor 1 sampai 4); di CSS garis ini disembunyikan
              di desktop dan menjadi garis mendatar di HP.
            */}
            <div className="combine-step__dec combine-step__dec--1" />
            <div className="combine-step__dec combine-step__dec--5" />
          </div>
          {/*
            Langkah 2 ("Match Boutique Stay"). Pola sama dengan langkah 1, tetapi hanya punya
            satu garis hiasan (combine-step__dec--2).
          */}
          <div
            data-animation="combine-step-2"
            id="w-node-_542f5ae5-7f95-7107-681a-6ad6bf18a198-a5f18ca8"
            className="combine-step"
          >
            <div className="combine-step__head">
              <div className="h3 mobile-font-size-36">02</div>
              <div className="combine-step__subtitle">
                <div className="title-xs color-white-50">Step</div>
              </div>
            </div>
            <div className="combine-step__body">
              <div className="body-lg mobile-body-md">
                Match Boutique <br />
                Stay
              </div>
            </div>
            <div className="combine-step__dec combine-step__dec--2" />
          </div>
          {/*
            Langkah 3 ("Add Transfers and Extras"; tulisan "&amp;" tampil sebagai &). Punya garis
            hiasan combine-step__dec--3 dan combine-step__dec--6. Garis nomor 6 tidak disentuh
            animateCombine dan disembunyikan di desktop.
          */}
          <div
            data-animation="combine-step-3"
            id="w-node-_290ee084-ace8-d734-505b-e738ddd5143c-a5f18ca8"
            className="combine-step"
          >
            <div className="combine-step__head">
              <div className="h3 mobile-font-size-36">03</div>
              <div className="combine-step__subtitle">
                <div className="title-xs color-white-50">Step</div>
              </div>
            </div>
            <div className="combine-step__body">
              <div className="body-lg mobile-body-md">
                Add Transfers &amp; <br />
                Extras
              </div>
            </div>
            <div className="combine-step__dec combine-step__dec--3" />
            <div className="combine-step__dec combine-step__dec--6" />
          </div>
          {/*
            Langkah 4 ("Secure Payment"). Pola sama, dengan satu garis hiasan
            (combine-step__dec--4). Berbeda dari garis lain, garis ini ditarik sampai
            calc(100% - 2px) oleh animateCombine, bukan 100%.
          */}
          <div
            data-animation="combine-step-4"
            id="w-node-d39ba3e3-aab0-1a5f-b2eb-5058ac200fc0-a5f18ca8"
            className="combine-step"
          >
            <div className="combine-step__head">
              <div className="h3 mobile-font-size-36">04</div>
              <div className="combine-step__subtitle">
                <div className="title-xs color-white-50">Step</div>
              </div>
            </div>
            <div className="combine-step__body">
              <div className="body-lg mobile-body-md">
                Secure <br />
                Payment
              </div>
            </div>
            <div className="combine-step__dec combine-step__dec--4" />
          </div>
          {/*
            Dua garis mendatar penutup grid. combine__dec--1 menempel di atas grid dan
            combine__dec--2 di bawah (tebal 1px, position: absolute). animateCombine
            mengaturnya lebar 0% lalu menariknya sampai 100%.
          */}
          <div className="combine__dec combine__dec--1" />
          <div className="combine__dec combine__dec--2" />
        </div>
      </div>
    </section>
  );
}
