# 🎬 Undian Video Terbaik — Anugerah Malam Citra

Undian live untuk pertandingan **Video Keluarga Terbaik**, Hari Keluarga Hj Selamat Legasi 2026.
Penonton imbas QR dan undi dari telefon. Skrin besar tunjuk papan kedudukan yang bergerak secara langsung. Setiap keluarga dapat satu baris yang sama saiz dan meluncur naik turun ikut undian.

### 🔴 Live: **https://qrbertuah.ajamlab.my/undian**

| | Link |
|---|---|
| 📱 **Penonton / pengundi** | https://qrbertuah.ajamlab.my/undian |
| 📺 **Skrin besar (live)** | https://qrbertuah.ajamlab.my/undian/live |
| 👑 **Admin** | Buka skrin live, tekan kekunci **A**, taip kunci |

> Versi live berjalan dalam Worker yang sama dengan [Cabutan QR Bertuah](https://github.com/tepungPelita1/cabutanqrbertuah) di path `/undian`. Repo ini ialah versi yang boleh berdiri sendiri.

---

## ✨ Ciri-ciri
- **Satu telefon, satu undi**: cookie HttpOnly yang ditandatangan server, ID rawak, dan telefon yang sama dalam browser lain (IP + saiz skrin + zon masa) ditolak.
- **Tahan spam**: maksimum 50 undi seminit dan 100 undi sepanjang majlis bagi setiap IP. Setiap undi direkod (IP, masa, ID) untuk audit.
- **Papan kedudukan sama rata**: setiap keluarga satu baris (gambar, nama, bar, bilangan undi, peratus). Baris meluncur ke kedudukan baru. Yang mendahului jadi merah dengan trofi, dan keluarga yang seri berkongsi kedudukan.
- **Muat berapa pun peserta**: saiz baris menyesuaikan diri, dan sesuai untuk lebih kurang 10 keluarga dalam satu skrin.
- **Live untuk semua skrin**: setiap undi terus dipaparkan di skrin besar melalui WebSocket.
- **Mesra telefon**: di telefon, kad jadi senarai padat (gambar kiri, nama dan butang kanan) dan butang **Hantar Undi** jadi lebar penuh.
- **Kawalan admin tersembunyi**: butang admin tiada dalam HTML. Ikon ⚙ hanya dibina selepas server sahkan kunci: **Buka/Tutup undian**, **Sembunyi keputusan**, **Kosongkan undi** (perlu taip `RESET`) dan **Log keluar**.
- **Sembunyi keputusan**: semua jadi "?", susunan kekal ikut nombor asal, dan telefon penonton tak terima kiraan langsung, jadi tak bocor siapa menang.
- **Thumbnail sahaja, bukan video**: setiap keluarga diwakili satu screenshot supaya website ringan.
- **Jimat request**: page undi hanya tanya server setiap 15 s (sebelum undian dibuka) atau 60 s (semasa dibuka), dan berhenti selepas mengundi. Muat dalam Workers Free plan.
- **Sambung semula sendiri** kalau internet terputus sekejap.

## 🛠️ Tech stack
| Bahagian | Teknologi |
|---|---|
| Frontend | HTML + CSS + JavaScript biasa (tiada framework, tiada build step) |
| Animasi | CSS (garisan litar beranimasi, baris meluncur, bar) |
| Backend | [Cloudflare Workers](https://developers.cloudflare.com/workers/) |
| State & live sync | [Durable Objects](https://developers.cloudflare.com/durable-objects/) (SQLite) + WebSocket Hibernation API |
| Hosting | Workers Static Assets + custom domain |
| Kod QR | [segno](https://github.com/heuer/segno) (Python), dijana sekali ke `qr.svg` |
| Font | Anton, Alfa Slab One, Poppins (self-hosted via Fontsource) |
| Tool | Wrangler 4 |

## ⚙️ How it works

```
 Penonton (telefon)            Cloudflare Worker + Durable Object "Vote"          Skrin besar (admin)
 ──────────────────            ─────────────────────────────────────────          ───────────────────
 pilih video, HANTAR ── POST ▶ 1. undian dibuka?
   /undian/api/vote            2. ID telefon ini dah mengundi? → tolak
                               3. tambah kiraan, simpan
                               4. hantar "state" ke SEMUA skrin ──── WebSocket ──▶ baris meluncur ke
                                                                                    kedudukan baru
                               ◀──────────── open / hide / reset (admin sahaja) ── ikon ⚙
```

1. **Satu bilik.** Semua kiraan disimpan dalam satu Durable Object. Setiap undi disimpan sebagai `v:<ID telefon>`, jadi semakan "dah undi" dan tambah kiraan berlaku tanpa pertindihan.
2. **Telefon guna HTTP, skrin besar guna WebSocket.** Telefon hanya perlukan dua panggilan (`state` dan `vote`). Skrin besar kekal bersambung dan terima setiap perubahan serta-merta.
3. **Admin.** Tekan **A** di skrin live dan taip kunci. Kunci disimpan dalam `sessionStorage` sahaja (hilang bila tab ditutup), tidak pernah dalam URL. Server bandingkan kunci dengan `timingSafeEqual`. Selain admin, arahan buka/tutup/sembunyi/kosongkan ditolak, dan kosongkan perlu `confirm: "RESET"`.
4. **Rahsia bila disembunyikan.** Bila keputusan disembunyikan, server hantar `counts: null` kepada penonton. Hanya skrin admin terima nombor, dan skrin itu sendiri pun paparkan "?".
5. **Senarai keluarga di satu tempat.** `FAMILIES` dalam `src/vote.js` ialah satu-satunya senarai. Page undi dan papan kedudukan baca dari server, jadi tambah keluarga cuma perlu satu baris.
6. **Keselamatan undi.** `POST /undian/api/vote`: 429 bila lebih 50 seminit bagi satu IP, 400 bila `d` bukan UUID atau `f` di luar julat, 403 bila undian ditutup atau tiada cookie sah, 409 bila telefon sudah mengundi. Admin boleh baca rekod di `GET /undian/api/log` dengan header `x-admin-key`.
7. **Gambar disemak.** Server hanya hantar `thumb` yang bermula dengan `/` atau `http(s)://`.

## ➕ Tambah keluarga
1. Tambah satu baris dalam `FAMILIES` di `src/vote.js`:
   ```js
   { name: "Keluarga Contoh", thumb: "/undian/thumbs/4.jpg", dur: "2:15" },
   ```
2. Letak screenshot (16:9, lebih kurang 640×360) di `web/undian/thumbs/4.jpg`.
3. `npm run deploy`.

Tambah keluarga baru **di hujung senarai**. Jangan buang atau tukar susunan selepas undian bermula, sebab undi dikira ikut kedudukan.

## 📁 Struktur
```
web/undian/
  index.html        # page undi (telefon)
  live.html         # papan kedudukan + QR + kawalan admin (skrin besar, 1920×1080 diskala)
  style.css         # gaya bersama: kertas grid krim, merah banner, garisan beranimasi
  qr.svg            # kod QR ke page undi
  thumbs/           # screenshot setiap keluarga (tidak disimpan dalam git)
web/vendor/fonts/   # font self-hosted
src/worker.js       # Worker: route /undian/api/* dan /undian/ws ke Durable Object
src/vote.js         # Durable Object "Vote" + senarai FAMILIES
wrangler.jsonc      # config Cloudflare (assets, DO, domain)
```

## 🚀 Jalankan sendiri
```bash
npm install
cp .dev.vars.example .dev.vars          # tetapkan ADMIN_KEY untuk ujian lokal
npx wrangler dev                        # http://localhost:8787/undian
npx wrangler secret put ADMIN_KEY       # tetapkan kunci admin production
npm run deploy
```
- Admin lokal: buka `http://localhost:8787/undian/live`, tekan **A**, taip `ADMIN_KEY` dalam `.dev.vars`.
- Undian **mula tutup**. Tekan ⚙ → **Buka undian**.
- Guna domain sendiri? Ubah `routes` dalam `wrangler.jsonc`, jana semula `web/undian/qr.svg` untuk alamat baru, dan tukar teks alamat dalam `live.html`.

## 💸 Kos
Workers + Durable Objects (SQLite) masuk dalam **Workers Free plan**, dan cukup untuk ratusan pengundi satu malam. Fail statik tidak dikira dalam had request.

---
Dibuat untuk Anugerah Malam Citra · Hj Selamat Legasi 2026 🎬
