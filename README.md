# UC Makassar — Academic Facility Portal

Frontend portal peminjaman ruangan dan aset kampus yang dikonversi dari `index.html` hasil ekspor desain Figma menjadi aplikasi **React + TypeScript + Vite**.

## Menjalankan proyek

```bash
npm install
npm run dev
```

Buka URL yang ditampilkan Vite di terminal (biasanya `http://localhost:5173`).

## Perintah lain

```bash
npm run build    # Type-check dan build produksi
npm run preview  # Preview hasil build produksi
npm test         # Menjalankan pengujian
```

## Alur pengguna

1. Cari fasilitas atau gunakan filter kategori, tipe, dan lantai/aset.
2. Klik **Book Room** atau **Reserve Asset**.
3. Pilih slot kosong pada kalender mingguan.
4. Isi formulir lalu klik **Submit for Approval**.
5. Booking baru muncul di **Booking History** dengan status **Pending**.
6. Klik **Details** untuk melihat histori approval dan **Booking Table** untuk jadwalnya.
7. Booking milik pengguna yang masih pending dapat dibatalkan.
8. Jadwal dan riwayat dapat diunduh sebagai CSV.

Booking baru disimpan di `localStorage` browser dengan key `ucm-booking-demo-v1`. Data contoh dan proses approval masih berupa data frontend; integrasi API/backend dapat ditambahkan kemudian tanpa mengubah komponen tampilan utama.

## Struktur

- `src/components/` — header, navigasi, kartu fasilitas, modal jadwal/form/approval.
- `src/pages/` — halaman daftar booking dan riwayat.
- `src/data/` — data fasilitas, jadwal contoh, dan booking demo.
- `src/utils/` — filter, validasi, tanggal, penyimpanan, dan ekspor CSV.
- `src/App.tsx` — navigasi, state booking, dan alur submit/cancel.
