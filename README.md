# Ruijie Reyee EG105G untuk Home Assistant

[![HACS Custom](https://img.shields.io/badge/HACS-Custom-41BDF5.svg?style=for-the-badge)](https://github.com/hacs/integration)
[![Version](https://img.shields.io/badge/Version-1.6.0-2ea44f.svg?style=for-the-badge)](https://github.com/eriksihabudin/ha-ruijie-reyee-eg105g)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg?style=for-the-badge)](LICENSE)

Integrasi **100% lokal** (*local polling*, **tanpa perlu Ruijie Cloud**) untuk router **Ruijie Reyee RG-EG105G-V3** (dan seri EG lain berbasis ReyeeOS / eWeb) ke Home Assistant melalui API eWeb lokal (`/cgi-bin/luci/api/`).

> Dibangun khusus untuk **Home Assistant** & **HACS**: pemantauan WAN & traffic real-time, status 5 port fisik, pemantauan segmen VLAN (Main / IoT / CCTV / Guest), kontrol WiFi SSID & Firewall ACL, Device Tracker lokal, serta **Custom Dashboard Card animasi bawaan**.

---

## 📸 Tampilan Dashboard Card

| Overview & Hybrid Port Inspector | Manajemen Client & Filter VLAN |
| :---: | :---: |
| ![Overview & Hybrid Port Inspector](docs/screenshots/overview-port-inspector.png) | ![Manajemen Client & Filter VLAN](docs/screenshots/tab-clients.png) |
| **Kontrol Cepat, WiFi SSID & Firewall** | **Detail Jaringan, VLAN & Topologi** |
| ![Kontrol Cepat, WiFi SSID & Firewall](docs/screenshots/tab-controls.png) | ![Detail Jaringan, VLAN & Topologi](docs/screenshots/tab-network.png) |

> *Seluruh tangkapan layar dirender langsung dari komponen `ruijie-reyee-eg105g-card` dengan data simulasi (`RFC 1918 / RFC 5737`).*

---

## 🔒 Privasi & Koneksi Lokal

- Semua polling berjalan langsung di LAN antara Home Assistant dan IP lokal router Anda (contoh: `192.168.110.1`) — tidak ada data yang dikirim ke server eksternal maupun Ruijie Cloud.
- Password login dienkripsi lokal memakai AES CBC sesuai protokol eWeb Ruijie.
- Tombol diagnostik `Debug: Deep API Probe` otomatis menyamarkan (*redact*) password WiFi, token sesi, MAC sensitif, dan payload terenkripsi dengan `***REDACTED***`.

---

## 📊 Catatan Penting: Memory, Uptime & CPU Usage (SNMP Opsional)

| Metrik | Tanpa SNMP (Default Lokal eWeb) | Dengan SNMPv2c Read-Only (Opsional) |
| :--- | :--- | :--- |
| **Memory Usage (%)** | ✅ Aktif via `api/overview getDeviceInfo` (`mem_used` / `mem_total`) | ✅ Aktif |
| **Uptime** | ✅ Aktif via `api/overview getDeviceInfo` & `getUptime` | ✅ Aktif |
| **CPU Usage (%)** | ⚠️ Tidak diekspos oleh eWeb lokal pada firmware `EG105G-V3` (`ReyeeOS 2.360`) *(entitas otomatis disembunyikan agar tidak muncul `Unknown`)* | ✅ Aktif via SNMPv2c (`System: CPU Usage` otomatis diaktifkan) |

> Mengapa Ruijie Cloud bisa menampilkan CPU sedangkan eWeb lokal EG105G-V3 tidak? Portal Cloud membaca telemetri daemon internal (MACC/cloud agent) yang tidak dibuka ke halaman login eWeb lokal router. Untuk penggunaan harian (WAN, bandwidth, port fisik, client, VLAN, WiFi SSID, Firewall, Memory, Uptime), **SNMP tidak wajib diaktifkan**. Jika Anda tetap membutuhkan grafik **CPU Usage (%)**, aktifkan **SNMPv2c Read-Only** di router lalu nyalakan opsi **Enable SNMP Fallback** pada menu **Configure** integrasi.

---

## 🧩 Struktur & Kategori Entitas Home Assistant (`v1.5+`)

Seluruh entitas pada halaman Device ditata rapi ke dalam 4 kategori dengan penamaan terkelompok agar mudah dicari dan bersih dari entitas *Unknown* yang tidak relevan:

### 🎛️ Controls
- **WiFi AC Controller:** `WiFi: <Nama SSID>` (switch On/Off per SSID di router/AP)
- **Firewall & Blokir Client:** `Firewall: <Nama Rule>` (mis. aturan isolasi VLAN) & `Block: <Nama Client>` (blokir MAC `access_ctrl`)
- **Kontrol Cepat:** `Traffic: Flow Control`, `Traffic: P2P Speed Limit`, `LED: All Devices`

### 📊 Sensors
- **WAN & Internet:** `Internet: Status` (`binary_sensor`), `WAN: Active`, `WAN: IP Address`, `WAN: Download` (`Mbit/s`), `WAN: Upload` (`Mbit/s`)
- **Kesehatan Memori:** `Memory: Usage` (`%`, lengkap dengan atribut `used_mb`, `total_mb`, `free_mb`)
- **Port Fisik (1–5):** `Port 1: LAN0`, `Port 2: LAN1`, `Port 3: LAN2`, `Port 4: LAN3/WAN1`, `Port 5: WAN`
- **Client & Segmen VLAN:** `Clients: Total`, `Clients: Wired`, `Clients: Wireless`, `Clients: Blocked`, serta sensor per VLAN (`VLAN: Main`, `VLAN: IoT`, `VLAN: CCTV`, `VLAN: Guest` dengan ikon khusus, subnet CIDR, gateway, status isolasi, & daftar perangkat)

### ⚙️ Configuration
- **Multi-WAN & Failover:** `WAN: Primary` (`select`), `WAN: Forced Failover` (`switch`)
- **Limit Kecepatan WiFi:** `WiFi: Download Limit` & `WiFi: Upload Limit` (`number`, dalam `kbps`)
- **Fitur Jaringan:** `Network: Hardware NAT`, `Network: SIP ALG`, `Network: IGMP Proxy`, `Network: WAN Link Detection`, `Network: WiFi Load Balancing`
- **VPN & Perangkat:** `VPN: OpenVPN Server`, `VPN: L2TP Server`, `VPN: PPTP Server`, `LED: <Perangkat>` *(nonaktif default untuk gateway tunggal)*, dan tombol `Router: Reboot`

### 🩺 Diagnostic
- **Sistem:** `System: Uptime`, `System: CPU Usage` *(otomatis aktif saat SNMP dinyalakan)*, `System: Temperature` *(nonaktif default)*
- **Informasi:** `Info: Gateway Model`, `Info: Firmware Version`, `Info: Active WiFi SSIDs`, `Info: Downstream Devices`, `Info: Port Forwards`, `Info: Flow Control Status` *(nonaktif default)*
- **Multi-WAN & Link Port Detail:** `WAN Line: Role / Download / Upload / PPPoE` *(otomatis aktif saat >1 WAN)*, `Port N Link: ...` *(nonaktif default)*, `VPN Status: ...` *(nonaktif default)*
- **Alat Bantu:** `Debug: Refresh Data` & `Debug: Deep API Probe`

### 📍 Device Tracker
- Otomatis mendeteksi client dari ARP + `user_list` + `dhcp_lease` + label kustom (`devRemark` / `net_tml`) dengan dukungan grace period **Consider Home**, atribut IP, VLAN, SSID, RSSI, kabel/WiFi, kecepatan upload/download, dan status blokir.

---

## 🚀 Cara Install via HACS

1. Buka **Home Assistant** → menu **HACS**.
2. Klik **`Add from link`** (ikon rantai di pojok kanan atas) atau **`⋮` → Custom repositories**.
3. Masukkan URL repository ini:
   ```text
   https://github.com/eriksihabudin/ha-ruijie-reyee-eg105g
   ```
4. Pada **Category / Type**, pilih **`Integration`**.
5. Klik **Add** → cari **Ruijie Reyee EG105G** → klik **Download**.
6. **Restart Home Assistant**.
7. Masuk ke **Settings → Devices & Services → Add Integration** → cari **Ruijie Reyee EG105G**.
8. Masukkan **IP Router** (contoh: `192.168.110.1`), **Username** (default: `admin`), **Password** eWeb, dan **Verify SSL** (*unchecked* / `false` untuk HTTPS lokal self-signed).

---

## 🎨 Custom Dashboard Card Bawaan (`ruijie-reyee-eg105g-card`)

Integrasi ini otomatis mendaftarkan Lovelace Custom Card interaktif & **Visual Editor** penuh ke Home Assistant (mendukung Storage UI mode melalui `ResourceStorageCollection` maupun YAML mode via `add_extra_js_url`).

### Cara Memasang Card
1. Setelah install atau update di HACS, **Restart Home Assistant**, lalu lakukan **Hard Refresh (`Ctrl+Shift+R`)** pada browser atau bersihkan cache Companion App.
2. Buka Dashboard → **Edit Dashboard** → **+ Add Card** → cari **`Ruijie Reyee EG105G Card`**.
3. *(Khusus mode Dashboard YAML manual strict)*: tambahkan resource `/ruijie_reyee_eg/ruijie-reyee-eg105g-card.js?v=1.6.0` dengan tipe `module`.

### Fitur Utama Card (`v1.6.0` — Material Design 3 Expressive)
- **Material 3 Expressive & Material You (`--md-sys-color-*`):** Seluruh elemen UI kini mengadopsi **Material Design 3 Expressive** — mewarisi token warna dinamis tema *Material 3 / Material You Utilities* secara otomatis (`color_scheme: auto`), atau dapat memilih 4 palet kurasi M3E (`tonal_ocean`, `expressive_indigo`, `emerald_sage`, `vibrant_violet`) lewat Visual Editor maupun YAML.
- **Spring Physics Motion (`expressive` / `standard`) & Pointer Ink Ripple:** Transisi berbasis pegas M3E (`linear()` spring curve dengan fallback halus) pada setiap perpindahan tab, *shape morphing* sudut elemen saat hover/dipilih, serta efek riak tinta interaktif saat disentuh/diklik.
- **Hero Cookie-8 & Status Dinamis:** Ikon router berbentuk 8-lobe scalloped M3E (*Cookie-8*) yang bernafas halus saat Online, pill status tonal, pill Uptime (`⏱`), tombol salin IP Publik, dan tombol Refresh tonal (aman dari sentuhan tak sengaja — **Reboot** tetap di zona Pemeliharaan tab Jaringan).
- **Wavy WAN Traffic Flow Track & Sparkline Card:** Track indikator bergelombang khas M3 Expressive yang mengalir dua arah + grafik sparkline Download & Upload tonal.
- **M3 Connected Button Group Tabs & Switch Checkmark Asli:** Navigasi 4 tab bergaya *Connected Button Group* (`border-radius` berubah menjadi pill penuh saat aktif), kontrol cepat & WiFi memakai M3 Switch dengan ikon centang (`✓`) di dalam thumb, serta preset chip batas kecepatan WiFi.
- **Modal Konfirmasi M3 Expressive (`require_confirm: true`):** Seluruh tombol & switch perintah router (matikan/nyalakan WiFi, Firewall, Flow Control, Forced Failover, Primary WAN, limit speed WiFi, Blokir/Buka client, Deep API Probe, Refresh, hingga Reboot) dilindungi dialog konfirmasi M3E sebelum dieksekusi.
- **5-Port RJ45 Panel & Real-Time Port Inspector:** Strip 5 port dalam 1 baris sejajar dengan *shape-morph selection* saat diklik; menampilkan status link, mode WAN IP (`Static IP` / `Dynamic IP` / `PPPoE` badge `S`/`D`/`P`), `Interface Alias`, dan **Port Inspector** berisi **Interface Type** (`Access`/`Trunk`/`WAN`), **VLAN**, **Interface Alias**, salin IP, serta chip VLAN interaktif.
- **Health Strip, Segmen VLAN, Clients & Jaringan:** Gauge M3 RAM/CPU & Uptime bebas `Unknown`, kartu segmen VLAN (klik langsung melompat ke filter client), pencarian client berbentuk pill bar + expand MAC & blokir/buka, serta detail topologi, port forwarding, Deep API Probe, dan zona Reboot di tab Jaringan.

### Opsi Konfigurasi YAML Card
```yaml
type: custom:ruijie-reyee-eg105g-card
title: Ruijie Reyee EG105G-V3
layout: tabbed
default_tab: overview
color_scheme: auto
motion_scheme: expressive
animations: true
require_confirm: true
show_traffic: true
show_ports: true
show_resources: true
show_controls: true
show_clients: true
compact: false
max_clients: 12
```

| Opsi | Default | Deskripsi |
| :--- | :--- | :--- |
| `title` | *otomatis* | Judul header card (kosongkan untuk menggunakan model router). |
| `device_id` | *otomatis* | ID perangkat EG105G (opsional jika hanya ada 1 router). |
| `layout` | `tabbed` | `tabbed` (4 tab rapi) atau `stacked` (semua bagian terbuka). |
| `default_tab` | `overview` | Tab awal: `overview`, `clients`, `controls`, atau `network`. |
| `color_scheme` | `auto` | `auto` (ikuti `--md-sys-color-*` tema HA/Material You), `tonal_ocean`, `expressive_indigo`, `emerald_sage`, atau `vibrant_violet`. |
| `motion_scheme` | `expressive` | `expressive` (animasi pegas M3E dengan bounce halus) atau `standard` (halus tanpa overshoot). |
| `animations` | `true` | Aktifkan wavy flow, shape morph, ink ripple, dan transisi spring UI. |
| `require_confirm` | `true` | Tampilkan dialog konfirmasi sebelum menjalankan perintah router dari tombol/switch mana pun. |
| `show_traffic` | `true` | Tampilkan grafik sparkline Download/Upload WAN. |
| `show_ports` | `true` | Tampilkan strip chassis 5 port RJ45 dalam 1 baris. |
| `show_resources` | `true` | Tampilkan Memory, CPU (jika aktif), Uptime & statistik client. |
| `show_controls` | `true` | Tampilkan switcher WAN & tombol kontrol cepat. |
| `show_clients` | `true` | Tampilkan daftar client, pencarian, dan tombol blokir/buka. |
| `compact` | `false` | Mode tampilan lebih ringkas. |
| `max_clients` | `12` | Jumlah maksimum client yang ditampilkan di daftar. |

---

## 🛠️ Layanan (Services)

| Service | Kegunaan |
| :--- | :--- |
| `ruijie_reyee_eg.block_client` | Memblokir akses internet perangkat berdasarkan MAC address (`mac`, opsional `name`). |
| `ruijie_reyee_eg.unblock_client` | Membuka blokir internet berdasarkan MAC address (`mac`). |
| `ruijie_reyee_eg.set_primary_wan` | Mengganti WAN utama (`ifname`, mis. `wan` atau `wan1`). |
| `ruijie_reyee_eg.add_port_forward` | Menambah atau memperbarui aturan port forwarding. |
| `ruijie_reyee_eg.remove_port_forward` | Menghapus aturan port forwarding berdasarkan nama (`name`). |
| `ruijie_reyee_eg.set_ssid_state` | Mengaktifkan / menonaktifkan WiFi SSID tertentu (`wlan_id`, `enabled`). |
| `ruijie_reyee_eg.set_wifi_rate_limit` | Mengatur limit kecepatan upload/download WiFi per client (`kbps`). |
| `ruijie_reyee_eg.reboot` | Melakukan reboot router EG105G-V3. |
| `ruijie_reyee_eg.deep_probe` | Mengecek modul eWeb read-only secara aman (dengan redaksi otomatis) ke Notification HA. |

---

## ⚡ Contoh Otomasi

### 1. Matikan Semua LED Router & AP Otomatis Saat Jam Tidur
```yaml
alias: "Router: Matikan LED Jam Tidur"
trigger:
  - platform: time
    at: "22:30:00"
action:
  - action: switch.turn_off
    target:
      entity_id: switch.rg_eg105g_v3_led_all_devices
```

### 2. Parental Control: Blokir Internet Gadget Anak Jam 21:00
```yaml
alias: "Parental Control: Blokir Gadget Malam Hari"
trigger:
  - platform: time
    at: "21:00:00"
action:
  - action: ruijie_reyee_eg.block_client
    data:
      mac: "aa:bb:cc:dd:ee:ff"
      name: "Tablet Anak"
```

### 3. Notifikasi Saat Internet Putus / Failover WAN
```yaml
alias: "Router: Notifikasi Internet Putus"
trigger:
  - platform: state
    entity_id: binary_sensor.rg_eg105g_v3_internet_status
    to: "off"
    for: "00:00:30"
action:
  - action: persistent_notification.create
    data:
      title: "Koneksi Internet Router Terputus"
      message: "EG105G-V3 mendeteksi koneksi WAN terputus lebih dari 30 detik."
```

---

## 🧪 Uji Koneksi Lokal (Opsional)

Skrip diagnostik mandiri tersedia di [`scripts/test_connection.py`](scripts/test_connection.py) untuk menguji login eWeb dan melihat struktur data JSON langsung dari router:

```bash
python3 scripts/test_connection.py --host 192.168.110.1 --password "PASSWORD_ANDA"
```

Contoh konfigurasi dashboard lengkap juga tersedia di [`examples/dashboard.yaml`](examples/dashboard.yaml).
