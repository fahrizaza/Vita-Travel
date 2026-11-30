// ====================================================================
// FILE: reveal.js
// UNTUK APA : Animasi "muncul saat di-scroll" yang cukup ditulis lewat atribut
//   di JSX, tanpa kode tambahan. Contoh: <div data-anim="fade-up"> akan
//   transparan dan agak turun di awal, lalu naik pelan sambil menjadi jelas saat
//   elemen itu masuk layar.
// DIPAKAI DI : dipanggil oleh initPageAnimations.js (initReveal). Atributnya
//   ditulis di JSX halaman, misalnya NotFoundPage.jsx, PrivacyPage.jsx.
// ALUR SINGKAT :
//   1. Cari semua elemen yang punya atribut data-anim di dalam halaman.
//   2. Kalau isi data-anim adalah nama preset yang dikenal (PRESETS), siapkan
//      keadaan awalnya (disembunyikan) dengan gsap.set.
//   3. Buat ScrollTrigger: saat elemen masuk layar, gsap.to membawa elemen ke
//      keadaan normal.
//   4. Nilai data-anim yang bukan preset (misalnya "statistic-h2") dilewati,
//      karena dipakai sebagai penanda oleh file di sections/.
// ATRIBUT OPSIONAL (dibaca lewat element.dataset) :
//   data-anim-duration, data-anim-delay, data-anim-distance, data-anim-ease,
//   data-anim-start, data-anim-once, data-anim-stagger.
// CATATAN : Header.jsx berada di luar pembungkus halaman, jadi data-anim
//   "fade-down" miliknya tidak diproses di sini, tetapi oleh Header.jsx sendiri.
// ====================================================================
/**
 * Declarative scroll reveals: any element with `data-anim="<preset>"` animates in when it
 * scrolls into view. Optional attributes: data-anim-duration, data-anim-delay,
 * data-anim-distance, data-anim-ease, data-anim-start, data-anim-once, data-anim-stagger
 * (staggers the element's children instead of the element itself).
 */
// Import gsap (mesin animasi) dan ScrollTrigger (pemicu saat elemen masuk
// layar) dari gsap.js di folder yang sama. Sengaja bukan dari paket "gsap"
// langsung, supaya plugin sudah terdaftar.
import { gsap, ScrollTrigger } from "./gsap";

// Nilai bawaan kalau elemen tidak menulis atribut sendiri:
// - duration: lama animasi 0,8 detik.
// - distance: jarak geser awal 40 piksel.
// - ease: "power3.out" = gerakan mulai cepat lalu melambat di akhir (seperti
//   bola yang menggelinding lalu pelan-pelan berhenti).
// - start: kapan animasi dimulai. "top 88%" = ketika sisi atas elemen
//   mencapai titik 88% dari tinggi layar (diukur dari atas layar), yaitu sudah
//   hampir di bagian bawah layar.
const DEFAULTS = { duration: 0.8, distance: 40, ease: "power3.out", start: "top 88%" };

// PRESETS = daftar "resep" keadaan AWAL. Tiap resep adalah fungsi yang
// mengembalikan objek { from: ... } berisi keadaan awal elemen. Kurung di
// sekitar kurung kurawal, "=> ({ ... })", dipakai supaya JavaScript membaca
// kurung kurawal itu sebagai objek, bukan blok kode.
// Arti properti GSAP di bawah: opacity = tingkat transparansi (0 tak terlihat,
// 1 normal), x = geser ke kanan (negatif = ke kiri), y = geser ke bawah
// (negatif = ke atas), scale = ukuran (1 = ukuran asli).
// Tujuan animasinya selalu sama, yaitu kembali ke opacity 1, x 0, y 0, scale 1.
const PRESETS = {
  // "fade": hanya transparan di awal lalu muncul perlahan.
  fade: () => ({ from: { opacity: 0 } }),
  // "fade-up": mulai transparan dan digeser ke bawah sejauh distance, jadi saat
  // animasi elemen bergerak naik. Nama kuncinya memakai tanda kutip karena
  // mengandung tanda minus.
  "fade-up": (distance) => ({ from: { opacity: 0, y: distance } }),
  // "fade-up-big": sama seperti fade-up tetapi jaraknya tetap 200 piksel (tidak
  // memakai distance).
  "fade-up-big": () => ({ from: { opacity: 0, y: 200 } }),
  // "fade-down": mulai digeser ke atas (y negatif), lalu turun ke tempatnya.
  "fade-down": (distance) => ({ from: { opacity: 0, y: -distance } }),
  // "fade-left": mulai di sebelah kiri (x negatif), lalu bergeser ke kanan.
  "fade-left": (distance) => ({ from: { opacity: 0, x: -distance } }),
  // "fade-right": mulai di sebelah kanan, lalu bergeser ke kiri.
  "fade-right": (distance) => ({ from: { opacity: 0, x: distance } }),
  // "zoom-in": mulai agak kecil (85%), lalu membesar ke ukuran asli.
  "zoom-in": () => ({ from: { opacity: 0, scale: 0.85 } }),
  // "zoom-out": mulai agak besar (115%), lalu mengecil ke ukuran asli.
  "zoom-out": () => ({ from: { opacity: 0, scale: 1.15 } }),
  // "blur-in": mulai buram (blur 12px) dan transparan. clearProps: "filter"
  // berarti setelah animasi selesai, properti filter dihapus dari style
  // elemen supaya tidak ada sisa style filter yang tertinggal.
  "blur-in": () => ({ from: { opacity: 0, filter: "blur(12px)" }, clearProps: "filter" }),
};

// Fungsi kecil untuk membaca satu atribut data-anim-... dari elemen.
// element.dataset adalah kumpulan atribut yang diawali "data-", dengan nama
// ditulis camelCase: data-anim-delay menjadi dataset.animDelay.
// Operator "??" artinya: pakai nilai kiri, tetapi kalau kosong (null atau
// undefined, artinya atributnya tidak ditulis) pakai nilai cadangan (fallback).
// Catatan: nilai dari dataset selalu berupa teks (string).
function option(element, key, fallback) {
  return element.dataset[key] ?? fallback;
}

// Fungsi utama. root = pembungkus halaman. "export" membuatnya bisa dipanggil
// dari initPageAnimations.js.
export function initReveal(root) {
  // querySelectorAll("[data-anim]") = ambil semua elemen di dalam root yang punya
  // atribut data-anim (berapa pun isinya). forEach = ulangi kode di dalam kurung
  // untuk tiap elemen. "(element) => { ... }" adalah arrow function (fungsi
  // ringkas tanpa nama) yang menerima satu elemen.
  root.querySelectorAll("[data-anim]").forEach((element) => {
    // Cari resep yang namanya sama dengan isi atribut. Tanda [ ] dipakai karena
    // namanya dibaca dari variabel. Kalau namanya tidak ada di PRESETS, hasilnya
    // undefined.
    const preset = PRESETS[element.dataset.anim];
    // Bukan preset reveal: lewati elemen ini. "return" di dalam forEach berarti
    // lanjut ke elemen berikutnya.
    if (!preset) return; // other data-anim values are handled by the section animations

    // stagger = jeda waktu antar anak elemen. parseFloat mengubah teks "0.1"
    // menjadi angka 0.1. Nilai bawaan 0 (tanpa stagger).
    const stagger = parseFloat(option(element, "animStagger", 0));
    // once = apakah animasi hanya sekali. Hasilnya true kecuali atribut
    // data-anim-once ditulis persis "false". (!== artinya "tidak sama persis").
    const once = option(element, "animOnce", "true") !== "false";
    // Panggil resep dengan nilai jarak. Hasilnya objek, lalu diambil dua
    // propertinya dengan destructuring: from (keadaan awal) dan clearProps (hanya
    // ada di preset blur-in, selain itu undefined).
    const { from, clearProps } = preset(
      parseFloat(option(element, "animDistance", DEFAULTS.distance)),
    );
    // Operator "? :" (ternary) = "kalau stagger lebih dari 0, pakai anak-anak
    // elemen (element.children), kalau tidak pakai elemen itu sendiri".
    // Dengan stagger, anak-anaknya muncul satu per satu, bukan sekaligus.
    const targets = stagger > 0 ? element.children : element;

    // gsap.set(target, nilai) = ubah langsung SEKARANG juga tanpa animasi.
    // Di sini dipakai untuk menyembunyikan elemen (keadaan awal) sebelum waktunya
    // muncul.
    gsap.set(targets, from);
    // ScrollTrigger.create({...}) = pasang "pemicu": GSAP memantau scroll dan
    // menjalankan fungsi saat elemen mencapai titik tertentu di layar.
    ScrollTrigger.create({
      // trigger = elemen yang dipantau.
      trigger: element,
      // start = titik pemicu, bisa diubah lewat data-anim-start (lihat DEFAULTS).
      start: option(element, "animStart", DEFAULTS.start),
      // once: true = pemicu hanya bekerja satu kali lalu mati. Animasi tidak
      // diulang setiap kali kita scroll naik turun.
      once,
      // onEnter = fungsi yang dijalankan ketika scroll melewati titik start ke arah
      // bawah (elemen baru masuk layar dari bawah).
      onEnter: () =>
        // gsap.to(target, nilai) = animasikan dari keadaan SAAT INI menuju nilai yang
        // ditulis. Karena awalnya sudah disembunyikan oleh gsap.set, hasilnya elemen
        // bergerak dari keadaan tersembunyi ke keadaan normal.
        gsap.to(targets, {
          // Tujuan animasi: kembali ke keadaan normal (jelas, tidak bergeser, ukuran asli).
          opacity: 1,
          x: 0,
          y: 0,
          scale: 1,
          // Hanya untuk preset blur-in: "...(kondisi && {...})" = sebar (spread)
          // objek di sebelah kanan ke dalam objek ini kalau clearProps ada. Kalau
          // clearProps undefined, tidak ada yang ditambahkan. Isinya: animasikan blur ke 0,
          // lalu hapus properti filter dari elemen setelah selesai.
          ...(clearProps && { filter: "blur(0px)", clearProps }),
          // duration = lama animasi (detik).
          duration: parseFloat(option(element, "animDuration", DEFAULTS.duration)),
          // delay = tunggu sekian detik dulu sebelum mulai.
          delay: parseFloat(option(element, "animDelay", 0)),
          // ease = pola kecepatan gerakan.
          ease: option(element, "animEase", DEFAULTS.ease),
          // stagger = jeda antar target. Kalau 0, semua target bergerak bersamaan.
          // (Penulisan "stagger," adalah singkatan dari "stagger: stagger".)
          stagger,
        }),
      // onLeaveBack = fungsi yang dijalankan ketika kita scroll naik melewati titik
      // start (elemen keluar lagi ke bawah layar). Kalau once true tidak melakukan
      // apa-apa (undefined). Kalau tidak, elemen disembunyikan lagi supaya
      // animasinya bisa diputar ulang saat di-scroll turun lagi.
      onLeaveBack: once ? undefined : () => gsap.set(targets, from),
    });
  });
}
