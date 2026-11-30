// ====================================================================
// FILE: split.js
// UNTUK APA : Kumpulan fungsi bantu untuk memecah teks (SplitText) menjadi
//   baris atau huruf, lalu menyiapkan keadaan awalnya (disembunyikan atau
//   diredupkan). Animasi yang menggerakkannya ditulis di file sections/*.
// DIPAKAI DI : sections/home.js, sections/shared.js, sections/pages.js.
// ALUR SINGKAT :
//   1. Section memanggil misalnya splitLines(elemen). Teks dipecah per baris,
//      tiap baris dibungkus kotak yang memotong isi di luarnya, lalu baris
//      digeser turun supaya tersembunyi.
//   2. Fungsi mengembalikan objek "split". Isinya split.lines (daftar baris)
//      dan/atau split.chars (daftar huruf).
//   3. Saat elemen masuk layar, section menganimasikan split.lines kembali ke
//      y: "0%" (naik ke tempat asli) atau split.chars ke warna putih penuh.
// ANALOGI : Teks dipotong jadi per baris seperti kalimat di atas kertas yang
//   digunting memanjang. Tiap potongan ditaruh di belakang jendela sempit
//   (mask), lalu didorong naik satu per satu sehingga tampak "terbit" dari
//   bawah jendela.
// ====================================================================
/**
 * SplitText helpers shared by the section animations.
 * Everything here runs inside a gsap context (useGSAP), so splits and `gsap.set` calls are
 * reverted automatically when the page changes.
 */
// Import gsap dan SplitText dari gsap.js di folder yang sama (plugin sudah
// didaftarkan di sana).
import { gsap, SplitText } from "./gsap";

// export const = nilai tetap (const) yang boleh diimpor file lain.
// DIM_WHITE = putih dengan kepekatan 40% (rgba = merah, hijau, biru, alpha).
// Dipakai untuk huruf yang "redup" sebelum menyala.
export const DIM_WHITE = "rgba(255,255,255,0.4)";
// WHITE = putih penuh (alpha 1), warna akhir huruf setelah menyala.
export const WHITE = "rgba(255,255,255,1)";

// LEADING_SPACE = "pola pencari" (regular expression, ditulis di antara garis
// miring / /) untuk spasi di AWAL teks.
// ^ = awal teks. (?:&nbsp;|\xA0| ) = salah satu dari: tulisan &nbsp;, karakter
// spasi tak terputus (\xA0), atau spasi biasa. Tanda + = satu atau lebih
// berturut-turut. Dipakai untuk mengembalikan "indent" spasi di awal paragraf.
const LEADING_SPACE = /^((?:&nbsp;|\xA0| )+)/;

/** Wraps every line in an overflow-hidden box so it can slide up into view. */
// maskLines(lines) = bungkus tiap baris dengan sebuah "kotak" (mask). Parameter
// lines adalah daftar elemen baris hasil SplitText.
function maskLines(lines) {
  // forEach = ulangi untuk tiap baris. "(line) => { ... }" adalah arrow function
  // (fungsi ringkas) yang menerima satu baris.
  lines.forEach((line) => {
    // Buat elemen div baru di memori (belum tampil di halaman).
    const mask = document.createElement("div");
    // overflow: hidden = apa pun yang keluar dari kotak ini dipotong dan tidak
    // terlihat. Inilah yang membuat baris yang digeser turun tidak tampak.
    mask.style.overflow = "hidden";
    // Taruh kotak mask tepat di posisi baris berada (insertBefore = sisipkan
    // sebelum elemen tertentu, di dalam induk yang sama).
    line.parentNode.insertBefore(mask, line);
    // Pindahkan baris ke DALAM kotak mask (appendChild = jadikan anak). Hasilnya:
    // mask membungkus baris, seperti foto di dalam bingkai.
    mask.appendChild(line);
  });
}

/** SplitText drops leading non-breaking spaces (used as a text indent); put them back. */
// restoreLeadingSpace = fungsi pengembali spasi di awal teks.
// Parameter: originalHtml (HTML asli sebelum dipecah), parent (tempat spasi
// dimasukkan), beforeNode (spasi disisipkan tepat sebelum elemen ini).
function restoreLeadingSpace(originalHtml, parent, beforeNode) {
  // String.match(pola) mengembalikan hasil pencocokan, atau null kalau tidak ada
  // spasi di awal. match[0] adalah teks spasi yang cocok.
  const match = originalHtml.match(LEADING_SPACE);
  // "||" artinya "atau". Kalau tidak ada spasi di awal, atau parent tidak ada,
  // berhenti (return) tanpa melakukan apa-apa.
  if (!match || !parent) return;
  // Buat elemen span baru untuk menampung spasi.
  const span = document.createElement("span");
  // innerHTML = isi HTML elemen. Dipakai (bukan textContent) supaya tulisan
  // &nbsp; dibaca sebagai spasi, bukan sebagai teks "&nbsp;".
  span.innerHTML = match[0];
  // Sisipkan span berisi spasi itu sebelum beforeNode.
  parent.insertBefore(span, beforeNode);
}

/** Lines start hidden below their mask; animate `split.lines` to `{ y: "0%" }`. */
// splitLines = pecah teks menjadi BARIS, pasang mask, lalu sembunyikan baris di
// bawah mask. Parameter element = elemen teks yang mau dipecah.
export function splitLines(element) {
  // new SplitText(elemen, opsi) = buat objek pemecah teks dari elemen itu.
  // type: "lines" = pecah per baris (baris sesuai pembungkusan teks di layar).
  // linesClass = nama class CSS yang ditambahkan ke tiap baris.
  const split = new SplitText(element, { type: "lines", linesClass: "split-line" });
  // Bungkus tiap baris dengan mask (lihat maskLines di atas).
  maskLines(split.lines);
  // gsap.set(target, nilai) = ubah langsung tanpa animasi. y: "100%" = geser
  // turun sejauh 100% tinggi baris itu sendiri, jadi baris ada di bawah mask dan
  // terpotong (tak terlihat).
  gsap.set(split.lines, { y: "100%" });
  // Kembalikan objek split supaya pemanggil bisa menganimasikan split.lines.
  return split;
}

/**
 * Lines slide up and characters start dimmed; animate `split.lines` to `{ y: "0%" }` and
 * `split.chars` to `{ color: WHITE }`.
 */
// splitLinesAndChars = pecah teks menjadi baris DAN huruf. Baris disembunyikan
// di bawah mask, huruf diredupkan.
// Parameter ketiga "{ keepIndent = false } = {}" = destructuring dengan nilai
// bawaan: kalau pemanggil tidak mengirim apa-apa, keepIndent bernilai false.
// charsClass = nama class CSS untuk tiap huruf.
export function splitLinesAndChars(element, charsClass, { keepIndent = false } = {}) {
  // Simpan HTML asli SEBELUM dipecah, karena SplitText membuang spasi tak
  // terputus (&nbsp;) di awal teks dan kita mungkin perlu mengembalikannya.
  const html = element.innerHTML;
  // type: "lines,chars" = pecah menjadi baris sekaligus huruf.
  const split = new SplitText(element, {
    type: "lines,chars",
    linesClass: "split-line",
    charsClass,
  });
  // Kalau diminta mempertahankan indent dan ada baris pertama, kembalikan spasi
  // awal ke baris pertama (sebelum isi pertamanya).
  if (keepIndent && split.lines.length)
    restoreLeadingSpace(html, split.lines[0], split.lines[0].firstChild);
  // Bungkus baris dengan mask.
  maskLines(split.lines);
  // Geser baris ke bawah mask, supaya tersembunyi.
  gsap.set(split.lines, { y: "100%" });
  // Beri semua huruf warna putih redup. Nanti dinyalakan oleh BRIGHTEN.
  gsap.set(split.chars, { color: DIM_WHITE });
  // Kembalikan objek split (berisi split.lines dan split.chars).
  return split;
}

/** Dimmed characters without line masks (mobile variant). */
// splitDimChars = versi untuk HP: hanya pecah per huruf (tanpa baris dan tanpa
// mask), huruf diredupkan.
export function splitDimChars(element, charsClass, { keepIndent = false } = {}) {
  // Simpan HTML asli untuk keperluan mengembalikan spasi awal.
  const html = element.innerHTML;
  // type: "chars" = pecah per huruf saja.
  const split = new SplitText(element, { type: "chars", charsClass });
  // Kembalikan spasi awal tepat sebelum huruf pertama (di dalam induk huruf itu).
  if (keepIndent && split.chars.length)
    restoreLeadingSpace(html, split.chars[0].parentNode, split.chars[0]);
  // Redupkan semua huruf.
  gsap.set(split.chars, { color: DIM_WHITE });
  return split;
}

/** Characters start invisible and are typed in with `typeIn()`. */
// splitTypewriter = efek "mesin ketik": pecah per huruf, semua huruf
// disembunyikan dulu (opacity 0 = tak terlihat). Dimunculkan satu per satu
// dengan typeIn().
export function splitTypewriter(element) {
  const split = new SplitText(element, { type: "chars", charsClass: "tw-char" });
  gsap.set(split.chars, { opacity: 0 });
  return split;
}

/** Tween vars that type characters in one after another. */
// typeIn(stagger) mengembalikan objek pengaturan tween untuk gsap.to. Kata
// "tween" artinya satu potongan animasi dari nilai awal ke nilai akhir.
// stagger = jeda mulai antar huruf (detik).
export function typeIn(stagger) {
  return {
    // keyframes = daftar langkah yang dijalankan berurutan untuk TIAP huruf.
    keyframes: [
      // Langkah 1: huruf jadi setengah terlihat (opacity 0,4) dalam 0,06 detik.
      // ease "none" = kecepatan konstan, tanpa percepatan.
      { opacity: 0.4, duration: 0.06, ease: "none" },
      // Langkah 2: huruf jadi jelas penuh (opacity 1) dalam 0,18 detik. "power1.out" =
      // mulai cepat lalu melambat di akhir.
      { opacity: 1, duration: 0.18, ease: "power1.out" },
    ],
    // stagger = tiap huruf mulai sedikit lebih lambat daripada huruf sebelumnya,
    // sehingga terlihat seperti diketik. (Singkatan dari "stagger: stagger".)
    stagger,
  };
}

/** Tween vars that brighten dimmed characters one after another. */
// BRIGHTEN = pengaturan tween untuk menyalakan huruf redup menjadi putih penuh
// satu per satu: color jadi WHITE, tiap huruf 0,08 detik, tanpa percepatan
// ("none"), dan jeda antar huruf (stagger) 0,008 detik. Dipakai bersama
// gsap.to(split.chars, BRIGHTEN).
export const BRIGHTEN = { color: WHITE, duration: 0.08, ease: "none", stagger: 0.008 };
