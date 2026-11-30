// ====================================================================
// FILE: initPageAnimations.js
// UNTUK APA : "Daftar tugas" animasi. Satu fungsi di sini memanggil semua
//   fungsi animasi satu per satu: animasi reveal (reveal.js), lalu animasi
//   khusus tiap section (sections/home.js, sections/shared.js,
//   sections/pages.js).
// DIPAKAI DI : usePageAnimations.js (hook yang dipanggil dari
//   components/layout/RootLayout.jsx).
// ALUR SINGKAT :
//   1. RootLayout memanggil usePageAnimations(wrapperRef).
//   2. Di dalam useGSAP, usePageAnimations memanggil initPageAnimations(wrapper,
//      { isMobile }).
//   3. initPageAnimations memanggil initReveal lalu fungsi animate... milik tiap
//      section. Tiap fungsi mencari bagiannya sendiri di halaman. Kalau bagian itu
//      tidak ada di halaman yang sedang dibuka, fungsi itu langsung berhenti.
// CARA ATRIBUT DI JSX DIBACA :
//   - data-anim="fade-up" dan sejenisnya (nama preset) dibaca reveal.js.
//   - data-anim="nama-bagian" atau data-animation="nama-bagian" hanyalah
//     "penanda" di JSX. Fungsi di sections/* mencarinya dengan
//     querySelector('[data-anim="..."]') atau '[data-animation="..."]'.
// ====================================================================

// Import dengan kurung kurawal = ambil satu fungsi bernama initReveal dari file
// reveal.js. "./reveal" artinya file reveal di folder yang sama (ekstensi .js
// boleh dihilangkan).
import { initReveal } from "./reveal";
// Import beberapa fungsi sekaligus dari sections/home.js (animasi section di
// halaman Home). Tiap nama di dalam kurung kurawal adalah satu fungsi yang
// di-export dari file itu.
import {
  animateAbout,
  animateCombine,
  animateDestination,
  animateIntro,
  animatePractitioners,
  animateStatistic,
} from "./sections/home";
// Fungsi animasi khusus halaman lain: retreat, coaches, contacts, dan
// pinLegalNav (menempelkan daftar isi di halaman Privacy dan Terms).
import {
  animateContactsPage,
  animateCoachesPage,
  animateRetreatPage,
  pinLegalNav,
} from "./sections/pages";
// Fungsi animasi untuk section yang muncul di beberapa halaman sekaligus:
// kartu retreat, bagian "How it works", dan footer.
import { animateFeatured, animateFooter, animateHowWorks } from "./sections/shared";

/**
 * Sets up every scroll animation found inside `root`. Each initializer does nothing when its
 * section is not on the current page. Must run inside a gsap context (see usePageAnimations).
 */
// export function = fungsi yang boleh dipakai file lain (di sini dipakai oleh
// usePageAnimations.js).
// Parameter pertama, root, adalah elemen pembungkus halaman (.page-wrapper).
// Parameter kedua, options, adalah objek pengaturan. Isinya saat ini
// { isMobile }, yaitu true bila layar selebar HP. Tiap fungsi animate...
// menerimanya dan mengambil isMobile dengan destructuring
// ("{ isMobile }" = ambil properti isMobile dari objek).
export function initPageAnimations(root, options) {
  // Animasi reveal berbasis atribut data-anim (elemen muncul saat di-scroll).
  initReveal(root);
  // Animasi section Home: hero (tombol di HP), statistik, about, combine,
  // destination, dan practitioners.
  animateIntro(root, options);
  animateStatistic(root, options);
  animateAbout(root, options);
  // Featured (kartu retreat) dipakai di Home dan di halaman retreat.
  animateFeatured(root, options);
  animateCombine(root, options);
  animateDestination(root, options);
  // How it works dipakai di Home dan di halaman Coaches ("Our values").
  animateHowWorks(root, options);
  animatePractitioners(root, options);
  // Footer ada di setiap halaman.
  animateFooter(root, options);
  // Animasi khusus halaman retreat, coaches, dan contacts.
  animateRetreatPage(root, options);
  animateCoachesPage(root, options);
  animateContactsPage(root, options);
  // Menempelkan (pin) daftar isi di halaman Privacy dan Terms (desktop saja).
  pinLegalNav(root, options);
}
