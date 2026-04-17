# Centralized Monitoring Command Center

Dashboard ini dibuat untuk technical test Frontend Engineer dengan tujuan meningkatkan visibilitas status layanan dan menurunkan Mean Time to Discovery (MTTD).

## Fitur Utama

- Service List View: menampilkan Service Name, Version, Status (UP/DOWN/WARNING), dan Last Heartbeat.
- Live Updates: status service berubah otomatis setiap 15 detik menggunakan RxJS polling.
- Detailed View: klik service untuk melihat Log Stream (5-10 entri terbaru).
- Error Resilience: simulasi API 404/500 tersedia langsung dari UI (dropdown Error Simulation).
- FE-only Mock API: seluruh endpoint dimock menggunakan Angular HTTP Interceptor.

## Menjalankan Aplikasi

1. Install dependency:

```bash
npm install
```

2. Jalankan mode development:

```bash
npm run start
```

3. Buka aplikasi di browser:

```text
http://localhost:4200
```

## Build Production

```bash
npm run build
```

Output build berada di folder `dist/monitoring-dashboard`.

## The Why (Architectural Choices)

1. Angular 17 dipilih untuk memenuhi requirement Angular 14+ dengan dukungan ekosistem modern.
2. RxJS digunakan sebagai inti data flow:
	- Polling otomatis 15 detik untuk menekan MTTD.
	- Stream state terpisah untuk daftar service, service terpilih, dan log stream.
	- Error handling dilakukan di stream agar UI tetap responsif saat API bermasalah.
3. Mock API memakai HTTP Interceptor agar FE-only tetap realistis tanpa backend eksternal:
	- Endpoint service list dan log stream disimulasikan.
	- Simulasi error 404/500 dapat dipicu dari UI untuk demo resiliency.
4. UI dibuat high-glanceability:
	- Ringkasan status UP/WARNING/DOWN ditampilkan jelas di bagian atas.
	- Badge status kontras dan mudah dikenali.
	- Layout responsif untuk desktop maupun mobile.

## Evidence

Tambahkan salah satu bukti berikut sebelum submission final:

1. Video demo maksimal 2 menit (direkomendasikan) yang memperlihatkan:
	- Service status berubah otomatis tiap 15 detik.
	- Klik service menampilkan log stream.
	- Simulasi error 404 dan 500 dari dropdown Error Simulation.
2. Atau screenshot minimal 3 gambar:
	- Dashboard utama (normal mode).
	- Detail log stream service.
	- Tampilan error state 404/500.

Catatan submission:

1. Pastikan repository sudah public di GitHub/GitLab.
2. Sertakan link repository public saat mengirimkan hasil.
