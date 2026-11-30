// ====================================================================
// FILE: sections/shared.js
// UNTUK APA : Animasi scroll untuk bagian halaman yang muncul di BEBERAPA
//   halaman sekaligus: kartu retreat (Featured), "How it works", dan footer.
// DIPAKAI DI : dipanggil oleh initPageAnimations.js (animateFeatured,
//   animateHowWorks, animateFooter). Elemen yang dicari ada di
//   components/retreats/FeaturedSection.jsx, RetreatCard.jsx,
//   pages/home/HowWorksSection.jsx, dan components/layout/Footer.jsx.
// ALUR SINGKAT (pola yang sama di tiap fungsi) :
//   1. Cari section-nya di dalam root. Kalau tidak ada di halaman ini, berhenti.
//   2. Siapkan keadaan awal: elemen disembunyikan dengan gsap.set, teks dipecah
//      per baris dengan splitLines (lihat split.js).
//   3. Buat ScrollTrigger. Saat section masuk layar (onEnter), jalankan satu
//      timeline yang memunculkan semua bagian berurutan.
//   4. Di HP (isMobile) teks tidak dipecah per baris. Elemennya cukup
//      digeser sedikit dan dibuat transparan, lalu dimunculkan.
// CARA ELEMEN DICARI : atribut data-animation="..." di JSX adalah "penanda".
//   Kode ini mencarinya dengan querySelector('[data-animation="nama"]').
//   Atribut itu tidak punya arti khusus bagi browser atau GSAP.
// ISTILAH GSAP AKAN DIJELASKAN SAAT PERTAMA KALI MUNCUL DI FILE INI.
// ====================================================================
/** Scroll animations for sections that appear on several pages. */
// Import gsap (mesin animasi: to, set, timeline) dan ScrollTrigger (pemicu saat
// elemen masuk layar) dari gsap.js. "../" = naik satu folder (dari sections ke
// animations).
import { gsap, ScrollTrigger } from "../gsap";
// splitLines = fungsi dari split.js yang memecah teks per baris dan menyembunyikan
// barisnya di bawah "jendela" (mask).
import { splitLines } from "../split";

// ENTER = pengaturan pemicu yang dipakai bersama oleh semua section di file ini.
// start: "top 88%" = animasi mulai saat sisi atas section mencapai titik 88%
// dari tinggi layar (sudah hampir di bawah layar). once: true = pemicu hanya
// bekerja sekali, animasi tidak diulang saat scroll naik turun.
const ENTER = { start: "top 88%", once: true };
// LINE_UP = pengaturan animasi "baris naik". y: "0%" = kembali ke posisi
// normal (sebelumnya baris digeser turun 100% oleh splitLines). duration = lama
// 0,7 detik. ease "power3.out" = gerak mulai cepat lalu melambat di akhir.
// stagger: 0.06 = tiap baris mulai 0,06 detik setelah baris sebelumnya, jadi
// barisnya naik bergelombang.
const LINE_UP = { y: "0%", duration: 0.7, ease: "power3.out", stagger: 0.06 };

/** "Featured Retreats" (home) and "You may also like" (retreat pages). */
// animateFeatured = animasi section kartu retreat. export = boleh dipanggil dari
// file lain. root = pembungkus halaman. "{ isMobile }" = destructuring: ambil
// properti isMobile dari objek options (true kalau layar selebar HP).
export function animateFeatured(root, { isMobile }) {
  // querySelector(".featured-section") = cari elemen pertama di dalam root yang
  // punya class featured-section. Hasilnya null kalau tidak ada.
  const section = root.querySelector(".featured-section");
  // Kalau section-nya tidak ada di halaman ini, hentikan fungsi (return). Tanda !
  // berarti "tidak" (kebalikan): null dianggap salah, jadi !section benar bila
  // section tidak ditemukan.
  if (!section) return;
  // byAnimation = fungsi pencari kecil. Ia mencari elemen berdasarkan atribut
  // data-animation. Parameter scope punya nilai bawaan section: kalau tidak
  // disebutkan, pencarian dilakukan di dalam section. Tanda backtick (`) dan
  // ${name} = template string: ${name} diganti isi variabel name.
  const byAnimation = (name, scope = section) => scope.querySelector(`[data-animation="${name}"]`);
  // prepare = fungsi bantu "siapkan elemen teks": di HP disembunyikan dan digeser,
  // di desktop dipecah per baris. Mengembalikan objek split, atau null.
  const prepare = (element) => {
    // Kalau elemennya tidak ada (!element), tidak ada yang disiapkan: kembalikan null.
    if (!element) return null;
    // Cabang HP (isMobile bernilai true).
    if (isMobile) {
      // gsap.set(target, nilai) = ubah langsung tanpa animasi. opacity: 0 = tidak
      // terlihat, y: 30 = digeser ke bawah 30 piksel. Nanti dianimasikan kembali ke
      // opacity 1 dan y 0 sehingga terlihat "naik sambil muncul".
      gsap.set(element, { opacity: 0, y: 30 });
      // Kembalikan null sebagai tanda "tidak ada split" (HP tidak memecah teks).
      return null;
    }
    // Desktop: pecah teks per baris lalu kembalikan hasilnya.
    return splitLines(element);
  };

  // Cari judul section (tanda data-animation="featured-head"), lalu siapkan.
  const head = byAnimation("featured-head");
  const headSplit = prepare(head);
  // Cari paragraf deskripsi, lalu siapkan dengan cara yang sama.
  const description = byAnimation("featured-head-description");
  const descriptionSplit = prepare(description);

  // Array.from(...) mengubah hasil querySelectorAll (daftar mirip array) menjadi
  // array sungguhan. .map(...) membuat array baru: tiap kartu (.featured-item)
  // diubah menjadi objek "parts" berisi bagian-bagiannya. Sambil itu, bagian
  // kartu disiapkan (disembunyikan).
  const cards = Array.from(section.querySelectorAll(".featured-item")).map((card) => {
    // Cari judul kartu di dalam kartu ini saja (argumen kedua = scope).
    const cardHead = byAnimation("featured-item-head", card);
    // parts = objek yang mengumpulkan semua bagian kartu.
    const parts = {
      // card = elemen kartunya sendiri (singkatan dari "card: card").
      card,
      // Operator "? :" (ternary) = "kalau cardHead ada, pecah per baris dengan
      // splitLines, kalau tidak ada pakai null".
      headSplit: cardHead ? splitLines(cardHead) : null,
      // cost = elemen harga.
      cost: byAnimation("featured-item-cost", card),
      // properties = semua elemen properti kartu (querySelectorAll = ambil semua).
      properties: card.querySelectorAll('[data-animation="featured-item-property"]'),
      // button = tombol. Selector '[data-animation="featured-item-button"]
      // .btn-secondary' berarti: elemen .btn-secondary yang ada DI DALAM elemen
      // berpenanda featured-item-button.
      button: card.querySelector('[data-animation="featured-item-button"] .btn-secondary'),
      // illustration = gambar kartu.
      illustration: byAnimation("featured-item-illustration", card),
      // mobileVisual = gambar versi HP: elemen yang punya class featured-item__visual
      // DAN mobile-visible sekaligus (tanpa spasi di antaranya).
      mobileVisual: card.querySelector(".featured-item__visual.mobile-visible"),
    };
    // Sembunyikan harga dan geser ke bawah 20px (kalau ada).
    if (parts.cost) gsap.set(parts.cost, { opacity: 0, y: 20 });
    // Sama untuk semua properti. gsap.set boleh menerima banyak elemen sekaligus.
    // .length > 0 berarti "ada isinya".
    if (parts.properties.length) gsap.set(parts.properties, { opacity: 0, y: 20 });
    // Tombol: dibuat sangat kecil dan transparan dulu.
    if (parts.button) {
      // transition: "none" mematikan transisi CSS tombol. Di CSS, .btn-secondary
      // punya "transition: all 0.2s" yang akan ikut memperlambat dan mengganggu
      // perubahan dari GSAP. scale: 0 = ukuran nol (tak terlihat). transformOrigin =
      // titik pusat perubahan ukuran; "center center" = dari tengah tombol.
      gsap.set(parts.button, {
        transition: "none",
        scale: 0,
        opacity: 0,
        transformOrigin: "center center",
      });
    }
    // Gambar digeser 40px ke kiri dan transparan. Nanti meluncur masuk dari kiri.
    if (parts.illustration) gsap.set(parts.illustration, { opacity: 0, x: -40 });
    // Gambar versi HP diperlakukan sama.
    if (parts.mobileVisual) gsap.set(parts.mobileVisual, { opacity: 0, x: -40 });
    // Kembalikan objek parts sebagai isi array hasil map.
    return parts;
  });

  // Garis dekorasi (grid): garis nomor 1 sampai 4 horizontal, nomor 5 dan seterusnya
  // vertikal. Garis akan "digambar" dengan menumbuhkan lebar atau tinggi dari 0%.
  // Grid lines: 1-4 are horizontal, 5+ vertical.
  // Array kosong untuk menampung garis horizontal.
  const horizontalLines = [];
  // Array kosong untuk garis vertikal.
  const verticalLines = [];
  // Perulangan for: n mulai dari 1, terus naik 1 selama n <= 7 (jadi 1 sampai 7).
  for (let n = 1; n <= 7; n++) {
    // Cari garis bernomor n. ".featured__dec--${n}" memakai template string,
    // misalnya n = 3 jadi ".featured__dec--3".
    const line = section.querySelector(`.featured__dec--${n}`);
    // Kalau garis nomor itu tidak ada, "continue" = lompat ke putaran berikutnya.
    if (!line) continue;
    // Garis 1 sampai 4: horizontal.
    if (n <= 4) {
      // Lebar garis dibuat 0% (belum tergambar), lalu didaftarkan ke array horizontal.
      gsap.set(line, { width: "0%" });
      horizontalLines.push(line);
    } else {
      // Selain itu (else, nomor 5 ke atas): garis vertikal. Tinggi dibuat 0%. Garis disimpan bersama tinggi akhirnya (target). Garis nomor 5
      // berhenti di "calc(100% - 2px)" (100% dikurangi 2 piksel), sama dengan
      // tinggi aslinya di CSS. Selain itu 100%.
      gsap.set(line, { height: "0%" });
      verticalLines.push({ el: line, target: n === 5 ? "calc(100% - 2px)" : "100%" });
    }
  }

  // drawLines = fungsi yang menambahkan animasi "menggambar garis" ke sebuah
  // timeline. Parameter tl adalah timeline.
  // Timeline (gsap.timeline) = "urutan adegan film": wadah untuk beberapa animasi
  // yang diatur waktu mulainya. tl.to(target, nilai, posisi) menambahkan satu
  // adegan. Argumen ketiga (posisi) = detik ke berapa adegan itu mulai, dihitung
  // dari awal timeline.
  const drawLines = (tl) => {
    // Untuk tiap garis horizontal (index = nomor urut mulai dari 0)...
    horizontalLines.forEach((line, index) => {
      // ...tumbuhkan lebar ke 100% dalam 0,8 detik. ease "power2.inOut" = pelan di awal,
      // cepat di tengah, pelan lagi di akhir. Garis ke-0 mulai di detik 0, ke-1 di
      // detik 0,1, dst (0.1 * index), jadi digambar berurutan.
      tl.to(line, { width: "100%", duration: 0.8, ease: "power2.inOut" }, 0.1 * index);
    });
    // Garis vertikal mulai digambar setelah semua garis horizontal mulai
    // (0,1 detik per garis horizontal).
    const verticalAt = 0.1 * horizontalLines.length;
    // Untuk tiap garis vertikal: destructuring "{ el, target }" mengambil elemen
    // dan tinggi akhirnya dari objek yang disimpan tadi.
    verticalLines.forEach(({ el, target }, index) => {
      // Tumbuhkan tinggi ke nilai target. Mulai di verticalAt, lalu tiap garis 0,1
      // detik lebih lambat dari garis sebelumnya.
      tl.to(el, { height: target, duration: 0.8, ease: "power2.inOut" }, verticalAt + 0.1 * index);
    });
  };

  // revealCard = fungsi yang menambahkan animasi satu kartu ke timeline tl, mulai
  // pada detik "at".
  const revealCard = (parts, tl, at) => {
    // fadeIn = pengaturan "muncul": opacity 1 dalam 0,6 detik.
    const fadeIn = { opacity: 1, duration: 0.6, ease: "power3.out" };
    // slideIn = pengaturan "meluncur masuk": opacity 1 dan x kembali ke 0 (sebelumnya
    // digeser -40px ke kiri) dalam 0,8 detik.
    const slideIn = { opacity: 1, x: 0, duration: 0.8, ease: "power3.out" };
    // Judul kartu: baris-barisnya naik. "...LINE_UP" = salin semua isi LINE_UP ke
    // objek baru (spread), lalu "stagger: 0.08" menimpa nilai stagger-nya.
    if (parts.headSplit) tl.to(parts.headSplit.lines, { ...LINE_UP, stagger: 0.08 }, at);
    // Harga muncul dan naik ke y 0, mulai 0,1 detik setelah awal kartu.
    if (parts.cost) tl.to(parts.cost, { ...fadeIn, y: 0 }, at + 0.1);
    // Gambar meluncur dari kiri.
    if (parts.illustration) tl.to(parts.illustration, slideIn, at + 0.1);
    // Gambar versi HP meluncur dari kiri.
    if (parts.mobileVisual) tl.to(parts.mobileVisual, slideIn, at + 0.1);
    // Properti muncul satu per satu (stagger 0,08 detik).
    if (parts.properties.length)
      tl.to(parts.properties, { ...fadeIn, y: 0, stagger: 0.08 }, at + 0.2);
    // Tombol "membesar" dari ukuran 0 ke 1 setelah semua properti mulai muncul
    // (0,2 + 0,08 detik per properti dari awal kartu).
    if (parts.button) {
      tl.to(
        parts.button,
        { scale: 1, opacity: 1, duration: 0.5, ease: "power2.out" },
        at + 0.2 + 0.08 * parts.properties.length,
      );
    }
  };

  // Pengaturan animasi judul dan deskripsi section: baris naik, lebih lambat
  // sedikit (0,8 detik) dengan stagger 0,08.
  const headLineUp = { y: "0%", duration: 0.8, ease: "power3.out", stagger: 0.08 };
  // fadeUp = muncul sambil naik: opacity 1 dan y kembali ke 0.
  const fadeUp = { opacity: 1, y: 0, duration: 0.8, ease: "power3.out" };

  // Dua cara kerja: di HP dan di desktop. Cabang HP dulu.
  if (isMobile) {
    // Phones: the heading animates with the section, each card when it scrolls in.
    // ScrollTrigger.create({...}) = pasang pemicu: GSAP memantau scroll dan
    // menjalankan fungsi bila elemen mencapai titik yang ditentukan.
    // trigger = elemen yang dipantau.
    ScrollTrigger.create({
      trigger: section,
      // "...ENTER" menyalin start dan once dari ENTER ke objek ini (spread).
      ...ENTER,
      // onEnter = fungsi yang dijalankan sekali saat scroll melewati titik start ke
      // arah bawah, yaitu saat section baru masuk layar.
      onEnter() {
        // Buat timeline baru. Semua animasi section ini ditambahkan ke dalamnya.
        const tl = gsap.timeline();
        // Tambahkan animasi menggambar garis ke timeline.
        drawLines(tl);
        // Judul: kalau ada split (tidak terjadi di HP) naikkan baris-barisnya, kalau
        // tidak ada split tetapi ada elemen judul, munculkan seluruh elemen (fadeUp)
        // mulai detik 0,2.
        if (headSplit) tl.to(headSplit.lines, headLineUp, 0);
        else if (head) tl.to(head, fadeUp, 0.2);
        // Deskripsi: hal yang sama, mulai detik 0,3 (dengan split) atau 0,5 (tanpa).
        if (descriptionSplit) tl.to(descriptionSplit.lines, headLineUp, 0.3);
        else if (description) tl.to(description, fadeUp, 0.5);
      },
    });
    // Tiap kartu di HP punya pemicunya sendiri, supaya muncul saat kartu itu
    // sendiri masuk layar.
    cards.forEach((parts) => {
      ScrollTrigger.create({
        trigger: parts.card,
        // "top 90%" = saat sisi atas kartu mencapai titik 90% dari tinggi layar.
        start: "top 90%",
        once: true,
        // onEnter: saat kartu masuk: buat timeline baru lalu jalankan revealCard mulai detik 0.
        onEnter: () => revealCard(parts, gsap.timeline(), 0),
      });
    });
    // return = berhenti di sini, supaya kode desktop di bawah tidak ikut jalan di HP.
    return;
  }

  // Desktop: SATU pemicu untuk seluruh section. Timeline-nya memunculkan garis,
  // judul, deskripsi, lalu kartu satu per satu.
  ScrollTrigger.create({
    trigger: section,
    ...ENTER,
    onEnter() {
      // Buat timeline baru.
      const tl = gsap.timeline();
      // Gambar garis dekorasi.
      drawLines(tl);
      // Judul naik dari bawah mask mulai detik 0.
      if (headSplit) tl.to(headSplit.lines, headLineUp, 0);
      // Deskripsi naik mulai detik 0,3.
      if (descriptionSplit) tl.to(descriptionSplit.lines, headLineUp, 0.3);
      // Kartu ke-0 mulai di detik 0,7, kartu berikutnya tiap 0,15 detik lebih lambat
      // (0.7 + 0.15 * index), jadi kartu muncul berurutan.
      cards.forEach((parts, index) => revealCard(parts, tl, 0.7 + 0.15 * index));
    },
  });
}

/** "How it works" (home) and "Our values" (coaches). */
// animateHowWorks = animasi section "How it works" (di Home) dan "Our values"
// (di halaman Coaches). Pola kerjanya sama dengan animateFeatured: cari section,
// sembunyikan bagian-bagiannya, lalu pasang pemicu yang memainkan timeline.
export function animateHowWorks(root, { isMobile }) {
  // Cari section-nya di dalam root.
  const section = root.querySelector(".how-works-section");
  // Kalau tidak ada di halaman ini, berhenti.
  if (!section) return;
  // prepare = sama seperti di animateFeatured: di HP elemen disembunyikan dan
  // digeser, di desktop teks dipecah per baris.
  const prepare = (element) => {
    if (!element) return null;
    if (isMobile) {
      gsap.set(element, { opacity: 0, y: 30 });
      return null;
    }
    return splitLines(element);
  };

  // Judul section (penanda data-animation="how-works-headline"). Dicari dengan
  // querySelector langsung, lalu disiapkan memakai prepare.
  const headline = section.querySelector('[data-animation="how-works-headline"]');
  const headlineSplit = prepare(headline);
  // Paragraf deskripsi section, disiapkan dengan cara yang sama.
  const description = section.querySelector('[data-animation="how-works-description"]');
  const descriptionSplit = prepare(description);

  // Untuk tiap langkah (.how-works-item) buat objek berisi bagian-bagiannya.
  const items = Array.from(section.querySelectorAll(".how-works-item")).map((item) => {
    // head = bagian kepala langkah (nomor/ikon).
    const head = item.querySelector(".how-works-item__head");
    // title = judul langkah. Selector ":not(.color-white-50)" berarti: elemen
    // .body-md yang TIDAK punya class color-white-50.
    const title = item.querySelector(".how-works-item__body .body-md:not(.color-white-50)");
    // text = teks keterangan langkah: elemen .body-md yang punya class
    // color-white-50 (kebalikan dari title).
    const text = item.querySelector(".how-works-item__body .body-md.color-white-50");
    // Sembunyikan bagian kepala (transparan dan digeser ke bawah 30px).
    if (head) gsap.set(head, { opacity: 0, y: 30 });
    // Di HP: title dan text tidak dipecah, cukup disembunyikan dan digeser.
    if (isMobile) {
      if (title) gsap.set(title, { opacity: 0, y: 30 });
      if (text) gsap.set(text, { opacity: 0, y: 30 });
      return { head, title, text };
    }
    // Di desktop: title dan text dipecah per baris (null kalau elemennya tidak ada).
    return {
      head,
      titleSplit: title ? splitLines(title) : null,
      textSplit: text ? splitLines(text) : null,
    };
  });

  // Pasang pemicu pada section memakai ENTER (start "top 88%", sekali saja).
  ScrollTrigger.create({
    trigger: section,
    ...ENTER,
    // Saat section masuk layar, mainkan seluruh adegan berikut.
    onEnter() {
      // Timeline baru = "urutan adegan". Semua tween ditambahkan ke sini dengan waktu
      // mulai masing-masing.
      const tl = gsap.timeline();
      // Pengaturan animasi baris naik untuk judul dan deskripsi section.
      const headLineUp = { y: "0%", duration: 0.8, ease: "power3.out", stagger: 0.08 };
      // fadeUp = muncul sambil naik: opacity 1 dan y kembali ke 0.
      const fadeUp = { opacity: 1, y: 0, duration: 0.7, ease: "power3.out" };
      // "at" = penunjuk waktu (detik) di timeline. Nilainya digeser dengan "at += ..."
      // supaya tiap kelompok mulai sesudah kelompok sebelumnya.
      let at = 0;
      // Judul: kalau ada split naikkan baris-barisnya di detik "at". Kalau tidak
      // (HP) munculkan seluruh elemen. "{ ...fadeUp, duration: 0.8 }" = salin fadeUp
      // lalu timpa duration jadi 0,8.
      if (headlineSplit) tl.to(headlineSplit.lines, headLineUp, at);
      else if (headline) tl.to(headline, { ...fadeUp, duration: 0.8 }, at + 0.2);

      // Geser waktu 0,3 detik: deskripsi mulai sedikit setelah judul.
      at += 0.3;
      // Deskripsi: sama seperti judul.
      if (descriptionSplit) tl.to(descriptionSplit.lines, headLineUp, at);
      else if (description) tl.to(description, { ...fadeUp, duration: 0.8 }, at + 0.2);

      // Geser 0,4 detik lagi: langkah-langkah mulai setelah deskripsi.
      at += 0.4;
      // Untuk tiap langkah (index = nomor urut dari 0).
      items.forEach((item, index) => {
        // Tiap langkah mulai 0,2 detik lebih lambat dari langkah sebelumnya.
        const itemAt = at + 0.2 * index;
        // Bagian kepala langkah muncul.
        if (item.head) tl.to(item.head, fadeUp, itemAt);
        // Di HP: judul dan teks muncul utuh (fadeUp). Di desktop: baris-barisnya naik
        // (LINE_UP). Judul mulai 0,1 detik dan teks 0,2 detik setelah kepala langkah.
        if (isMobile) {
          if (item.title) tl.to(item.title, fadeUp, itemAt + 0.1);
          if (item.text) tl.to(item.text, fadeUp, itemAt + 0.2);
        } else {
          if (item.titleSplit) tl.to(item.titleSplit.lines, LINE_UP, itemAt + 0.1);
          if (item.textSplit) tl.to(item.textSplit.lines, LINE_UP, itemAt + 0.2);
        }
      });
    },
  });
}

// animateFooter = animasi footer. Footer ada di setiap halaman, jadi fungsi ini
// selalu dipakai. Tidak ada JSDoc; pola kerjanya sama: siapkan, lalu pemicu.
export function animateFooter(root, { isMobile }) {
  // Cari elemen footer.
  const footer = root.querySelector(".footer");
  // Kalau tidak ada, berhenti.
  if (!footer) return;

  // visual = gambar footer. Disembunyikan dan digeser 40px ke kiri.
  const visual = footer.querySelector(".footer__visual");
  if (visual) gsap.set(visual, { opacity: 0, x: -40 });
  // logo footer: transparan dan digeser ke bawah 40px.
  const logo = footer.querySelector(".footer-logo");
  if (logo) gsap.set(logo, { opacity: 0, y: 40 });

  // Pecah teks tiap link besar footer per baris. ".map(splitLines)" memanggil
  // fungsi splitLines untuk setiap elemen (map memberikan elemennya sebagai
  // argumen pertama), hasilnya array objek split.
  const linkSplits = Array.from(footer.querySelectorAll(".footer-top__link .h3")).map(splitLines);
  // Hal yang sama untuk teks kontak.
  const contactSplits = Array.from(footer.querySelectorAll(".footer-top__contact .body-lg")).map(
    splitLines,
  );

  // Teks hak cipta (copyright) di footer.
  const copyright = footer.querySelector(".footer__copy .button-sm");
  // Tempat untuk hasil pecahan teks copyright. Awalnya null, diisi kalau di desktop.
  let copyrightSplit = null;
  if (copyright) {
    // HP: sembunyikan dan geser. Desktop: pecah per baris.
    if (isMobile) gsap.set(copyright, { opacity: 0, y: 30 });
    else copyrightSplit = splitLines(copyright);
  }

  // Semua link kecil di footer bagian bawah.
  const bottomLinks = Array.from(footer.querySelectorAll(".footer-bottom__link .button-sm"));
  // Desktop: tiap link dipecah per baris. HP: array kosong (tidak dipecah).
  const bottomLinkSplits = isMobile ? [] : bottomLinks.map(splitLines);
  // HP: link disembunyikan dan digeser ke bawah 30px.
  if (isMobile) gsap.set(bottomLinks, { opacity: 0, y: 30 });

  // madeBy = teks "dibuat oleh". Ada dua versi di HTML: yang ber-class
  // mobile-visible (untuk HP) dan mobile-hidden (untuk desktop). Dipilih sesuai
  // isMobile; yang lain tidak disentuh.
  const madeBy = footer.querySelector(
    isMobile ? ".footer-made-by.mobile-visible" : ".footer-made-by.mobile-hidden",
  );
  // Sembunyikan dan geser ke bawah 20px.
  if (madeBy) gsap.set(madeBy, { opacity: 0, y: 20 });

  // Garis dekorasi bawah: hanya di desktop (di HP null). Garis horizontal.
  const bottomLine = isMobile ? null : footer.querySelector(".footer-bottom__dec");
  // Garis dekorasi vertikal di bagian copyright: hanya di desktop.
  const copyLine = isMobile ? null : footer.querySelector(".footer__copy-dec");
  // Horizontal: lebar dibuat 0%, nanti dibuat tumbuh ke 100%.
  if (bottomLine) gsap.set(bottomLine, { width: "0%" });
  // Vertikal: tinggi dibuat 0%, nanti tumbuh ke 100%.
  if (copyLine) gsap.set(copyLine, { height: "0%" });

  // Pemicu footer: saat footer masuk layar (ENTER) mainkan timeline di bawah.
  ScrollTrigger.create({
    trigger: footer,
    ...ENTER,
    onEnter() {
      // Timeline baru untuk adegan footer.
      const tl = gsap.timeline();
      // fadeUp = muncul sambil naik, 0,7 detik.
      const fadeUp = { opacity: 1, y: 0, duration: 0.7, ease: "power3.out" };
      // "at" = penunjuk waktu di timeline (detik).
      let at = 0;
      // Gambar footer meluncur dari kiri di detik 0.
      if (visual) tl.to(visual, { opacity: 1, x: 0, duration: 0.8, ease: "power3.out" }, at);

      // Geser waktu 0,2 detik.
      at += 0.2;
      // Logo muncul.
      if (logo) tl.to(logo, fadeUp, at);

      // Geser lagi 0,2 detik.
      at += 0.2;
      // Link besar naik satu per satu: tiap link mulai 0,1 detik lebih lambat dari
      // link sebelumnya (at + 0.1 * index).
      linkSplits.forEach((split, index) => tl.to(split.lines, LINE_UP, at + 0.1 * index));

      // Geser 0,3 detik.
      at += 0.3;
      // Teks kontak naik satu per satu.
      contactSplits.forEach((split, index) => tl.to(split.lines, LINE_UP, at + 0.1 * index));

      // Geser 0,3 detik.
      at += 0.3;
      // Copyright: desktop menaikkan baris-barisnya; HP memunculkan seluruh elemen.
      if (copyrightSplit) tl.to(copyrightSplit.lines, LINE_UP, at);
      else if (copyright && isMobile) tl.to(copyright, fadeUp, at);

      // Geser 0,1 detik.
      at += 0.1;
      // Teks "dibuat oleh" muncul.
      if (madeBy) tl.to(madeBy, fadeUp, at);

      // Geser 0,15 detik.
      at += 0.15;
      // Link bawah: kalau ada hasil split (desktop) naikkan baris-barisnya, kalau
      // tidak (HP) munculkan link utuh satu per satu.
      if (bottomLinkSplits.length) {
        bottomLinkSplits.forEach((split, index) => tl.to(split.lines, LINE_UP, at + 0.1 * index));
      } else {
        bottomLinks.forEach((link, index) => tl.to(link, fadeUp, at + 0.1 * index));
      }
      // Garis bawah tumbuh ke lebar 100% (hanya bila ada).
      if (bottomLine)
        tl.to(bottomLine, { width: "100%", duration: 0.8, ease: "power2.inOut" }, at + 0.1);
      // Garis vertikal tumbuh ke tinggi 100% (hanya bila ada).
      if (copyLine)
        tl.to(copyLine, { height: "100%", duration: 0.8, ease: "power2.inOut" }, at + 0.2);
    },
  });
}
