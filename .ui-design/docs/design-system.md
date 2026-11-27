# TobaOS design system

Dokumen ini menjelaskan token dan pola komponen TobaOS. Sumber kebenarannya ada di kode, bukan di file ini:

- `src/app/globals.css`: variabel CSS dan `@theme` Tailwind v4.
- `src/themes/index.ts`: 7 preset tema (palet).
- `src/stores/rice-store.ts` dan `src/os/RiceApplier.tsx`: pengaturan pengunjung yang menimpa variabel CSS saat runtime.

Komponen tidak menyimpan warna sendiri. Selalu pakai utilitas token (`bg-primary`, `text-muted-foreground`, `border-border`).

## Warna

Variabel ini diisi ulang oleh `RiceApplier` dari tema dan aksen aktif.

| Variabel | Peran | Gruvbox Dark |
| --- | --- | --- |
| `--background` | Latar desktop | `#1d2021` |
| `--foreground` | Teks utama | `#ebdbb2` |
| `--card` | Permukaan kaca (alpha dari `opacity` rice) | `bg0` |
| `--popover` | Menu dan dialog (alpha lebih pekat) | `bg0` |
| `--primary` | Aksen terpilih | `#fe8019` |
| `--primary-foreground` | Teks di atas aksen | `#1d2021` |
| `--secondary`, `--muted` | Permukaan sekunder | `#3c3836` |
| `--muted-foreground` | Teks redup | `#a89984` |
| `--accent`, `--border` | Hover dan garis | `#504945` |
| `--ring` | Fokus keyboard | `#fabd2f` |
| `--destructive` | Bahaya, tombol tutup | `#fb4934` |
| `--green`, `--blue`, `--aqua`, `--purple` | Warna dekoratif dan status | dari palet tema |

Aturan kontras: teks atau ikon di atas wallpaper tidak boleh memakai `text-primary` langsung. Taruh di permukaan `bg-background/70` (lihat ikon desktop).

## Tipografi

| Token | Nilai |
| --- | --- |
| `--font-sans` | Inter (atau Noto Sans, JetBrains Mono lewat rice `font`) |
| `--font-mono` | JetBrains Mono, untuk Konsole dan kode |
| Ukuran | Skala bawaan Tailwind (`text-xs` sampai `text-3xl`) |

UI memakai `text-sm` sebagai ukuran dasar. Judul jendela aplikasi `text-lg` atau `text-xl` dengan `font-semibold`.

## Spacing dan ukuran layout

Skala spacing mengikuti Tailwind (kelipatan 4px). Token layout khusus OS:

| Token | Nilai | Dipakai oleh |
| --- | --- | --- |
| `--spacing-dock` | 72px | Lebar dock dan area kerja jendela (`DOCK_WIDTH`) |
| `--spacing-panel` | 72px | Tinggi panel beserta jarak (`PANEL` di `Desktop.tsx`) |
| `--spacing-titlebar` | 36px | Tinggi title bar jendela (`h-9`) |

Nilai di kode (`DOCK_WIDTH`, `PANEL`) tetap berupa konstanta TypeScript karena dipakai dalam perhitungan JS (area tiling). Token CSS ini mencatat nilai yang sama, jadi ubah keduanya bersamaan.

## Bentuk dan border

| Token | Nilai | Catatan |
| --- | --- | --- |
| `--radius` | 12px default, 0 sampai 28px lewat rice | Dipakai oleh `rounded-win` |
| Border | 1px `border-border` | Jendela fokus memakai `border-primary` |
| Border tiling | 2px `border-primary` | Hanya untuk jendela fokus saat tiling |

## Bayangan

| Token | Dipakai oleh |
| --- | --- |
| `--shadow-window` | Jendela fokus mode floating (`shadow-window`) |
| `--shadow-popover` | Menu launcher, KRunner (`shadow-popover`) |
| `--shadow-dock` | Dock dan panel (`shadow-dock`) |

Jendela tidak fokus tidak memakai bayangan.

## Kaca

Kelas `.glass`: `background: var(--card)` dan `backdrop-filter: blur(var(--blur))`. Nilai `--blur` (0 sampai 40px) dan alpha `--card` diatur oleh pengunjung di Settings. Pakai `.glass` untuk panel, dock, jendela, dan kartu intro. Jangan menumpuk lebih dari dua lapis kaca.

## Gerak

| Token | Nilai | Pemakaian |
| --- | --- | --- |
| `--duration-fast` | 150ms | Hover, toggle kecil |
| `--duration-normal` | 300ms | Transisi umum |
| `--duration-slow` | 500ms | Perubahan besar |
| `--ease-os` | `cubic-bezier(0.4, 0, 0.2, 1)` | Standar |
| `--ease-out-os` | `cubic-bezier(0, 0, 0.2, 1)` | Muncul |

Jendela memakai spring Motion (`stiffness 380`, `damping 36`) untuk pindah dan tiling. Rice `motion`: `full`, `reduced` (mengikuti sistem), atau `off` (mematikan semua animasi CSS lewat `html[data-motion="off"]`). Setiap animasi baru harus tunduk pada pengaturan ini.

## Lapisan (z-index)

| Token | Nilai | Lapisan |
| --- | --- | --- |
| jendela | 2 sampai `--z-window-max` | `win.z` dari store, naik tiap fokus |
| `--z-dock` | 9990 | Dock kiri |
| `--z-mascot` | 9998 | Maskot |
| `--z-panel` | 9999 | Panel |
| `--z-krunner` | 10000 | KRunner |
| `--z-toast` | 15000 | Toast sambutan |
| `--z-boot` | 20000 | GRUB, splash, login, shutdown |

Token z-index berada di `:root` (Tailwind v4 tidak punya namespace z-index di `@theme`). Pakai lewat `z-(--z-dock)`.

## Breakpoint

Memakai bawaan Tailwind v4: `sm` 640, `md` 768, `lg` 1024, `xl` 1280, `2xl` 1536. Titik penting: `md` menampilkan kartu intro dan tata letak dua kolom Career. Di bawah `md` desktop belum punya shell mobile.

## Pola komponen

### Window (`src/os/window/WindowFrame.tsx`)

- Permukaan `.glass`, `rounded-win`, border 1px.
- Fokus: `border-primary` dan `shadow-window`. Tidak fokus: `border-border`.
- Title bar tinggi 36px, `bg-secondary/80`, judul `text-sm`. Tombol minimize, maximize, close berukuran 14px dalam area `p-1`. Close memakai `hover:bg-destructive`.
- Seret hanya dari title bar. Klik dua kali memaksimalkan.
- Mode tiling: title bar disembunyikan, border 2px `border-primary` saat fokus, tombol tutup kecil di pojok.
- Isi: `p-4`, scroll vertikal di dalam jendela.

### Panel (`src/os/panel/Panel.tsx`)

- Melayang, `inset-x-3`, tinggi 48px, `.glass`, `rounded-win`.
- Urutan: launcher, task manager, pager workspace, tombol tiling, jam.
- Tombol aktif memakai `bg-accent` (task) atau `bg-primary text-primary-foreground` (workspace dan tiling).
- Posisi mengikuti rice `panel` (bawah atau atas).

### Dock (`src/os/panel/Dock.tsx`)

- Lebar 56px, `left-3`, `.glass`, `rounded-win`.
- Tombol ikon 40px, ikon 22px, warna `text-foreground`. Aplikasi terbuka diberi titik `bg-primary` di sisi kiri.
- Setiap tombol wajib punya `aria-label` dan `title`.

### Tombol

| Varian | Kelas |
| --- | --- |
| Utama | `rounded bg-primary px-3 py-1.5 text-sm text-primary-foreground` |
| Sekunder | `rounded border border-border px-3 py-1.5 text-sm hover:bg-accent` |
| Ikon | `rounded p-1` atau `p-2`, `hover:bg-accent` |
| Chip | `rounded-full bg-secondary px-3 py-1 text-xs hover:bg-accent` |
| Bahaya | `hover:bg-destructive hover:text-background` |

Semua tombol interaktif perlu indikator fokus (`focus-visible:outline-2 focus-visible:outline-ring`) dan `aria-pressed` bila berupa toggle.

### Kartu dan permukaan

- Kartu kaca (widget): `.glass rounded-win border border-border p-4`.
- Kartu isi (di dalam jendela): `rounded border border-border bg-secondary p-3`.
- Kartu kosong atau petunjuk: `rounded border border-dashed border-border p-3 text-xs text-muted-foreground`.

### Input

- Teks dan select: `rounded border border-border bg-secondary px-2 py-1 text-sm`.
- Slider dan checkbox: `accent-primary`.
- Input harus punya `aria-label` atau `<label>`. Fokus memakai `ring`.

### Ikon

- Library: `lucide-react`.
- Ikon desktop: 28px di kotak 48px `rounded-xl border border-border bg-background/70`, label di `bg-background/60`.
- Ikon di dock 22px, ikon tombol kecil 14 sampai 18px. Ikon dekoratif diberi `aria-hidden`.

### Aksesibilitas

- Semua jendela dapat difokus dan ditutup lewat keyboard (`Alt+Shift+Q`).
- Dialog (KRunner, foto zoom) memakai `role="dialog"` dan `aria-label`, menutup dengan `Esc`.
- Animasi mengikuti rice `motion`.
- Tampilan yang hanya bisa dipahami lewat warna harus punya teks atau ikon pendamping.

## Aturan perubahan

1. Tambah warna baru sebagai variabel di `globals.css` dan isi di `RiceApplier`, bukan di komponen.
2. Preset tema baru ditambahkan di `src/themes/index.ts` dan memakai kunci aksen yang sama.
3. Angka layout yang dipakai bersama (dock, panel) tetap diubah di kode TypeScript dan di token ini sekaligus.
