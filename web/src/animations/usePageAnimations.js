// ====================================================================
// FILE: usePageAnimations.js
// UNTUK APA : Hook (fungsi khusus React, namanya diawali "use") yang
//   menyalakan scroll halus (ScrollSmoother) dan semua animasi scroll untuk
//   halaman yang sedang dibuka. Animasi dibuat ulang setiap pindah halaman atau
//   saat layar melewati batas ukuran HP.
// DIPAKAI DI : components/layout/RootLayout.jsx, yaitu
//   usePageAnimations(wrapperRef). wrapperRef menunjuk elemen .page-wrapper
//   yang membungkus semua halaman.
// ALUR SINGKAT (rantai file animasi) :
//   gsap.js -> usePageAnimations.js -> initPageAnimations.js -> reveal.js dan
//   sections/* (yang memakai split.js)
//   1. Baca pathname (alamat halaman) dan isMobile (layar sebesar HP?).
//   2. useLayoutEffect: scroll ke paling atas tiap pindah halaman.
//   3. useGSAP: buat ScrollSmoother, panggil initPageAnimations, dan pasang
//      pemantau perubahan tinggi halaman.
//   4. Saat pathname atau isMobile berubah, useGSAP membatalkan semua animasi
//      lama (revert), lalu mengulang langkah 3 untuk halaman baru.
// CARA ATRIBUT DI JSX DIBACA : data-anim="fade-up" (nama preset) dibaca
//   reveal.js. data-anim="nama-bagian" dan data-animation="nama-bagian" hanyalah
//   penanda yang dicari oleh fungsi animate... di sections/* memakai
//   querySelector. Keduanya dicari di dalam wrapper yang dikirim ke
//   initPageAnimations.
// ====================================================================

// Import useLayoutEffect dari React. useLayoutEffect mirip useEffect (kode yang
// dijalankan sesudah komponen tampil/berubah), tetapi dijalankan SEBELUM browser
// menggambar layar. Cocok untuk hal yang harus beres dulu, seperti scroll ke atas.
import { useLayoutEffect } from "react";
// useLocation dari react-router = hook yang memberi tahu alamat (URL) halaman
// sekarang. Dipakai untuk tahu kapan pengguna pindah halaman.
import { useLocation } from "react-router";
// useIsMobile = hook buatan sendiri (hooks/useMediaQuery.js) yang menjawab true
// kalau lebar layar 479px atau kurang (ukuran HP). "../" artinya naik satu
// folder dari folder animations ke folder src.
import { useIsMobile } from "../hooks/useMediaQuery";
// Ambil ScrollSmoother (scroll halus), ScrollTrigger (pemicu saat elemen masuk
// layar), dan useGSAP (hook animasi dari GSAP) dari gsap.js.
import { ScrollSmoother, ScrollTrigger, useGSAP } from "./gsap";
// initPageAnimations = fungsi yang memasang semua animasi halaman (lihat
// initPageAnimations.js).
import { initPageAnimations } from "./initPageAnimations";

/**
 * ScrollTrigger re-measures on window "load", but pages are rendered after that event and their
 * images keep loading afterwards. Re-measure whenever the content height changes, otherwise
 * pins and reveal positions stay where the page was before its images arrived.
 */
// refreshWhenContentResizes(content) = pantau tinggi elemen content. Kalau
// tingginya berubah (misalnya karena gambar selesai dimuat), suruh ScrollTrigger
// mengukur ulang. Mengembalikan fungsi pembersih.
function refreshWhenContentResizes(content) {
  // let = variabel yang nilainya boleh diganti nanti (beda dengan const).
  // offsetHeight = tinggi elemen dalam piksel. Disimpan untuk dibandingkan.
  let height = content.offsetHeight;
  // Wadah untuk id timer. Belum diisi, nilainya baru ada nanti.
  let timer;
  // ResizeObserver = alat bawaan browser yang memanggil fungsi kita setiap kali
  // ukuran sebuah elemen berubah, seperti "alarm perubahan ukuran".
  const observer = new ResizeObserver(() => {
    // Kalau tingginya ternyata sama dengan yang tersimpan, abaikan (return =
    // keluar dari fungsi).
    if (content.offsetHeight === height) return;
    // Simpan tinggi yang baru.
    height = content.offsetHeight;
    // Batalkan timer sebelumnya yang belum sempat jalan.
    clearTimeout(timer);
    // setTimeout(fungsi, 150) = jalankan fungsi 150 milidetik lagi. Karena timer
    // lama dibatalkan di atas, refresh baru terjadi setelah tinggi berhenti
    // berubah selama 150 ms (teknik ini disebut debounce), supaya tidak mengukur
    // ulang berkali-kali.
    // ScrollTrigger.refresh() = hitung ulang semua titik start dan end pemicu,
    // seperti mengukur ulang denah ruangan setelah barang-barangnya bergeser.
    timer = setTimeout(() => ScrollTrigger.refresh(), 150);
  });
  // Mulai memantau elemen content.
  observer.observe(content);
  // Kembalikan fungsi pembersih ("cleanup"). Fungsi ini dipanggil nanti saat
  // animasi dibatalkan, supaya pemantau dan timer tidak tertinggal.
  return () => {
    // Berhenti memantau perubahan ukuran.
    observer.disconnect();
    // Batalkan timer yang masih menunggu.
    clearTimeout(timer);
  };
}

/**
 * Smooth scrolling plus every scroll animation of the current page.
 *
 * Everything is created inside a gsap context, so on navigation (or when crossing the mobile
 * breakpoint) the previous smoother, ScrollTriggers, SplitText splits and inline styles are
 * reverted before the new page is set up.
 */
// export function = hook yang bisa dipakai file lain. wrapperRef = "ref" (hasil
// useRef) milik RootLayout yang menunjuk elemen .page-wrapper. Isi elemennya
// ada di wrapperRef.current.
export function usePageAnimations(wrapperRef) {
  // useLocation() mengembalikan objek info URL. Dengan destructuring "{ pathname }"
  // kita ambil bagian pathname saja, contohnya "/coaches". Nilainya berubah
  // setiap pindah halaman, sehingga hook ini dijalankan ulang.
  const { pathname } = useLocation();
  // isMobile = true kalau layar selebar HP. Dipakai agar animasi di HP dibuat
  // lebih sederhana.
  const isMobile = useIsMobile();

  // useLayoutEffect(fungsi, [pathname]) = jalankan fungsi sesudah tiap perubahan
  // pathname (array di akhir disebut array dependensi: efek hanya diulang kalau
  // isinya berubah). window.scrollTo(0, 0) = gulir ke paling atas halaman.
  // Alasan: halaman baru harus mulai dari atas, dan ini dipanggil SEBELUM
  // ScrollSmoother dibuat ulang.
  // A new page starts at the top. Declared first so it runs before the smoother is re-created.
  useLayoutEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  // useGSAP(fungsi, pengaturan) = wadah ("context") GSAP. Semua animasi dan
  // ScrollTrigger yang dibuat di dalam fungsi dicatat, lalu otomatis dibatalkan
  // (revert = dikembalikan ke keadaan sebelum animasi) saat dibersihkan.
  useGSAP(
    () => {
      // wrapperRef.current = elemen .page-wrapper (pembungkus yang tidak bergerak).
      const wrapper = wrapperRef.current;
      // content = elemen .main-wrapper di dalam wrapper. Isi halaman (dan footer)
      // ada di sini dan inilah yang "meluncur" saat di-scroll.
      const content = wrapper.querySelector(".main-wrapper");
      // ScrollSmoother.create({...}) = nyalakan scroll halus.
      // wrapper = pembungkus yang diam di layar. content = isi yang digeser mengikuti
      // scroll. smooth: 1.2 = isi butuh sekitar 1,2 detik untuk "mengejar" posisi
      // scroll, jadi geraknya terasa meluncur. effects: true = mengaktifkan efek
      // per-elemen lewat atribut data-speed atau data-lag (di folder src tidak ada
      // elemen yang memakainya).
      ScrollSmoother.create({ wrapper, content, smooth: 1.2, effects: true });
      // Pasang semua animasi halaman. "{ isMobile }" adalah objek dengan satu
      // properti (singkatan dari "{ isMobile: isMobile }").
      initPageAnimations(wrapper, { isMobile });
      // Kembalikan fungsi pembersih dari refreshWhenContentResizes. useGSAP akan
      // memanggilnya saat animasi dibatalkan.
      return refreshWhenContentResizes(content);
    },
    // Pengaturan useGSAP:
    // scope: wrapperRef = pencarian selector di dalam fungsi dibatasi pada elemen
    // wrapper ini.
    // dependencies: [pathname, isMobile] = seperti array dependensi useEffect:
    // fungsi dijalankan ulang kalau salah satunya berubah.
    // revertOnUpdate: true = sebelum dijalankan ulang, semua animasi lama
    // dibatalkan dulu. Tanpa ini, animasi lama baru dibatalkan saat komponen
    // dilepas (unmount), sehingga animasi bisa menumpuk.
    { scope: wrapperRef, dependencies: [pathname, isMobile], revertOnUpdate: true },
  );
}
