// ====================================================================
// FILE: gsap.js
// UNTUK APA : "Pintu masuk tunggal" ke GSAP. GSAP adalah library (kumpulan
//   kode siap pakai) untuk membuat animasi di web. File ini mengambil GSAP
//   beserta plugin-nya, mendaftarkan plugin itu satu kali, lalu mengekspornya
//   lagi supaya file lain cukup mengimpor dari sini.
// DIPAKAI DI : usePageAnimations.js, reveal.js, split.js, dan semua file di
//   sections/ (folder animations), serta components/layout/Header.jsx dan
//   lib/scroll.js.
// ALUR SINGKAT :
//   1. File ini dijalankan satu kali, saat pertama kali ada file yang
//      mengimpornya.
//   2. gsap.registerPlugin(...) memberi tahu GSAP plugin mana yang akan dipakai.
//   3. File lain mengambil gsap dan plugin dari sini, bukan langsung dari paket
//      "gsap", supaya pendaftaran PASTI sudah terjadi sebelum plugin dipakai.
// RANTAI FILE ANIMASI :
//   gsap.js -> usePageAnimations.js -> initPageAnimations.js
//           -> reveal.js dan sections/* (yang memakai split.js)
// ====================================================================
/**
 * Single place where GSAP plugins are registered. Import gsap and its plugins from here so the
 * registration always happens before use.
 */
// "import { nama } from 'paket'" artinya: ambil bagian bernama "nama" dari
// paket atau file lain supaya bisa dipakai di file ini. Tanda kurung kurawal
// berarti "ambil yang bernama ini saja".
// useGSAP = hook (fungsi khusus React yang namanya diawali "use") dari paket
// resmi "@gsap/react". Kerjanya mirip useEffect, tetapi khusus animasi: semua
// animasi yang dibuat di dalamnya otomatis dibatalkan saat komponen hilang atau
// datanya berubah, jadi animasi lama tidak menumpuk.
import { useGSAP } from "@gsap/react";
// gsap = mesin utama animasi. Dari sinilah kita memanggil gsap.to (animasikan
// ke nilai tertentu), gsap.set (ubah langsung tanpa animasi), dan
// gsap.timeline (urutan adegan animasi).
import { gsap } from "gsap";
// ScrollSmoother = plugin untuk scroll yang halus. Halaman tidak langsung
// "loncat" saat di-scroll, tetapi meluncur pelan seperti bergerak di atas es.
import { ScrollSmoother } from "gsap/ScrollSmoother";
// ScrollToPlugin = plugin yang membuat posisi scroll bisa dianimasikan,
// misalnya gsap.to(window, { scrollTo: ... }) untuk meluncur ke bagian tertentu
// halaman (dipakai di lib/scroll.js).
import { ScrollToPlugin } from "gsap/ScrollToPlugin";
// ScrollTrigger = plugin "pemicu saat elemen masuk layar". Dengannya kita bisa
// bilang: "jalankan animasi ini ketika elemen X sudah muncul di layar".
import { ScrollTrigger } from "gsap/ScrollTrigger";
// SplitText = plugin untuk memecah teks menjadi baris atau huruf, supaya tiap
// baris atau huruf bisa dianimasikan sendiri-sendiri (lihat split.js).
import { SplitText } from "gsap/SplitText";

// registerPlugin = "daftarkan plugin ke GSAP". Plugin yang belum didaftarkan
// bisa tidak bekerja, jadi baris ini harus berjalan sebelum plugin dipakai.
// Itu sebabnya semua file mengimpor dari sini.
gsap.registerPlugin(useGSAP, ScrollTrigger, ScrollSmoother, ScrollToPlugin, SplitText);

// "export { ... }" = sediakan kembali nama-nama ini supaya file lain bisa
// mengimpornya dari "./gsap". Jadi file lain tidak perlu tahu letak paket
// aslinya.
export { gsap, ScrollSmoother, ScrollToPlugin, ScrollTrigger, SplitText, useGSAP };
