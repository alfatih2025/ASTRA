# ASTRA

**Advanced Space Theory & Research Application**

ASTRA adalah aplikasi web astrofisika berbahasa Indonesia untuk menjelajahi data eksoplanet NASA, mensimulasikan transit planet, mempelajari mekanika orbit Newtonian, dan memahami spektrum radiasi benda hitam. Aplikasi ini dibangun untuk pembelajaran interaktif dengan pemisahan yang jelas antara data observasi, hasil simulasi, dan penjelasan berbantuan AI.

## Fitur Utama

- **Penjelajah Eksoplanet**
  - Mengambil data dari NASA Exoplanet Archive melalui TAP API.
  - Menyaring planet berdasarkan metode penemuan, rentang suhu, dan jenis planet.
  - Membandingkan hingga tiga eksoplanet.
  - Menyediakan dataset sampel demonstrasi berlabel jika layanan NASA tidak tersedia.
- **Lab Transit**
  - Mengatur radius planet, radius bintang, dan parameter transit.
  - Menghitung kedalaman dan kurva cahaya dari geometri irisan cakram.
  - Menampilkan komponen transisi, tengah transit, dan konteks visual orbit.
- **Lab Gravitasi**
  - Mensimulasikan orbit Newtonian dua benda.
  - Mengubah massa bintang dan radius orbit.
  - Menghitung kecepatan orbit, percepatan gravitasi, dan periode Kepler.
- **Spektrum Bintang**
  - Mensimulasikan spektrum benda hitam untuk suhu 2.500–12.000 K.
  - Menggunakan Hukum Wien dan distribusi radiasi Planck.
- **Perpustakaan Sains**
  - Menyajikan konsep pendukung seperti transit, gravitasi, spektrum, dan eksoplanet.
- **Pemandu AI**
  - Menawarkan penyedia **Gemini AI** dan **NVIDIA AI**.
  - Mendukung mode otomatis yang mencoba Gemini terlebih dahulu, lalu NVIDIA melalui OpenRouter.
  - Menyediakan penjelasan konteks dan filter bahasa alami.

## Teknologi

| Area | Teknologi |
| --- | --- |
| Frontend | React 19, TypeScript, Vite 8 |
| Styling | Tailwind CSS 4 |
| Visualisasi | Three.js, Recharts |
| Backend | Express 4 / TypeScript |
| Data NASA | NASA Exoplanet Archive TAP API |
| AI | Google Gemini melalui `@google/genai` dan NVIDIA AI melalui model OpenRouter |
| Deployment | Netlify Functions atau server Express |

## Pembuat

ASTRA dibuat oleh **Habibullah Naja Alfatih Wibowo**, Software & AIoT Developer.

## Struktur Direktori

```text
ASTRA/
├── src/
│   ├── components/
│   │   ├── charts/
│   │   ├── common/
│   │   ├── exoplanet/
│   │   ├── layout/
│   │   ├── navigation/
│   │   └── simulations/
│   ├── data/
│   ├── hooks/
│   ├── pages/
│   ├── services/
│   ├── types/
│   └── utils/
├── server/
│   ├── routes/
│   ├── services/
│   ├── data/
│   └── utils/
├── netlify/
│   └── functions/
├── server.ts
├── vite.config.ts
└── netlify.toml
```

## Persyaratan

- Node.js 20 atau lebih baru
- npm atau Bun
- Koneksi internet untuk data NASA dan penyedia AI
- Kunci API opsional:
  - `GEMINI_API_KEY` untuk Gemini AI
  - `OPENROUTER_API_KEY` untuk NVIDIA AI

## Instalasi Lokal

1. Clone repository:

```bash
git clone https://github.com/alfatih2025/ASTRA.git
cd ASTRA
```

2. Pasang dependensi:

```bash
npm install
```

3. Buat file konfigurasi:

```bash
cp .env.example .env
```

4. Isi variabel lingkungan pada `.env`:

```dotenv
GEMINI_API_KEY="kunci-gemini-anda"
OPENROUTER_API_KEY="kunci-openrouter-anda"
OPENROUTER_MODEL="openrouter/free"
APP_URL="http://localhost:3000"
```

Setidaknya satu kunci AI harus dikonfigurasi agar fitur AI dapat digunakan. Tanpa kunci, simulasi, visualisasi, dan data NASA tetap dapat berjalan.

## Menjalankan Aplikasi

### Mode development

```bash
npm run dev
```

Aplikasi dan server Express berjalan pada `http://localhost:3000`.

### Build produksi

```bash
npm run build
npm start
```

Server Express menyajikan hasil build Vite dari direktori `dist`.

## Variabel Lingkungan

| Variabel | Wajib | Keterangan |
| --- | --- | --- |
| `GEMINI_API_KEY` | Tidak | Mengaktifkan Gemini AI melalui Google AI Studio. |
| `OPENROUTER_API_KEY` | Tidak | Mengaktifkan NVIDIA AI melalui OpenRouter. |
| `OPENROUTER_MODEL` | Tidak | Model OpenRouter bebas, default `openrouter/free`. Hanya model berakhiran `:free` atau `openrouter/free` yang diizinkan. |
| `APP_URL` | Tidak | URL aplikasi untuk header referensi OpenRouter. |
| `PORT` | Tidak | Port Express, default `3000`. |

Nilai placeholder seperti `MY_GEMINI_API_KEY`, `MY_OPENROUTER_API_KEY`, dan `MY_APP_URL` tidak diperlakukan sebagai konfigurasi aktif.

## Konfigurasi AI

Antarmuka menyediakan tiga pilihan:

- **Otomatis (Gratis)** — mencoba Gemini AI terlebih dahulu, kemudian NVIDIA AI jika Gemini gagal atau belum dikonfigurasi.
- **Gemini AI** — memanggil model Gemini yang telah ditetapkan sebagai daftar fallback.
- **NVIDIA AI** — memanggil model gratis melalui OpenRouter.

Backend membatasi model OpenRouter agar hanya model gratis yang dapat dipilih. `OPENROUTER_MODEL` dapat berisi model tunggal atau menggunakan `openrouter/free`.

## Endpoint API

### Eksoplanet

| Method | Endpoint | Fungsi |
| --- | --- | --- |
| `GET` | `/api/exoplanets` | Mengambil data eksoplanet langsung atau menandai kegagalan NASA. |
| `GET` | `/api/exoplanets/sample` | Mengambil dataset sampel demonstrasi berlabel. |

### AI

| Method | Endpoint | Fungsi |
| --- | --- | --- |
| `GET` | `/api/ai/status` | Memeriksa konfigurasi penyedia AI dan model default. |
| `POST` | `/api/ai/explain` | Menghasilkan penjelasan berbasis konteks ASTRA. |
| `POST` | `/api/ai/filter` | Menerjemahkan permintaan bahasa alami menjadi filter eksoplanet. |

Contoh pemeriksaan kesehatan:

```bash
curl http://localhost:3000/api/health
```

## Deployment Netlify

Konfigurasi deployment berada pada `netlify.toml`:

- Build: `npm run build`
- Direktori publik: `dist`
- Functions: `netlify/functions`
- Routing API dialihkan ke Netlify Functions.
- SPA route dialihkan ke `index.html`.

Tambahkan `GEMINI_API_KEY`, `OPENROUTER_API_KEY`, `OPENROUTER_MODEL`, dan `APP_URL` pada **Site configuration > Environment variables**.

## Pengujian dan Pemeriksaan Kode

Periksa TypeScript:

```bash
npm run lint
```

Uji bundle produksi:

```bash
npm run build
```

Jalankan unit test fisika dan sanitasi AI yang tersedia:

```bash
npx tsx --test src/**/*.test.ts server/**/*.test.ts
```

## Integritas Ilmiah

ASTRA memisahkan secara tegas sumber dan jenis hasil:

- Statistik eksoplanet langsung berasal dari NASA TAP API.
- Dataset sampel ditandai sebagai `sample_demo`, bukan data langsung NASA.
- Simulasi menggunakan persamaan dan konstanta fisika yang dapat diaudit.
- Nilai yang tidak tersedia ditampilkan sebagai kosong atau "tidak tersedia", bukan angka nol palsu.
- Respons AI hanya merupakan penjelasan pendukung dan tidak menggantikan analisis riset profesional.

## Sumber Data dan Referensi

- [NASA Exoplanet Archive](https://exoplanetarchive.ipac.caltech.edu/)
- [Google AI Studio](https://ai.google.dev/)
- [OpenRouter](https://openrouter.ai/)
- [NVIDIA AI](https://build.nvidia.com/)

ASTRA dirancang sebagai perangkat eksplorasi edukatif dan bukan pengganti perangkat lunak analisis astronomi profesional.
