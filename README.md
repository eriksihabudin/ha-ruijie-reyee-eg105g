<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="custom_components/ruijie_reyee_eg/brand/dark_logo@2x.png">
    <source media="(prefers-color-scheme: light)" srcset="custom_components/ruijie_reyee_eg/brand/logo@2x.png">
    <img alt="Ruijie Reyee EG105G-V3" src="custom_components/ruijie_reyee_eg/brand/logo@2x.png" width="420">
  </picture>
</p>

# Ruijie Reyee EG105G untuk Home Assistant

[![HACS Custom](https://img.shields.io/badge/HACS-Custom-41BDF5.svg?style=for-the-badge)](https://github.com/hacs/integration)
[![Version](https://img.shields.io/badge/Version-2.7.2-2ea44f.svg?style=for-the-badge)](https://github.com/eriksihabudin/ha-ruijie-reyee-eg105g)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg?style=for-the-badge)](LICENSE)

Integrasi **100% lokal** (*local polling*, **tanpa perlu Ruijie Cloud**) untuk router **Ruijie Reyee RG-EG105G-V3** (dan seri EG lain berbasis ReyeeOS / eWeb) ke Home Assistant melalui API eWeb lokal (`/cgi-bin/luci/api/`).

> Dibangun khusus untuk **Home Assistant** & **HACS**: pemantauan WAN & traffic real-time, status 5 port fisik, pemantauan segmen VLAN (Main / IoT / CCTV / Guest), kontrol WiFi SSID & Firewall ACL, Device Tracker lokal, serta **Custom Dashboard Card animasi bawaan**.

---

## 📸 Tampilan Dashboard Card

<p align="center">
  <img src="docs/screenshots/overview-port-inspector.png" alt="Ruijie Reyee EG105G Card - Ringkasan, Traffic Live, dan Port Inspector (Dark Mode)" width="460" />
</p>

| Tab Client (Filter VLAN & Blokir) | Tab Kontrol (Multi-WAN, WiFi & Firewall) |
| :---: | :---: |
| <img src="docs/screenshots/tab-clients.png" alt="Tab Client & Filter VLAN Ruijie Reyee EG105G" width="420" /> | <img src="docs/screenshots/tab-controls.png" alt="Tab Kontrol WiFi SSID & Firewall Ruijie Reyee EG105G" width="420" /> |

| Tab Jaringan (WAN, VLAN, Topologi & Daya) | Light Mode & Visual Card Editor |
| :---: | :---: |
| <img src="docs/screenshots/tab-network.png" alt="Tab Jaringan, VLAN & Topologi Ruijie Reyee EG105G" width="420" /> | <img src="docs/screenshots/card-light-editor.png" alt="Light Mode dan Visual Card Editor Ruijie Reyee EG105G" width="480" /> |

> *Seluruh tangkapan layar dirender langsung dari komponen `ruijie-reyee-eg105g-card` dengan data simulasi (`RFC 1918 / RFC 5737`).*

---

## 🔒 Privasi & Koneksi Lokal

- Semua polling berjalan langsung di LAN antara Home Assistant dan IP lokal router Anda (contoh: `192.168.110.1`) — **100% lokal**, tidak ada data yang dikirim ke server eksternal maupun Ruijie Cloud.
- Password login dienkripsi lokal memakai AES CBC sesuai protokol eWeb Ruijie.
- Tombol diagnostik `Debug: Deep API Probe` otomatis menyamarkan (*redact*) password WiFi, token sesi, MAC sensitif, dan payload terenkripsi dengan `***REDACTED***`.

---

## 📊 Catatan Penting: Memory, Uptime & CPU Usage (SNMPv2c Lokal Opsional)

| Metrik | Tanpa SNMP (Default Lokal eWeb) | Dengan SNMPv2c Read-Only (Opsional, 100% Lokal) |
| :--- | :--- | :--- |
| **Memory Usage (%)** | ✅ Aktif via `api/overview getDeviceInfo` (`mem_used` / `mem_total`) | ✅ Aktif |
| **Uptime** | ✅ Aktif via `api/overview getDeviceInfo` & `getUptime` | ✅ Aktif |
| **CPU Usage (%)** | ⚠️ Tidak diekspos oleh eWeb lokal pada firmware `EG105G-V3` (`ReyeeOS 2.360`) *(entitas otomatis disembunyikan agar tidak muncul `Unknown`)* | ✅ Aktif via **SNMPv2c Read-Only** lokal (`CPU • SNMP`) |

> Untuk penggunaan harian (WAN, bandwidth, port fisik, client, VLAN, WiFi SSID, Firewall, Memory, Uptime), **SNMP tidak wajib diaktifkan**. Jika ingin menampilkan grafik **CPU Usage (%)** secara **100% lokal**, aktifkan **SNMP Service** di router:
> 1. Centang versi **`v2c`** pada **Global Config**, lalu klik **Save**.
> 2. Buka tab **`View/Group/Community/Client Access Control`** → klik **`+ Add`** pada **SNMP v1/v2c Community Name List**, isi nama community (misal `ha_ro`) dengan mode **Read-Only** dan MIB View **`all`**, lalu **Save**.
> 3. *(Jika HA mengakses lewat port WAN / zone terpisah)* pastikan **SNMP** diizinkan pada Security Zone yang dipakai, atau hubungkan HA via IP LAN router.
> 4. Nyalakan **Enable SNMPv2c fallback** pada menu **Configure** integrasi dengan community string yang sama.

---

## 🧩 Struktur & Kategori Entitas Home Assistant (`v1.5+`)

Seluruh entitas pada halaman Device ditata rapi ke dalam 4 kategori dengan penamaan terkelompok agar mudah dicari dan bersih dari entitas *Unknown* yang tidak relevan:

### 🎛️ Controls
- **WiFi AC Controller:** `WiFi: <Nama SSID>` (switch On/Off per SSID di router/AP)
- **Firewall & Blokir Client:** `Firewall: <Nama Rule>` (mis. aturan isolasi VLAN) & `Block: <Nama Client>` (blokir MAC `access_ctrl`)
- **Kontrol Cepat:** `Traffic: Flow Control`, `Traffic: P2P Speed Limit`, `LED: All Devices`

### 📊 Sensors
- **WAN & Internet:** `Internet: Status` (`binary_sensor`), `WAN: Active`, `WAN: IP Address`, `WAN: Download` (`Mb/s`), `WAN: Upload` (`Mb/s`)
- **Kesehatan Memori:** `Memory: Usage` (`%`, lengkap dengan atribut `used_mb`, `total_mb`, `free_mb`)
- **Port Fisik (1–5):** `Port 1: LAN0`, `Port 2: LAN1`, `Port 3: LAN2`, `Port 4: LAN3/WAN1`, `Port 5: WAN`
- **Client & Segmen VLAN:** `Clients: Total`, `Clients: Wired`, `Clients: Wireless`, `Clients: Blocked`, serta sensor per VLAN (`VLAN: Main`, `VLAN: IoT`, `VLAN: CCTV`, `VLAN: Guest` dengan ikon khusus, subnet CIDR, gateway, status isolasi, & daftar perangkat)

### ⚙️ Configuration
- **Multi-WAN & Failover:** `WAN: Primary` (`select`), `WAN: Forced Failover` (`switch`)
- **Limit Kecepatan WiFi:** `WiFi: Download Limit` & `WiFi: Upload Limit` (`number`, dalam `Kb/s`)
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
3. *(Khusus mode Dashboard YAML manual strict)*: tambahkan resource `/ruijie_reyee_eg/ruijie-reyee-eg105g-card.js?v=2.7.4` dengan tipe `module`.

### Fitur Utama Card (`v2.7.4` — Kalibrasi Hardware `Deep API Probe`)
- **Kalibrasi Kecepatan Hardware (`eWeb JS` + `SNMP IF-MIB` Counter):** Tombol diagnostik `Debug: Deep API Probe` kini mengekstrak rumus konversi trafik asli dari bundel JS eWeb di router (`flow_snippets`), mengidentifikasi OID CPU SNMP yang cocok (`cpu_source_hint`), serta mengukur delta byte hardware **`IF-MIB`** (`ifHCInOctets`/`ifHCOutOctets`) 2 detik berdampingan dengan `devSta.get flow` untuk verifikasi akurasi `bps` tanpa tebak-tebakan.
- **Sinkronisasi Satuan `Mb/s` di Semua Lapisan (Backend Sensor HA, Popup Grafik & Card):** Sensor `WAN: Download`, `WAN: Upload`, dan per-line WAN kini menerbitkan satuan resmi **`Mb/s`** secara langsung di Home Assistant sehingga **popup grafik riwayat 24 jam / 7 hari (`more-info`)**, tooltip & inspector Port RJ45, kontrol **Limit Kecepatan WiFi** (`Kb/s` / `Mb/s`), serta seluruh tampilan **Dashboard Card** seragam memakai **`Mb/s`**.
- **Pembacaan Kecepatan WAN & Client Real-Time (`bps` Asli Router):** Sensor `WAN: Download`, `WAN: Upload`, per-line WAN, dan laju client mengonversi langsung angka **`bps`** asli dari hardware `devSta.get flow` (`interface_info` & `user_info`) menjadi **Mb/s** / **Kb/s** (tanpa pengali `×8` ganda), mendukung **interval polling secepat 5 detik** di menu **Configure**, dan menampilkan label **`Peak`** pada kartu grafik trafik.
- **Format Kecepatan `Mb/s` & Pemilih Satuan (`speed_unit`):** Default tampilan kecepatan Download/Upload kini menggunakan label ringkas **`Mb/s`**, disertai pilihan **`Satuan Kecepatan`** di Visual Editor (`mbps` = Mb/s, `MBps` = MB/s, `mbit` = Mbit/s, `auto` = otomatis `Kb/s`–`Mb/s`).
- **Kustomisasi Semua Chip & Badge Per-Individu:** Selain **14 Chip Info Header** (`header_items`), kini **Chip Info Sumber Daya** (`resource_chips`: `wan`, `wifi`, `reyee`, `wan_ip`, `lan_ip`, `uptime`, `ports`, `clients`, `vlans` + *drag & drop* urutan) dan **Badge Judul Bagian** (`section_badges`: `uptime`, `traffic_wan`, `ports_active`, `ports_hint`, `devices_count`, `vlans_count`) dapat dipilih tampil/sembunyi satu per satu di Visual Editor.
- **Card Modular per Bagian (`card_mode`) & Drag-and-Drop Dashboard:** Selain mode **Lengkap**, kini setiap bagian dapat dipasang sebagai **mini-card terpisah** (`header`, `resources`, `traffic`, `ports`, `devices`, `vlans`, `stats`, `clients`, `controls`, `network`) agar Anda bebas menyeret dan memindah-mindahkan posisi card di Grid/Sections Dashboard Home Assistant.
- **Drag & Drop Urutan Bagian & Chip Header di Visual Editor:** Atur ulang posisi **6 bagian Ringkasan** (`section_order`: via *drag & drop* maupun tombol `↑`/`↓`) serta **14 Chip Info Header** (`header_items`: klik & *drag & drop*), dilengkapi sakelar tampil/sembunyi untuk **setiap bagian** (`show_header`, `show_resources`, `show_traffic`, `show_ports`, `show_devices`, `show_vlans`, `show_stats`, `show_clients`, `show_controls`).
- **Klik Kartu Metrik → Dialog Grafik & Riwayat HA (`hass-more-info`):** Ketuk **CPU**, **Memori**, **Download**, **Upload**, **Beban Client**, **Beban Perangkat**, **Uptime**, pill **Online/Offline**, chip **WAN/Reyee**, atau chip header untuk membuka langsung grafik riwayat 24 jam / 7 hari bawaan Home Assistant.
- **Harmoni Tema Home Assistant & 8 Preset Warna:** Menggunakan hierarki netral *Surface Container* M3 (`surface-container-lowest` hingga `highest`) yang selaras dengan tema Dark/Light Home Assistant (`--ha-card-background`, `--primary-color`) — lengkap dengan 8 pilihan **Tema Warna** (`auto`, `blue`, `teal`, `violet`, `amber`, `rose`, `sage`, `monochrome`), **Mode Tema** (`auto`, `dark`, `light`), serta kompatibilitas mundur dengan opsi `color_scheme` versi sebelumnya.
- **6 Gaya Network Flow Bridge & Animasi Real-Time:** Pemilih visual `network_style` (**Fiber-Optic**, **Ethernet**, **Spectrum**, **Rail + Pill**, **Wavy M3**, atau **Sembunyikan**) serta `network_speed_mode` (**Realtime** menyesuaikan kecepatan Download/Upload Mb/s tanpa patah lewat `playbackRate`, **Konstan**, atau **Statis**) lengkap dengan grafik sparkline.
- **Editorial Hero Banner Kustom & M3 Navigation Bar:** Kartu hero bertingkat dengan badge Online/Offline (`show_header_status`), emblem ikon router (`show_header_icon`), serta **14 Chip Info Header** real-time, lengkap dengan bilah **Material 3 Navigation Bar** beranimasi *spring physics*.
- **Asymmetric Compute Bento & Wavy Progress Indicators:** Tata letak bento asimetris menampilkan **Wavy Circular Progress Ring** (CPU saat SNMP aktif, atau otomatis mempromosikan RAM saat lokal eWeb tanpa SNMP agar bersih tanpa `Unknown`) serta **Wavy & Flat Linear Progress** berjeda dengan *stop dot*.
- **Panel 5-Port RJ45 Ringkas (Compact) & Inspector:** Strip 1 baris 5 port RJ45 kini **lebih ramping & padat** (badge `Aktif` menyatu di judul seksi, ikon `28px`, padding ringkas) dengan *Shape Library* M3 (`clover4`, `squircle`) yang bermorfosis menjadi `cookie12` saat dipilih untuk membuka **Port Inspector** (`Interface Type`, `VLAN`, `Interface Alias`, mode WAN `S`/`D`/`P`, kecepatan, duplex, salin IP, & filter VLAN cepat).
- **Segmented Lists, Connected Filters, Switch `@material/web` (`52×32px`) & Filled M3 Visual Editor:** Kotak pencarian pill `44px`, filter pill berikon centang, **Segmented Lists** rapi di tab Client/Kontrol/Jaringan, dialog konfirmasi sebelum mengeksekusi perintah router (`require_confirm: true`), serta editor konfigurasi *filled M3* yang menjaga fokus input tetap stabil saat mengetik.

### Opsi Konfigurasi YAML Card
```yaml
type: custom:ruijie-reyee-eg105g-card
title: Ruijie Reyee EG105G-V3
card_mode: full
color_theme: auto
theme_mode: auto
network_style: fiber
network_speed_mode: realtime
speed_unit: mbps
layout: tabbed
default_tab: overview
animations: true
require_confirm: true
show_header: true
show_header_status: true
show_header_icon: true
header_items:
  - mode
  - firmware
resource_chips:
  - wan
  - wifi
  - reyee
section_badges:
  - uptime
  - traffic_wan
  - ports_active
  - ports_hint
  - devices_count
  - vlans_count
section_order:
  - resources
  - traffic
  - ports
  - devices
  - vlans
  - stats
show_resources: true
show_traffic: true
show_ports: true
show_devices: true
show_vlans: true
show_stats: true
show_clients: true
show_controls: true
compact: false
max_clients: 12
```

| Opsi | Default | Deskripsi |
| :--- | :--- | :--- |
| `title` | *otomatis* | Judul header card (kosongkan untuk menggunakan model router). |
| `device_id` | *otomatis* | ID perangkat EG105G (opsional jika hanya ada 1 router). |
| `card_mode` | `full` | Tampilkan card penuh (`full`) atau **mini-card modular** 1 bagian (`header`, `resources`, `traffic`, `ports`, `devices`, `vlans`, `stats`, `clients`, `controls`, `network`). |
| `color_theme` | `auto` | Preset aksen warna: `auto` (ikut tema HA), `blue`, `teal`, `violet`, `amber`, `rose`, `sage`, atau `monochrome`. |
| `theme_mode` | `auto` | Mode terang/gelap: `auto` (ikut tema HA), `dark`, atau `light`. |
| `network_style` | `fiber` | Gaya bridge trafik WAN: `fiber`, `ethernet`, `spectrum`, `rail`, `wavy`, atau `none` (sembunyikan). |
| `network_speed_mode` | `realtime` | Kecepatan animasi trafik: `realtime` (sesuai Mb/s live), `constant`, atau `off` (statis). |
| `speed_unit` | `mbps` | Satuan tampilan kecepatan trafik: `mbps` (`Mb/s`), `MBps` (`MB/s`), `mbit` (`Mbit/s`), atau `auto` (`Kb/s`–`Mb/s`). |
| `layout` | `tabbed` | `tabbed` (4 tab rapi) atau `stacked` (semua bagian terbuka). |
| `default_tab` | `overview` | Tab awal: `overview`, `clients`, `controls`, atau `network`. |
| `animations` | `true` | Aktifkan wavy progress, flow bridge, ink ripple, dan transisi spring UI. |
| `require_confirm` | `true` | Tampilkan dialog konfirmasi sebelum menjalankan perintah router dari tombol/switch mana pun. |
| `show_header` | `true` | Tampilkan atau sembunyikan seluruh banner hero header router. |
| `show_header_status` | `true` | Tampilkan pill status `Online`/`Offline` di header hero. |
| `show_header_icon` | `true` | Tampilkan emblem ikon router animasi di header hero. |
| `header_items` | `[mode, firmware]` | Daftar chip info di header hero (klik & *drag-and-drop* di editor): `mode`, `firmware`, `wan_ip`, `lan_ip`, `uptime`, `clients`, `cpu`, `memory`, `traffic`, `ports`, `devices`, `serial`, `mac`, `hardware`. |
| `resource_chips` | `[wan, wifi, reyee]` | Daftar chip info di bawah gauge Sumber Daya Router (klik & *drag-and-drop*): `wan`, `wifi`, `reyee`, `wan_ip`, `lan_ip`, `uptime`, `ports`, `clients`, `vlans`. Set `[]` untuk menyembunyikan baris chip. |
| `section_badges` | `[uptime, traffic_wan, ports_active, ports_hint, devices_count, vlans_count]` | Daftar badge pill di sebelah kanan tiap judul bagian (`Uptime`, `WAN • IP`, `Port Aktif`, `Ketuk port`, `Perangkat Reyee`, `Segmen VLAN`). |
| `section_order` | `[resources, traffic, ports, devices, vlans, stats]` | Urutan tampil bagian di Ringkasan (ubah lewat *drag & drop* atau tombol `↑`/`↓` di Visual Editor). |
| `show_resources` | `true` | Tampilkan bento gauge CPU/RAM, Client, & Perangkat. |
| `show_traffic` | `true` | Tampilkan Network Flow Bridge & grafik sparkline Download/Upload WAN. |
| `show_ports` | `true` | Tampilkan strip ringkas 5 port fisik RJ45 dalam 1 baris. |
| `show_devices` | `true` | Tampilkan strip topologi & daftar Access Point / perangkat Reyee. |
| `show_vlans` | `true` | Tampilkan grid segmen jaringan & VLAN. |
| `show_stats` | `true` | Tampilkan tile ringkasan total client (All / Kabel / WiFi / Diblokir). |
| `show_clients` | `true` | Tampilkan tab daftar client dan tombol blokir/buka akses. |
| `show_controls` | `true` | Tampilkan tab Kontrol Multi-WAN, WiFi SSID, QoS & Firewall. |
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
