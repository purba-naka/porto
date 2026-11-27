# Konsep portfolio: TobaOS

Dokumen ini adalah acuan konsep untuk portfolio Gilbert Gada Nathanael Purba
(AI Engineer). Portfolio ini dibuat sebagai desktop Linux bergaya KDE Plasma
yang di-_rice_ dengan tema Gruvbox Dark. Dokumen ini mencakup identitas, alur
pengguna, daftar aplikasi, sistem visual, arsitektur teknis, dan tahapan kerja.
Bagian yang masih berupa usulan ditandai **(usulan)**.

## Identitas

Bagian ini menjelaskan nama, narasi, dan target pengunjung.

- **Nama OS:** `TobaOS`. Nama ini mengacu ke Danau Toba sebagai sentuhan
  Batak dari marga Purba.
- **Hostname dan prompt terminal:** `guest@toba:~$`.
- **Narasi:** "Ini rice saya. Silakan bongkar, ubah, dan bawa pulang versi
  kamu." Seluruh portfolio dibingkai sebagai _dotfiles_ pribadi Gilbert.
- **Target pengunjung:** semua orang, yaitu recruiter, sesama developer, dan
  klien. Karena itu ada tiga jalur: mode OS, command palette, dan halaman
  `/classic`.
- **Bahasa:** English saja untuk saat ini. Toggle Bahasa Indonesia bisa
  ditambahkan nanti.

## Konsep inti: hybrid floating dan tiling

Desktop berjalan dalam mode floating ala KDE Plasma secara default. Pengunjung
bisa mengaktifkan tiling mode ala Hyprland, dan semua jendela beranimasi
menyusun diri menjadi grid (layout _dwindle_). Perpindahan ini memakai animasi
`layout` dari Motion, jadi setiap jendela meluncur ke posisi barunya.

| Aspek           | Floating (default)         | Tiling                           |
| --------------- | -------------------------- | -------------------------------- |
| Posisi jendela  | Bebas, bisa digeser        | Otomatis, dibagi rata            |
| Resize          | Lewat sudut dan sisi       | Lewat garis pemisah antarjendela |
| Dekorasi        | Title bar ala Breeze       | Border tipis berwarna aksen      |
| Jarak antarjendela | Tidak relevan           | Bisa diatur di Settings (gaps)   |

## Alur pengguna

Bagian ini menjelaskan urutan layar dari kunjungan pertama sampai desktop.

1. **Boot menu ala GRUB.** Pilihan `TobaOS`, `TobaOS (classic mode)` yang
   mengarah ke `/classic`, dan `Memory test` sebagai easter egg. Pilihan
   pertama otomatis jalan dalam 3 detik.
2. **Splash ala Plymouth.** Logo TobaOS dan progress bar, kurang dari 1,5
   detik.
3. **Login ala SDDM.** User `Gilbert` (avatar pixel). Field password otomatis
   terisi karakter acak dengan animasi mengetik, dan password apa pun
   diterima. Ada tombol **Login as guest** dan **Skip**.
4. **Desktop.** Muncul toast sambutan: "Welcome, guest. Tekan Ctrl+K untuk
   mencari apa saja."

Aturan alur:

- Boot dan login hanya muncul di kunjungan pertama ke `/`. Status disimpan di
  `localStorage`.
- Deep link seperti `/projects/nama-project` langsung membuka desktop dengan
  jendela tersebut, tanpa boot.
- Boot dan login adalah overlay di sisi klien. HTML konten tetap dirender di
  server di bawahnya, jadi crawler tetap membaca isi halaman.
- Menu **Log out** di launcher membuka layar login lagi. **Shut down**
  menampilkan layar penutup dengan tombol "Boot again".

## Tata letak desktop

Desktop terdiri dari panel, ikon, widget, dan workspace.

- **Panel bawah melayang (gaya Plasma 6):** launcher, task manager, pager
  workspace, system tray (efek suara, notifikasi, tema cepat), dan jam.
- **Ikon desktop (kanan):** `Start here`, `Resume.pdf`, `Projects`, `About Me`,
  `Games`.
- **Widget atau plasmoid (kiri):** kartu intro dengan tombol cepat, jam dan
  cuaca, status "Open to work", dan grafik kontribusi GitHub.
- **Klik kanan di desktop:** ganti wallpaper, buka terminal, **Configure
  desktop**, dan **About this rice**.
- **Workspace:** 1 _Work_ (projects, resume), 2 _About_ (about, contact), 3
  _Playground_ (games, eksperimen UI, AI).
- **Maskot pixel:** dua karakter yang berjalan di atas panel dan bereaksi saat
  jendela digeser atau ditutup:
  - **Gilbert pixel** memakai pakaian adat Batak (ulos dan bulang-bulang atau
    sortali).
  - **Kerbau pixel** yang mengikuti Gilbert.

## Daftar aplikasi

Setiap bagian konten portfolio menjadi satu aplikasi dengan nama dan gaya KDE.
Kolom fase mengacu ke bagian [Tahapan kerja](#tahapan-kerja).

| Aplikasi                | Isi                                                   | Fase |
| ----------------------- | ----------------------------------------------------- | ---- |
| **Dolphin**             | Projects. Folder per kategori, file berisi case study | 1    |
| **Info Center**         | About me dalam format ala neofetch                    | 1    |
| **Okular**              | Viewer resume PDF dengan tombol download              | 1    |
| **KMail**               | Form kontak                                           | 1    |
| **KRunner**             | Command palette (`Ctrl+K`) untuk lompat ke mana saja  | 1    |
| **System Settings**     | Tempat pengunjung nge-rice (lihat bagian berikutnya)  | 2    |
| **Konsole**             | Terminal interaktif dengan perintah dan easter egg    | 3    |
| **System Monitor**      | Skill sebagai "proses", statistik GitHub              | 3    |
| **KBlocks**             | Game pixel bergaya Tetris                             | 3    |
| **Kapman**              | Game pixel bergaya Pac-Man                            | 3    |
| **Ask Gilbert**         | Chat AI yang menjawab pertanyaan tentang Gilbert      | 3    |

`KBlocks` dan `Kapman` adalah nama asli game KDE. Memakai nama ini beserta
sprite buatan sendiri menghindari masalah merek dagang Tetris dan Pac-Man.

Perintah awal untuk Konsole: `help`, `whoami`, `neofetch`, `ls projects`,
`open <app>`, `cat resume.txt`, `theme <nama>`, `play kblocks`, `clear`, dan
easter egg `sudo rm -rf /`.

**Ask Gilbert** dibangun dengan Google ADK (Python), sama dengan stack yang
dipakai di project Gilbert. Rencana arsitekturnya:

- Agent berjalan sebagai service Python terpisah di folder `agent/`, misalnya
  di Cloud Run.
- Frontend memanggil Route Handler Next.js `/api/ask`. Route ini meneruskan
  request ke agent dan menerapkan rate limit per pengunjung.
- API key LLM disimpan di environment variable service, tidak pernah di
  frontend atau di repo.
- Sumber memory dan pengetahuan agent (profil, project, resume) serta provider
  LLM diputuskan nanti.

## Project yang ditampilkan

Kandidat berikut diambil dari [GitHub purba-naka](https://github.com/purba-naka)
dan [PINTER](https://pinter.pupuk.in/). Di Dolphin, project unggulan ada di
folder `Featured`, sisanya di folder `Archive`.

| Project                | Ringkasan                                                         | Stack utama                  |
| ---------------------- | ----------------------------------------------------------------- | ---------------------------- |
| **PINTER**             | Pupuk Intelligence Center (detail menunggu info dari Gilbert)     | Menunggu info                |
| **Mody**               | Agent untuk lifecycle MLOps, dengan `mody-mcp` sebagai MCP server read-only untuk Unity Catalog, MLflow, Jobs Databricks, dan GitHub | Python, MCP, Databricks, MLflow |
| **Dashboard Studio Agent** | Studio BI lokal: multi-agent membangun dashboard dari CSV/XLSX, plus canvas editor manual | Google ADK, LiteLLM, Polars, Parquet |
| **Moyung ETL**         | Tools agar LLM agent mengubah Excel berantakan menjadi tabel bersih lewat pipeline spec yang bisa dijalankan ulang | Python, DuckDB               |
| **Code Mode for ADK**  | Eksperimen terukur pola Code Mode di ADK. Pada payload besar, token turun hingga 0,05x | Google ADK, MCP, TypeScript sandbox |
| Invoice Verifier       | Verifikasi keaslian tiket pesawat dan invoice hotel PDF           | Google ADK, FastAPI          |
| Carpet Bombing DDoS Detection | Skripsi. Random Forest dengan F1 0,887 dan precision 0,977 di hold-out | Random Forest, XGBoost       |
| Deepfake Detection     | Klasifikasi wajah asli atau deepfake                              | TensorFlow, Keras            |
| Heart Disease Detection | Perbandingan 4 model klasifikasi                                 | scikit-learn                 |

## Rice editor untuk pengunjung

System Settings memungkinkan pengunjung mengubah tampilan desktop dan
membagikannya.

Yang bisa diubah:

- **Preset tema:** Gruvbox Dark (default), Gruvbox Light, Catppuccin Mocha,
  Rosé Pine, Nord, Tokyo Night, dan Everforest.
- **Aksen:** salah satu warna dari palet tema aktif.
- **Wallpaper:** ilustrasi statis atau shader animasi.
- **Kaca:** intensitas blur dan opacity jendela.
- **Bentuk:** radius sudut dan gaps tiling.
- **Font UI:** Inter, Noto Sans, atau JetBrains Mono.
- **Panel:** bawah atau atas.
- **Gerak:** animasi penuh, dikurangi, atau mati.
- **Suara:** efek suara aktif atau mati.

Tombol **Share my rice** menyimpan konfigurasi di URL, misalnya
`/?rice=<base64 pendek>`. Tombol **Reset to Gilbert's rice** mengembalikan
konfigurasi default. Konfigurasi pengunjung juga disimpan di `localStorage`.

## Sistem visual

Tema default adalah Gruvbox Dark. Nuansa retro dan hangat dari Gruvbox cocok
dengan game pixel dan maskot pixel.

### Palet Gruvbox Dark

Palet ini menjadi sumber token warna untuk tema default.

| Peran               | Token         | Hex       |
| ------------------- | ------------- | --------- |
| Latar paling gelap  | `bg0_h`       | `#1d2021` |
| Permukaan jendela   | `bg0`         | `#282828` |
| Permukaan sekunder  | `bg1`         | `#3c3836` |
| Border dan hover    | `bg2`         | `#504945` |
| Teks redup          | `fg4`         | `#a89984` |
| Teks utama          | `fg1`         | `#ebdbb2` |
| Aksen utama         | `orange`      | `#fe8019` |
| Aksen kedua dan fokus | `yellow`    | `#fabd2f` |
| Sukses              | `green`       | `#b8bb26` |
| Info                | `blue`        | `#83a598` |
| Highlight           | `aqua`        | `#8ec07c` |
| Dekoratif           | `purple`      | `#d3869b` |
| Bahaya              | `red`         | `#fb4934` |

### Pemetaan ke token shadcn

Setiap tema hanya perlu mengisi variabel CSS shadcn. Komponen tidak menyimpan
warna sendiri.

| Variabel shadcn            | Nilai Gruvbox Dark   |
| -------------------------- | -------------------- |
| `--background`             | `bg0_h`              |
| `--foreground`             | `fg1`                |
| `--card`, `--popover`      | `bg0` dengan alpha   |
| `--primary`                | `orange`             |
| `--primary-foreground`     | `bg0_h`              |
| `--secondary`, `--muted`   | `bg1`                |
| `--muted-foreground`       | `fg4`                |
| `--accent`, `--border`     | `bg2`                |
| `--ring`                   | `yellow`             |
| `--destructive`            | `red`                |

### Kaca, tipografi, dan wallpaper

Bagian ini menetapkan aturan efek visual.

- **Kaca:** permukaan `rgba(40, 40, 40, 0.65)` dengan `backdrop-blur` 16px.
  Blur penuh hanya dipakai di panel dan jendela yang sedang fokus. Jendela
  lain memakai blur rendah atau tanpa blur demi performa.
- **Glow:** jendela yang fokus mendapat border tipis berwarna aksen dan
  spotlight halus mengikuti kursor.
- **Font:** Inter untuk UI, JetBrains Mono untuk terminal dan kode, Pixelify
  Sans untuk game dan maskot.
- **Wallpaper default:** gambar dari Gilbert (menunggu file). Varian pagi,
  senja, dan malam sesuai jam lokal pengunjung bisa dibuat dari gambar ini.
  Sebelum file ada, wallpaper memakai shader Aurora dengan warna Gruvbox.
- **Ornamen (usulan):** motif gorga Batak yang sangat tipis di title bar atau
  layar login.

## Mobile

Di layar kecil, metafora berubah menjadi Plasma Mobile. Layar utama berisi grid
ikon aplikasi, setiap aplikasi terbuka layar penuh, dan gesture swipe dari
bawah kembali ke home. Tiling mode, drag jendela, dan workspace tidak tersedia
di mobile. Game memakai kontrol sentuh di layar.

## Arsitektur teknis

Bagian ini menjelaskan pilihan stack, routing, state, dan konten.

### Stack

Stack inti mengikuti keputusan awal, ditambah Next.js untuk SEO dan Zustand
untuk state.

| Kebutuhan         | Pilihan                                            |
| ----------------- | -------------------------------------------------- |
| Framework         | Next.js (App Router), React, TypeScript            |
| Styling           | Tailwind CSS v4                                    |
| Komponen dasar    | shadcn/ui di atas Radix UI                         |
| Animasi           | Motion (`motion/react`)                            |
| Ikon              | Lucide React                                       |
| State             | Zustand dengan middleware `persist`                |
| Form              | shadcn Form, React Hook Form, Zod                  |
| Kirim email       | Resend lewat Server Action (usulan)                |
| Package manager   | npm                                                |

### Pembagian peran library visual

Setiap library punya peran tetap supaya bundle kecil dan gaya visual
konsisten.

| Library      | Dipakai untuk                                                  |
| ------------ | -------------------------------------------------------------- |
| React Bits   | Background WebGL (Aurora, Galaxy), animasi teks (Decrypted)    |
| Aceternity UI | Spotlight, glow di kartu dan jendela                          |
| Magic UI     | Terminal, Border Beam, Number Ticker, Particles                |
| shadcn/ui    | Command, ContextMenu, Dialog, Tabs, Tooltip, Sonner, Slider    |

### Routing dan SEO

Setiap aplikasi utama punya URL sendiri yang dirender di server.

| Route              | Isi                                              |
| ------------------ | ------------------------------------------------ |
| `/`                | Desktop                                          |
| `/about`           | Desktop dengan jendela Info Center terbuka       |
| `/projects`        | Desktop dengan jendela Dolphin terbuka           |
| `/projects/[slug]` | Desktop dengan case study project terbuka        |
| `/resume`          | Desktop dengan jendela Okular terbuka            |
| `/contact`         | Desktop dengan jendela KMail terbuka             |
| `/classic`         | Portfolio satu halaman biasa tanpa metafora OS   |

Cara kerjanya:

- Isi jendela adalah Server Component, jadi HTML-nya ada sejak respons
  pertama.
- Membuka atau memfokuskan jendela memperbarui URL, dan tombol back browser
  menutup atau mengganti jendela.
- Setiap route punya `metadata`, gambar Open Graph dari
  `opengraph-image.tsx`, dan JSON-LD `Person`.
- Proyek menyediakan `sitemap.ts` dan `robots.ts`.

### State window manager

State dibagi menjadi tiga store Zustand.

- **`useWindowStore`:** daftar jendela (`id`, `appId`, `title`, posisi,
  ukuran, `zIndex`, status `normal`, `minimized`, atau `maximized`, dan
  `workspace`), jendela yang fokus, dan mode `floating` atau `tiling`.
- **`useRiceStore`:** konfigurasi tema. Disimpan di `localStorage` dan bisa
  dimuat dari parameter URL `rice`.
- **`useSessionStore`:** status boot, login, suara, dan workspace aktif.

Detail perilaku:

- Drag memakai `dragControls` Motion yang dipicu dari title bar. Resize
  memakai pointer event di sisi dan sudut jendela.
- Layout tiling dihitung oleh fungsi murni `computeTiling(windows, area,
  gaps)`. Fungsi ini mudah diuji tanpa UI.
- Game berhenti otomatis saat jendelanya tidak fokus atau di-minimize.

### Shortcut keyboard

Browser dan Windows sudah memakai tombol `Super` (Win), jadi shortcut memakai
kombinasi `Alt+Shift`. Semua shortcut juga punya alternatif lewat klik.

| Shortcut             | Aksi                      |
| -------------------- | ------------------------- |
| `Ctrl+K`             | Buka KRunner              |
| `Alt+Shift+T`        | Toggle tiling mode        |
| `Alt+Shift+1` sampai `3` | Pindah workspace      |
| `Alt+Shift+Q`        | Tutup jendela yang fokus  |
| `Alt+Shift+Enter`    | Buka Konsole              |
| `Esc`                | Tutup dialog atau menu    |

### Model konten

Konten disimpan di repo agar mudah diubah tanpa menyentuh komponen.

- `content/profile.ts`: nama, role, ringkasan, skill, link sosial.
- `content/projects/*.mdx`: satu file per project dengan frontmatter
  `title`, `slug`, `summary`, `role`, `year`, `stack`, `links`, `cover`, dan
  `featured`. Isi file adalah case study.
- `public/resume.pdf`: file resume.

### Struktur folder

Struktur ini memisahkan shell OS, aplikasi, dan konten.

```text
src/
  app/                  # Route Next.js, metadata, sitemap
    (desktop)/          # Route yang membuka desktop
    classic/            # Halaman /classic
  components/
    ui/                 # Komponen shadcn
    effects/            # Komponen dari React Bits, Aceternity, Magic UI
  os/
    boot/               # GRUB, splash, login
    desktop/            # Wallpaper, ikon, widget, context menu
    panel/              # Launcher, task manager, tray, jam
    window/             # Frame jendela, drag, resize, tiling
    krunner/            # Command palette
    mobile/             # Shell Plasma Mobile
  apps/                 # Satu folder per aplikasi (dolphin, konsole, ...)
  games/                # Engine KBlocks dan Kapman (canvas)
  stores/               # Store Zustand
  themes/               # Preset tema dan pemetaan token
  lib/                  # Utilitas, encode dan decode rice di URL
content/                # Profil dan project
public/                 # Wallpaper, sprite, suara, resume
```

## Performa dan aksesibilitas

Target ini ditetapkan sejak awal supaya efek visual tidak mengorbankan
kecepatan.

- **Target:** LCP di bawah 2,5 detik, skor Lighthouse Performance minimal 90
  untuk `/classic` dan 80 untuk `/`.
- **WebGL:** maksimal satu canvas WebGL aktif, dimuat dengan lazy loading,
  dan berhenti saat tab tidak terlihat.
- **Gerak:** menghormati `prefers-reduced-motion` dan pengaturan **Gerak** di
  Settings.
- **Keyboard:** semua jendela bisa difokus dan ditutup lewat keyboard, dengan
  urutan fokus yang benar.
- **Suara:** efek suara hanya diputar setelah interaksi pertama (klik login),
  sesuai aturan autoplay browser.

## Tahapan kerja

Pekerjaan dibagi tiga fase. Setiap fase menghasilkan versi yang bisa
di-deploy.

1. **Fase 1, fondasi:** setup proyek, tema Gruvbox, wallpaper, panel, window
   manager floating, Dolphin, Info Center, Okular, KMail, KRunner, routing
   SEO, `/classic`, dan shell mobile.
2. **Fase 2, rice:** System Settings, semua preset tema, share via URL,
   wallpaper berdasarkan waktu, tiling mode, workspace, boot dan login,
   serta efek suara.
3. **Fase 3, delight:** Konsole, System Monitor, KBlocks, Kapman, maskot,
   easter egg, dan Ask Gilbert (Google ADK).

## Keputusan yang masih terbuka

Hal berikut perlu dijawab sebelum atau selama Fase 1.

- Gambar wallpaper dan gambar project Mody: belum diterima, perlu dikirim
  ulang atau disimpan di `public/`.
- PINTER: apa isinya, apa peran Gilbert, dan stack apa yang dipakai?
- Project unggulan: lima project mana yang masuk folder `Featured`?
- Ask Gilbert: sumber memory, provider LLM, dan batas biaya per bulan.
- Domain dan hosting: misalnya Vercel.
