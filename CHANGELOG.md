# Changelog

Catatan pembaruan resmi untuk integrasi **Ruijie Reyee EG105G untuk Home Assistant** & Custom Dashboard Card **`ruijie-reyee-eg105g-card`**.

---

## v2.7.4 — Kalibrasi Hardware Flow (`eWeb JS` + `SNMP IF-MIB` Counter)

### Diagnostik & Akurasi Hardware (`api.py`, `snmp_client.py` & `coordinator.py`)
- **Ekstraksi Rumus Trafik dari eWeb JS Router (`flow_snippets`):** Memperluas pemindai JS read-only pada [`api.py`](custom_components/ruijie_reyee_eg/api.py) (termasuk chunk `flow`/`traffic`/`rate`/`bandwidth`/`wan` serta hash Webpack hingga 24 karakter) untuk menangkap rumus konversi `interface_info`/`user_info`/`down_rate` asli di dalam firmware router.
- **Pembaca Counter Hardware `IF-MIB` (`ifHCInOctets` / `ifInOctets`) & Hint CPU OID:** Menambahkan `async_probe_snmp_interfaces()` di [`snmp_client.py`](custom_components/ruijie_reyee_eg/snmp_client.py) untuk mengukur delta byte antarmuka fisik 64-bit/32-bit selama 2 detik serta menyertakan `cpu_source_hint` di probe SNMP.
- **Bagian Kalibrasi di `Debug: Deep API Probe`:** Menampilkan bagian **`eWeb JS Flow Formula Clues`** dan **`Hardware Flow Calibration (eWeb vs SNMP IF-MIB)`** di notifikasi probe pada [`coordinator.py`](custom_components/ruijie_reyee_eg/coordinator.py) guna mencocokkan rasio angka `devSta.get flow` terhadap byte hardware secara presisi.

---

## v2.7.3 — Sinkronisasi Satuan `Mb/s` Penuh (Sensor HA, Popup Grafik & Card)

### Konsistensi Satuan Global (`sensor.py`, `number.py` & `ruijie-reyee-eg105g-card.js` v2.7.3)
- **Sensor Throughput WAN Menggunakan `Mb/s` Secara Langsung:** Melepas `SensorDeviceClass.DATA_RATE` (yang sebelumnya mengunci string standar HA ke `Mbit/s`) pada `ReyeeTotalFlowSensor` (`WAN: Download` / `WAN: Upload`) dan `ReyeeWanThroughputSensor` (`WAN Line: ...`) di [`sensor.py`](custom_components/ruijie_reyee_eg/sensor.py) sambil tetap mempertahankan `SensorStateClass.MEASUREMENT` agar **popup grafik riwayat 24 jam / 7 hari (`more-info`) Home Assistant** ikut menampilkan **`Mb/s`**.
- **Sinkronisasi `Kb/s` & `Mb/s` pada Number, Port Inspector & Kontrol Cepat:** Mengubah satuan [`number.py`](custom_components/ruijie_reyee_eg/number.py) (`WiFi: Download/Upload Limit`) menjadi `Kb/s`, serta menyamakan label Port RJ45 (`1000 Mb/s`), badge & dialog konfirmasi limit WiFi (`Kb/s` / `Mb/s`), dan atribut preview di [`ruijie-reyee-eg105g-card.js`](custom_components/ruijie_reyee_eg/frontend/ruijie-reyee-eg105g-card.js).

---

## v2.7.2 — Akurasi Kecepatan Hardware Real-Time (`bps`), Polling 5 Detik & Label `Peak`

### Perbaikan Akurasi Sensor & UI (`sensor.py`, `coordinator.py`, `const.py` & `ruijie-reyee-eg105g-card.js` v2.7.2)
- **Perbaikan Skala `×8` pada Kecepatan Internet & Client:** API eWeb `devSta.get flow` (`interface_info` dan `user_info`) maupun `overview` pada **Ruijie Reyee EG105G-V3** melaporkan trafik langsung dalam satuan **`bps`** (bit per detik), bukan byte per detik. Menghapus pengali `* 8` ganda pada [`sensor.py`](custom_components/ruijie_reyee_eg/sensor.py) dan pembagi `/ 8` pada fallback `overview` di [`coordinator.py`](custom_components/ruijie_reyee_eg/coordinator.py) sehingga angka **Download / Upload** dan kecepatan client di Home Assistant sama persis dengan kecepatan hardware asli dari router, lengkap dengan atribut `raw_bps` dan `source` (`eweb_flow` / `eweb_overview`).
- **Dukungan Polling Lebih Responsif (Minimum 5 Detik):** Menurunkan batas `MIN_SCAN_INTERVAL` dari `10` ke `5` detik di [`const.py`](custom_components/ruijie_reyee_eg/const.py), serta membaca `last_reported` sensor agar grafik sparkline pada card terus memperbarui titik real-time setiap kali polling berjalan.
- **Label `Peak`:** Mengganti teks `Max` menjadi **`Peak`** pada kartu grafik **Download** dan **Upload**.

---

## v2.7.1 — Format Satuan Kecepatan `Mb/s` + Pemilih Satuan (`speed_unit`)

### Peningkatan UI (`ruijie-reyee-eg105g-card` v2.7.1)
- **Label Kecepatan Standar `Mb/s`:** Mengubah tampilan default satuan kecepatan pada kartu **Download / Upload**, pill **Rail**, chip **Traffic Header**, dan daftar **Client** menjadi **`Mb/s`** agar lebih ringkas serta rapi (membulatkan puncak `Max >= 100` menjadi bilangan bulat agar tidak turun baris).
- **Opsi `Satuan Kecepatan` (`speed_unit`) di Visual Editor & YAML:** Menambahkan pemilih `#ed-speed-unit` dengan 4 pilihan: **`Mb/s (Megabit/s)`** (default), **`MB/s (Megabyte/s)`**, **`Mbit/s (Standar HA)`**, dan **`Auto (Kb/s – Mb/s)`** (otomatis menampilkan `Kb/s` saat `< 1 Mb/s` dan `Mb/s` saat `>= 1 Mb/s`), sekaligus menghormati `unit_of_measurement` sensor HA bila diubah pengguna.
- **Reset Riwayat & `Max` Saat Beralih dari Preview:** Membersihkan nilai placeholder preview secara otomatis saat data real-time router mulai masuk.

---

## v2.7.0 — Kustomisasi Semua Chip & Badge Per-Individu

### Fitur Baru (`ruijie-reyee-eg105g-card` v2.7.0)
- **Pemilih `Chip Info Sumber Daya` (`resource_chips`):** Kini barisan chip pill di bawah bento **Sumber Daya Router** (`WAN: STATIC`, `WiFi: 4/4 SSID`, `Reyee: 2/32`) bisa dikustomisasi per-individu dan diurutkan lewat *drag & drop* di Visual Card Editor — mendukung 9 opsi real-time (`wan`, `wifi`, `reyee`, `wan_ip`, `lan_ip`, `uptime`, `ports`, `clients`, `vlans`) atau dikosongkan untuk menyembunyikan baris chip.
- **Pemilih `Badge Judul Bagian` (`section_badges`):** Setiap badge pill di sebelah kanan judul bagian kini bisa ditampilkan/disembunyikan masing-masing: **Uptime** (`uptime`), **WAN • IP** pada Traffic (`traffic_wan`), **Port Aktif** (`ports_active`), **Hint Ketuk Port** (`ports_hint`), **Jumlah Perangkat Reyee** (`devices_count`), dan **Jumlah Segmen VLAN** (`vlans_count`).

---

## v2.6.1 — Perbaikan Scroll Jump pada Visual Card Editor

### Perbaikan Stabilitas Editor (`ruijie-reyee-eg105g-card` v2.6.1)
- **Perbaikan `.chk` & `input[type="checkbox"]` Positioning:** Menambahkan `position: relative; overflow: hidden;` pada baris sakelar `.chk` dan menempatkan `<input type="checkbox">` tepat di dalam batas label (`inset: 0; width: 100%; height: 100%;`) agar klik sakelar di Visual Editor tidak memicu fokus liar ke bagian bawah dialog Home Assistant.
- **`overflow-anchor: none` & Update Diferensial `setConfig()`:** Menonaktifkan scroll anchoring Chromium pada editor dan preview card, serta mencegah `setConfig()` menghapus cache fingerprint `_fp` saat `device_id` tidak berubah sehingga seluruh DOM preview tidak dibangun ulang dari nol setiap kali Anda menekan tombol/sakelar.
- **Preservasi Scroll & Fokus Lintas Shadow DOM:** Menyimpan posisi `scrollTop` kontainer dialog HA sebelum `config-changed` dipancarkan (`pointerdown` & `_emit`) lalu mengembalikannya di frame berikutnya (otomatis batal bila pengguna menggulir manual via `wheel`/`touchmove`), serta memindahkan fokus aman ke tombol saudara (`{ preventScroll: true }`) sebelum tombol `↑`/`↓` dinonaktifkan di posisi ujung.

---

## v2.6.0 — Card Modular, Drag & Drop Tata Letak, Grafik Riwayat Klik & Port RJ45 Ringkas

### Fitur Baru & Peningkatan UI (`ruijie-reyee-eg105g-card` v2.6.0)
- **Mode Card Modular (`card_mode`) per Bagian:** Menambahkan pemilih **Mode Card (Lengkap / Modular per Bagian)** di Visual Editor (`#ed-card-mode`) & YAML (`full`, `header`, `resources`, `traffic`, `ports`, `devices`, `vlans`, `stats`, `clients`, `controls`, `network`), disertai `getCardSize()` dan `getGridOptions()` adaptif sehingga tiap bagian bisa dipasang terpisah dan diseret bebas (*drag & drop*) di Dashboard Home Assistant.
- **Drag & Drop Urutan Bagian & Chip Header + Toggle Semua Bagian:** Menambahkan kontrol **Susunan & Tampilkan Bagian Ringkasan** (`section_order`) dengan **HTML5 Drag & Drop**, tombol geser `↑` / `↓`, dan sakelar tampil/sembunyi untuk setiap bagian (`show_header`, `show_resources`, `show_traffic`, `show_ports`, `show_devices`, `show_vlans`, `show_stats`, `show_clients`, `show_controls`), serta dukungan *drag & drop* urutan pada **Chip Info Header** (`header_items`).
- **Klik Kartu Metrik → Dialog Grafik & Riwayat HA (`hass-more-info`):** Kartu & chip **CPU**, **Memori**, **Download**, **Upload**, **Beban Client**, **Beban Perangkat**, **Uptime**, status **Online/Offline**, chip **WAN/Reyee**, chip **Header**, dan tile **Stat Client** (pada mode modular) kini dapat diklik untuk membuka dialog grafik riwayat 24 jam / 7 hari bawaan Home Assistant (`hass-more-info`).
- **Panel Port Fisik RJ45 Lebih Ramping & Ringkas:** Merampingkan tinggi baris **Port Fisik RJ45** secara signifikan dengan menyatukan badge **`X/Y Aktif`** ke judul seksi (menghapus baris sub-header `Chassis Switch`), mengecilkan emblem port M3 dari `40px` menjadi `28px`, serta merapatkan padding tile tanpa mengurangi kejelasan status LED, kecepatan, kode mode WAN (`S`/`D`/`P`), maupun **Port Inspector**.

---

## v2.5.0 — Kustomisasi Penuh Hero Header (Uptime, IP WAN/LAN, CPU/RAM, Traffic, dll.)

### Fitur Baru di Dashboard Card & Visual Editor (`ruijie-reyee-eg105g-card` v2.5.0)
- **Pemilih `Chip Info Header` di Visual Card Editor & YAML (`header_items`):** Kini pengguna dapat memilih info real-time apa saja yang tampil pada banner hero paling atas sesuai urutan klik — mendukung hingga **14 jenis chip**: **Mode Router (`mode`)**, **Firmware (`firmware`)**, **IP WAN (`wan_ip`)**, **IP LAN (`lan_ip`)**, **Uptime (`uptime`)**, **Client Aktif (`clients`)**, **CPU (`cpu`)**, **RAM (`memory`)**, **Traffic Live (`traffic`)**, **Port Aktif (`ports`)**, **Perangkat Reyee (`devices`)**, **Serial Number (`serial`)**, **MAC Address (`mac`)**, dan **Hardware (`hardware`)**.
- **Chip Header Interaktif & Akurat:** Chip IP WAN, IP LAN, Serial Number, dan MAC Address di header dapat langsung diklik untuk menyalin nilainya ke clipboard, chip **Client Aktif** langsung membuka tab daftar client, dan chip hanya tampil bila data sensor nyatanya tersedia (tanpa teks dummy).
- **Sakelar Kontrol Elemen Header:** Menambahkan opsi **`Badge Online/Offline Header`** (`show_header_status`) dan **`Emblem Ikon Router Header`** (`show_header_icon`) di Visual Editor maupun konfigurasi YAML.

---

## v2.4.2 — Pembacaan Real-Time Matriks VLAN Port EG105G-V3 (Access / Trunk Asli)

### Perbaikan Akurasi Data Port & UI (`coordinator.py` + `ruijie-reyee-eg105g-card.js` v2.4.2)
- **Dekode Matriks Posisi VLAN Port (`devConfig.get vlan_port`):** Memperbaiki `parse_port_configs()` agar vektor status 5-port per VLAN dari firmware ReyeeOS EG105G-V3 (contoh `["-1", "-1", "-1", "-1", "0"]` dan `["1", "0", "1", "1", "0"]`, di mana `-1` = untagged/native, `1` = tagged, `0` = bukan anggota) diterjemahkan langsung ke **Port 1–5** yang sebenarnya — bukan terbaca sebagai string list mentah. Kini setiap port LAN otomatis menampilkan **Interface Type asli (`Access` atau `Trunk`)**, daftar **VLAN asli** beserta badge isolasi & jumlah client aktif di **Port Inspector**, serta tidak lagi jatuh ke label umum `Terhubung ke Switch LAN`.
- **Auto-Discovery Endpoint Switch & Array Alias Paralel:** Menambahkan kandidat read-only `api/switch` (`getPort`, `getPortInfo`, `getPortAlias`, `getPortDesc`, `getPortVlan`, `getVlanPort`) dan `rg_switch` / `l3_interface_info` / `port_remark`, serta dukungan array alias port paralel (`portAlias` / `portDesc`).
- **Polishing Label `LAN3/WAN1` & Detail Native VLAN Trunk:** Merapatkan ukuran tipografi label port pada kolom sempit agar **`LAN3/WAN1`** tampil utuh, dan menampilkan nama **Native VLAN** asli pada baris VLAN Port Trunk di Port Inspector.

---

## v2.4.1 — 100% Lokal Murni (Penghapusan Opsi Ruijie Cloud)

### Pembersihan Fitur & Fokus Full Local Polling
- **Penghapusan Opsi Ruijie Cloud OpenAPI:** Menghapus klien Cloud OpenAPI (`cloud_client.py`) serta seluruh kolom konfigurasi Cloud dari menu **Configure** sehingga integrasi kembali berjalan **100% lokal** (*local eWeb polling* + cadangan opsional **SNMPv2c** lokal).
- **Perbaikan Inti Tetap Dipertahankan:** Mempertahankan perbaikan bug auto-enable entitas `System: CPU Usage` (`_metric_cpu_usage` pada [`__init__.py`](custom_components/ruijie_reyee_eg/__init__.py)), redaksi otomatis `snmp_community` & field sensitif pada `options` di [`diagnostics.py`](custom_components/ruijie_reyee_eg/diagnostics.py), serta badge sumber **`CPU • SNMP`** pada dashboard card `v2.4.1`.
- **Dokumentasi Setup SNMPv2c Lokal:** Memperbarui [`README.md`](README.md) dengan panduan ringkas mengaktifkan `v2c` & menambahkan Read-Only Community ber-view **`all`** di router Ruijie Reyee EG105G-V3.

---

## v2.4.0 — Opsi Fallback Ruijie Cloud OpenAPI (Khusus CPU Usage) & Perbaikan Auto-Enable Sensor CPU

### Fitur Baru — Ruijie Cloud OpenAPI CPU-Only Fallback (Opsional, Default Mati)
- **Khusus CPU Usage (%), Lainnya 100% Tetap Lokal eWeb:** Menambahkan [cloud_client.py](custom_components/ruijie_reyee_eg/cloud_client.py) & opsi opsional di menu **Configure** untuk mengambil **hanya `cpu_usage` (%)** dari Ruijie Cloud OpenAPI (`current_performance`) ketika CPU tidak diekspos oleh eWeb lokal maupun SNMP. Memori/RAM, Uptime, traffic WAN, 5 port fisik, daftar client, segmen VLAN, topologi AP, WiFi SSID, firewall, serta kontrol router **tetap 100% local polling** — dan saat opsi ini dimatikan (**default `false`**), **0 request** dikirim ke Cloud.
- **Autentikasi Lengkap & Hemat Request:** Mendukung pertukaran token **OAuth2 v2** (`/service/api/oauth20/client/access_token`), fallback login OpenAPI v1, maupun **Access Token** langsung, lengkap dengan cache token hingga mendekati kadaluarsa serta pembaruan otomatis jika token berakhir (`HTTP 401` / kode error token), sementara Serial Number (`sn`) router dideteksi otomatis dari eWeb lokal.
- **Dukungan Server Regional & Menu Options:** Default server Asia-Pasifik/Indonesia (`https://cloud-as.ruijienetworks.com`) dengan pilihan bebas server regional (`cloud-eu`, `cloud-us`, `cloud`), plus validasi kredensial di `Configure` agar tidak aktif tanpa App ID + Secret atau Access Token.

### Perbaikan & Peningkatan Keamanan
- **Perbaikan Auto-Enable Entitas `System: CPU Usage` ([`__init__.py`](custom_components/ruijie_reyee_eg/__init__.py)):** Memperbaiki pencocokan `unique_id` registrasi entitas dari `*_cpu_usage` menjadi `*_metric_cpu_usage` sehingga entitas `System: CPU Usage` otomatis aktif baik saat **SNMP fallback** maupun **Cloud CPU fallback** dinyalakan.
- **Redaksi Opsi Sensitif di Diagnostics ([`diagnostics.py`](custom_components/ruijie_reyee_eg/diagnostics.py)):** Kini `options` ikut disaring dengan `async_redact_data` (`cloud_app_id`, `cloud_app_secret`, `cloud_access_token`, `snmp_community`, `secret`, `token`), dan tombol **`Debug: Deep API Probe`** menyertakan bagian **`Ruijie Cloud CPU Probe`** yang bebas dari rahasia maupun serial number.
- **Badge Sumber CPU di Card (`ruijie-reyee-eg105g-card` v2.4.0):** Menambahkan atribut `source` pada sensor CPU dan menampilkan pill status sumber (`CPU • Cloud`, `CPU • SNMP`, atau `Beban CPU`) secara jelas pada kartu *Sumber Daya Router*.

---

## v2.3.1 — Perbaikan Layout Responsif Kolom Sempit (Anti-Potong & Anti-Overflow)

### Penyempurnaan UI & Proporsi Kolom (`ruijie-reyee-eg105g-card` v2.3.1)
- **Atasi Angka Keluar Batas (`29/100`) & Judul Terbungkus di Bento:** Menambahkan CSS *Container Queries* (`container-type: inline-size; container-name: egcard`) pada `ha-card`, menyeimbangkan rasio kolom `.bento-compute`, menambahkan `.bento-metric-info` (`min-width: 0; flex: 1`) serta `overflow: hidden` agar `Beban Client` (`29/100`) dan `Beban Perangkat` (`2/32`) tetap muat presisi dalam 1 baris tanpa meluber keluar batas kartu pada kolom dashboard sempit.
- **Progress Bar Kecil Lebih Tegas:** Memperlebar batas minimum bar aktif dari `6px` menjadi `14px` agar persentase kecil seperti `2/32` tetap tampil berbentuk kapsul bar yang jelas.
- **Chip Ringkasan Satu Baris Rapi:** Memadatkan spasi chip `.hw-chips` serta menyederhanakan label `Perangkat Reyee: 2/32` menjadi **`Reyee: 2/32`** sehingga `WAN: STATIC`, `WiFi: 4/4 SSID`, dan `Reyee: 2/32` sejajar dalam satu baris.
- **Traffic WAN Live Tanpa Potong (`Max`):** Mengganti label `Maks` menjadi `Max` tanpa ellipsis (`flex-shrink: 0`) dan merapikan ukuran font kartu flow & header hero agar `ROUTER` + versi firmware serta angka puncak traffic tampil utuh tanpa terpotong `...`.
- **Polishing Kartu Access Point di Kolom Sempit:** Menyesuaikan ukuran pill topologi mini dan izin bungkus rapi pada judul baris AP.

---

## v2.3.0 — Kartu Access Point & Topologi Reyee + Peningkatan Mesin SNMP CPU

### Fitur Baru di Dashboard Card (`ruijie-reyee-eg105g-card` v2.3.0)
- **Kartu `Access Point & Reyee` di Tab Ringkasan:** Menampilkan seluruh Access Point & Switch Reyee terkelola (seperti seri `RAP2260(G)`) langsung dari data lokal `devSta.get local_topology` + `devSta.get ap_list`, lengkap dengan visualisasi *mini topology strip* (`Router ↔ Port Uplink ↔ AP`), model, IP, firmware, status Online/Offline, dan pill jumlah client WiFi aktif.
- **Laci Detail Interaktif AP & Aksi Cepat:** Ketuk kartu perangkat AP untuk membuka rincian **Model**, **IP Address**, **MAC Address**, **Serial Number**, **Firmware**, **Hardware**, dan **Jalur Uplink** (`LAN ↔ WAN`), lengkap dengan tombol cepat **`Salin IP`**, **`Salin MAC`**, serta **`Lihat Client WiFi`** untuk langsung memfilter daftar client wireless.
- **Opsi Visual Editor `show_devices`:** Menambahkan sakelar **`Access Point & Topologi AP`** pada Visual Card Editor & konfigurasi YAML.

### Peningkatan Mesin SNMPv2c/v1 & Diagnostik CPU (`snmp_client.py`)
- **Subtree Walk & Batch GET Kecil:** Mengganti pengiriman 1 paket besar dengan *batch GET* kecil berisi 6 OID + fallback per-OID, dukungan **SNMPv1** sebagai cadangan otomatis bila SNMPv2c tidak merespons, serta `GetNextRequest` (`0xA1`) *subtree walk* pada MIB **Ruijie Process** (`.4881.1.1.10.2.36`), **`hrProcessorLoad`** (`.25.3.3.1.2`), dan **`UCD-SNMP`** (`.2021.11`).
- **Dukungan Raw CPU Tick Delta & Auto-Enable Sensor:** Menghitung persentase beban CPU dari selisih `ssCpuRaw*` secara otomatis (dengan jeda inisialisasi 0,5 detik pada pembacaan pertama), secara otomatis mengaktifkan kembali entitas `System: CPU Usage` saat opsi SNMP fallback diaktifkan, serta menambah laporan diagnostik `reachable`, `snmp_version`, `error`, dan `walked_cpu_oids` pada **Deep API Probe** (disertai redaksi aman untuk field `community`).

---

## v2.2.4 — Kartu Beban Perangkat Reyee (2/32) & Chip Perangkat Reyee

### Peningkatan Telemetri & Tampilan Kartu (`v2.2.4`)
- **Kartu `Beban Perangkat` di Sumber Daya Router:** Menggantikan kartu `Port & WiFi` pada kolom kanan bawah *Sumber Daya Router* (saat metrik CPU lokal belum aktif) menjadi **`Beban Perangkat`** dengan format `<total>/<kapasitas>` (mis. `2/32`), subjudul status (`Router + 1 Hilir` atau `Router Standalone`), serta progress bar akurat lengkap dengan `min-width: 6px` agar persentase kecil tetap terlihat tegas.
- **Chip `Perangkat Reyee: 2/32`:** Memperbarui chip `.hw-chips` dari `Reyee Hilir: 1` menjadi **`Perangkat Reyee: 2/32`** yang menghitung Router utama bersama perangkat Reyee hilir sesuai metrik resmi *Device Load* di eWeb / Ruijie Cloud dan kapasitas `max_ap_num` tiap model (`32` untuk EG105G-V3).
- **Atribut Sensor Topologi Diperkaya:** Menambahkan atribut `total_reyee_devices`, `online_reyee_devices`, `downstream_count`, dan `device_capacity` pada sensor `Info: Downstream Devices` ([sensor.py](custom_components/ruijie_reyee_eg/sensor.py)).

---

## v2.2.3 — Penghapusan Chip Isolasi VLAN di Sumber Daya Router

### Perbaikan Tampilan (`ruijie-reyee-eg105g-card` v2.2.3)
- **Ringkasan Sumber Daya Router Lebih Rapi:** Menghapus chip `Isolasi VLAN: Aktif` dari baris ringkasan `.hw-chips` di bawah *Sumber Daya Router* sehingga baris chip tetap ringkas (hanya menampilkan `WAN`, `WiFi SSID`, dan `Reyee Hilir`).
- **Status Isolasi Tetap Tersedia di Tempatnya:** Badge `Terisolasi` pada tiap kartu **Segmen VLAN** serta sakelar aturan firewall di tab **Kontrol** tetap aktif dan berfungsi penuh.
- **Pengujian Otomatis:** Menambahkan asersi regresi pada `tests/test_card_js.mjs` serta memperbarui versi cache-busting asset card (`?v=2.2.3`).

---

## v2.2.2 — Penyesuaian Kapasitas Beban Client Sesuai Spesifikasi EG105G-V3

### Peningkatan Akurasi & Spesifikasi Hardware
- **Kapasitas Client Sesuai Model Resmi:** Mengganti pembagi statis `/50` pada progress bar **Beban Client** menjadi kapasitas client bersamaan resmi tiap seri router (**100** untuk `EG105G-V3`, **200** untuk `EG209`/`EG210`, **300** untuk `EG305`/`EG310`, dan **600** untuk `EG3230`).
- **Atribut Sensor Diperkaya:** Menambahkan atribut `recommended_clients`, `max_sta_num`, `max_ap_num`, dan `client_capacity` pada sensor gateway dan client.
- **Tampilan Rasio Jelas:** Kartu **Beban Client** kini menampilkan format `<jumlah>/<kapasitas>` (mis. `29/100` → `29%`) dengan persentase progress bar yang akurat.

---

## v2.2.1 — Pembersihan Duplikasi Chip WAN & Uptime pada Hero Header

### Perbaikan UI & Interaksi
- **Hero Header Satu Baris Lebih Bersih:** Menghapus chip duplikat `WAN • <IP>` dan `Uptime` dari header paling atas karena informasi tersebut sudah tampil pada bagian **Sumber Daya Router** dan **Traffic WAN Live**.
- **Salin IP Publik Langsung:** Badge `WAN • <IP>` pada bagian **Traffic WAN Live** kini dapat diklik untuk langsung menyalin IP Publik ke clipboard lengkap dengan notifikasi toast.

---

## v2.2.0 — Unified M3 Expressive Architecture, 8 Tema Warna & 6 Gaya Network Flow Bridge

### Desain & Fitur Utama Card (`v2.2.0`)
- **Penyelarasan Penuh Material Design 3 Expressive:** Merombak tata letak *Editorial Hero*, *M3 Navigation Bar*, *Asymmetric Compute Bento* (otomatis mempromosikan `RAM` ke wavy circular gauge saat metrik `CPU` lokal tidak tersedia), serta *Segmented Lists* agar menyatu alami dengan hierarki netral *Surface Container* Home Assistant.
- **8 Preset Tema Warna & Mode Tema:** Menambahkan opsi `color_theme` (`auto`, `blue`, `teal`, `violet`, `amber`, `rose`, `sage`, `monochrome`) dan `theme_mode` (`auto`, `dark`, `light`) beserta kompatibilitas mundur terhadap opsi lama `color_scheme`.
- **6 Gaya Network Flow Bridge & Gerak Real-Time Bebas Patah:** Mendukung pilihan `network_style` (**Fiber-Optic**, **Ethernet**, **Spectrum**, **Rail + Pill**, **Wavy M3**, atau **Sembunyikan**) serta `network_speed_mode` (**Realtime** via Web Animations `playbackRate`, **Konstan**, atau **Statis**).
- **Filled M3 Visual Editor & Dokumentasi:** Mempertahankan faceplate 1 baris 5 port RJ45 + Port Inspector, kartu **Segmen VLAN**, dialog konfirmasi untuk semua aksi kontrol, serta memperbarui seluruh tangkapan layar dokumentasi di `docs/screenshots/`.

---

## v2.1.1 — Perbaikan Fokus Visual Editor & Penemuan Endpoint eWeb/VLAN Terautentikasi

### Perbaikan & Peningkatan Teknis
- **Perbaikan Bug Ketik Visual Card Editor:** Mencegah hilangnya fokus input dan gangguan shortcut global Home Assistant saat mengetik judul card atau jumlah maksimal client.
- **Dropdown & Label Port Lebih Rapi:** Melebarkan dropdown *Skema Warna M3* pada Visual Editor dan merapikan label port panjang (`LAN3/WAN1`) pada kolom sempit.
- **Pemindaian Bundle JS eWeb Pasca-Login & Auto-Discovery VLAN Port:** Menyimpan `Set-Cookie` dan token sesi `;stok=` pada `api.py` agar `Deep API Probe` dapat memindai bundle SPA setelah login, menambahkan penemuan otomatis keanggotaan VLAN & alias port (`vlanPort`, `portVlan`, `switchVlan`, `portAlias`), serta menyaring error `rcode` bersarang.
- **Otomatisasi Rilis HACS:** Menambahkan workflow GitHub Actions untuk mempublikasikan rilis HACS secara otomatis.

---

## v2.1.0 — Material 3 Expressive Color & HA Theme Harmonization

### Perbaikan Warna, Tema & Kontras Card (`v2.1.0`)
- **Seamless HA & Material You Theme (`color_scheme: auto`):** Card kini menyatu dengan `--ha-card-background`, `--ha-card-border-color`, `--md-sys-color-*` (Nerwyn Material You Theme / Utilities, Fluvy, maupun tema bawaan HA Dark & Light), lengkap dengan deteksi otomatis mode terang/gelap (`hass.themes.darkMode`).
- **Elevasi Tonal Teratur & Bebas Blok Terlalu Mencolok:** Memperbaiki hierarki permukaan agar elemen dalam tidak tenggelam, meredam warna merah pekat pada status terblokir / *Reboot Router* menjadi aksen tonal halus, serta menghaluskan hero traffic gradient dan port terpilih.
- **Preset Baru `olive_sage` (Material Sage Dark) + Penyempurnaan Seluruh Preset:** Tambahan preset olive-sage khas Material You beserta penyesuaian kontras pada `tonal_ocean`, `expressive_indigo`, `emerald_sage`, `vibrant_violet`, dan `material_light`.

---

## v2.0.1 — Material Design 3 Expressive App Icons & Brand Logos

Memperbarui ikon aplikasi dan logo integrasi Home Assistant (`custom_components/ruijie_reyee_eg/brand/`) agar selaras sepenuhnya dengan bahasa desain **Material Design 3 Expressive (`v2.0+`)** serta mendukung **Home Assistant Local Brand Assets** (Light, Dark, dan Retina `@2x`).

### Pembaruan Utama
- **8 Aset Brand M3 Expressive Transparan (`brand/`):**
  - `icon.png` (`256×256`) & `icon@2x.png` (`512×512`) — Ikon aplikasi M3E berbentuk **Sunny-12** bergradien ocean-to-teal dengan emblem gateway 4 port LAN + 1 pill WAN aktif.
  - `dark_icon.png` (`256×256`) & `dark_icon@2x.png` (`512×512`) — Varian dark tonal (`#004c6d` → `#005246`) untuk tema gelap Home Assistant / Android.
  - `logo.png` (`600×160`), `logo@2x.png` (`1200×320`), `dark_logo.png` (`600×160`), `dark_logo@2x.png` (`1200×320`) — Logo horizontal **Plus Jakarta Sans** lengkap dengan badge tonal `EG105G-V3` + label `GATEWAY` untuk mode Light & Dark.
- **Sinkronisasi Emblem Hero Card (`ruijie-reyee-eg105g-card.js` v2.0.1):** Ikon router *Sunny-12* pada header dashboard card kini menampilkan 4 titik port LAN + 1 indikator pill WAN aktif yang serasi 1:1 dengan ikon aplikasi.
- **Banner Logo Adaptif di `README.md`:** Otomatis berganti antara `dark_logo@2x.png` dan `logo@2x.png` sesuai tema GitHub Light/Dark.
- **Pengujian Otomatis:** Menambahkan unit test `test_local_brand_assets_exist_and_match_ha_dimensions` di `tests/test_frontend.py` untuk memastikan ke-8 file PNG valid dan berdimensi presisi (`34/34` Python unit test + Card JS tests lulus).

---

## v2.0.0 — Ground-Up Material Design 3 Expressive Redesign

Perombakan total dari nol (`v2.0.0`) seluruh UI, UX, tipografi, ikonografi, komponen, dan sistem animasi `ruijie-reyee-eg105g-card` serta Visual Editor menjadi **Material Design 3 Expressive** sejati tanpa ketergantungan script eksternal.

### Perubahan Besar di `v2.0.0`
- **Zero-Emoji Material Symbols Rounded & Elevasi Tonal Borderless:** Seluruh emoji OS diganti penuh dengan ikon vektor **Material Symbols Rounded** (`_m3Icon`), dengan hierarki elevasi tonal *borderless* khas M3 Expressive (`surface-container-*`, `primary-container`, `tertiary-container`, `secondary-container`, `error-container`).
- **Editorial Hero Bento & Wavy WAN Track:** Dua *Hero Bento Card* (`Download` & `Upload`) berukuran besar lengkap dengan sparkline halus, ikon router **Sunny-12**, dan jalur **Wavy WAN Flow Track** + chip salin IP Publik.
- **Bahasa 35 Bentuk (Sunny-12 / Cookie-8 / Clover-4):** Ikon hero berbentuk *Sunny-12*, segmen IoT berbentuk *Clover-4*, CCTV berbentuk *Cookie-8*, dialog konfirmasi berikon *Cookie-8 / Clover-4*, serta efek *shape morphing* pada setiap port, chip filter, tab, dan tombol yang ditekan/dipilih.
- **Floating Pill Navigation Toolbar & Spring Physics (`linear()`):** Toolbar pill melayang dengan tab aktif `primary` berpegas (`expressive` / `standard`) dan **Pointer Ink Ripple** interaktif (`_spawnRipple`).
- **Android 16 Grouped Lists & Switch Material Web Asli (`52×32px`):** Daftar Client, WiFi SSID, Port Inspector, WAN/Gateway, Topologi, Port Forwarding, dan Visual Editor tersusun ala *Grouped List* M3E (`22px` luar / `6px` dalam); seluruh kontrol & WiFi memakai switch `52×32px` lengkap dengan ikon **`✓` (ON)** dan **`✕` (OFF)**.
- **Track-Gap Gauges, Segmented Linear Progress & Mode Terang (`material_light`):** Gauge M3E dengan celah & rounded caps, progress bar linear tebal (`8px`–`12px`) ber-*stop dot*, Search Pill bar + Filter Chips berikon centang, otomatis sinkron ke **Material 3 Theme / Material You Utilities** (`color_scheme: auto`), plus pilihan **`material_light`**.
