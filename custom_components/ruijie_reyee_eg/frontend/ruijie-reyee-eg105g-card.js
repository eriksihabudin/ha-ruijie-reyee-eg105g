/**
 * Ruijie Reyee EG105G Command Center Card & Visual Editor (v2.7.3)
 * Complete Material Design 3 Expressive (m3.material.io) &
 * Material Web (material-components/material-web) ground-up architecture:
 * - Authentic M3 Neutral Surface Container hierarchy & Expressive color roles
 * - 8 Color Themes (Auto HA, Reyee Blue, Teal, Violet, Amber, Rose, Emerald Sage, Monochrome)
 *   + Theme Mode (Auto, Dark, Light) & Legacy color_scheme backward compatibility
 * - 6 Selectable Network Flow Bridge styles with Stutter-Free Realtime playbackRate motion
 * - Asymmetric Editorial Bento layout, Wavy Circular & Linear Progress indicators,
 *   M3 Navigation Bar, 1-Row 5-Port RJ45 Inspector, Segmented Lists & Filled M3 Editor
 */

(() => {
  "use strict";

const DOMAIN = "ruijie_reyee_eg";
const CARD_TAG = "ruijie-reyee-eg105g-card";
const EDITOR_TAG = "ruijie-reyee-eg105g-card-editor";
const CARD_VERSION = "2.7.3";

const CARD_MODES = {
  full: "Lengkap (Semua Bagian)",
  header: "Modular: Header Router",
  resources: "Modular: Sumber Daya Router",
  traffic: "Modular: Traffic WAN Live",
  ports: "Modular: Port Fisik RJ45",
  devices: "Modular: Access Point & Reyee",
  vlans: "Modular: Segmen VLAN",
  stats: "Modular: Stat Client",
  clients: "Modular: Daftar Client",
  controls: "Modular: Kontrol & WiFi SSID",
  network: "Modular: Jaringan & Diagnostik",
};

const DEFAULT_SECTION_ORDER = ["resources", "traffic", "ports", "devices", "vlans", "stats"];
const OVERVIEW_SECTIONS = [
  ["resources", "show_resources", "Gauge CPU, RAM & Client"],
  ["traffic", "show_traffic", "Traffic WAN Live"],
  ["ports", "show_ports", "Visual 5 Port RJ45"],
  ["devices", "show_devices", "Access Point & Topologi AP"],
  ["vlans", "show_vlans", "Segmen Jaringan & VLAN"],
  ["stats", "show_stats", "Ringkasan Stat Client"],
];
const _VALID_SECTIONS = new Set(DEFAULT_SECTION_ORDER);
const _SECTION_DOM_IDS = {
  resources: "sec-resources",
  traffic: "sec-traffic-wrap",
  ports: "sec-ports",
  devices: "sec-devices",
  vlans: "sec-vlans",
  stats: "sec-stats",
};

const DEFAULT_HEADER_ITEMS = ["mode", "firmware"];
const HEADER_CHIP_DEFS = [
  ["mode", "Mode Router"],
  ["firmware", "Firmware"],
  ["wan_ip", "IP WAN"],
  ["lan_ip", "IP LAN"],
  ["uptime", "Uptime"],
  ["clients", "Client Aktif"],
  ["cpu", "CPU (%)"],
  ["memory", "RAM (%)"],
  ["traffic", "Traffic Live"],
  ["ports", "Port Aktif"],
  ["devices", "Perangkat Reyee"],
  ["serial", "Serial Number"],
  ["mac", "MAC Address"],
  ["hardware", "Hardware"],
];
const _VALID_HEADER_ITEMS = new Set(HEADER_CHIP_DEFS.map(([k]) => k));

const DEFAULT_RESOURCE_CHIPS = ["wan", "wifi", "reyee"];
const RESOURCE_CHIP_DEFS = [
  ["wan", "WAN / Uplink"],
  ["wifi", "WiFi SSID"],
  ["reyee", "Perangkat Reyee"],
  ["wan_ip", "IP WAN"],
  ["lan_ip", "IP LAN"],
  ["uptime", "Uptime"],
  ["ports", "Port Aktif"],
  ["clients", "Client Aktif"],
  ["vlans", "Jumlah VLAN"],
];
const _VALID_RESOURCE_CHIPS = new Set(RESOURCE_CHIP_DEFS.map(([k]) => k));

const DEFAULT_SECTION_BADGES = ["uptime", "traffic_wan", "ports_active", "ports_hint", "devices_count", "vlans_count"];
const SECTION_BADGE_DEFS = [
  ["uptime", "Uptime (Sumber Daya)"],
  ["traffic_wan", "WAN • IP (Traffic)"],
  ["ports_active", "Port Aktif (RJ45)"],
  ["ports_hint", "Hint Ketuk Port"],
  ["devices_count", "Jumlah Perangkat Reyee"],
  ["vlans_count", "Jumlah Segmen VLAN"],
];
const _VALID_SECTION_BADGES = new Set(SECTION_BADGE_DEFS.map(([k]) => k));

const DEFAULT_CONFIG = {
  type: `custom:${CARD_TAG}`,
  title: "",
  device_id: "",
  color_theme: "auto",
  theme_mode: "auto",
  network_style: "fiber",
  network_speed_mode: "realtime",
  speed_unit: "mbps",
  card_mode: "full",
  layout: "tabbed",
  default_tab: "overview",
  animations: true,
  require_confirm: true,
  show_header: true,
  show_header_status: true,
  show_header_icon: true,
  header_items: [...DEFAULT_HEADER_ITEMS],
  resource_chips: [...DEFAULT_RESOURCE_CHIPS],
  section_badges: [...DEFAULT_SECTION_BADGES],
  section_order: [...DEFAULT_SECTION_ORDER],
  show_resources: true,
  show_traffic: true,
  show_ports: true,
  show_devices: true,
  show_vlans: true,
  show_stats: true,
  show_clients: true,
  show_controls: true,
  compact: false,
  max_clients: 12,
};

const COLOR_THEMES = {
  auto: { label: "Auto (HA)", swatch: "" },
  blue: { label: "Reyee Blue", swatch: "#2563eb" },
  teal: { label: "Teal Ocean", swatch: "#0d9488" },
  violet: { label: "Violet", swatch: "#7c3aed" },
  amber: { label: "Warm Amber", swatch: "#d97706" },
  rose: { label: "Rose Coral", swatch: "#e11d48" },
  sage: { label: "Emerald Sage", swatch: "#16a34a" },
  monochrome: { label: "Monochrome", swatch: "#475569" },
};

const NETWORK_STYLES = {
  fiber: "Fiber-Optic",
  ethernet: "Ethernet",
  spectrum: "Spectrum",
  rail: "Rail + Pill",
  wavy: "Wavy M3",
  none: "Sembunyikan",
};

const NETWORK_SPEED_MODES = {
  realtime: "Realtime",
  constant: "Konstan",
  off: "Statis",
};

const SPEED_UNITS = {
  mbps: "Mb/s (Megabit/s)",
  MBps: "MB/s (Megabyte/s)",
  mbit: "Mbit/s (Standar HA)",
  auto: "Auto (Kb/s – Mb/s)",
};

function _normalizeThemeConfig(rawCfg) {
  const cfg = { ...DEFAULT_CONFIG, ...(rawCfg || {}) };
  const legacyMap = {
    reyee_blue: "blue",
    tonal_ocean: "teal",
    expressive_indigo: "violet",
    vibrant_violet: "violet",
    olive_sage: "sage",
    emerald_sage: "sage",
  };
  const explicitColor = rawCfg && rawCfg.color_theme;
  const legacyScheme = rawCfg && rawCfg.color_scheme;
  if (!explicitColor && legacyScheme) {
    if (legacyScheme === "material_light") {
      if (!rawCfg.theme_mode || rawCfg.theme_mode === "auto") {
        cfg.theme_mode = "light";
      }
      cfg.color_theme = "auto";
    } else if (legacyMap[legacyScheme]) {
      cfg.color_theme = legacyMap[legacyScheme];
    } else if (COLOR_THEMES[legacyScheme]) {
      cfg.color_theme = legacyScheme;
    }
  }
  if (!COLOR_THEMES[cfg.color_theme]) cfg.color_theme = "auto";
  if (!["auto", "dark", "light"].includes(cfg.theme_mode)) cfg.theme_mode = "auto";
  if (!CARD_MODES[cfg.card_mode]) cfg.card_mode = "full";
  if (!NETWORK_STYLES[cfg.network_style]) cfg.network_style = "fiber";
  if (!NETWORK_SPEED_MODES[cfg.network_speed_mode]) cfg.network_speed_mode = "realtime";
  if (!SPEED_UNITS[cfg.speed_unit]) cfg.speed_unit = "mbps";
  if (rawCfg && rawCfg.show_traffic === undefined && rawCfg.show_network !== undefined) {
    cfg.show_traffic = Boolean(rawCfg.show_network);
  }
  if (rawCfg && rawCfg.animations === undefined && rawCfg.motion_scheme === "off") {
    cfg.animations = false;
  }
  if (rawCfg && Array.isArray(rawCfg.header_items)) {
    const dedup = [];
    for (const rawItem of rawCfg.header_items) {
      const k = String(rawItem || "").trim();
      if (_VALID_HEADER_ITEMS.has(k) && !dedup.includes(k)) {
        dedup.push(k);
      }
    }
    cfg.header_items = dedup;
  } else {
    cfg.header_items = [...DEFAULT_HEADER_ITEMS];
  }
  const normalizeChipArray = (rawArr, validSet, fallback) => {
    if (!Array.isArray(rawArr)) return [...fallback];
    const out = [];
    for (const rawItem of rawArr) {
      const k = String(rawItem || "").trim();
      if (validSet.has(k) && !out.includes(k)) out.push(k);
    }
    return out;
  };
  cfg.resource_chips = normalizeChipArray(rawCfg && rawCfg.resource_chips, _VALID_RESOURCE_CHIPS, DEFAULT_RESOURCE_CHIPS);
  cfg.section_badges = normalizeChipArray(rawCfg && rawCfg.section_badges, _VALID_SECTION_BADGES, DEFAULT_SECTION_BADGES);
  if (rawCfg && Array.isArray(rawCfg.section_order)) {
    const order = [];
    for (const rawSec of rawCfg.section_order) {
      const s = String(rawSec || "").trim();
      if (_VALID_SECTIONS.has(s) && !order.includes(s)) {
        order.push(s);
      }
    }
    for (const defSec of DEFAULT_SECTION_ORDER) {
      if (!order.includes(defSec)) order.push(defSec);
    }
    cfg.section_order = order;
  } else {
    cfg.section_order = [...DEFAULT_SECTION_ORDER];
  }
  cfg.show_header = rawCfg && rawCfg.show_header !== undefined ? Boolean(rawCfg.show_header) : true;
  cfg.show_header_status = rawCfg && rawCfg.show_header_status !== undefined ? Boolean(rawCfg.show_header_status) : true;
  cfg.show_header_icon = rawCfg && rawCfg.show_header_icon !== undefined ? Boolean(rawCfg.show_header_icon) : true;
  cfg.show_vlans = rawCfg && rawCfg.show_vlans !== undefined
    ? Boolean(rawCfg.show_vlans)
    : (rawCfg && rawCfg.show_clients === false ? false : true);
  cfg.show_stats = rawCfg && rawCfg.show_stats !== undefined
    ? Boolean(rawCfg.show_stats)
    : (rawCfg && rawCfg.show_resources === false && rawCfg.show_clients === false ? false : true);
  return cfg;
}

function _parseColorLuminance(cssColor) {
  const s = String(cssColor || "").trim().toLowerCase();
  if (!s) return null;
  let r;
  let g;
  let b;
  if (s.startsWith("#")) {
    const hex = s.slice(1);
    if (hex.length === 3) {
      r = parseInt(hex[0] + hex[0], 16);
      g = parseInt(hex[1] + hex[1], 16);
      b = parseInt(hex[2] + hex[2], 16);
    } else if (hex.length === 6 || hex.length === 8) {
      r = parseInt(hex.slice(0, 2), 16);
      g = parseInt(hex.slice(2, 4), 16);
      b = parseInt(hex.slice(4, 6), 16);
    } else {
      return null;
    }
  } else {
    const m = s.match(/^rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)/);
    if (!m) return null;
    r = Number(m[1]);
    g = Number(m[2]);
    b = Number(m[3]);
  }
  if (!Number.isFinite(r) || !Number.isFinite(g) || !Number.isFinite(b)) return null;
  return 0.299 * r + 0.587 * g + 0.114 * b;
}

const PREVIEW_STATES = {
  _isPreview: true,
  gateway: {
    entity_id: "sensor.rg_eg105g_v3_gateway_model",
    state: "EG105G-V3",
    attributes: {
      entry_id: "preview",
      firmware: "ReyeeOS 2.360.0.2230",
      hardware_version: "V3.0",
      serial_number: "PREVIEW001",
      mac: "00:74:9c:11:22:33",
      forward_mode: "ROUTER",
      recommended_clients: 100,
      max_sta_num: 200,
      max_ap_num: 32,
    },
  },
  internet: {
    entity_id: "binary_sensor.rg_eg105g_v3_internet",
    state: "on",
    attributes: { active_wan: "wan", public_ip: "203.0.113.45" },
  },
  activeWan: {
    entity_id: "sensor.rg_eg105g_v3_active_wan",
    state: "wan",
    attributes: {
      mode: "failover",
      policy: "primary-backup",
      uplinks: ["wan", "wan1"],
      public_ip: "203.0.113.45",
      gateway: "203.0.113.1",
      dns: ["1.1.1.1", "8.8.8.8"],
      protocol: "static",
    },
  },
  publicIp: {
    entity_id: "sensor.rg_eg105g_v3_public_ip",
    state: "203.0.113.45",
    attributes: { wan_ips: { wan: "203.0.113.45", wan1: "192.168.1.25" } },
  },
  wanDown: { entity_id: "sensor.rg_eg105g_v3_wan_download", state: "84.62", attributes: { unit_of_measurement: "Mb/s", raw_bytes_per_sec: 10577500 }, last_updated: "p1" },
  wanUp: { entity_id: "sensor.rg_eg105g_v3_wan_upload", state: "19.35", attributes: { unit_of_measurement: "Mb/s", raw_bytes_per_sec: 2418750 }, last_updated: "p1" },
  cpu: { entity_id: "sensor.rg_eg105g_v3_cpu_usage", state: "18", attributes: {} },
  memory: { entity_id: "sensor.rg_eg105g_v3_memory_usage", state: "42", attributes: { used_mb: 65.7, total_mb: 156.5 } },
  uptime: { entity_id: "sensor.rg_eg105g_v3_uptime", state: "361420", attributes: { local_time: "2026/12/15 00:35:00" } },
  clients: {
    entity_id: "sensor.rg_eg105g_v3_connected_clients",
    state: "17",
    attributes: {
      client_capacity: 100,
      wired: 6,
      wireless: 11,
      by_vlan: { Main: 8, IoT: 4, CCTV: 3, Guest: 2 },
      vlans: [
        { name: "Main", vlan_id: "10", cidr: "192.168.0.0/24", gateway: "192.168.0.1", count: 8, isolated: false, ssids: [{ name: "MyHome WiFi", enabled: true }] },
        { name: "IoT", vlan_id: "20", cidr: "192.168.20.0/24", gateway: "192.168.20.1", count: 4, isolated: true, ssids: [{ name: "MyHome IoT", enabled: true }] },
        { name: "CCTV", vlan_id: "30", cidr: "192.168.30.0/24", gateway: "192.168.30.1", count: 3, isolated: true, ssids: [{ name: "MyHome CCTV", enabled: true }] },
        { name: "Guest", vlan_id: "40", cidr: "192.168.40.0/24", gateway: "192.168.40.1", count: 2, isolated: true, ssids: [{ name: "MyHome Guest", enabled: false }] },
      ],
      clients: [
        { name: "Home Server", ip: "192.168.0.10", mac: "02:00:00:00:10:10", vlan: "Main", connection: "wired", down_kbps: 4280, up_kbps: 920, blocked: false },
        { name: "User Phone", ip: "192.168.0.51", mac: "02:00:00:00:10:51", vlan: "Main", connection: "wireless", ssid: "MyHome WiFi", rssi: "-49", down_kbps: 1850, up_kbps: 410, blocked: false },
        { name: "Camera-01", ip: "192.168.30.101", mac: "02:00:00:00:30:01", vlan: "CCTV", connection: "wired", down_kbps: 3120, up_kbps: 320, blocked: false },
        { name: "Tablet Anak", ip: "192.168.0.65", mac: "02:00:00:00:10:65", vlan: "Main", connection: "wireless", ssid: "MyHome WiFi", rssi: "-61", down_kbps: 0, up_kbps: 0, blocked: true },
      ],
    },
  },
  wired: { entity_id: "sensor.rg_eg105g_v3_wired_clients", state: "6", attributes: {} },
  wireless: { entity_id: "sensor.rg_eg105g_v3_wireless_clients", state: "11", attributes: {} },
  blocked: { entity_id: "sensor.rg_eg105g_v3_blocked_clients", state: "1", attributes: { rules: [{ uuid: "prev1", name: "Tablet Anak", mac: "02:00:00:00:10:65", enabled: true }] } },
  portForwards: {
    entity_id: "sensor.rg_eg105g_v3_port_forwards",
    state: "1",
    attributes: { rules: [{ name: "Home Assistant", protocol: "TCP", wan_port: "8123", lan_ip: "192.168.0.10", lan_port: "8123" }] },
  },
  topology: {
    entity_id: "sensor.rg_eg105g_v3_downstream_reyee_devices",
    state: "2",
    attributes: {
      total_reyee_devices: 3,
      online_reyee_devices: 3,
      downstream_count: 2,
      device_capacity: 32,
      devices: [
        {
          name: "AP Ruang Tamu",
          sn: "PREV_AP_001",
          type: "EAP",
          role: "AP",
          model: "RAP2260(G)",
          ip: "192.168.0.2",
          mac: "02:00:00:00:aa:01",
          online: true,
          clients: 11,
          parent_port: "LAN2",
          uplink_port: "WAN",
          wireless_link: false,
          firmware: "ReyeeOS 2.380.0.2318",
          hardware: "1.10",
        },
        {
          name: "Switch Ruang Kerja",
          sn: "PREV_SW_002",
          type: "ES",
          role: "ES",
          model: "RG-ES209GC-P",
          ip: "192.168.0.3",
          mac: "02:00:00:00:bb:02",
          online: true,
          clients: 6,
          parent_port: "LAN1",
          uplink_port: "Gi0/1",
          wireless_link: false,
          firmware: "ReyeeOS 2.340.0.1100",
          hardware: "1.00",
        },
      ],
    },
  },
  ports: [
    { entity_id: "sensor.port_lan0", state: "down", attributes: { port_id: "1", panel: "LAN0", role: "LAN", speed_mbps: 0, ip: "192.168.0.1", cidr: "192.168.0.0/24", vlans: [] } },
    { entity_id: "sensor.port_lan1", state: "up", attributes: { port_id: "2", panel: "LAN1", role: "LAN", interface_type: "Access", vlan_mode: "access", vlan_label: "Default VLAN", alias: "Home Server", speed_mbps: 1000, duplex: "full", ip: "192.168.0.1", cidr: "192.168.0.0/24", vlans: [{ name: "Main", vlan_id: "10", gateway: "192.168.0.1", cidr: "192.168.0.0/24", count: 8, isolated: false }] } },
    { entity_id: "sensor.port_lan2", state: "up", attributes: { port_id: "3", panel: "LAN2", role: "LAN", interface_type: "Trunk", vlan_mode: "trunk", vlan_label: "Trunk (4 VLAN)", alias: "AP Uplink", speed_mbps: 1000, duplex: "full", ip: "192.168.0.1", cidr: "192.168.0.0/24", vlans: [{ name: "Main", vlan_id: "10", gateway: "192.168.0.1", cidr: "192.168.0.0/24", count: 8, isolated: false }, { name: "IoT", vlan_id: "20", gateway: "192.168.20.1", cidr: "192.168.20.0/24", count: 4, isolated: true }, { name: "CCTV", vlan_id: "30", gateway: "192.168.30.1", cidr: "192.168.30.0/24", count: 3, isolated: true }, { name: "Guest", vlan_id: "40", gateway: "192.168.40.1", cidr: "192.168.40.0/24", count: 2, isolated: true }] } },
    { entity_id: "sensor.port_lan3", state: "down", attributes: { port_id: "4", panel: "LAN3/WAN1", role: "LAN", speed_mbps: 0, ip: "192.168.0.1", vlans: [] } },
    { entity_id: "sensor.port_wan0", state: "up", attributes: { port_id: "5", panel: "WAN", role: "WAN", interface_type: "WAN", speed_mbps: 1000, duplex: "full", ip: "203.0.113.45", gateway: "203.0.113.1", protocol: "static", wan_ip_mode: "Static IP", wan_mode_code: "S", vlan_mode: null, vlan_label: null, vlans: [] } },
  ],
  wanRoles: [
    { entity_id: "sensor.wan_wan_role", state: "primary", attributes: { ifname: "wan", is_active: true, weight: "1" } },
    { entity_id: "sensor.wan_wan1_role", state: "backup", attributes: { ifname: "wan1", is_active: false, weight: "1" } },
  ],
  pppoe: [
    { entity_id: "sensor.wan_wan_pppoe", state: "connected", attributes: { drop_count: 0, last_connect: "2026-12-14 08:15:00" } },
  ],
  primaryWanSelect: { entity_id: "select.rg_eg105g_v3_primary_wan", state: "wan", attributes: { options: ["wan", "wan1"], active_uplink: "wan" } },
  wifiDownloadLimit: { entity_id: "number.rg_eg105g_v3_wifi_client_download_limit", state: "0", attributes: { friendly_name: "WiFi Client Download Limit" } },
  wifiUploadLimit: { entity_id: "number.rg_eg105g_v3_wifi_client_upload_limit", state: "0", attributes: { friendly_name: "WiFi Client Upload Limit" } },
  flowControl: { entity_id: "switch.rg_eg105g_v3_flow_control", state: "on", attributes: { friendly_name: "Flow Control" } },
  p2pControl: { entity_id: "switch.rg_eg105g_v3_p2p_speed_limit", state: "off", attributes: { friendly_name: "P2P Speed Limit" } },
  forcedFailover: { entity_id: "switch.rg_eg105g_v3_forced_wan_failover", state: "off", attributes: { friendly_name: "Forced WAN Failover" } },
  allLeds: { entity_id: "switch.rg_eg105g_v3_all_device_leds", state: "on", attributes: { friendly_name: "All Device LEDs" } },
  ssids: [
    { entity_id: "switch.rg_eg105g_v3_wifi_home", state: "on", attributes: { wlan_id: "1", ssid_name: "MyHome WiFi", vlan: "1" } },
    { entity_id: "switch.rg_eg105g_v3_wifi_iot", state: "on", attributes: { wlan_id: "2", ssid_name: "MyHome IoT", vlan: "20" } },
    { entity_id: "switch.rg_eg105g_v3_wifi_cctv", state: "on", attributes: { wlan_id: "3", ssid_name: "MyHome CCTV", vlan: "30" } },
    { entity_id: "switch.rg_eg105g_v3_wifi_guest", state: "off", attributes: { wlan_id: "4", ssid_name: "MyHome Guest", vlan: "40" } },
  ],
  deviceLeds: [{ entity_id: "switch.rg_eg105g_v3_led_gateway", state: "on", attributes: { device_label: "Gateway" } }],
  features: [{ entity_id: "switch.rg_eg105g_v3_hardware_nat", state: "on", attributes: { feature_name: "Hardware NAT" } }],
  firewallRules: [
    { entity_id: "switch.rg_eg105g_v3_firewall_isolate", state: "on", attributes: { rule_type: "firewall", rule_name: "Isolate IoT & CCTV", src: "vlan20,vlan30,vlan40", dest: "wan" } },
  ],
  vpns: [{ entity_id: "switch.rg_eg105g_v3_openvpn_server", state: "off", attributes: { vpn_name: "OpenVPN Server" } }],
  blockRules: [],
  refreshButton: { entity_id: "button.rg_eg105g_v3_refresh_data", state: "unknown", attributes: { entity_role: "refresh" } },
  rebootButton: { entity_id: "button.rg_eg105g_v3_reboot_router", state: "unknown", attributes: { entity_role: "reboot" } },
};

function _esc(val) {
  if (val === null || val === undefined) return "";
  return String(val)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function _num(val, fallback = null) {
  if (val === null || val === undefined || val === "" || val === "unknown" || val === "unavailable") {
    return fallback;
  }
  const n = Number(val);
  return Number.isFinite(n) ? n : fallback;
}

function _fmtDuration(secVal) {
  const sec = _num(secVal);
  if (sec === null || sec < 0) return null;
  const d = Math.floor(sec / 86400);
  const h = Math.floor((sec % 86400) / 3600);
  const m = Math.floor((sec % 3600) / 60);
  if (d > 0) return `${d}h ${h}j ${m}m`;
  if (h > 0) return `${h}j ${m}m`;
  return `${m}m`;
}

function _fmtRate(kbpsVal, unitMode = "mbps") {
  const mode = SPEED_UNITS[unitMode] ? unitMode : "mbps";
  const kbps = _num(kbpsVal, 0);
  if (kbps <= 0) return "0";
  if (mode === "MBps") {
    const kBs = kbps / 8;
    if (kBs >= 1000) return `${(kBs / 1000).toFixed(2)} MB/s`;
    return `${Math.round(kBs)} KB/s`;
  }
  const bigUnit = mode === "mbit" ? "Mbit/s" : "Mb/s";
  const smallUnit = mode === "mbit" ? "kbit/s" : "Kb/s";
  if (kbps >= 1000) return `${(kbps / 1000).toFixed(1)} ${bigUnit}`;
  return `${Math.round(kbps)} ${smallUnit}`;
}

function _toMbps(entityObj) {
  if (!entityObj) return null;
  const val = _num(entityObj.state, null);
  if (val === null) return null;
  const rawUnit = String((entityObj.attributes && entityObj.attributes.unit_of_measurement) || "").trim();
  const unitLow = rawUnit.toLowerCase();
  if (rawUnit === "MB/s" || rawUnit === "MBps" || rawUnit === "MiB/s") return val * 8;
  if (rawUnit === "kB/s" || rawUnit === "KB/s" || rawUnit === "KBps" || rawUnit === "KiB/s") return val * 8 / 1000;
  if (rawUnit === "GB/s" || rawUnit === "GiB/s") return val * 8000;
  if (rawUnit === "B/s") return val * 8 / 1e6;
  if (unitLow === "kbit/s" || unitLow === "kbps" || unitLow === "kb/s") return val / 1000;
  if (unitLow === "bit/s" || unitLow === "bps") return val / 1e6;
  if (unitLow === "gbit/s" || unitLow === "gbps" || unitLow === "gb/s") return val * 1000;
  return val;
}

function _formatTrafficRate(mbpsVal, unitMode = "mbps", decimals = 2) {
  const mode = SPEED_UNITS[unitMode] ? unitMode : "mbps";
  const safe = mbpsVal !== null && Number.isFinite(mbpsVal) ? Math.max(0, mbpsVal) : null;
  if (safe === null) {
    const unitText = mode === "MBps" ? "MB/s" : (mode === "mbit" ? "Mbit/s" : "Mb/s");
    return { valueText: "--", unitText, compactText: `-- ${unitText}` };
  }
  if (mode === "MBps") {
    const mb = safe / 8;
    const valueText = mb.toFixed(decimals);
    const comp = mb >= 10 ? mb.toFixed(1) : mb.toFixed(2);
    return { valueText, unitText: "MB/s", compactText: `${comp} MB/s` };
  }
  if (mode === "auto" && safe > 0 && safe < 1) {
    const kbps = safe * 1000;
    const valueText = kbps >= 100 ? kbps.toFixed(0) : kbps.toFixed(1);
    return { valueText, unitText: "Kb/s", compactText: `${valueText} Kb/s` };
  }
  const unitText = mode === "mbit" ? "Mbit/s" : "Mb/s";
  const valueText = safe.toFixed(decimals);
  const comp = safe >= 10 ? safe.toFixed(0) : safe.toFixed(1);
  return { valueText, unitText, compactText: `${comp} ${unitText}` };
}

function _formatPeakRate(peakMbps, unitMode = "mbps") {
  const mode = SPEED_UNITS[unitMode] ? unitMode : "mbps";
  const safe = Number.isFinite(peakMbps) ? Math.max(0, peakMbps) : 0;
  if (mode === "MBps") {
    const mb = safe / 8;
    return mb >= 100 ? mb.toFixed(0) : mb.toFixed(1);
  }
  if (mode === "auto" && safe > 0 && safe < 1) {
    return `${Math.round(safe * 1000)} Kb/s`;
  }
  return safe >= 100 ? safe.toFixed(0) : safe.toFixed(1);
}

function _normMac(mac) {
  return String(mac || "").trim().toLowerCase();
}

function _fmtDns(raw) {
  if (!raw) return "-";
  const parts = Array.isArray(raw) ? raw : String(raw).split(",");
  const seen = [];
  for (const p of parts) {
    const s = String(p || "").trim();
    if (s && !seen.includes(s)) seen.push(s);
  }
  return seen.length > 0 ? seen.join(", ") : "-";
}

function _vlanMeta(name) {
  const low = String(name || "").toLowerCase();
  if (low.includes("iot")) return { icon: "lightbulb", tone: "iot", shape: "clover4_40" };
  if (low.includes("cctv") || low.includes("cam")) return { icon: "videocam", tone: "cctv", shape: "cookie12_40" };
  if (low.includes("guest") || low.includes("tamu")) return { icon: "group", tone: "guest", shape: "squircle_40" };
  return { icon: "home", tone: "main", shape: "squircle_40" };
}

function _cleanLabel(st, fallback = "", stripWifiPrefix = false) {
  const a = (st && st.attributes) || {};
  let raw = a.ssid_name || a.device_label || a.feature_name || a.vpn_name || a.rule_name || a.friendly_name || fallback || "";
  raw = String(raw).trim();
  raw = raw.replace(/^(?:RG-)?EG[A-Za-z0-9-]*\s*\([^)]*\)\s*/i, "");
  raw = raw.replace(/^(?:WiFi|Firewall|Block|LED|Network|VPN|Traffic|WAN|Router|Debug|Info|System):\s*/i, "");
  if (stripWifiPrefix) {
    raw = raw.replace(/^WiFi\s+/i, "");
  }
  return raw.trim() || fallback;
}

function _cleanDeviceLabel(rawName, fallbackModel = "Ruijie Reyee EG105G") {
  const raw = String(rawName || "").trim();
  if (!raw) return fallbackModel;
  const hostMatch = raw.match(/(\s*\([^)]+\))\s*$/);
  const hostSuffix = hostMatch ? hostMatch[1].trimStart() : "";
  const base = hostMatch ? raw.slice(0, hostMatch.index).trim() : raw;
  const low = base.toLowerCase();
  const dirty = (
    !base
    || /[\r\n]/.test(base)
    || low.includes("cat:")
    || low.includes("no such file")
    || low.includes("permission denied")
    || low.includes("command not found")
  );
  if (dirty) {
    const fb = String(fallbackModel || "Ruijie Reyee EG105G").trim() || "Ruijie Reyee EG105G";
    return hostSuffix ? `${fb} ${hostSuffix}` : fb;
  }
  return raw;
}

/* --------------------------------------------------------------------------
 * Material 3 Expressive Shape Library (cookie12, clover4, burst8, squircle)
 * -------------------------------------------------------------------------- */

function _m3ShapePath(kind, cx = 24, cy = 24, r = 20) {
  const steps = kind === "cookie12" ? 72 : 64;
  const pts = [];
  for (let i = 0; i < steps; i += 1) {
    const theta = (i / steps) * Math.PI * 2;
    let rad = r;
    if (kind === "cookie12") {
      rad = r * (0.89 + 0.11 * Math.cos(12 * theta));
    } else if (kind === "clover4") {
      rad = r * (0.81 + 0.19 * Math.cos(4 * theta));
    } else if (kind === "burst8") {
      rad = r * (0.85 + 0.15 * Math.cos(8 * theta));
    } else {
      const c = Math.abs(Math.cos(theta));
      const s = Math.abs(Math.sin(theta));
      rad = (r * 0.94) / Math.pow(Math.pow(c, 4.2) + Math.pow(s, 4.2), 1 / 4.2);
    }
    pts.push([cx + rad * Math.cos(theta), cy + rad * Math.sin(theta)]);
  }
  const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const start = mid(pts[steps - 1], pts[0]);
  let d = `M ${start[0].toFixed(2)},${start[1].toFixed(2)}`;
  for (let i = 0; i < steps; i += 1) {
    const curr = pts[i];
    const next = pts[(i + 1) % steps];
    const m = mid(curr, next);
    d += ` Q ${curr[0].toFixed(2)},${curr[1].toFixed(2)} ${m[0].toFixed(2)},${m[1].toFixed(2)}`;
  }
  return `${d} Z`;
}

const _SHAPE_CACHE = {
  cookie12_62: _m3ShapePath("cookie12", 31, 31, 27),
  cookie12_40: _m3ShapePath("cookie12", 20, 20, 17.5),
  clover4_40: _m3ShapePath("clover4", 20, 20, 17.5),
  burst8_28: _m3ShapePath("burst8", 14, 14, 12.2),
  squircle_40: _m3ShapePath("squircle", 20, 20, 17.5),
};

/* Material Symbols Rounded Vector Paths (Zero OS Emojis) */
const _M3_ICON_PATHS = {
  router: "M20.2 5.9l.8-.8C19.6 3.7 17.8 3 16 3s-3.6.7-5 2.1l.8.8C13 4.8 14.5 4.2 16 4.2s3 .6 4.2 1.7zm-.9.8c-.9-.9-2.1-1.4-3.3-1.4s-2.4.5-3.3 1.4l.8.8c.7-.7 1.6-1 2.5-1s1.8.3 2.5 1l.8-.8zM19 13h-2V9h-2v4H5c-1.1 0-2 .9-2 2v4c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2v-4c0-1.1-.9-2-2-2zM8 18H6v-2h2v2zm3.5 0h-2v-2h2v2zm3.5 0h-2v-2h2v2z",
  wifi: "M1 9l2 2c4.97-4.97 13.03-4.97 18 0l2-2C16.93 2.93 7.08 2.93 1 9zm8 8l3 3 3-3a4.237 4.237 0 0 0-6 0zm-4-4l2 2a7.074 7.074 0 0 1 10 0l2-2C15.14 9.14 8.87 9.14 5 13z",
  wifi_off: "M22.99 9C19.15 5.16 13.8 3.76 8.84 4.78l2.52 2.52c3.47-.17 6.99 1.05 9.63 3.7l2-2zm-4 4a9.793 9.793 0 0 0-4.49-2.56l3.53 3.53.96-.97zM2 3.05L5.07 6.1C3.6 6.82 2.22 7.78 1 9l2 2c1.23-1.23 2.65-2.16 4.17-2.78l2.24 2.24A9.876 9.876 0 0 0 5 13l2 2a7.043 7.043 0 0 1 4.58-2.06l1.95 1.95A4.19 4.19 0 0 0 9 17l3 3 3-3c-.54-.54-1.21-.91-1.92-1.1l6.15 6.15L20.5 20.8 3.27 3.57 2 3.05z",
  cable: "M20 5V4c0-1.1-.9-2-2-2h-4c-1.1 0-2 .9-2 2v1h-1v4c0 .55.45 1 1 1h1v7c0 1.1-.9 2-2 2s-2-.9-2-2V7c0-2.21-1.79-4-4-4S3 4.79 3 7v7H2v4c0 .55.45 1 1 1h1v1c0 1.1.9 2 2 2h4c1.1 0 2-.9 2-2v-1h1v-4c0-.55-.45-1-1-1h-1V7c0-1.1.9-2 2-2s2 .9 2 2v10c0 2.21 1.79 4 4 4s4-1.79 4-4v-7h1c.55 0 1-.45 1-1V5h-1z",
  rj45: "M5 4h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zm2 4v8h3v3h4v-3h3V8H7zm2 1.5h1.5v3.5H9V9.5zm2.5 0H13v3.5h-1.5V9.5zm2.5 0h1.5v3.5H14V9.5z",
  globe: "M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2zm6.93 6h-2.95a15.65 15.65 0 0 0-1.38-3.56A8.03 8.03 0 0 1 18.93 8zM12 4.04c.83 1.2 1.48 2.53 1.91 3.96h-3.82c.43-1.43 1.08-2.76 1.91-3.96zM4.26 14C4.1 13.36 4 12.69 4 12s.1-1.36.26-2h3.38c-.08.66-.14 1.32-.14 2s.06 1.34.14 2H4.26zm.81 2h2.95a15.65 15.65 0 0 0 1.38 3.56A8.03 8.03 0 0 1 5.07 16zm2.95-8H5.07a8.03 8.03 0 0 1 4.33-3.56A15.65 15.65 0 0 0 8.02 8zM12 19.96c-.83-1.2-1.48-2.53-1.91-3.96h3.82c-.43 1.43-1.08 2.76-1.91 3.96zM14.34 14H9.66c-.09-.66-.16-1.32-.16-2s.07-1.35.16-2h4.68c.09.65.16 1.32.16 2s-.07 1.34-.16 2zm.25 5.56c.6-1.11 1.06-2.31 1.38-3.56h2.95a8.03 8.03 0 0 1-4.33 3.56zM16.36 14c.08-.66.14-1.32.14-2s-.06-1.34-.14-2h3.38c.16.64.26 1.31.26 2s-.1 1.36-.26 2h-3.38z",
  shield: "M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm0 10.99h7c-.53 4.12-3.28 7.79-7 8.94V12H5V6.3l7-3.11v8.8z",
  lock: "M18 8h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2zm-6 9c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zm3.1-9H8.9V6c0-1.71 1.39-3.1 3.1-3.1 1.71 0 3.1 1.39 3.1 3.1v2z",
  bolt: "M11 21h-1l1-7H7.5c-.88 0-.33-.75-.31-.78C8.48 10.94 10.42 7.54 13.01 3h1l-1 7h3.51c.4 0 .62.19.4.66C12.97 17.55 11 21 11 21z",
  swap: "M6.99 11L3 15l3.99 4v-3H14v-2H6.99v-3zM21 9l-3.99-4v3H10v2h7.01v3L21 9z",
  copy: "M16 1H4c-1.1 0-2 .9-2 2v14h2V3h12V1zm3 4H8c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h11c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2zm0 16H8V7h11v14z",
  check: "M9.55 17.65 4.9 13l1.4-1.4 3.25 3.25 7.45-7.45 1.4 1.4-8.85 8.85Z",
  off: "M7 11h10v2H7v-2z",
  close: "M18.3 5.71 12 12l6.3 6.29-1.41 1.41L10.59 13.41 4.29 19.7 2.88 18.29 9.17 12 2.88 5.71 4.29 4.3l6.3 6.29 6.29-6.3 1.42 1.42Z",
  refresh: "M17.65 6.35A7.95 7.95 0 0 0 12 4a8 8 0 1 0 7.75 10h-2.1A6 6 0 1 1 12 6c1.66 0 3.14.69 4.22 1.78L13 11h7V4l-2.35 2.35z",
  power: "M11 3h2v9h-2V3zm4.9 2.6l-1.4 1.4A5 5 0 1 1 9.5 7L8.1 5.6a7 7 0 1 0 7.8 0z",
  restart: "M12 5V2L8 6l4 4V7a5 5 0 1 1-4.9 6H5.02A7 7 0 1 0 12 5z",
  probe: "M15.5 14h-.79l-.28-.27a6.5 6.5 0 1 0-.7.7l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0a4.5 4.5 0 1 1 0-9 4.5 4.5 0 0 1 0 9z",
  tune: "M3 17v2h6v-2H3zM3 5v2h10V5H3zm10 16v-2h8v-2h-8v-2h-2v6h2zM7 9v2H3v2h4v2h2V9H7zm14 4v-2H11v2h10zm-6-4h2V7h4V5h-4V3h-2v6z",
  devices: "M4 6h18V4H4c-1.1 0-2 .9-2 2v11H0v3h14v-3H4V6zm19 2h-6c-.55 0-1 .45-1 1v10c0 .55.45 1 1 1h6c.55 0 1-.45 1-1V9c0-.55-.45-1-1-1zm-1 9h-4v-7h4v7z",
  hub: "M8.4 14.3L5.6 17.1c-.4-.2-.9-.3-1.4-.3-1.7 0-3 1.3-3 3s1.3 3 3 3 3-1.3 3-3c0-.5-.1-1-.3-1.4l2.8-2.8c.9.7 2.1 1.2 3.3 1.2v2.4c-1.2.4-2 1.5-2 2.8 0 1.7 1.3 3 3 3s3-1.3 3-3c0-1.3-.8-2.4-2-2.8v-2.4c2.8-.5 5-2.9 5-5.8 0-3.3-2.7-6-6-6-1.3 0-2.5.4-3.5 1.1L7.7 5.3c.2-.4.3-.9.3-1.4 0-1.7-1.3-3-3-3S2 2.2 2 3.9s1.3 3 3 3c.5 0 1-.1 1.4-.3l1.9 1.9C7.5 9.5 7 10.7 7 12c0 .9.5 1.7 1.4 2.3z",
  clock: "M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2zm1 10.4l3.2 1.9-.8 1.4L11 13V7h2v5.4z",
  speed: "M20.38 8.57l-1.23 1.85a8 8 0 0 1-.22 7.58H5.07A8 8 0 0 1 15.58 6.85l1.85-1.23A10 10 0 0 0 3.35 19a2 2 0 0 0 1.72 1h13.85a2 2 0 0 0 1.74-1 10 10 0 0 0-.27-10.44zm-9.79 6.84a2 2 0 0 0 2.83 0l5.66-8.49-8.49 5.66a2 2 0 0 0 0 2.83z",
  block: "M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zM4 12c0-4.42 3.58-8 8-8 1.85 0 3.55.63 4.9 1.69L5.69 16.9A7.902 7.902 0 0 1 4 12zm8 8c-1.85 0-3.55-.63-4.9-1.69L18.31 7.1A7.902 7.902 0 0 1 20 12c0 4.42-3.58 8-8 8z",
  warning: "M1 21h22L12 2 1 21zm12-3h-2v-2h2v2zm0-4h-2v-4h2v4z",
  home: "M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z",
  lightbulb: "M9 21c0 .55.45 1 1 1h4c.55 0 1-.45 1-1v-1H9v1zm3-19C8.14 2 5 5.14 5 9c0 2.38 1.19 4.47 3 5.74V17c0 .55.45 1 1 1h6c.55 0 1-.45 1-1v-2.26c1.81-1.27 3-3.36 3-5.74 0-3.86-3.14-7-7-7z",
  videocam: "M17 10.5V7c0-.55-.45-1-1-1H4c-.55 0-1 .45-1 1v10c0 .55.45 1 1 1h12c.55 0 1-.45 1-1v-3.5l4 4v-11l-4 4z",
  group: "M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z",
  down: "M11 4h2v10.2l3.6-3.6L18 12l-6 6-6-6 1.4-1.4 3.6 3.6V4z",
  up: "M11 20h2V9.8l3.6 3.6L18 12l-6-6-6 6 1.4 1.4 3.6-3.6V20z",
  sort: "M3 18h6v-2H3v2zM3 6v2h18V6H3zm0 7h12v-2H3v2z",
  dns: "M20 13H4c-.55 0-1 .45-1 1v6c0 .55.45 1 1 1h16c.55 0 1-.45 1-1v-6c0-.55-.45-1-1-1zM7 19c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zM20 3H4c-.55 0-1 .45-1 1v6c0 .55.45 1 1 1h16c.55 0 1-.45 1-1V4c0-.55-.45-1-1-1zM7 9c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2z",
  open: "M14 3h7v7h-2V6.4l-9.3 9.3-1.4-1.4L17.6 5H14V3zM5 5h6v2H7v10h10v-4h2v6H5V5z",
  alt_route: "M9.78 11.16l-1.42 1.42a7.177 7.177 0 0 1-1.36-1.4L8.4 9.75c.41.52.87.99 1.38 1.41zM11 6.01L11 2l-4 4 4 4V8h.12c1.1 0 1.99.9 1.99 2v10h2V10c0-2.21-1.79-4-4-4zm6 4L13 6l4-4v3.01c2.21 0 4 1.79 4 4V11h-2V9c0-1.1-.89-2-2-2z",
  lan: "M13 22h8v-7h-3v-4h-5V9h3V2H8v7h3v2H6v4H3v7h8v-7H8v-2h8v2h-3v7z",
  info: "M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z",
  label: "M17.63 5.84C17.27 5.33 16.67 5 16 5L5 5.01C3.9 5.01 3 5.9 3 7v10c0 1.1.9 1.99 2 1.99L16 19c.67 0 1.27-.33 1.63-.84L22 12l-4.37-6.16z",
  led: "M9 21c0 .55.45 1 1 1h4c.55 0 1-.45 1-1v-1H9v1zm3-19C8.14 2 5 5.14 5 9c0 2.38 1.19 4.47 3 5.74V17c0 .55.45 1 1 1h6c.55 0 1-.45 1-1v-2.26c1.81-1.27 3-3.36 3-5.74 0-3.86-3.14-7-7-7zm2.85 11.1l-.85.6V16h-4v-2.3l-.85-.6A4.997 4.997 0 0 1 7 9c0-2.76 2.24-5 5-5s5 2.24 5 5c0 1.63-.8 3.16-2.15 4.1z",
  failover: "M16 3h5v5h-2V6.4l-5.3 5.3V21h-2v-9.3L6.4 6.4V8H4V3h5v2H7.8l4.2 4.2L16.2 5H16V3z",
  p2p: "M7 7h10v3l4-4-4-4v3H5v6h2V7zm10 10H7v-3l-4 4 4 4v-3h12v-6h-2v4z",
  arrow_forward: "M12 4l-1.41 1.41L16.17 11H4v2h12.17l-5.58 5.59L12 20l8-8z",
  cpu: "M9 3v2H7a2 2 0 0 0-2 2v2H3v2h2v2H3v2h2v2a2 2 0 0 0 2 2h2v2h2v-2h2v2h2v-2h2a2 2 0 0 0 2-2v-2h2v-2h-2v-2h2V9h-2V7a2 2 0 0 0-2-2h-2V3h-2v2h-2V3H9zm-2 4h10v10H7V7zm2 2v6h6V9H9z",
  memory: "M4 6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2H4zm2 3h2v6H6V9zm5 0h2v6h-2V9zm5 0h2v6h-2V9z",
  drag: "M11 18c0 1.1-.9 2-2 2s-2-.9-2-2 .9-2 2-2 2 .9 2 2zm-2-8c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0-6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm6 4c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm0 2c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0 6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z",
};

function _moreInfoAttrs(entityObj, title = "Klik untuk grafik & riwayat") {
  const eid = entityObj && entityObj.entity_id ? String(entityObj.entity_id) : "";
  return eid ? `data-action="more-info" data-entity="${_esc(eid)}" title="${_esc(title)}"` : "";
}

function _copyAttrs(val, label) {
  const v = val !== undefined && val !== null ? String(val).trim() : "";
  return v ? `data-action="copy-text" data-value="${_esc(v)}" data-label="${_esc(label)}" title="${_esc(`Klik untuk salin ${label}`)}"` : "";
}

function _cleanNetVal(v) {
  const s = v !== undefined && v !== null ? String(v).trim() : "";
  return s && !["unknown", "unavailable", "none", "null"].includes(s.toLowerCase()) ? s : "";
}

function _extractNetworkAddrs(data) {
  const activeWanAttrs = (data.activeWan && data.activeWan.attributes) || {};
  const wanIp = _cleanNetVal(
    activeWanAttrs.public_ip
    || (data.publicIp && data.publicIp.state)
    || (data.internet && data.internet.attributes && data.internet.attributes.public_ip)
  );
  const clientAttrs = (data.clients && data.clients.attributes) || {};
  const vlans = Array.isArray(clientAttrs.vlans) ? clientAttrs.vlans : [];
  const ports = data.ports || [];
  const vlanGw = vlans.find((v) => v && _cleanNetVal(v.gateway));
  const lanPort = ports.find((p) => {
    const pa = (p && p.attributes) || {};
    const role = String(pa.role || pa.interface_type || "").toUpperCase();
    return !role.startsWith("WAN") && Boolean(_cleanNetVal(pa.ip));
  });
  const lanIp = _cleanNetVal((vlanGw && vlanGw.gateway) || (lanPort && lanPort.attributes && lanPort.attributes.ip));
  return { wanIp, lanIp };
}

function _uiIconSvg(name, cls = "") {
  const d = _M3_ICON_PATHS[name] || _M3_ICON_PATHS.info;
  return `<svg class="ui-ico ${cls}" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}" fill="currentColor"/></svg>`;
}

function _ctrlIconName(kind) {
  const map = { flow: "speed", failover: "failover", led: "led", p2p: "p2p", wifi: "wifi", shield: "shield" };
  return map[kind] || "shield";
}

function _tabIconSvg(tabId) {
  const svgs = {
    overview: '<svg class="tab-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 13h6c.6 0 1-.4 1-1V4c0-.6-.4-1-1-1H4c-.6 0-1 .4-1 1v8c0 .6.4 1 1 1zm0 8h6c.6 0 1-.4 1-1v-4c0-.6-.4-1-1-1H4c-.6 0-1 .4-1 1v4c0 .6.4 1 1 1zm10 0h6c.6 0 1-.4 1-1v-8c0-.6-.4-1-1-1h-6c-.6 0-1 .4-1 1v8c0 .6.4 1 1 1zM13 4v4c0 .6.4 1 1 1h6c.6 0 1-.4 1-1V4c0-.6-.4-1-1-1h-6c-.6 0-1 .4-1 1z" fill="currentColor"/></svg>',
    clients: `<svg class="tab-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="${_M3_ICON_PATHS.devices}" fill="currentColor"/></svg>`,
    controls: `<svg class="tab-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="${_M3_ICON_PATHS.tune}" fill="currentColor"/></svg>`,
    network: `<svg class="tab-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="${_M3_ICON_PATHS.hub}" fill="currentColor"/></svg>`,
  };
  return svgs[tabId] || "";
}

function _routerBadgeSvg(online) {
  const gradId = online ? "egHeroCookieGradOn" : "egHeroCookieGradOff";
  const cStart = online ? "var(--md-sys-color-primary-filled)" : "var(--md-sys-color-error)";
  const cEnd = online ? "var(--md-sys-color-primary-accent-end)" : "var(--md-sys-color-error)";
  const glyphStroke = "var(--md-sys-color-on-primary)";
  const statusDot = online ? "var(--md-sys-color-success)" : "var(--md-sys-color-error)";
  return `
    <svg class="nas-badge m3-shape-sunny" viewBox="0 0 62 62" aria-hidden="true">
      <defs>
        <linearGradient id="${gradId}" x1="10%" y1="5%" x2="90%" y2="95%">
          <stop offset="0%" stop-color="${cStart}" />
          <stop offset="100%" stop-color="${cEnd}" />
        </linearGradient>
      </defs>
      <g class="nas-cookie-bg">
        <path d="${_SHAPE_CACHE.cookie12_62}" fill="url(#${gradId})" />
        <path d="${_SHAPE_CACHE.cookie12_62}" fill="none" stroke="rgba(255,255,255,0.28)" stroke-width="1.2" />
      </g>
      <g class="router-glyph">
        <path d="M21 23 A13.5 13.5 0 0 1 41 23" fill="none" stroke="${glyphStroke}" stroke-width="2.6" stroke-linecap="round"/>
        <path d="M25.2 26.8 A7.6 7.6 0 0 1 36.8 26.8" fill="none" stroke="${glyphStroke}" stroke-width="2.6" stroke-linecap="round"/>
        <rect x="17" y="31.5" width="28" height="10" rx="5" fill="${glyphStroke}"/>
        <circle cx="22.0" cy="36.5" r="1.35" fill="${cStart}"/>
        <circle cx="26.0" cy="36.5" r="1.35" fill="${cStart}"/>
        <circle cx="30.0" cy="36.5" r="1.35" fill="${cStart}"/>
        <circle cx="34.0" cy="36.5" r="1.35" fill="${cStart}"/>
        <rect x="37.2" y="34.8" width="4.4" height="3.4" rx="1.7" fill="${statusDot}"/>
      </g>
      <circle cx="50" cy="12" r="6" fill="var(--md-sys-color-surface-container-low)" />
      <circle cx="50" cy="12" r="3.9" fill="${statusDot}" />
      <circle cx="48.8" cy="10.8" r="1.1" fill="rgba(255,255,255,0.5)" />
    </svg>
  `;
}

function _wavyCircularGaugeSvg(pct, label, sub, tone) {
  const cx = 56;
  const cy = 56;
  const R = 43.5;
  const amp = 2.1;
  const waves = 12;
  const strokeVar = `var(--tone-${tone}, var(--md-sys-color-primary))`;
  const trackVar = `color-mix(in srgb, ${strokeVar} 22%, transparent)`;

  let trackSvg = "";
  let activeSvg = "";

  if (pct === null) {
    trackSvg = `<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="${trackVar}" stroke-width="6.5" />`;
  } else {
    const safe = Math.max(0, Math.min(100, pct));
    const startTheta = -Math.PI / 2;
    const endTheta = startTheta + (safe / 100) * Math.PI * 2;
    const gapAng = 0.25;

    if (safe <= 1.5) {
      activeSvg = `<circle class="wavy-ring-arc" cx="${cx}" cy="${cy - R}" r="3.25" fill="${strokeVar}" />`;
      const tStart = startTheta + gapAng;
      const tEnd = startTheta + Math.PI * 2 - gapAng;
      const x0 = cx + R * Math.cos(tStart);
      const y0 = cy + R * Math.sin(tStart);
      const x1 = cx + R * Math.cos(tEnd);
      const y1 = cy + R * Math.sin(tEnd);
      trackSvg = `<path d="M ${x0.toFixed(2)},${y0.toFixed(2)} A ${R},${R} 0 1 1 ${x1.toFixed(2)},${y1.toFixed(2)}" fill="none" stroke="${trackVar}" stroke-width="6.5" stroke-linecap="round" />`;
    } else {
      const spanDeg = (safe / 100) * 360;
      const steps = Math.max(12, Math.round(spanDeg / 2.5));
      let d = "";
      for (let i = 0; i <= steps; i += 1) {
        const theta = startTheta + (i / steps) * (endTheta - startTheta);
        const rad = R + amp * Math.sin(waves * (theta - startTheta));
        const x = cx + rad * Math.cos(theta);
        const y = cy + rad * Math.sin(theta);
        d += i === 0 ? `M ${x.toFixed(2)},${y.toFixed(2)}` : ` L ${x.toFixed(2)},${y.toFixed(2)}`;
      }
      activeSvg = `<path class="wavy-ring-arc" d="${d}" fill="none" stroke="${strokeVar}" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round" />`;

      if (safe < 91) {
        const tStart = endTheta + gapAng;
        const tEnd = startTheta + Math.PI * 2 - gapAng;
        if (tEnd > tStart + 0.08) {
          const largeArc = (tEnd - tStart) > Math.PI ? 1 : 0;
          const x0 = cx + R * Math.cos(tStart);
          const y0 = cy + R * Math.sin(tStart);
          const x1 = cx + R * Math.cos(tEnd);
          const y1 = cy + R * Math.sin(tEnd);
          trackSvg = `<path d="M ${x0.toFixed(2)},${y0.toFixed(2)} A ${R},${R} 0 ${largeArc} 1 ${x1.toFixed(2)},${y1.toFixed(2)}" fill="none" stroke="${trackVar}" stroke-width="6.5" stroke-linecap="round" />`;
        }
      }
    }
  }

  return `
    <div class="wavy-ring-wrap tone-${_esc(tone)}">
      <svg class="wavy-ring-svg" viewBox="0 0 112 112" aria-hidden="true">
        ${trackSvg}
        ${activeSvg}
      </svg>
      <div class="wavy-ring-center">
        <div class="wavy-ring-val">${pct !== null ? `${Math.round(pct)}%` : "--"}</div>
        <div class="wavy-ring-lbl">${_esc(label)}</div>
      </div>
    </div>
  `;
}

function _buildWavePath(totalW = 540, cy = 7, amp = 2.6, halfPeriod = 10) {
  let d = `M 0,${cy}`;
  const count = Math.ceil(totalW / halfPeriod);
  for (let i = 0; i < count; i += 1) {
    const xEnd = (i + 1) * halfPeriod;
    const xCtrl = i * halfPeriod + halfPeriod / 2;
    const yCtrl = i % 2 === 0 ? cy - amp : cy + amp;
    d += ` Q ${xCtrl},${yCtrl} ${xEnd},${cy}`;
  }
  return d;
}

const _WAVY_LINEAR_PATH = _buildWavePath(540, 7, 2.5, 10);

function _m3ProgressBarHtml(pct, tone = "primary", wavy = true) {
  const safe = Math.max(0, Math.min(100, _num(pct, 0)));
  const showRest = safe < 97;
  const clipStyle = safe <= 0
    ? "width:0;display:none"
    : (showRest ? `width:calc(${safe.toFixed(1)}% - 3px);min-width:14px` : "width:100%");
  const activeInner = wavy
    ? `<svg class="m3-wave-svg" viewBox="0 0 540 14" preserveAspectRatio="none" aria-hidden="true">
         <path d="${_WAVY_LINEAR_PATH}" fill="none" stroke="currentColor" stroke-width="4.4" stroke-linecap="round" />
       </svg>`
    : `<div class="m3-flat-fill"></div>`;
  return `
    <div class="m3-wavy-bar ${wavy ? "" : "flat"} tone-${_esc(tone)}">
      <div class="m3-wave-clip" style="${clipStyle}">
        ${activeInner}
      </div>
      ${showRest ? `<div class="m3-track-rest"><span class="m3-stop-dot"></span></div>` : ""}
    </div>
  `;
}

function _calcFlowMetrics(mbps, speedMode = "realtime") {
  const v = Math.max(0, _num(mbps, 0) || 0);
  if (speedMode === "off") {
    return { rate: 0, amp: 0.48, op: 0.72, idle: false, dur: "2.20s" };
  }
  if (speedMode === "constant") {
    return { rate: 1.0, amp: 0.68, op: 0.92, idle: false, dur: "2.20s" };
  }
  if (v < 0.05) {
    return { rate: 0.22, amp: 0.22, op: 0.34, idle: true, dur: "6.40s" };
  }
  const norm = Math.min(1, Math.log10(1 + v * 2.5) / 3.4);
  const rate = Number((0.45 + norm * 3.15).toFixed(2));
  const amp = Number((0.34 + norm * 0.66).toFixed(2));
  const op = Number((0.52 + norm * 0.48).toFixed(2));
  const dur = `${(2.2 / rate).toFixed(2)}s`;
  return { rate, amp, op, idle: false, dur };
}

const _SPECTRUM_WEIGHTS = [
  0.24, 0.36, 0.54, 0.72, 0.88, 0.96, 0.80, 0.60, 0.42, 0.32, 0.50,
  0.70, 0.92, 1.00, 0.84, 0.62, 0.44, 0.34, 0.54, 0.76, 0.86, 0.48,
];

function _networkBridgeHtml(style, wanLabel = "WAN") {
  if (style === "none") return "";
  const leftPill = `<span class="bridge-pill">${_uiIconSvg("router", "bridge-ico")} Router</span>`;
  const rightPill = `<span class="bridge-pill alt">${_uiIconSvg("globe", "bridge-ico")} <span class="bridge-wan-lbl">${_esc(wanLabel)}</span></span>`;

  if (style === "ethernet") {
    return `
      <span class="bridge-pill"><span class="bridge-led down"></span> Router</span>
      <div class="bridge-track fade-mask">
        <svg class="eth-svg" viewBox="0 0 320 22" preserveAspectRatio="none" aria-hidden="true">
          <line class="eth-dash down" x1="0" y1="6" x2="320" y2="6" stroke="var(--md-sys-color-primary)" stroke-opacity="0.34" stroke-width="1.5" stroke-dasharray="4 6" />
          <line class="eth-dash up" x1="0" y1="16" x2="320" y2="16" stroke="var(--md-sys-color-tertiary)" stroke-opacity="0.34" stroke-width="1.5" stroke-dasharray="4 6" />
          <g class="eth-chev down" fill="none" stroke="var(--md-sys-color-primary)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M 152,3 L 148,6 L 152,9" opacity="1.0" />
            <path d="M 160,3 L 156,6 L 160,9" opacity="0.65" />
            <path d="M 168,3 L 164,6 L 168,9" opacity="0.32" />
          </g>
          <g class="eth-chev down lag" fill="none" stroke="var(--md-sys-color-primary)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M 152,3 L 148,6 L 152,9" opacity="1.0" />
            <path d="M 160,3 L 156,6 L 160,9" opacity="0.65" />
            <path d="M 168,3 L 164,6 L 168,9" opacity="0.32" />
          </g>
          <g class="eth-chev up" fill="none" stroke="var(--md-sys-color-tertiary)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M 152,13 L 156,16 L 152,19" opacity="0.32" />
            <path d="M 160,13 L 164,16 L 160,19" opacity="0.65" />
            <path d="M 168,13 L 172,16 L 168,19" opacity="1.0" />
          </g>
          <g class="eth-chev up lag" fill="none" stroke="var(--md-sys-color-tertiary)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M 152,13 L 156,16 L 152,19" opacity="0.32" />
            <path d="M 160,13 L 164,16 L 160,19" opacity="0.65" />
            <path d="M 168,13 L 172,16 L 168,19" opacity="1.0" />
          </g>
        </svg>
      </div>
      <span class="bridge-pill alt"><span class="bridge-wan-lbl">${_esc(wanLabel)}</span> <span class="bridge-led up"></span></span>
    `;
  }

  if (style === "spectrum") {
    const n = _SPECTRUM_WEIGHTS.length;
    const barsHtml = _SPECTRUM_WEIGHTS.map((w, idx) => {
      const edge = Math.min(idx, n - 1 - idx);
      const edgeOp = edge === 0 ? 0.48 : (edge === 1 ? 0.72 : 0.94);
      const barMin = (w * 0.28).toFixed(2);
      const barMax = Math.min(1, w * 0.95).toFixed(2);
      const delay = `${(-idx * 0.14).toFixed(2)}s`;
      const toneCls = idx % 2 === 0 ? "down" : "up";
      return `<span class="sp-bar ${toneCls}" style="--bar-rest:${w};--bar-min:${barMin};--bar-max:${barMax};--bar-delay:${delay};opacity:${edgeOp}"></span>`;
    }).join("");
    return `
      ${leftPill}
      <div class="bridge-track">
        <div class="sp-wrap">${barsHtml}</div>
      </div>
      ${rightPill}
    `;
  }

  if (style === "rail") {
    return `
      ${leftPill}
      <div class="mid-track">
        <div class="mid-side fade-mask">
          <div class="fiber-rail"><span class="rail-bead down"></span></div>
          <div class="fiber-rail"><span class="rail-bead up"></span></div>
        </div>
        <span class="mid-pill"><span class="mid-accent">&harr;</span><span class="mid-pill-val">${_esc(wanLabel)}</span></span>
        <div class="mid-side fade-mask">
          <div class="fiber-rail"><span class="rail-bead down lag"></span></div>
          <div class="fiber-rail"><span class="rail-bead up lag"></span></div>
        </div>
      </div>
      ${rightPill}
    `;
  }

  if (style === "wavy") {
    const topWave = _buildWavePath(540, 6.5, 1.5, 13);
    const botWave = _buildWavePath(540, 14.5, 1.5, 13);
    return `
      <span class="bridge-pill">Router</span>
      <div class="bridge-track fade-mask">
        <svg class="bridge-line" viewBox="0 0 540 20" preserveAspectRatio="none" aria-hidden="true">
          <path d="${topWave}" fill="none" stroke="var(--md-sys-color-primary)" stroke-opacity="0.46" stroke-width="1.9" stroke-linecap="round" class="bridge-wave down"/>
          <path d="${botWave}" fill="none" stroke="var(--md-sys-color-tertiary)" stroke-opacity="0.46" stroke-width="1.9" stroke-linecap="round" class="bridge-wave-rev up"/>
        </svg>
        <span class="wavy-cap down"></span>
        <span class="wavy-cap up"></span>
      </div>
      <span class="bridge-pill alt bridge-wan-lbl">${_esc(wanLabel)}</span>
    `;
  }

  return `
    ${leftPill}
    <div class="bridge-track fade-mask">
      <div class="fiber-lanes">
        <div class="fiber-rail">
          <span class="fiber-comet down"><span class="comet-head"></span></span>
          <span class="fiber-comet down lag"><span class="comet-head"></span></span>
        </div>
        <div class="fiber-rail">
          <span class="fiber-comet up"><span class="comet-head"></span></span>
          <span class="fiber-comet up lag"><span class="comet-head"></span></span>
        </div>
      </div>
    </div>
    ${rightPill}
  `;
}

function _smoothSparkSvg(values, stroke, fillId) {
  const pts = values.length >= 2 ? values : [0, ...(values.length ? values : [0])];
  const w = 160;
  const h = 38;
  const max = Math.max(1, ...pts);
  const step = w / Math.max(1, pts.length - 1);
  const coords = pts.map((v, i) => ({
    x: i * step,
    y: h - 6 - (Math.max(0, v) / max) * (h - 12),
  }));

  let linePath = `M ${coords[0].x.toFixed(1)},${coords[0].y.toFixed(1)}`;
  for (let i = 1; i < coords.length; i += 1) {
    const prev = coords[i - 1];
    const curr = coords[i];
    const cx = ((prev.x + curr.x) / 2).toFixed(1);
    linePath += ` C ${cx},${prev.y.toFixed(1)} ${cx},${curr.y.toFixed(1)} ${curr.x.toFixed(1)},${curr.y.toFixed(1)}`;
  }
  const areaPath = `${linePath} L ${w},${h} L 0,${h} Z`;
  const last = coords[coords.length - 1];

  return `
    <svg class="spark" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id="${fillId}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="${stroke}" stop-opacity="0.30" />
          <stop offset="100%" stop-color="${stroke}" stop-opacity="0.02" />
        </linearGradient>
      </defs>
      <path d="${areaPath}" fill="url(#${fillId})" />
      <path d="${linePath}" fill="none" stroke="${stroke}" stroke-width="2.5" stroke-linecap="round" />
      <circle class="spark-dot-halo" cx="${last.x.toFixed(1)}" cy="${last.y.toFixed(1)}" r="6" fill="${stroke}" opacity="0.24" />
      <circle cx="${last.x.toFixed(1)}" cy="${last.y.toFixed(1)}" r="3.2" fill="${stroke}" />
    </svg>
  `;
}

function _shapeIconBadgeHtml(shapeKey, iconHtml, toneClass = "primary") {
  const path = _SHAPE_CACHE[shapeKey] || _SHAPE_CACHE.squircle_40;
  return `
    <div class="m3-shape-badge ${toneClass}">
      <svg class="m3-shape-bg" viewBox="0 0 40 40" aria-hidden="true">
        <path d="${path}" fill="currentColor" />
      </svg>
      <span class="m3-shape-fg">${iconHtml}</span>
    </div>
  `;
}

function _m3SwitchHtml(isOn, attrsStr) {
  return `
    <button class="tg-btn ${isOn ? "on" : ""}" ${attrsStr}>
      <span class="tg-track">
        <span class="tg-thumb">
          ${_uiIconSvg(isOn ? "check" : "off", "tg-ico")}
        </span>
      </span>
    </button>
  `;
}

const CARD_CSS = `
  :host {
    display: block;
    overflow-anchor: none;

    /* @material/web Component Design Tokens */
    --md-ripple-hover-opacity: 0.08;
    --md-ripple-pressed-opacity: 0.14;
    --md-focus-ring-color: var(--md-sys-color-primary);
    --md-switch-track-width: 52px;
    --md-switch-track-height: 32px;
    --md-filled-tonal-button-container-shape: 9999px;

    /* Official M3 Expressive Spring Motion Physics (m3.material.io) */
    --md-sys-motion-spring-fast-spatial: cubic-bezier(0.42, 1.67, 0.21, 0.90);
    --md-sys-motion-spring-default-spatial: cubic-bezier(0.38, 1.21, 0.22, 1.00);
    --md-sys-motion-spring-slow-spatial: cubic-bezier(0.39, 1.29, 0.35, 0.98);
    --md-sys-motion-spring-fast-effects: cubic-bezier(0.31, 0.94, 0.34, 1.00);
    --md-sys-motion-spring-default-effects: cubic-bezier(0.34, 0.80, 0.34, 1.00);
    --md-sys-motion-spring-slow-effects: cubic-bezier(0.34, 0.88, 0.34, 1.00);

    /* Shape Tokens */
    --md-sys-shape-corner-small: 10px;
    --md-sys-shape-corner-medium: 16px;
    --md-sys-shape-corner-large: 24px;
    --md-sys-shape-corner-extra-large: 32px;
    --md-sys-shape-corner-full: 9999px;

    --tone-primary: var(--md-sys-color-primary);
    --tone-secondary: var(--md-sys-color-secondary);
    --tone-tertiary: var(--md-sys-color-tertiary);
    --tone-warn: var(--md-sys-color-warning);
    --tone-bad: var(--md-sys-color-error);
  }

  ha-card, .confirm-host {
    --md-sys-color-surface: var(--ha-card-background, var(--card-background-color, #ffffff));
    --md-sys-color-on-surface: var(--primary-text-color, #1b1d24);
    --md-sys-color-on-surface-variant: var(--secondary-text-color, #585f70);
    --md-sys-color-primary: var(--primary-color, #0b57d0);
  }
  ha-card.mode-explicit.mode-dark, .confirm-host.mode-explicit.mode-dark {
    --md-sys-color-surface: #14161c;
    --md-sys-color-on-surface: #e8eaf2;
    --md-sys-color-on-surface-variant: #9aa2b4;
  }
  ha-card.mode-explicit.mode-light, .confirm-host.mode-explicit.mode-light {
    --md-sys-color-surface: #ffffff;
    --md-sys-color-on-surface: #1b1d24;
    --md-sys-color-on-surface-variant: #585f70;
  }

  ha-card.mode-light, .confirm-host.mode-light {
    --md-surface-tint: color-mix(in srgb, var(--md-sys-color-primary) 22%, var(--md-sys-color-on-surface));
    --md-sys-color-surface-container-lowest: color-mix(in srgb, var(--md-sys-color-surface) 97%, #ffffff 3%);
    --md-sys-color-surface-container-low: color-mix(in srgb, var(--md-sys-color-surface) 96%, var(--md-surface-tint) 4%);
    --md-sys-color-surface-container: color-mix(in srgb, var(--md-sys-color-surface) 93%, var(--md-surface-tint) 7%);
    --md-sys-color-surface-container-high: color-mix(in srgb, var(--md-sys-color-surface) 89%, var(--md-surface-tint) 11%);
    --md-sys-color-surface-container-highest: color-mix(in srgb, var(--md-sys-color-surface) 84%, var(--md-surface-tint) 16%);
    --md-sys-color-outline: color-mix(in srgb, var(--md-sys-color-on-surface) 28%, transparent);
    --md-sys-color-outline-variant: color-mix(in srgb, var(--md-sys-color-on-surface) 10%, transparent);

    --md-sys-color-primary-filled: var(--md-sys-color-primary);
    --md-sys-color-primary-accent-end: color-mix(in srgb, var(--md-sys-color-primary) 76%, var(--md-sys-color-on-surface));
    --md-sys-color-on-primary: #ffffff;
    --md-sys-color-primary-container: color-mix(in srgb, var(--md-sys-color-primary) 13%, var(--md-sys-color-surface));
    --md-sys-color-on-primary-container: color-mix(in srgb, var(--md-sys-color-primary) 64%, var(--md-sys-color-on-surface));

    --md-sys-color-secondary: color-mix(in srgb, var(--md-sys-color-primary) 68%, var(--md-sys-color-on-surface-variant));
    --md-sys-color-secondary-container: color-mix(in srgb, var(--md-sys-color-primary) 12%, var(--md-sys-color-surface-container-low));
    --md-sys-color-on-secondary-container: var(--md-sys-color-on-primary-container);

    --md-sys-color-tertiary: color-mix(in srgb, var(--md-sys-color-primary) 54%, var(--md-sys-color-on-surface-variant));
    --md-sys-color-tertiary-container: color-mix(in srgb, var(--md-sys-color-tertiary) 13%, var(--md-sys-color-surface));
    --md-sys-color-on-tertiary-container: color-mix(in srgb, var(--md-sys-color-tertiary) 62%, var(--md-sys-color-on-surface));

    --md-sys-color-success: #15803d;
    --md-sys-color-success-container: color-mix(in srgb, #16a34a 13%, var(--md-sys-color-surface));
    --md-sys-color-on-success-container: #14532d;

    --md-sys-color-warning: #b45309;
    --md-sys-color-warning-container: color-mix(in srgb, #d97706 14%, var(--md-sys-color-surface));
    --md-sys-color-on-warning-container: #78350f;

    --md-sys-color-error: #dc2626;
    --md-sys-color-error-container: color-mix(in srgb, #dc2626 13%, var(--md-sys-color-surface));
    --md-sys-color-on-error-container: #7f1d1d;
  }

  ha-card.mode-dark, .confirm-host.mode-dark {
    --md-sys-color-primary: var(--primary-color, #7cacf8);
    --md-surface-tint: color-mix(in srgb, var(--md-sys-color-primary) 24%, var(--md-sys-color-on-surface));
    --md-sys-color-surface-container-lowest: color-mix(in srgb, var(--md-sys-color-surface) 94%, #000000 6%);
    --md-sys-color-surface-container-low: color-mix(in srgb, var(--md-sys-color-surface) 95%, var(--md-surface-tint) 5%);
    --md-sys-color-surface-container: color-mix(in srgb, var(--md-sys-color-surface) 91%, var(--md-surface-tint) 9%);
    --md-sys-color-surface-container-high: color-mix(in srgb, var(--md-sys-color-surface) 86%, var(--md-surface-tint) 14%);
    --md-sys-color-surface-container-highest: color-mix(in srgb, var(--md-sys-color-surface) 80%, var(--md-surface-tint) 20%);
    --md-sys-color-outline: color-mix(in srgb, var(--md-sys-color-on-surface) 30%, transparent);
    --md-sys-color-outline-variant: color-mix(in srgb, var(--md-sys-color-on-surface) 12%, transparent);

    --md-sys-color-primary-filled: color-mix(in srgb, var(--md-sys-color-primary) 80%, #0b1220);
    --md-sys-color-primary-accent-end: color-mix(in srgb, var(--md-sys-color-primary) 62%, #0b1220);
    --md-sys-color-on-primary: #ffffff;
    --md-sys-color-primary-container: color-mix(in srgb, var(--md-sys-color-primary) 18%, var(--md-sys-color-surface));
    --md-sys-color-on-primary-container: color-mix(in srgb, var(--md-sys-color-primary) 42%, var(--md-sys-color-on-surface));

    --md-sys-color-secondary: color-mix(in srgb, var(--md-sys-color-primary) 72%, var(--md-sys-color-on-surface-variant));
    --md-sys-color-secondary-container: color-mix(in srgb, var(--md-sys-color-primary) 16%, var(--md-sys-color-surface-container));
    --md-sys-color-on-secondary-container: var(--md-sys-color-on-primary-container);

    --md-sys-color-tertiary: color-mix(in srgb, var(--md-sys-color-primary) 62%, var(--md-sys-color-on-surface-variant));
    --md-sys-color-tertiary-container: color-mix(in srgb, var(--md-sys-color-tertiary) 18%, var(--md-sys-color-surface));
    --md-sys-color-on-tertiary-container: color-mix(in srgb, var(--md-sys-color-tertiary) 45%, var(--md-sys-color-on-surface));

    --md-sys-color-success: #34d399;
    --md-sys-color-success-container: color-mix(in srgb, #10b981 18%, var(--md-sys-color-surface));
    --md-sys-color-on-success-container: #86efac;

    --md-sys-color-warning: #fbbf24;
    --md-sys-color-warning-container: color-mix(in srgb, #f59e0b 18%, var(--md-sys-color-surface));
    --md-sys-color-on-warning-container: #fde68a;

    --md-sys-color-error: #f87171;
    --md-sys-color-error-container: color-mix(in srgb, #ef4444 19%, var(--md-sys-color-surface));
    --md-sys-color-on-error-container: #fecaca;
  }

  /* Curated Harmonious Color Theme Presets */
  ha-card.mode-light.theme-blue, .confirm-host.mode-light.theme-blue {
    --md-sys-color-primary: #0b57d0;
    --md-sys-color-primary-filled: #0b57d0;
    --md-sys-color-primary-accent-end: #0284c7;
    --md-sys-color-tertiary: #0284c7;
  }
  ha-card.mode-dark.theme-blue, .confirm-host.mode-dark.theme-blue {
    --md-sys-color-primary: #6ea8fe;
    --md-sys-color-primary-filled: #2563eb;
    --md-sys-color-primary-accent-end: #0284c7;
    --md-sys-color-tertiary: #38bdf8;
  }
  ha-card.mode-light.theme-teal, .confirm-host.mode-light.theme-teal {
    --md-sys-color-primary: #0f766e;
    --md-sys-color-primary-filled: #0f766e;
    --md-sys-color-primary-accent-end: #0284c7;
    --md-sys-color-tertiary: #0284c7;
  }
  ha-card.mode-dark.theme-teal, .confirm-host.mode-dark.theme-teal {
    --md-sys-color-primary: #2dd4bf;
    --md-sys-color-primary-filled: #0d9488;
    --md-sys-color-primary-accent-end: #0284c7;
    --md-sys-color-tertiary: #38bdf8;
  }
  ha-card.mode-light.theme-violet, .confirm-host.mode-light.theme-violet {
    --md-sys-color-primary: #6d28d9;
    --md-sys-color-primary-filled: #6d28d9;
    --md-sys-color-primary-accent-end: #4f46e5;
    --md-sys-color-tertiary: #4f46e5;
  }
  ha-card.mode-dark.theme-violet, .confirm-host.mode-dark.theme-violet {
    --md-sys-color-primary: #a78bfa;
    --md-sys-color-primary-filled: #7c3aed;
    --md-sys-color-primary-accent-end: #4f46e5;
    --md-sys-color-tertiary: #818cf8;
  }
  ha-card.mode-light.theme-amber, .confirm-host.mode-light.theme-amber {
    --md-sys-color-primary: #b45309;
    --md-sys-color-primary-filled: #b45309;
    --md-sys-color-primary-accent-end: #c2410c;
    --md-sys-color-tertiary: #d97706;
  }
  ha-card.mode-dark.theme-amber, .confirm-host.mode-dark.theme-amber {
    --md-sys-color-primary: #fbbf24;
    --md-sys-color-primary-filled: #d97706;
    --md-sys-color-primary-accent-end: #ea580c;
    --md-sys-color-tertiary: #fb923c;
  }
  ha-card.mode-light.theme-rose, .confirm-host.mode-light.theme-rose {
    --md-sys-color-primary: #be123c;
    --md-sys-color-primary-filled: #be123c;
    --md-sys-color-primary-accent-end: #9d174d;
    --md-sys-color-tertiary: #db2777;
  }
  ha-card.mode-dark.theme-rose, .confirm-host.mode-dark.theme-rose {
    --md-sys-color-primary: #fb7185;
    --md-sys-color-primary-filled: #e11d48;
    --md-sys-color-primary-accent-end: #be185d;
    --md-sys-color-tertiary: #f472b6;
  }
  ha-card.mode-light.theme-sage, .confirm-host.mode-light.theme-sage {
    --md-sys-color-primary: #15803d;
    --md-sys-color-primary-filled: #15803d;
    --md-sys-color-primary-accent-end: #0d9488;
    --md-sys-color-tertiary: #0d9488;
  }
  ha-card.mode-dark.theme-sage, .confirm-host.mode-dark.theme-sage {
    --md-sys-color-primary: #86efac;
    --md-sys-color-primary-filled: #16a34a;
    --md-sys-color-primary-accent-end: #0d9488;
    --md-sys-color-tertiary: #2dd4bf;
  }
  ha-card.mode-light.theme-monochrome, .confirm-host.mode-light.theme-monochrome {
    --md-sys-color-primary: #334155;
    --md-sys-color-primary-filled: #1e293b;
    --md-sys-color-primary-accent-end: #475569;
    --md-sys-color-tertiary: #64748b;
  }
  ha-card.mode-dark.theme-monochrome, .confirm-host.mode-dark.theme-monochrome {
    --md-sys-color-primary: #cbd5e1;
    --md-sys-color-primary-filled: #475569;
    --md-sys-color-primary-accent-end: #334155;
    --md-sys-color-tertiary: #94a3b8;
  }

  @keyframes egM3Pulse { 0%, 100% { transform: scale(1); opacity: 1; } 50% { transform: scale(1.22); opacity: 0.55; } }
  @keyframes egM3CookieSpin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
  @keyframes egM3Spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
  @keyframes egM3NavPillIn { from { transform: scaleX(0.45); opacity: 0.35; } to { transform: scaleX(1); opacity: 1; } }
  @keyframes egM3TabSpring { from { opacity: 0; transform: translateY(10px) scale(0.98); } to { opacity: 1; transform: translateY(0) scale(1); } }
  @keyframes egM3WaveSlide { from { transform: translateX(0); } to { transform: translateX(-20px); } }
  @keyframes egFlowDownComet { 0% { left: 100%; opacity: 0; } 12% { opacity: var(--flow-down-op, 0.92); } 88% { opacity: var(--flow-down-op, 0.92); } 100% { left: -46px; opacity: 0; } }
  @keyframes egFlowUpComet { 0% { left: -46px; opacity: 0; } 12% { opacity: var(--flow-up-op, 0.90); } 88% { opacity: var(--flow-up-op, 0.90); } 100% { left: 100%; opacity: 0; } }
  @keyframes egFlowDownDash { from { stroke-dashoffset: 0; } to { stroke-dashoffset: 40; } }
  @keyframes egFlowUpDash { from { stroke-dashoffset: 40; } to { stroke-dashoffset: 0; } }
  @keyframes egFlowDownChev { 0% { transform: translateX(170px); opacity: 0; } 14% { opacity: var(--flow-down-op, 0.95); } 86% { opacity: var(--flow-down-op, 0.95); } 100% { transform: translateX(-170px); opacity: 0; } }
  @keyframes egFlowUpChev { 0% { transform: translateX(-170px); opacity: 0; } 14% { opacity: var(--flow-up-op, 0.95); } 86% { opacity: var(--flow-up-op, 0.95); } 100% { transform: translateX(170px); opacity: 0; } }
  @keyframes egFlowSpecBar { 0%, 100% { transform: scaleY(calc(0.24 + var(--bar-min, 0.14) * var(--flow-amp, 0.7))); } 50% { transform: scaleY(calc(0.24 + var(--bar-max, 0.76) * var(--flow-amp, 0.7))); } }
  @keyframes egFlowDownBead { 0% { left: 104%; opacity: 0; } 15% { opacity: var(--flow-down-op, 0.95); } 85% { opacity: var(--flow-down-op, 0.95); } 100% { left: -8px; opacity: 0; } }
  @keyframes egFlowUpBead { 0% { left: -8px; opacity: 0; } 15% { opacity: var(--flow-up-op, 0.95); } 85% { opacity: var(--flow-up-op, 0.95); } 100% { left: 104%; opacity: 0; } }
  @keyframes egFlowDownWave { from { transform: translateX(0); } to { transform: translateX(-26px); } }
  @keyframes egFlowUpWave { from { transform: translateX(-26px); } to { transform: translateX(0); } }
  @keyframes egFlowLedPulse { 0%, 100% { opacity: 1; transform: scale(1); } 50% { opacity: 0.42; transform: scale(0.84); } }
  @keyframes egM3DotPing { 0%, 100% { transform: scale(0.92); opacity: 0.3; } 50% { transform: scale(1.55); opacity: 0.08; } }
  @keyframes egM3SpringIn { from { opacity: 0; transform: translateY(-6px) scale(0.96); } to { opacity: 1; transform: translateY(0) scale(1); } }
  @keyframes egM3RippleGrow { from { transform: scale(0); opacity: var(--md-ripple-pressed-opacity); } to { transform: scale(2.5); opacity: var(--md-ripple-pressed-opacity); } }

  ha-card {
    position: relative;
    overflow: hidden;
    overflow-anchor: none;
    container-type: inline-size;
    container-name: egcard;
    background: var(--md-sys-color-surface);
    color: var(--md-sys-color-on-surface);
    border-radius: var(--ha-card-border-radius, var(--md-sys-shape-corner-extra-large));
    padding: 15px;
    border: 1px solid var(--md-sys-color-outline-variant);
    box-shadow: 0 2px 12px -4px color-mix(in srgb, var(--md-sys-color-on-surface) 10%, transparent);
    box-sizing: border-box;
    font-variant-numeric: tabular-nums;
    font-family: "Roboto Flex", "Google Sans Flex", "Google Sans", var(--paper-font-body1_-_font-family, Roboto, "Segoe UI", "Liberation Sans", Arial, system-ui, sans-serif);
  }
  .compact { padding: 12px; }
  .hidden { display: none !important; }
  #tab-overview { display: flex; flex-direction: column; overflow-anchor: none; }
  .section { margin-top: 16px; position: relative; }
  .compact .section { margin-top: 12px; }
  .no-top-gap, ha-card.is-modular .section { margin-top: 0 !important; }
  .clickable-card {
    cursor: pointer; position: relative; overflow: hidden;
    transition:
      transform 280ms var(--md-sys-motion-spring-fast-spatial),
      border-color 180ms ease,
      background-color 180ms ease;
  }
  .clickable-card:hover { border-color: var(--md-sys-color-primary) !important; transform: translateY(-2px); }
  .clickable-card:active { transform: scale(0.985); }
  .section-title-right { display: inline-flex; align-items: center; gap: 6px; flex-shrink: 0; }
  .no-anim * { animation: none !important; transition: none !important; }
  @media (prefers-reduced-motion: reduce) { * { animation: none !important; transition: none !important; } }

  button:focus-visible, a:focus-visible, [data-action]:focus-visible {
    outline: 3px solid var(--md-focus-ring-color);
    outline-offset: 2px;
  }

  .ui-ico { width: 15px; height: 15px; flex-shrink: 0; display: inline-block; vertical-align: -2px; }

  .m3-ripple-el {
    position: absolute;
    border-radius: 50%;
    background: currentColor;
    pointer-events: none;
    animation: egM3RippleGrow 320ms var(--md-sys-motion-spring-default-effects) forwards;
    transition: opacity 260ms var(--md-sys-motion-spring-fast-effects);
  }
  .m3-ripple-el.releasing { opacity: 0 !important; }

  /* M3 Typography Roles */
  .section-title {
    font-size: 13.5px;
    font-weight: 700;
    letter-spacing: -0.015em;
    color: var(--md-sys-color-on-surface);
    margin-bottom: 10px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
  }
  .section-meta {
    font-size: 11px;
    font-weight: 700;
    padding: 4px 11px;
    border-radius: var(--md-sys-shape-corner-full);
    background: var(--md-sys-color-surface-container-high);
    color: var(--md-sys-color-on-surface-variant);
  }
  .section-meta.clickable {
    cursor: pointer;
    position: relative;
    overflow: hidden;
    transition: background-color 150ms ease, color 150ms ease, transform 250ms var(--md-sys-motion-spring-fast-spatial);
  }
  .section-meta.clickable:hover {
    background: var(--md-sys-color-primary-container);
    color: var(--md-sys-color-on-primary-container);
  }
  .section-meta.clickable:active { transform: scale(0.95); }

  .inline-toast {
    margin-top: 10px;
    padding: 9px 14px;
    border-radius: var(--md-sys-shape-corner-full);
    font-size: 12px;
    font-weight: 700;
    background: var(--md-sys-color-primary-container);
    color: var(--md-sys-color-on-primary-container);
    display: flex;
    align-items: center;
    gap: 7px;
    animation: egM3SpringIn 350ms var(--md-sys-motion-spring-fast-spatial);
  }

  /* ------------------------------------------------------------------
   * Editorial M3 Expressive Hero Surface
   * ------------------------------------------------------------------ */
  .hero-card {
    position: relative;
    border-radius: 24px;
    padding: 15px 16px;
    background: linear-gradient(
      135deg,
      color-mix(in srgb, var(--md-sys-color-primary) 15%, var(--md-sys-color-surface-container-low)) 0%,
      var(--md-sys-color-surface-container) 100%
    );
    border: 1px solid color-mix(in srgb, var(--md-sys-color-primary) 20%, var(--md-sys-color-outline-variant));
    color: var(--md-sys-color-on-surface);
    overflow: hidden;
  }
  ha-card.is-offline .hero-card {
    background: var(--md-sys-color-error-container);
    border-color: color-mix(in srgb, var(--md-sys-color-error) 35%, transparent);
    color: var(--md-sys-color-on-error-container);
  }
  .hero-top { display: flex; align-items: center; justify-content: space-between; gap: 10px; }
  .hero-meta { flex: 1; min-width: 0; }
  .hero-eyebrow { display: flex; align-items: center; gap: 8px; margin-bottom: 6px; }
  .pill {
    display: inline-flex; align-items: center; gap: 6px; padding: 4px 11px;
    border-radius: var(--md-sys-shape-corner-full); font-size: 11px; font-weight: 800;
    background: var(--md-sys-color-surface-container-lowest);
    color: var(--md-sys-color-on-success-container);
  }
  .pill.clickable { cursor: pointer; position: relative; overflow: hidden; border: none; font-family: inherit; transition: transform 250ms var(--md-sys-motion-spring-fast-spatial), filter 150ms ease; }
  .pill.clickable:hover { filter: brightness(1.06); }
  .pill.clickable:active { transform: scale(0.95); }
  .pill.offline { color: var(--md-sys-color-on-error-container); }
  .dot { width: 8px; height: 8px; border-radius: 50%; background: var(--md-sys-color-success); }
  .pill.offline .dot { background: var(--md-sys-color-error); }
  .pill.online .dot { animation: egM3Pulse 2.4s ease-in-out infinite; }

  .hdr-title {
    font-size: 20px; font-weight: 800; letter-spacing: -0.03em; line-height: 1.15;
    color: var(--md-sys-color-on-surface);
    white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
  }
  .hdr-sub { margin-top: 6px; display: flex; align-items: center; gap: 5px; flex-wrap: wrap; }
  .hdr-chip {
    display: inline-flex; align-items: center; gap: 4px;
    padding: 3px 9px; border-radius: var(--md-sys-shape-corner-small); font-size: 10.5px; font-weight: 700;
    background: var(--md-sys-color-surface-container-lowest);
    color: var(--md-sys-color-on-surface-variant);
    border: none;
    font-family: inherit;
    white-space: nowrap;
  }
  .hdr-chip .ui-ico { width: 12px; height: 12px; flex-shrink: 0; opacity: 0.85; }
  .hdr-chip.pill-shape { border-radius: var(--md-sys-shape-corner-full); }
  .hdr-chip.clickable { cursor: pointer; position: relative; overflow: hidden; transition: transform 250ms var(--md-sys-motion-spring-fast-spatial), background-color 180ms ease, color 180ms ease; }
  .hdr-chip.clickable:hover { background: var(--md-sys-color-primary-container); color: var(--md-sys-color-on-primary-container); }
  .hdr-chip.clickable:active { transform: scale(0.95); }

  .nas-badge { width: 54px; height: 54px; flex-shrink: 0; overflow: visible; }
  .nas-cookie-bg { transform-origin: 31px 31px; animation: egM3CookieSpin 30s linear infinite; }

  /* ------------------------------------------------------------------
   * Authentic M3 Navigation Bar (Icon Pill + Label Stack)
   * ------------------------------------------------------------------ */
  .tab-bar {
    display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 4px;
    margin-top: 14px; padding: 8px 6px;
    border-radius: 26px;
    background: var(--md-sys-color-surface-container);
  }
  .tab-btn {
    position: relative; overflow: hidden;
    border: none; background: transparent; color: var(--md-sys-color-on-surface-variant);
    padding: 4px 2px; border-radius: 16px; cursor: pointer; font-family: inherit;
    display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px;
    transition: transform 350ms var(--md-sys-motion-spring-fast-spatial);
  }
  .m3-nav-pill {
    width: 56px; height: 30px; border-radius: var(--md-sys-shape-corner-full);
    display: inline-flex; align-items: center; justify-content: center;
    color: var(--md-sys-color-on-surface-variant);
    transition:
      background-color 200ms var(--md-sys-motion-spring-default-effects),
      transform 350ms var(--md-sys-motion-spring-fast-spatial);
  }
  .tab-btn:hover .m3-nav-pill {
    background: color-mix(in srgb, var(--md-sys-color-on-surface) var(--md-ripple-hover-opacity), transparent);
  }
  .tab-btn:active .m3-nav-pill { transform: scale(0.92); }
  .tab-btn.active .m3-nav-pill {
    background: var(--md-sys-color-primary-container);
    color: var(--md-sys-color-on-primary-container);
    animation: egM3NavPillIn 350ms var(--md-sys-motion-spring-fast-spatial);
  }
  .m3-nav-lbl { font-size: 11.5px; font-weight: 700; line-height: 1.1; }
  .tab-btn.active .m3-nav-lbl { color: var(--md-sys-color-on-surface); font-weight: 800; }
  .tab-ico { width: 18px; height: 18px; flex-shrink: 0; }
  .tab-panel.tab-enter { animation: egM3TabSpring 480ms var(--md-sys-motion-spring-default-spatial); }

  /* ------------------------------------------------------------------
   * Asymmetric M3 Expressive Compute Bento Grid
   * ------------------------------------------------------------------ */
  .bento-compute {
    display: grid; grid-template-columns: minmax(120px, 0.84fr) minmax(0, 1.16fr); gap: 9px;
  }
  .bento-hero-cpu {
    border-radius: 24px; padding: 12px 10px;
    background: var(--md-sys-color-surface-container-low);
    border: 1px solid var(--md-sys-color-outline-variant);
    display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px;
    position: relative; min-width: 0; overflow: hidden;
  }
  .wavy-ring-wrap { position: relative; width: 108px; height: 108px; display: flex; align-items: center; justify-content: center; }
  .wavy-ring-svg { width: 108px; height: 108px; display: block; }
  .wavy-ring-center { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; pointer-events: none; }
  .wavy-ring-val { font-size: 24px; font-weight: 800; letter-spacing: -0.03em; line-height: 1; color: var(--md-sys-color-on-surface); }
  .wavy-ring-lbl { font-size: 11px; font-weight: 700; color: var(--md-sys-color-on-surface-variant); margin-top: 3px; }
  .cpu-core-pill {
    padding: 3px 8px; border-radius: var(--md-sys-shape-corner-full);
    background: var(--md-sys-color-primary-container); color: var(--md-sys-color-on-primary-container);
    font-size: 10px; font-weight: 700; white-space: nowrap;
    max-width: 100%; overflow: hidden; text-overflow: ellipsis;
  }

  .bento-stack { display: flex; flex-direction: column; gap: 9px; min-width: 0; }
  .bento-metric-card {
    flex: 1; border-radius: 22px; padding: 11px 13px;
    display: flex; flex-direction: column; justify-content: space-between; gap: 7px;
    min-width: 0; overflow: hidden;
  }
  .bento-metric-card.mem,
  .bento-metric-card.st {
    background: var(--md-sys-color-surface-container);
    color: var(--md-sys-color-on-surface-variant);
    border: 1px solid var(--md-sys-color-outline-variant);
  }
  .bento-metric-card.warn { background: var(--md-sys-color-warning-container); color: var(--md-sys-color-on-warning-container); }
  .bento-metric-card.bad { background: var(--md-sys-color-error-container); color: var(--md-sys-color-on-error-container); }
  .bento-metric-head { display: flex; align-items: baseline; justify-content: space-between; gap: 6px; min-width: 0; }
  .bento-metric-info { min-width: 0; flex: 1; }
  .bento-metric-title {
    font-size: 12px; font-weight: 800; line-height: 1.2; color: var(--md-sys-color-on-surface);
    white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
  }
  .bento-metric-sub { font-size: 10.5px; font-weight: 600; opacity: 0.88; margin-top: 2px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .bento-metric-pct { font-size: 19px; font-weight: 800; letter-spacing: -0.03em; line-height: 1; color: var(--md-sys-color-on-surface); flex-shrink: 0; white-space: nowrap; }
  .bento-metric-cap { font-size: 11px; font-weight: 700; color: var(--md-sys-color-on-surface-variant); margin-left: 1px; }

  .hw-chips { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 9px; }
  .hw-chip {
    display: inline-flex; align-items: center; gap: 4px; padding: 4px 10px;
    border-radius: var(--md-sys-shape-corner-full);
    background: var(--md-sys-color-surface-container);
    color: var(--md-sys-color-on-surface);
    border: none;
    font-family: inherit;
    font-size: 10.5px; font-weight: 700; white-space: nowrap;
  }
  .hw-chip.clickable { cursor: pointer; position: relative; overflow: hidden; }
  .hw-chip.clickable:hover { background: var(--md-sys-color-primary-container); color: var(--md-sys-color-on-primary-container); }

  /* ------------------------------------------------------------------
   * M3 Progress Bars (Wavy + Flat Gapped with Stop Indicator Dot)
   * ------------------------------------------------------------------ */
  .m3-wavy-bar {
    display: flex; align-items: center; gap: 5px; width: 100%; height: 14px;
    color: var(--md-sys-color-primary);
  }
  .m3-wavy-bar.tone-primary { color: var(--md-sys-color-primary); }
  .m3-wavy-bar.tone-secondary { color: var(--md-sys-color-secondary); }
  .m3-wavy-bar.tone-tertiary { color: var(--md-sys-color-tertiary); }
  .m3-wavy-bar.tone-warn { color: var(--md-sys-color-warning); }
  .m3-wavy-bar.tone-bad { color: var(--md-sys-color-error); }
  .m3-wave-clip {
    display: block;
    position: relative; height: 14px; overflow: hidden; border-radius: 7px; flex: 0 0 auto;
    transition: width 500ms var(--md-sys-motion-spring-default-spatial);
  }
  .m3-wave-svg {
    display: block; width: 540px; max-width: none; height: 14px;
    animation: egM3WaveSlide 1.4s linear infinite;
  }
  .m3-flat-fill {
    margin-top: 4px; width: 100%; height: 6px; border-radius: var(--md-sys-shape-corner-full); background: currentColor;
  }
  .m3-track-rest {
    position: relative; flex: 1; min-width: 8px; height: 6px;
    border-radius: var(--md-sys-shape-corner-full);
    background: color-mix(in srgb, currentColor 22%, transparent);
    display: flex; align-items: center; justify-content: flex-end; padding-right: 1px;
  }
  .m3-stop-dot {
    width: 4px; height: 4px; border-radius: 50%; background: currentColor; flex-shrink: 0;
  }

  /* ------------------------------------------------------------------
   * Unified M3 Network Telemetry Bento & 6-Style Flow Bridge
   * ------------------------------------------------------------------ */
  .net-shell {
    border-radius: 24px; padding: 12px;
    background: var(--md-sys-color-surface-container-low);
    border: 1px solid var(--md-sys-color-outline-variant);
  }
  .flow-bridge {
    display: flex; align-items: center; gap: 10px; margin-bottom: 10px; padding: 6px 10px;
    border-radius: var(--md-sys-shape-corner-full);
    background: var(--md-sys-color-surface-container);
    border: 1px solid var(--md-sys-color-outline-variant);
    min-height: 36px; box-sizing: border-box;
  }
  .flow-bridge.bridge-static * { animation: none !important; }
  .bridge-pill {
    display: inline-flex; align-items: center; gap: 5px;
    padding: 3px 10px; border-radius: var(--md-sys-shape-corner-full);
    background: var(--md-sys-color-primary-container); color: var(--md-sys-color-on-primary-container);
    font-size: 10.5px; font-weight: 800; flex-shrink: 0; white-space: nowrap;
  }
  .bridge-pill.alt {
    background: var(--md-sys-color-surface-container-highest);
    color: var(--md-sys-color-on-surface);
  }
  .bridge-ico { width: 12px; height: 12px; vertical-align: 0; }
  .bridge-track { position: relative; flex: 1; height: 22px; min-width: 50px; overflow: hidden; display: flex; align-items: center; }
  .fade-mask {
    -webkit-mask-image: linear-gradient(90deg, transparent 0%, #000 10%, #000 90%, transparent 100%);
    mask-image: linear-gradient(90deg, transparent 0%, #000 10%, #000 90%, transparent 100%);
  }

  /* Opsi 1: Fiber-Optic Packet Stream */
  .fiber-lanes {
    width: 100%; height: 18px;
    display: flex; flex-direction: column; justify-content: space-between; padding: 3px 0;
  }
  .fiber-rail {
    position: relative; width: 100%; height: 2px; border-radius: var(--md-sys-shape-corner-full);
    background: color-mix(in srgb, var(--md-sys-color-on-surface) 14%, transparent);
  }
  .fiber-comet {
    position: absolute; top: 50%; transform: translateY(-50%);
    height: 4px; border-radius: var(--md-sys-shape-corner-full);
    display: flex; align-items: center;
  }
  .fiber-comet.down {
    width: 44px; left: 14%; justify-content: flex-start;
    background: linear-gradient(270deg, transparent 0%, var(--md-sys-color-primary) 100%);
    animation: egFlowDownComet var(--flow-down-base, 2.2s) linear infinite;
  }
  .fiber-comet.down.lag { left: 58%; animation-delay: calc(var(--flow-down-base, 2.2s) * -0.5); }
  .fiber-comet.up {
    width: 40px; left: 32%; justify-content: flex-end;
    background: linear-gradient(90deg, transparent 0%, var(--md-sys-color-tertiary) 100%);
    animation: egFlowUpComet var(--flow-up-base, 2.2s) linear infinite;
  }
  .fiber-comet.up.lag { left: 74%; animation-delay: calc(var(--flow-up-base, 2.2s) * -0.5); }
  .comet-head { width: 6px; height: 6px; border-radius: 50%; flex-shrink: 0; }
  .fiber-comet.down .comet-head { background: var(--md-sys-color-primary); box-shadow: 0 0 6px var(--md-sys-color-primary); }
  .fiber-comet.up .comet-head { background: var(--md-sys-color-tertiary); box-shadow: 0 0 6px var(--md-sys-color-tertiary); }
  .flow-bridge.is-down-idle .fiber-comet.down { opacity: 0.34; }
  .flow-bridge.is-up-idle .fiber-comet.up { opacity: 0.34; }

  /* Opsi 2: Ethernet Chevron Link */
  .bridge-led {
    width: 6px; height: 6px; border-radius: 50%; flex-shrink: 0;
    background: var(--md-sys-color-success);
    box-shadow: 0 0 5px var(--md-sys-color-success);
    animation: egFlowLedPulse var(--flow-spec-base, 1.4s) ease-in-out infinite;
  }
  .flow-bridge.is-down-idle .bridge-led.down,
  .flow-bridge.is-up-idle .bridge-led.up {
    animation: none; opacity: 0.42; box-shadow: none;
  }
  .eth-svg { width: 100%; height: 22px; display: block; }
  .eth-dash.down { animation: egFlowDownDash var(--flow-down-base, 2.2s) linear infinite; }
  .eth-dash.up { animation: egFlowUpDash var(--flow-up-base, 2.2s) linear infinite; }
  .eth-chev.down { transform: translateX(-80px); animation: egFlowDownChev var(--flow-down-base, 2.2s) linear infinite; }
  .eth-chev.down.lag { transform: translateX(65px); animation-delay: calc(var(--flow-down-base, 2.2s) * -0.5); }
  .eth-chev.up { transform: translateX(-65px); animation: egFlowUpChev var(--flow-up-base, 2.2s) linear infinite; }
  .eth-chev.up.lag { transform: translateX(80px); animation-delay: calc(var(--flow-up-base, 2.2s) * -0.5); }

  /* Opsi 3: M3 Spectrum / Pulse Bars */
  .sp-wrap {
    width: 100%; height: 22px; padding: 0 4px; box-sizing: border-box;
    display: flex; align-items: center; justify-content: space-between; gap: 3px;
  }
  .sp-bar {
    flex: 1; max-width: 6px; height: 20px; border-radius: var(--md-sys-shape-corner-full);
    transform-origin: center; transform: scaleY(var(--bar-rest, 0.5));
    animation: egFlowSpecBar var(--flow-spec-base, 1.8s) ease-in-out var(--bar-delay, 0s) infinite;
  }
  .sp-bar.down { background: var(--md-sys-color-primary); }
  .sp-bar.up { background: var(--md-sys-color-tertiary); }

  /* Opsi 4: Clean Rail + Live Pill */
  .mid-track { position: relative; flex: 1; height: 22px; display: flex; align-items: center; min-width: 50px; overflow: hidden; }
  .mid-side { position: relative; flex: 1; height: 16px; display: flex; flex-direction: column; justify-content: space-between; padding: 3px 0; min-width: 20px; }
  .mid-pill {
    padding: 2px 9px; border-radius: var(--md-sys-shape-corner-full);
    background: var(--md-sys-color-surface-container-lowest);
    border: 1px solid var(--md-sys-color-outline-variant);
    color: var(--md-sys-color-on-surface-variant);
    font-size: 10px; font-weight: 800; display: inline-flex; align-items: center; gap: 4px;
    white-space: nowrap; flex-shrink: 0; margin: 0 4px; z-index: 2;
  }
  .mid-accent { color: var(--md-sys-color-primary); }
  .rail-bead {
    position: absolute; top: 50%; transform: translateY(-50%);
    width: 7px; height: 7px; border-radius: 50%;
  }
  .rail-bead.down {
    left: 28%; background: var(--md-sys-color-primary); box-shadow: 0 0 6px var(--md-sys-color-primary);
    animation: egFlowDownBead var(--flow-down-base, 2.2s) linear infinite;
  }
  .rail-bead.down.lag { left: 58%; animation-delay: calc(var(--flow-down-base, 2.2s) * -0.5); }
  .rail-bead.up {
    left: 64%; background: var(--md-sys-color-tertiary); box-shadow: 0 0 6px var(--md-sys-color-tertiary);
    animation: egFlowUpBead var(--flow-up-base, 2.2s) linear infinite;
  }
  .rail-bead.up.lag { left: 30%; animation-delay: calc(var(--flow-up-base, 2.2s) * -0.5); }

  /* Opsi 5: Wavy M3 Refined */
  .bridge-line { width: 540px; max-width: none; height: 20px; flex-shrink: 0; }
  .bridge-wave { animation: egFlowDownWave var(--flow-down-base, 2.2s) linear infinite; }
  .bridge-wave-rev { animation: egFlowUpWave var(--flow-up-base, 2.2s) linear infinite; }
  .wavy-cap {
    position: absolute; transform: translate(-50%, -50%);
    width: 22px; height: 4px; border-radius: var(--md-sys-shape-corner-full);
  }
  .wavy-cap.down {
    top: 7px; left: 24%; background: var(--md-sys-color-primary); opacity: 0.9;
    animation: egFlowDownBead var(--flow-down-base, 2.2s) linear infinite;
  }
  .wavy-cap.up {
    top: 15px; left: 68%; background: var(--md-sys-color-tertiary); opacity: 0.9;
    animation: egFlowUpBead var(--flow-up-base, 2.2s) linear infinite;
  }
  .spark-dot-halo { transform-box: fill-box; transform-origin: center; animation: egM3DotPing 2s ease-in-out infinite; }

  .traffic-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }
  .flow-card {
    border-radius: 18px; padding: 11px 12px; display: flex; flex-direction: column; gap: 4px; overflow: hidden; min-width: 0;
  }
  .flow-card.down,
  .flow-card.up {
    background: var(--md-sys-color-surface-container);
    border: 1px solid var(--md-sys-color-outline-variant);
  }
  .flow-card.down .flow-lbl .ui-ico { width: 13px; height: 13px; color: var(--md-sys-color-primary); }
  .flow-card.up .flow-lbl .ui-ico { width: 13px; height: 13px; color: var(--md-sys-color-tertiary); }
  .flow-head { display: flex; align-items: center; justify-content: space-between; gap: 4px; min-width: 0; }
  .flow-lbl { font-size: 10.5px; font-weight: 700; color: var(--md-sys-color-on-surface-variant); display: inline-flex; align-items: center; gap: 3px; flex-shrink: 0; }
  .flow-peak { font-size: 9.5px; font-weight: 700; color: var(--md-sys-color-on-surface-variant); opacity: 0.88; white-space: nowrap; flex-shrink: 0; }
  .flow-val { font-size: 20px; font-weight: 800; line-height: 1.1; letter-spacing: -0.025em; color: var(--md-sys-color-on-surface); }
  .flow-unit { font-size: 10.5px; font-weight: 700; color: var(--md-sys-color-on-surface-variant); margin-left: 3px; }
  .spark { width: 100%; height: 38px; display: block; margin-top: 2px; }

  /* ------------------------------------------------------------------
   * M3 Compact 1-Row 5-Port RJ45 Switch Panel + Inspector
   * ------------------------------------------------------------------ */
  .faceplate-shell {
    border-radius: 20px; background: var(--md-sys-color-surface-container); padding: 7px;
  }
  .faceplate-badge {
    padding: 3px 10px; border-radius: var(--md-sys-shape-corner-full); font-size: 10px; font-weight: 800;
    background: var(--md-sys-color-success-container); color: var(--md-sys-color-on-success-container);
  }
  .faceplate-badge.warn { background: var(--md-sys-color-warning-container); color: var(--md-sys-color-on-warning-container); }
  .faceplate {
    display: grid; grid-template-columns: repeat(var(--port-count, 5), minmax(0, 1fr)); gap: 5px;
  }
  .faceplate.scroll { grid-auto-flow: column; grid-auto-columns: minmax(76px, 1fr); overflow-x: auto; padding-bottom: 4px; }
  .port-tile {
    position: relative; overflow: hidden;
    display: flex; flex-direction: column; align-items: center; gap: 3px; padding: 6px 2px;
    border-radius: 14px; cursor: pointer;
    background: var(--md-sys-color-surface-container-lowest);
    border: 1.5px solid transparent; min-width: 0; text-align: center;
    transition:
      border-radius 350ms var(--md-sys-motion-spring-fast-spatial),
      transform 350ms var(--md-sys-motion-spring-fast-spatial),
      background-color 200ms var(--md-sys-motion-spring-default-effects),
      border-color 150ms var(--md-sys-motion-spring-fast-effects);
  }
  .port-tile:hover { transform: translateY(-2px); border-color: var(--md-sys-color-outline); }
  .port-tile:active { transform: scale(0.95); border-radius: 10px; }
  .port-tile.selected {
    border-radius: 20px;
    background: var(--md-sys-color-primary-container);
    border-color: var(--md-sys-color-primary);
  }
  .port-tile .m3-shape-badge { width: 28px; height: 28px; }
  .port-tile .m3-shape-fg .ui-ico { width: 13px; height: 13px; }
  .port-top {
    display: flex; align-items: center; justify-content: center; gap: 3px;
    font-size: 9px; font-weight: 800; letter-spacing: -0.02em; max-width: 100%; color: var(--md-sys-color-on-surface);
  }
  .port-label { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .port-led { width: 5px; height: 5px; border-radius: 50%; flex-shrink: 0; }
  .port-led.blink { animation: egM3Pulse 2.2s ease-in-out infinite; }
  .port-speed-row { display: inline-flex; align-items: center; gap: 3px; line-height: 1.05; }
  .port-speed { font-size: 11px; font-weight: 800; color: var(--md-sys-color-on-surface); }
  .port-wan-code {
    display: inline-flex; align-items: center; justify-content: center;
    padding: 0 4px; border-radius: var(--md-sys-shape-corner-full);
    background: var(--md-sys-color-success-container); color: var(--md-sys-color-on-success-container);
    font-size: 8.5px; font-weight: 800;
  }
  .port-role {
    font-size: 8.5px; font-weight: 600; color: var(--md-sys-color-on-surface-variant);
    max-width: 100%; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; line-height: 1.1;
  }

  .port-inspector {
    margin-top: 10px; padding: 14px 15px; border-radius: 24px;
    background: var(--md-sys-color-surface-container);
    border: 1px solid color-mix(in srgb, var(--md-sys-color-primary) 26%, var(--md-sys-color-outline-variant));
    display: flex; flex-direction: column; gap: 10px;
    animation: egM3SpringIn 400ms var(--md-sys-motion-spring-default-spatial);
  }
  .port-insp-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap; }
  .port-insp-title { display: flex; align-items: center; gap: 7px; font-size: 14px; font-weight: 800; color: var(--md-sys-color-on-surface); }
  .port-insp-actions { display: flex; align-items: center; gap: 6px; }
  .port-insp-specs { display: flex; flex-wrap: wrap; gap: 6px; }
  .port-insp-vlans { display: flex; flex-direction: column; gap: 6px; }
  .port-insp-vhead {
    display: flex; align-items: center; justify-content: space-between;
    font-size: 11px; font-weight: 700; color: var(--md-sys-color-on-surface-variant);
  }
  .port-vlan-list { display: flex; flex-wrap: wrap; gap: 6px; }
  .port-vlan-chip {
    position: relative; overflow: hidden; cursor: pointer; font-family: inherit;
    display: inline-flex; align-items: center; gap: 6px; padding: 6px 11px;
    border-radius: var(--md-sys-shape-corner-full);
    background: var(--md-sys-color-surface-container-highest);
    color: var(--md-sys-color-on-surface);
    border: 1px solid var(--md-sys-color-outline-variant);
    font-size: 11px; font-weight: 700;
    transition: transform 280ms var(--md-sys-motion-spring-fast-spatial), background-color 160ms ease;
  }
  .port-vlan-chip:hover { background: var(--md-sys-color-primary-container); color: var(--md-sys-color-on-primary-container); }
  .port-vlan-chip:active { transform: scale(0.95); }
  .port-vlan-cnt {
    padding: 1px 6px; border-radius: var(--md-sys-shape-corner-full);
    background: var(--md-sys-color-primary-container); color: var(--md-sys-color-on-primary-container);
    font-size: 10px; font-weight: 800;
  }

  /* M3 Expressive Shape Badge Helper */
  .m3-shape-badge {
    position: relative; width: 40px; height: 40px; flex-shrink: 0;
    display: inline-flex; align-items: center; justify-content: center;
  }
  .m3-shape-badge.primary { color: var(--md-sys-color-primary-container); }
  .m3-shape-badge.secondary { color: var(--md-sys-color-secondary-container); }
  .m3-shape-badge.tertiary { color: var(--md-sys-color-tertiary-container); }
  .m3-shape-badge.ok { color: var(--md-sys-color-success-container); }
  .m3-shape-badge.warn { color: var(--md-sys-color-warning-container); }
  .m3-shape-badge.bad { color: var(--md-sys-color-error-container); }
  .m3-shape-badge.neutral { color: var(--md-sys-color-surface-container-highest); }
  .m3-shape-bg { position: absolute; inset: 0; width: 100%; height: 100%; }
  .m3-shape-fg { position: relative; z-index: 1; font-size: 12px; font-weight: 800; display: inline-flex; align-items: center; justify-content: center; color: var(--md-sys-color-on-surface); }
  .m3-shape-fg .ui-ico { width: 17px; height: 17px; vertical-align: 0; }
  .m3-shape-badge.primary .m3-shape-fg { color: var(--md-sys-color-on-primary-container); }
  .m3-shape-badge.secondary .m3-shape-fg { color: var(--md-sys-color-on-secondary-container); }
  .m3-shape-badge.tertiary .m3-shape-fg { color: var(--md-sys-color-on-tertiary-container); }
  .m3-shape-badge.ok .m3-shape-fg { color: var(--md-sys-color-on-success-container); }
  .m3-shape-badge.warn .m3-shape-fg { color: var(--md-sys-color-on-warning-container); }
  .m3-shape-badge.bad .m3-shape-fg { color: var(--md-sys-color-on-error-container); }

  /* VLAN Segmented Bento Cards */
  .vlan-card-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 9px; }
  .vlan-card {
    position: relative; overflow: hidden; text-align: left; font-family: inherit;
    border-radius: 22px; padding: 12px 13px; cursor: pointer;
    background: var(--md-sys-color-surface-container);
    color: var(--md-sys-color-on-surface);
    border: 1px solid var(--md-sys-color-outline-variant);
    display: flex; flex-direction: column; gap: 8px;
    transition:
      transform 350ms var(--md-sys-motion-spring-fast-spatial),
      border-radius 350ms var(--md-sys-motion-spring-fast-spatial),
      background-color 200ms var(--md-sys-motion-spring-fast-effects),
      border-color 200ms var(--md-sys-motion-spring-fast-effects);
  }
  .vlan-card:hover {
    transform: translateY(-2px); border-radius: 26px;
    background: var(--md-sys-color-primary-container);
    border-color: color-mix(in srgb, var(--md-sys-color-primary) 38%, transparent);
  }
  .vlan-card:active { transform: scale(0.96); border-radius: 14px; }
  .vlan-card-top { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
  .vlan-card-name { display: inline-flex; align-items: center; gap: 9px; font-size: 13px; font-weight: 800; min-width: 0; }
  .vlan-card-cnt {
    padding: 3px 9px; border-radius: var(--md-sys-shape-corner-full);
    background: var(--md-sys-color-surface-container-highest);
    color: var(--md-sys-color-on-surface);
    font-size: 11px; font-weight: 800; flex-shrink: 0;
  }
  .vlan-card-meta { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; font-size: 11px; font-weight: 600; color: var(--md-sys-color-on-surface-variant); }

  /* Quick Stat Bento Tiles */
  .stat-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 9px; }
  .stat-tile {
    position: relative; overflow: hidden;
    border-radius: 22px; padding: 12px 8px; text-align: center; cursor: pointer;
    background: var(--md-sys-color-surface-container);
    color: var(--md-sys-color-on-surface-variant);
    border: 1px solid var(--md-sys-color-outline-variant);
    transition:
      transform 350ms var(--md-sys-motion-spring-fast-spatial),
      border-radius 350ms var(--md-sys-motion-spring-fast-spatial),
      background-color 200ms var(--md-sys-motion-spring-fast-effects),
      border-color 200ms var(--md-sys-motion-spring-fast-effects);
  }
  .stat-tile:hover {
    transform: translateY(-3px); border-radius: 28px;
    background: var(--md-sys-color-primary-container);
    color: var(--md-sys-color-on-primary-container);
    border-color: color-mix(in srgb, var(--md-sys-color-primary) 40%, transparent);
  }
  .stat-tile.has-update {
    background: var(--md-sys-color-warning-container);
    color: var(--md-sys-color-on-warning-container);
    border-color: color-mix(in srgb, var(--md-sys-color-warning) 30%, transparent);
  }
  .stat-tile:active { transform: scale(0.94); border-radius: 14px; }
  .stat-num { font-size: 21px; font-weight: 800; line-height: 1.15; letter-spacing: -0.025em; color: var(--md-sys-color-on-surface); }
  .stat-lbl { font-size: 10.5px; font-weight: 700; opacity: 0.92; margin-top: 3px; }

  /* ------------------------------------------------------------------
   * M3 Expressive Segmented Lists & Connected Filter Chips (Clients/Controls/Network)
   * ------------------------------------------------------------------ */
  .m3-seg-list { display: flex; flex-direction: column; gap: 3px; }
  .m3-seg-item {
    background: var(--md-sys-color-surface-container);
    padding: 10px 14px;
    border-radius: 6px;
    transition:
      border-radius 350ms var(--md-sys-motion-spring-fast-spatial),
      background-color 200ms var(--md-sys-motion-spring-default-effects),
      margin 350ms var(--md-sys-motion-spring-fast-spatial);
  }
  .m3-seg-item:first-child { border-top-left-radius: 24px; border-top-right-radius: 24px; }
  .m3-seg-item:last-child { border-bottom-left-radius: 24px; border-bottom-right-radius: 24px; }
  .m3-seg-item:only-child { border-radius: 24px; }
  .m3-seg-item.is-expanded {
    border-radius: 24px;
    margin: 5px 0;
    background: var(--md-sys-color-surface-container-high);
  }
  .m3-seg-item.blocked {
    background: var(--md-sys-color-error-container);
    color: var(--md-sys-color-on-error-container);
  }
  .m3-seg-item.dev-row {
    position: relative; overflow: hidden; cursor: pointer;
  }
  .m3-seg-item.dev-row:hover {
    background: var(--md-sys-color-surface-container-high);
  }
  .m3-seg-item.dev-row .row-title {
    flex-wrap: wrap; white-space: normal; row-gap: 4px;
  }

  /* Managed Access Point & Mini Topology Strip */
  .topo-mini {
    display: flex; flex-direction: column; gap: 6px; margin-bottom: 10px;
  }
  .topo-edge {
    display: flex; align-items: center; justify-content: space-between; gap: 6px; flex-wrap: wrap;
    padding: 8px 10px; border-radius: 18px;
    background: var(--md-sys-color-surface-container);
    border: 1px solid var(--md-sys-color-outline-variant);
  }
  .topo-node {
    display: inline-flex; align-items: center; gap: 4px;
    padding: 3px 8px; border-radius: var(--md-sys-shape-corner-full);
    background: var(--md-sys-color-surface-container-highest);
    color: var(--md-sys-color-on-surface);
    font-size: 10.5px; font-weight: 800; max-width: 100%;
  }
  .topo-node.ap {
    background: var(--md-sys-color-primary-container);
    color: var(--md-sys-color-on-primary-container);
  }
  .topo-node.off {
    background: var(--md-sys-color-error-container);
    color: var(--md-sys-color-on-error-container);
  }
  .topo-link {
    flex: 1 1 64px; min-width: 54px;
    display: flex; align-items: center; gap: 4px; justify-content: center;
  }
  .topo-wire {
    flex: 1; height: 2px; border-radius: 999px;
    background: linear-gradient(90deg, var(--md-sys-color-primary), color-mix(in srgb, var(--md-sys-color-primary) 45%, var(--md-sys-color-tertiary)));
  }
  .topo-link-lbl {
    padding: 2px 7px; border-radius: var(--md-sys-shape-corner-full);
    background: var(--md-sys-color-surface-container-lowest);
    border: 1px solid var(--md-sys-color-outline-variant);
    color: var(--md-sys-color-on-surface-variant);
    font-size: 9.5px; font-weight: 700; white-space: nowrap;
  }
  .ap-model-chip {
    padding: 2px 7px; border-radius: var(--md-sys-shape-corner-full);
    background: var(--md-sys-color-surface-container-highest);
    color: var(--md-sys-color-on-surface-variant);
    font-size: 10px; font-weight: 700; flex-shrink: 0;
  }
  .ap-clients-pill {
    display: inline-flex; align-items: center; gap: 4px;
    padding: 4px 10px; border-radius: var(--md-sys-shape-corner-full);
    background: var(--md-sys-color-tertiary-container);
    color: var(--md-sys-color-on-tertiary-container);
    font-size: 11px; font-weight: 800; flex-shrink: 0; white-space: nowrap;
  }
  .dev-meta-grid {
    display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 6px 10px;
  }
  .dev-meta-item {
    display: flex; flex-direction: column; gap: 1px;
    padding: 6px 9px; border-radius: 12px;
    background: var(--md-sys-color-surface-container);
  }
  .dev-meta-k {
    font-size: 10px; font-weight: 700; color: var(--md-sys-color-on-surface-variant);
  }
  .dev-meta-v {
    font-size: 11.5px; font-weight: 800; color: var(--md-sys-color-on-surface);
    word-break: break-word;
  }

  .toolbar { display: flex; flex-direction: column; gap: 9px; margin-bottom: 12px; }
  .search-wrap {
    width: 100%; box-sizing: border-box;
    display: flex; align-items: center; gap: 9px;
    padding: 0 8px 0 16px; height: 44px;
    border-radius: var(--md-sys-shape-corner-full);
    background: var(--md-sys-color-surface-container-high);
    color: var(--md-sys-color-on-surface-variant);
    border: 1.5px solid transparent;
    transition: border-color 150ms var(--md-sys-motion-spring-fast-effects);
  }
  .search-wrap:focus-within { border-color: var(--md-sys-color-primary); background: var(--md-sys-color-surface-container-highest); }
  .search-input {
    width: 100%; border: none; background: transparent; color: var(--md-sys-color-on-surface);
    padding: 8px 0; font-size: 13px; font-weight: 500; outline: none; font-family: inherit;
  }

  .filter-pills { display: flex; gap: 4px; flex-wrap: wrap; }
  .filter-pill {
    position: relative; overflow: hidden; font-family: inherit;
    padding: 7px 14px; border: none; border-radius: 8px;
    background: var(--md-sys-color-surface-container-high);
    color: var(--md-sys-color-on-surface-variant);
    font-size: 12px; font-weight: 700; cursor: pointer;
    display: inline-flex; align-items: center; gap: 5px;
    transition:
      border-radius 350ms var(--md-sys-motion-spring-fast-spatial),
      transform 350ms var(--md-sys-motion-spring-fast-spatial),
      background-color 150ms var(--md-sys-motion-spring-fast-effects),
      color 150ms var(--md-sys-motion-spring-fast-effects);
  }
  .filter-pill:first-child { border-top-left-radius: var(--md-sys-shape-corner-full); border-bottom-left-radius: var(--md-sys-shape-corner-full); }
  .filter-pill:last-child { border-top-right-radius: var(--md-sys-shape-corner-full); border-bottom-right-radius: var(--md-sys-shape-corner-full); }
  .filter-pill:only-child { border-radius: var(--md-sys-shape-corner-full); }
  .filter-pill:active { transform: scale(0.94); }
  .filter-pill.active {
    border-radius: var(--md-sys-shape-corner-full);
    background: var(--md-sys-color-primary-filled);
    color: var(--md-sys-color-on-primary);
    padding-left: 13px; padding-right: 15px;
  }

  .client-list { max-height: 460px; overflow-y: auto; }
  .row-top { display: flex; align-items: center; justify-content: space-between; gap: 10px; }
  .row-left { display: flex; align-items: center; gap: 11px; min-width: 0; flex: 1; cursor: pointer; }
  .row-meta { min-width: 0; flex: 1; }
  .row-title { font-size: 13.5px; font-weight: 800; display: flex; align-items: center; gap: 6px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; color: var(--md-sys-color-on-surface); }
  .row-sub { font-size: 11px; color: var(--md-sys-color-on-surface-variant); margin-top: 3px; display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
  .row-actions { display: flex; align-items: center; gap: 8px; flex-shrink: 0; }
  .rate-stack { font-size: 10.5px; font-weight: 700; color: var(--md-sys-color-on-surface-variant); text-align: right; line-height: 1.35; }
  .rate-line { display: flex; align-items: center; justify-content: flex-end; gap: 3px; }
  .row-detail {
    margin-top: 10px; padding-top: 10px; border-top: 1px solid var(--md-sys-color-outline-variant);
    font-size: 11px; color: var(--md-sys-color-on-surface-variant);
    display: flex; flex-direction: column; gap: 8px;
    animation: egM3SpringIn 360ms var(--md-sys-motion-spring-default-spatial);
  }
  .row-detail-actions { display: flex; flex-wrap: wrap; gap: 6px; }
  .bw-mini { height: 4px; width: 100%; border-radius: 999px; background: color-mix(in srgb, var(--md-sys-color-on-surface) 10%, transparent); margin-top: 5px; overflow: hidden; }
  .bw-mini-fill { height: 100%; border-radius: 999px; background: var(--md-sys-color-primary); }

  .mini-btn {
    position: relative; overflow: hidden; font-family: inherit;
    padding: 6px 12px; border-radius: var(--md-filled-tonal-button-container-shape); border: none;
    background: var(--md-sys-color-surface-container-highest);
    color: var(--md-sys-color-on-surface);
    font-size: 11px; font-weight: 700; cursor: pointer; text-decoration: none;
    display: inline-flex; align-items: center; gap: 5px; flex-shrink: 0;
    transition:
      border-radius 350ms var(--md-sys-motion-spring-fast-spatial),
      transform 350ms var(--md-sys-motion-spring-fast-spatial),
      background-color 150ms var(--md-sys-motion-spring-fast-effects);
  }
  .mini-btn.icon-only { padding: 7px; border-radius: 50%; }
  .mini-btn:hover { background: var(--md-sys-color-primary-container); color: var(--md-sys-color-on-primary-container); }
  .mini-btn:active { border-radius: 10px; transform: scale(0.93); }
  .mini-btn.tonal { background: var(--md-sys-color-primary-container); color: var(--md-sys-color-on-primary-container); }
  .mini-btn.danger { background: var(--md-sys-color-error-container); color: var(--md-sys-color-on-error-container); }
  .mini-btn.ok { background: var(--md-sys-color-success-container); color: var(--md-sys-color-on-success-container); }

  /* Authentic @material/web <md-switch> Anatomy (52x32px) */
  .tg-btn { cursor: pointer; border: none; background: transparent; padding: 0; display: inline-flex; align-items: center; flex-shrink: 0; }
  .tg-track {
    position: relative;
    width: var(--md-switch-track-width); height: var(--md-switch-track-height);
    border-radius: var(--md-sys-shape-corner-full);
    background: var(--md-sys-color-surface-container-highest);
    border: 2px solid var(--md-sys-color-outline);
    box-sizing: border-box; flex-shrink: 0;
    display: flex; align-items: center;
    transition:
      background-color 200ms var(--md-sys-motion-spring-default-effects),
      border-color 200ms var(--md-sys-motion-spring-default-effects);
  }
  .tg-thumb {
    width: 16px; height: 16px; border-radius: 50%;
    background: var(--md-sys-color-outline);
    color: var(--md-sys-color-surface);
    display: inline-flex; align-items: center; justify-content: center;
    transform: translateX(6px);
    transition:
      transform 350ms var(--md-sys-motion-spring-fast-spatial),
      width 350ms var(--md-sys-motion-spring-fast-spatial),
      height 350ms var(--md-sys-motion-spring-fast-spatial),
      background-color 150ms var(--md-sys-motion-spring-fast-effects);
  }
  .tg-ico { width: 13px; height: 13px; }
  .tg-btn.on .tg-track {
    background: var(--md-sys-color-primary-filled);
    border-color: var(--md-sys-color-primary-filled);
  }
  .tg-btn.on .tg-thumb {
    width: 24px; height: 24px;
    background: var(--md-sys-color-on-primary);
    color: var(--md-sys-color-primary-filled);
    transform: translateX(22px);
  }
  .tg-btn:active .tg-thumb { width: 28px; height: 28px; transform: translateX(0px); }
  .tg-btn.on:active .tg-thumb { width: 28px; height: 28px; transform: translateX(20px); }

  /* Controls, Network & Segmented Key-Value Rows */
  .group-section { margin-bottom: 14px; }
  .group-section:last-child { margin-bottom: 0; }
  .bar-head { display: flex; justify-content: space-between; align-items: baseline; font-size: 12px; font-weight: 700; margin-bottom: 7px; gap: 8px; }
  .kv-seg { display: flex; justify-content: space-between; align-items: center; gap: 10px; font-size: 12px; }
  .kv-seg-left { display: flex; align-items: center; gap: 10px; min-width: 0; }
  .kv-sub { font-size: 11px; color: var(--md-sys-color-on-surface-variant); margin-top: 2px; }
  .limit-seg { display: flex; flex-direction: column; gap: 8px; }
  .limit-seg-head { display: flex; align-items: center; justify-content: space-between; font-size: 12px; font-weight: 700; gap: 8px; }

  .badge {
    display: inline-flex; align-items: center; gap: 4px; padding: 3px 10px;
    border-radius: var(--md-sys-shape-corner-full); font-size: 10.5px; font-weight: 700;
    background: var(--md-sys-color-surface-container-highest);
    color: var(--md-sys-color-on-surface-variant);
    flex-shrink: 0;
  }
  .badge.ok { background: var(--md-sys-color-success-container); color: var(--md-sys-color-on-success-container); }
  .badge.warn { background: var(--md-sys-color-warning-container); color: var(--md-sys-color-on-warning-container); }
  .badge.bad { background: var(--md-sys-color-error-container); color: var(--md-sys-color-on-error-container); }
  .badge.primary { background: var(--md-sys-color-primary-container); color: var(--md-sys-color-on-primary-container); }

  .hint-pill {
    display: flex; align-items: center; gap: 9px;
    font-size: 11.5px; color: var(--md-sys-color-on-surface-variant);
    padding: 12px 15px; border-radius: 20px;
    background: var(--md-sys-color-surface-container);
  }

  .action-box { background: var(--md-sys-color-surface-container); border-radius: 24px; padding: 14px; }
  .action-groups { display: flex; flex-wrap: wrap; gap: 10px; }
  .pill-group { display: inline-flex; flex-wrap: wrap; gap: 3px; }
  .pill-btn {
    position: relative; overflow: hidden; font-family: inherit;
    cursor: pointer; border: none;
    background: var(--md-sys-color-primary-container);
    color: var(--md-sys-color-on-primary-container);
    border-radius: 10px; padding: 9px 14px; font-size: 12px; font-weight: 700;
    display: inline-flex; align-items: center; gap: 6px;
    transition:
      border-radius 350ms var(--md-sys-motion-spring-fast-spatial),
      transform 350ms var(--md-sys-motion-spring-fast-spatial),
      background-color 200ms var(--md-sys-motion-spring-default-effects);
  }
  .pill-btn:first-child { border-top-left-radius: var(--md-sys-shape-corner-full); border-bottom-left-radius: var(--md-sys-shape-corner-full); }
  .pill-btn:last-child { border-top-right-radius: var(--md-sys-shape-corner-full); border-bottom-right-radius: var(--md-sys-shape-corner-full); }
  .pill-btn:only-child { border-radius: var(--md-sys-shape-corner-full); }
  .pill-btn:hover { filter: brightness(1.06); transform: translateY(-1px); }
  .pill-btn:active { border-radius: 12px; transform: scale(0.94); }
  .pill-btn.tonal-alt { background: var(--md-sys-color-surface-container-highest); color: var(--md-sys-color-on-surface); }
  .pill-btn.danger-tonal { background: var(--md-sys-color-error-container); color: var(--md-sys-color-on-error-container); }
  .pill-btn.spinning .spin-ico { display: inline-flex; animation: egM3Spin 0.7s linear infinite; }

  /* M3 Expressive Confirmation Dialog */
  .confirm-backdrop {
    position: fixed; inset: 0; z-index: 9999;
    background: rgba(0, 0, 0, 0.56);
    backdrop-filter: blur(6px);
    -webkit-backdrop-filter: blur(6px);
    display: flex; align-items: center; justify-content: center; padding: 16px;
    animation: egM3SpringIn 220ms var(--md-sys-motion-spring-fast-effects);
  }
  .confirm-card {
    width: min(380px, 100%);
    background: var(--md-sys-color-surface-container-high);
    color: var(--md-sys-color-on-surface);
    border: 1px solid var(--md-sys-color-outline-variant);
    border-radius: 28px;
    padding: 22px;
    box-shadow: 0 24px 48px rgba(0, 0, 0, 0.42);
    display: flex; flex-direction: column; align-items: center; text-align: center; gap: 12px;
    animation: egM3SpringIn 360ms var(--md-sys-motion-spring-default-spatial);
    font-family: "Roboto Flex", "Google Sans", Roboto, Arial, system-ui, sans-serif;
    box-sizing: border-box;
  }
  .confirm-card.danger {
    border-color: color-mix(in srgb, var(--md-sys-color-error) 35%, transparent);
  }
  .confirm-title { font-size: 17px; font-weight: 800; line-height: 1.25; letter-spacing: -0.02em; color: var(--md-sys-color-on-surface); }
  .confirm-desc { font-size: 12.5px; color: var(--md-sys-color-on-surface-variant); line-height: 1.45; max-width: 310px; }
  .confirm-actions { display: flex; justify-content: flex-end; width: 100%; gap: 8px; margin-top: 4px; flex-wrap: wrap; }
  .dlg-btn {
    position: relative; overflow: hidden; cursor: pointer; border: none; font-family: inherit;
    padding: 9px 16px; border-radius: var(--md-sys-shape-corner-full); font-size: 12px; font-weight: 800;
    display: inline-flex; align-items: center; gap: 5px;
    transition: transform 350ms var(--md-sys-motion-spring-fast-spatial);
  }
  .dlg-btn:active { transform: scale(0.94); }
  .dlg-btn.cancel { background: var(--md-sys-color-surface-container-lowest); color: var(--md-sys-color-on-surface); }
  .dlg-btn.primary { background: var(--md-sys-color-primary-filled); color: var(--md-sys-color-on-primary); }
  .dlg-btn.confirm { background: var(--md-sys-color-error); color: #ffffff; }

  .empty-msg { font-size: 12px; color: var(--md-sys-color-on-surface-variant); padding: 16px; text-align: center; background: var(--md-sys-color-surface-container); border-radius: 24px; }

  @container egcard (max-width: 395px) {
    .bento-compute { grid-template-columns: minmax(110px, 0.78fr) minmax(0, 1.22fr); gap: 8px; }
    .wavy-ring-wrap, .wavy-ring-svg { width: 94px; height: 94px; }
    .wavy-ring-val { font-size: 21px; }
    .bento-metric-card { padding: 10px 11px; border-radius: 20px; }
    .bento-metric-title { font-size: 11.5px; }
    .bento-metric-pct { font-size: 17px; }
    .bento-metric-cap { font-size: 10.5px; }
    .flow-card { padding: 10px 10px; }
    .flow-head { flex-wrap: wrap; row-gap: 2px; }
    .flow-val { font-size: 18px; }
    .flow-unit { font-size: 10px; }
    .dev-meta-grid { grid-template-columns: 1fr; }
    .port-top { font-size: 8.5px; gap: 2px; }
    .port-led { width: 5px; height: 5px; }
  }
  @container egcard (max-width: 380px) {
    .vlan-card-grid { grid-template-columns: 1fr; }
    .stat-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  }
  @container egcard (max-width: 315px) {
    .bento-compute { grid-template-columns: 1fr; }
    .traffic-grid { grid-template-columns: 1fr; }
  }
  @media (max-width: 500px) {
    .vlan-card-grid { grid-template-columns: 1fr; }
    .stat-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  }
`;

class RuijieReyeeEG105GCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._config = { ...DEFAULT_CONFIG };
    this._hass = null;
    this._shellBuilt = false;
    this._activeTab = "overview";
    this._downHistory = [];
    this._upHistory = [];
    this._peakDown = 0;
    this._peakUp = 0;
    this._lastFlowStamp = "";
    this._hadPreviewTraffic = false;
    this._selectedPortId = null;
    this._filter = "all";
    this._vlanFilter = "all";
    this._expandedMac = null;
    this._expandedDeviceKey = null;
    this._sortBy = "traffic";
    this._search = "";
    this._pendingConfirm = null;
    this._onKeyDown = (ev) => {
      if (ev.key === "Escape" && this._pendingConfirm) {
        this._pendingConfirm = null;
        this._renderConfirm();
      }
    };
    this._spinning = false;
    this._toastMsg = "";
    this._toastTimer = null;
    this._discovered = null;
    this._fp = {};
    this._configInitialized = false;
    this._optimistic = new Map();
    this._activeRipples = [];
  }

  static getConfigElement() {
    return document.createElement(EDITOR_TAG);
  }

  static getStubConfig(hass) {
    const devId = RuijieReyeeEG105GCard._findFirstDeviceId(hass);
    return { ...DEFAULT_CONFIG, device_id: devId || "" };
  }

  static _findFirstDeviceId(hass) {
    if (!hass || !hass.devices) return "";
    for (const dev of Object.values(hass.devices)) {
      const ids = dev.identifiers || [];
      if (ids.some((pair) => Array.isArray(pair) && pair[0] === DOMAIN) && !dev.via_device_id) {
        return dev.id;
      }
    }
    return "";
  }

  setConfig(config) {
    const prevCfg = this._config || {};
    const isFirst = !this._configInitialized;
    this._configInitialized = true;
    this._config = _normalizeThemeConfig(config);
    if (this._config.default_tab && (isFirst || prevCfg.default_tab !== this._config.default_tab)) {
      this._activeTab = this._config.default_tab;
    }
    if (isFirst || prevCfg.device_id !== this._config.device_id) {
      this._fp = {};
    }
    this._render();
  }

  getCardSize() {
    const mode = this._config.card_mode || "full";
    if (mode === "header" || mode === "ports" || mode === "stats") return 2;
    if (mode === "devices" || mode === "vlans") return 3;
    if (mode === "resources" || mode === "traffic") return 4;
    if (mode !== "full") return 5;
    return this._config.layout === "stacked" ? 9 : 6;
  }

  getGridOptions() {
    const mode = this._config.card_mode || "full";
    if (mode === "header") return { columns: 12, min_columns: 6, rows: 2, min_rows: 2 };
    if (mode === "ports" || mode === "stats") return { columns: 6, min_columns: 4, rows: 2, min_rows: 1 };
    if (mode === "devices" || mode === "vlans") return { columns: 6, min_columns: 4, rows: 3, min_rows: 2 };
    if (mode === "resources" || mode === "traffic") return { columns: 6, min_columns: 4, rows: 4, min_rows: 3 };
    if (mode !== "full") return { columns: 12, min_columns: 6, rows: 5, min_rows: 3 };
    return { columns: 12, min_columns: 6, rows: 6, min_rows: 4 };
  }

  set hass(hass) {
    this._hass = hass;
    this._render();
  }

  connectedCallback() {
    if (typeof window !== "undefined" && typeof window.addEventListener === "function") {
      window.addEventListener("keydown", this._onKeyDown);
    }
  }

  disconnectedCallback() {
    if (typeof window !== "undefined" && typeof window.removeEventListener === "function") {
      window.removeEventListener("keydown", this._onKeyDown);
    }
    clearTimeout(this._toastTimer);
  }

  _setSectionHtml(domId, fpKey, fpVal, htmlBuilder) {
    if (this._fp[fpKey] === fpVal) return false;
    this._fp[fpKey] = fpVal;
    const el = this.shadowRoot.getElementById(domId);
    if (el) el.innerHTML = htmlBuilder();
    return true;
  }

  _startHoldRipple(target, ev) {
    if (
      this._config.animations === false
      || !target
      || !ev
      || typeof ev.clientX !== "number"
      || typeof target.getBoundingClientRect !== "function"
      || typeof target.appendChild !== "function"
      || typeof document === "undefined"
      || typeof document.createElement !== "function"
    ) {
      return;
    }
    const rect = target.getBoundingClientRect();
    if (!rect || rect.width <= 0) return;
    const size = Math.max(rect.width, rect.height);
    const rip = document.createElement("span");
    rip.className = "m3-ripple-el";
    if (rip.style) {
      rip.style.width = `${size}px`;
      rip.style.height = `${size}px`;
      rip.style.left = `${ev.clientX - rect.left - size / 2}px`;
      rip.style.top = `${ev.clientY - rect.top - size / 2}px`;
    }
    target.appendChild(rip);
    this._activeRipples.push(rip);
    return rip;
  }

  _releaseRipples() {
    while (this._activeRipples.length > 0) {
      const rip = this._activeRipples.shift();
      if (!rip) continue;
      if (rip.classList) rip.classList.add("releasing");
      setTimeout(() => {
        if (rip.parentNode && typeof rip.parentNode.removeChild === "function") {
          rip.parentNode.removeChild(rip);
        }
      }, 280);
    }
  }

  _isSwitchOn(st) {
    if (!st) return false;
    const opt = this._optimistic.get(st.entity_id);
    if (opt) {
      if (Date.now() - opt.ts > 4000 || st.state === opt.target) {
        this._optimistic.delete(st.entity_id);
      } else {
        return opt.target === "on";
      }
    }
    return st.state === "on";
  }

  _showToast(msg) {
    this._toastMsg = msg;
    this._renderToast();
    clearTimeout(this._toastTimer);
    this._toastTimer = setTimeout(() => {
      this._toastMsg = "";
      this._renderToast();
    }, 2600);
  }

  _ensureShell() {
    if (this._shellBuilt) return;
    this.shadowRoot.innerHTML = `
      <style>${CARD_CSS}</style>
      <ha-card id="card-root">
        <div id="sec-header"></div>
        <div id="sec-toast"></div>
        <div id="tab-bar" class="tab-bar"></div>

        <div id="tab-overview" class="tab-panel">
          <div id="sec-resources" class="section"></div>
          <div id="sec-traffic-wrap" class="section">
            <div class="section-title"><span>Traffic WAN Live</span><span id="net-iface-meta" class="section-meta">WAN</span></div>
            <div class="net-shell">
              <div id="net-bridge-slot" class="flow-bridge"></div>
              <div id="sec-traffic" class="traffic-grid"></div>
            </div>
          </div>
          <div id="sec-ports" class="section"></div>
          <div id="sec-devices" class="section"></div>
          <div id="sec-vlans" class="section"></div>
          <div id="sec-stats" class="section"></div>
        </div>

        <div id="tab-clients" class="tab-panel section">
          <div class="section-title">
            <span>Perangkat Client</span>
            <span id="clients-count-lbl" class="section-meta"></span>
          </div>
          <div class="toolbar">
            <div class="search-wrap">
              ${_uiIconSvg("probe")}
              <input id="client-search" class="search-input" type="search" placeholder="Cari nama, IP, MAC, VLAN..." />
              <button class="mini-btn" id="client-sort-btn" data-action="toggle-sort">Urut: Traffic</button>
            </div>
            <div class="filter-pills" id="client-filters"></div>
            <div class="filter-pills" id="client-vlan-filters"></div>
          </div>
          <div id="client-list" class="client-list m3-seg-list"></div>
        </div>

        <div id="tab-controls" class="tab-panel section">
          <div id="sec-controls-full"></div>
        </div>

        <div id="tab-network" class="tab-panel section">
          <div id="sec-network"></div>
        </div>
      </ha-card>
      <div id="sec-confirm" class="confirm-host"></div>
    `;

    const root = this.shadowRoot;
    root.getElementById("client-search").addEventListener("input", (ev) => {
      this._search = ev.target.value || "";
      this._fp.clientsList = null;
      this._renderClientsList(this._discovered || PREVIEW_STATES);
    });
    root.addEventListener("pointerdown", (ev) => {
      const target = ev.target && ev.target.closest ? ev.target.closest("[data-action]") : null;
      if (target && !target.classList.contains("tg-btn") && target.dataset.action !== "noop") {
        this._startHoldRipple(target, ev);
      }
    });
    const rel = () => this._releaseRipples();
    root.addEventListener("pointerup", rel);
    root.addEventListener("pointercancel", rel);
    root.addEventListener("click", (ev) => this._handleClick(ev));
    this._shellBuilt = true;
  }

  _discoverEntities() {
    const hass = this._hass;
    if (!hass || !hass.states) return PREVIEW_STATES;

    const states = hass.states;
    const entityEntries = hass.entities ? Object.values(hass.entities) : [];
    const targetDevId = this._config.device_id || RuijieReyeeEG105GCard._findFirstDeviceId(hass);

    let candidateIds = [];
    if (entityEntries.length > 0) {
      candidateIds = entityEntries
        .filter((e) => e.platform === DOMAIN && (!targetDevId || e.device_id === targetDevId))
        .map((e) => e.entity_id)
        .filter((id) => Boolean(states[id]));
    }

    if (candidateIds.length === 0) {
      candidateIds = Object.keys(states).filter((id) => {
        const a = (states[id] && states[id].attributes) || {};
        return (
          id.includes("eg105g") ||
          id.includes("ruijie") ||
          a.uplinks !== undefined ||
          a.wan_ips !== undefined ||
          a.by_vlan !== undefined ||
          a.panel !== undefined
        );
      });
    }

    if (candidateIds.length === 0) return PREVIEW_STATES;

    const res = {
      _isPreview: false,
      gateway: null,
      internet: null,
      activeWan: null,
      publicIp: null,
      wanDown: null,
      wanUp: null,
      cpu: null,
      memory: null,
      uptime: null,
      clients: null,
      wired: null,
      wireless: null,
      blocked: null,
      portForwards: null,
      topology: null,
      ports: [],
      wanRoles: [],
      pppoe: [],
      primaryWanSelect: null,
      wifiDownloadLimit: null,
      wifiUploadLimit: null,
      flowControl: null,
      p2pControl: null,
      forcedFailover: null,
      allLeds: null,
      ssids: [],
      deviceLeds: [],
      features: [],
      firewallRules: [],
      vpns: [],
      blockRules: [],
      refreshButton: null,
      rebootButton: null,
    };

    for (const id of candidateIds) {
      const st = states[id];
      const a = st.attributes || {};
      const role = a.entity_role;
      const domain = id.split(".")[0];

      if (domain === "sensor") {
        if (a.serial_number !== undefined && a.forward_mode !== undefined) res.gateway = st;
        else if (a.uplinks !== undefined) res.activeWan = st;
        else if (role === "wan_ip" || a.wan_ips !== undefined) res.publicIp = st;
        else if (role === "clients_all" || a.by_vlan !== undefined) res.clients = st;
        else if (a.panel !== undefined) res.ports.push(st);
        else if (role === "blocked_clients" || (a.rules !== undefined && id.endsWith("_blocked_clients"))) res.blocked = st;
        else if (role === "port_forwards" || (a.rules !== undefined && id.endsWith("_port_forwards"))) res.portForwards = st;
        else if (role === "downstream_devices" || (a.devices !== undefined && (id.endsWith("_downstream_reyee_devices") || id.endsWith("_downstream_devices")))) res.topology = st;
        else if (role === "wan_down" || (id.endsWith("_wan_download") && !id.includes("line_"))) res.wanDown = st;
        else if (role === "wan_up" || (id.endsWith("_wan_upload") && !id.includes("line_"))) res.wanUp = st;
        else if (a.raw_bytes_per_sec !== undefined) {
          if (id.endsWith("wan_download") && !id.includes("line_")) res.wanDown = st;
          else if (id.endsWith("wan_upload") && !id.includes("line_")) res.wanUp = st;
        } else if (a.is_active !== undefined && id.endsWith("_role")) res.wanRoles.push(st);
        else if (a.drop_count !== undefined && id.endsWith("_pppoe")) res.pppoe.push(st);
        else if (role === "cpu_usage" || id.endsWith("_cpu_usage")) res.cpu = st;
        else if (role === "memory_usage" || id.endsWith("_memory_usage")) res.memory = st;
        else if (role === "uptime_seconds" || id.endsWith("_uptime")) res.uptime = st;
        else if (role === "clients_wired" || id.endsWith("_wired_clients") || id.endsWith("_clients_wired")) res.wired = st;
        else if (role === "clients_wireless" || id.endsWith("_wireless_clients") || id.endsWith("_clients_wireless")) res.wireless = st;
        else if (id.endsWith("_blocked_clients") || id.endsWith("_clients_blocked")) res.blocked = st;
      } else if (domain === "binary_sensor") {
        if (a.active_wan !== undefined || id.endsWith("_internet") || id.endsWith("_internet_status")) res.internet = st;
      } else if (domain === "select") {
        if (a.active_uplink !== undefined || id.endsWith("_primary_wan") || id.endsWith("_wan_primary")) res.primaryWanSelect = st;
      } else if (domain === "number") {
        if (role === "wifi_ratelimit_dl" || id.includes("download_limit")) res.wifiDownloadLimit = st;
        else if (role === "wifi_ratelimit_ul" || id.includes("upload_limit")) res.wifiUploadLimit = st;
      } else if (domain === "switch") {
        if (a.wlan_id !== undefined) res.ssids.push(st);
        else if (a.rule_type === "firewall") res.firewallRules.push(st);
        else if (a.uuid !== undefined && a.mac) res.blockRules.push(st);
        else if (role === "flow_control" || id.endsWith("_flow_control")) res.flowControl = st;
        else if (role === "p2p_control" || id.endsWith("_p2p_speed_limit")) res.p2pControl = st;
        else if (role === "forced_failover" || id.endsWith("_forced_wan_failover") || id.endsWith("_wan_forced_failover")) res.forcedFailover = st;
        else if (role === "all_leds" || id.endsWith("_all_device_leds") || id.endsWith("_led_all_devices")) res.allLeds = st;
        else if (a.device_label !== undefined || id.includes("_led_")) res.deviceLeds.push(st);
        else if (a.vpn_name !== undefined || id.includes("_vpn")) res.vpns.push(st);
        else res.features.push(st);
      } else if (domain === "button") {
        if (role === "refresh" || id.endsWith("_refresh") || id.endsWith("_refresh_data")) res.refreshButton = st;
        else if (role === "reboot" || id.endsWith("_reboot_router") || id.endsWith("_router_reboot")) res.rebootButton = st;
      }
    }

    res.ports.sort((a, b) => Number((a.attributes || {}).port_id || 99) - Number((b.attributes || {}).port_id || 99));
    return res;
  }

  _recordTraffic(downVal, upVal, downTs, upTs) {
    const stamp = `${downVal}:${upVal}:${downTs}:${upTs}`;
    if (this._lastFlowStamp === stamp && this._downHistory.length > 0) return;
    this._lastFlowStamp = stamp;
    if (downVal !== null) {
      this._downHistory.push(downVal);
      if (this._downHistory.length > 24) this._downHistory.shift();
      this._peakDown = Math.max(this._peakDown, downVal);
    }
    if (upVal !== null) {
      this._upHistory.push(upVal);
      if (this._upHistory.length > 24) this._upHistory.shift();
      this._peakUp = Math.max(this._peakUp, upVal);
    }
  }

  _entryId() {
    const gw = this._discovered && this._discovered.gateway;
    return (gw && gw.attributes && gw.attributes.entry_id) || "";
  }

  _activeSectionBadges() {
    return new Set(
      Array.isArray(this._config.section_badges)
        ? this._config.section_badges
        : DEFAULT_SECTION_BADGES
    );
  }

  _resolveThemeState() {
    const colorTheme = COLOR_THEMES[this._config.color_theme] ? this._config.color_theme : "auto";
    const themeMode = ["auto", "dark", "light"].includes(this._config.theme_mode) ? this._config.theme_mode : "auto";
    let isDark = false;
    if (themeMode === "dark") {
      isDark = true;
    } else if (themeMode === "light") {
      isDark = false;
    } else if (this._hass && this._hass.themes && typeof this._hass.themes.darkMode === "boolean") {
      isDark = this._hass.themes.darkMode;
    } else {
      let lum = null;
      if (typeof getComputedStyle === "function") {
        try {
          const cs = getComputedStyle(this);
          const bg = cs.getPropertyValue("--ha-card-background") || cs.getPropertyValue("--card-background-color");
          lum = _parseColorLuminance(bg);
        } catch (_err) {
          lum = null;
        }
      }
      if (lum !== null) {
        isDark = lum < 140;
      } else if (typeof window !== "undefined" && typeof window.matchMedia === "function") {
        isDark = Boolean(window.matchMedia("(prefers-color-scheme: dark)").matches);
      }
    }
    return { colorTheme, themeMode, isDark, explicit: themeMode !== "auto" };
  }

  _render() {
    this._ensureShell();
    const data = this._discoverEntities();
    this._discovered = data;

    const root = this.shadowRoot;
    const card = root.getElementById("card-root");
    const confirmHost = root.getElementById("sec-confirm");
    const online = data.internet ? data.internet.state === "on" : true;
    const th = this._resolveThemeState();

    const cardClasses = [`mode-${th.isDark ? "dark" : "light"}`, `theme-${th.colorTheme}`];
    const confClasses = ["confirm-host", `mode-${th.isDark ? "dark" : "light"}`, `theme-${th.colorTheme}`];
    if (th.explicit) {
      cardClasses.push("mode-explicit");
      confClasses.push("mode-explicit");
    }
    if (this._config.compact) cardClasses.push("compact");
    if (!online) cardClasses.push("is-offline");
    if (this._config.animations === false) {
      cardClasses.push("no-anim");
      confClasses.push("no-anim");
    }

    const nextCardCls = cardClasses.join(" ");
    if (card.className !== nextCardCls) card.className = nextCardCls;
    if (card.dataset) {
      card.dataset.colorTheme = th.colorTheme;
      card.dataset.themeMode = th.isDark ? "dark" : "light";
      card.dataset.explicitMode = th.explicit ? "true" : "false";
    }
    if (confirmHost) {
      const nextConfCls = confClasses.join(" ");
      if (confirmHost.className !== nextConfCls) confirmHost.className = nextConfCls;
      if (confirmHost.dataset) {
        confirmHost.dataset.colorTheme = th.colorTheme;
        confirmHost.dataset.themeMode = th.isDark ? "dark" : "light";
        confirmHost.dataset.explicitMode = th.explicit ? "true" : "false";
      }
    }

    this._renderHeader(data);
    this._renderToast();
    this._renderTabBar();
    this._renderResources(data);
    this._renderTraffic(data);
    this._renderPorts(data);
    this._renderDevices(data);
    this._renderVlans(data);
    this._renderStats(data);
    this._renderClientsSection(data);
    this._renderFullControls(data);
    this._renderNetwork(data);
    this._applyLayoutVisibility(false);
  }

  _applyLayoutVisibility(animateEnter = false) {
    const root = this.shadowRoot;
    const cardRoot = root.getElementById("card-root");
    const cardMode = CARD_MODES[this._config.card_mode] ? this._config.card_mode : "full";
    const isModular = cardMode !== "full";
    const isStacked = this._config.layout === "stacked";

    if (cardRoot && cardRoot.classList) {
      cardRoot.classList.toggle("is-modular", isModular);
    }

    const headerEl = root.getElementById("sec-header");
    const showHeader = isModular ? (cardMode === "header") : (this._config.show_header !== false);
    if (headerEl) headerEl.classList.toggle("hidden", !showHeader);

    const tabBar = root.getElementById("tab-bar");
    tabBar.classList.toggle("hidden", isModular || isStacked);
    tabBar.classList.toggle("no-top-gap", !showHeader);

    const panels = {
      overview: root.getElementById("tab-overview"),
      clients: root.getElementById("tab-clients"),
      controls: root.getElementById("tab-controls"),
      network: root.getElementById("tab-network"),
    };
    const isOverviewModular = isModular && _VALID_SECTIONS.has(cardMode);
    for (const [k, el] of Object.entries(panels)) {
      let show;
      if (isModular) {
        show = (k === "overview" && isOverviewModular) || (cardMode === k);
      } else {
        show = isStacked || this._activeTab === k;
      }
      const wasHidden = el.classList.contains("hidden");
      el.classList.toggle("hidden", !show);
      if (show && (animateEnter || wasHidden) && !isStacked && !isModular) {
        el.classList.remove("tab-enter");
        if (el.offsetWidth !== undefined) void el.offsetWidth;
        el.classList.add("tab-enter");
      }
    }
    if (!isModular && isStacked && this._config.show_clients === false) {
      root.getElementById("tab-clients").classList.add("hidden");
    }
    if (!isModular && isStacked && this._config.show_controls === false) {
      root.getElementById("tab-controls").classList.add("hidden");
    }

    const orderList = Array.isArray(this._config.section_order)
      ? this._config.section_order
      : DEFAULT_SECTION_ORDER;
    if (isOverviewModular) {
      for (const [k, domId] of Object.entries(_SECTION_DOM_IDS)) {
        const secEl = root.getElementById(domId);
        if (!secEl) continue;
        const active = k === cardMode;
        secEl.classList.toggle("hidden", !active);
        secEl.classList.toggle("no-top-gap", active);
      }
    } else {
      let firstVisibleFound = false;
      const flushTop = !showHeader && isStacked;
      orderList.forEach((k, idx) => {
        const domId = _SECTION_DOM_IDS[k];
        const secEl = domId ? root.getElementById(domId) : null;
        if (!secEl) return;
        if (secEl.style) {
          secEl.style.order = String(idx);
          if (typeof secEl.style.setProperty === "function") {
            secEl.style.setProperty("order", String(idx));
          }
        }
        const isVis = !secEl.classList.contains("hidden");
        const dropGap = flushTop && isVis && !firstVisibleFound;
        if (isVis && !firstVisibleFound) firstVisibleFound = true;
        secEl.classList.toggle("no-top-gap", dropGap);
      });
    }
  }

  _renderToast() {
    this._setSectionHtml("sec-toast", "toast", this._toastMsg, () =>
      this._toastMsg ? `<div class="inline-toast">${_uiIconSvg("check")}<span>${_esc(this._toastMsg)}</span></div>` : ""
    );
  }

  _renderConfirm() {
    const el = this.shadowRoot.getElementById("sec-confirm");
    if (!el) return;
    const p = this._pendingConfirm;
    if (!p) {
      el.innerHTML = "";
      return;
    }

    el.innerHTML = `
      <div class="confirm-backdrop" data-action="cancel-confirm">
        <div class="confirm-card ${p.danger ? "danger" : ""}" data-action="noop" role="dialog" aria-modal="true">
          ${_shapeIconBadgeHtml(
            p.danger ? "cookie12_40" : "clover4_40",
            _uiIconSvg(p.danger ? "warning" : "shield"),
            p.danger ? "bad" : "primary",
          )}
          <div class="confirm-title">${_esc(p.title)}</div>
          <div class="confirm-desc">${_esc(p.desc)}</div>
          <div class="confirm-actions">
            <button type="button" class="dlg-btn cancel" data-action="cancel-confirm">${_uiIconSvg("close")} Batal</button>
            <button type="button" class="dlg-btn ${p.danger ? "confirm" : "primary"}" data-action="confirm-action">${_esc(p.confirmLabel || "Ya, Lanjutkan")}</button>
          </div>
        </div>
      </div>
    `;
  }

  _runOrConfirm(spec) {
    if (this._config.require_confirm === false) {
      spec.exec();
      return;
    }
    this._pendingConfirm = spec;
    this._renderConfirm();
  }

  _renderHeader(data) {
    const gwAttr = (data.gateway && data.gateway.attributes) || {};
    const title = this._config.title || (data.gateway && data.gateway.state) || "Ruijie Reyee EG105G-V3";
    const fullFw = gwAttr.firmware || (data._isPreview ? "ReyeeOS 2.360.0.2230" : "eWeb Local");
    const shortFw = String(fullFw).split(";")[0].trim();
    const online = data.internet ? data.internet.state === "on" : true;
    const modeChip = gwAttr.forward_mode || "ROUTER";
    const showStatus = this._config.show_header_status !== false;
    const showIcon = this._config.show_header_icon !== false;
    const headerItems = Array.isArray(this._config.header_items)
      ? this._config.header_items
      : DEFAULT_HEADER_ITEMS;

    const { wanIp, lanIp } = _extractNetworkAddrs(data);
    const cleanVal = _cleanNetVal;
    const ports = data.ports || [];
    const uptimeStr = data.uptime ? _fmtDuration(data.uptime.state) : null;
    const totalClients = data.clients ? _num(data.clients.state, null) : null;
    const cpuPct = data.cpu ? _num(data.cpu.state) : null;
    const memPct = data.memory ? _num(data.memory.state) : null;
    const downVal = _toMbps(data.wanDown);
    const upVal = _toMbps(data.wanUp);
    const speedUnit = SPEED_UNITS[this._config.speed_unit] ? this._config.speed_unit : "mbps";
    const upPorts = ports.filter((p) => p.state === "up").length;
    const devLoad = headerItems.includes("devices") ? this._resolveDeviceLoad(data) : null;
    const serialStr = cleanVal(gwAttr.serial_number);
    const macStr = cleanVal(gwAttr.mac);
    const hwStr = cleanVal(gwAttr.hardware_version);

    const isModularHeader = this._config.card_mode && this._config.card_mode !== "full";
    const internetMore = _moreInfoAttrs(data.internet, "Klik untuk riwayat status internet");
    const uptimeMore = _moreInfoAttrs(data.uptime, "Klik untuk grafik Uptime");
    const cpuMore = _moreInfoAttrs(data.cpu, "Klik untuk grafik CPU");
    const memMore = _moreInfoAttrs(data.memory, "Klik untuk grafik Memori");
    const cliMore = _moreInfoAttrs(data.clients, "Klik untuk grafik Client");
    const trafficMore = _moreInfoAttrs(data.wanDown || data.wanUp, "Klik untuk grafik Traffic WAN");
    const devMore = _moreInfoAttrs(data.topology, "Klik untuk riwayat Perangkat Reyee");

    const renderedChips = [];
    const chipTokens = [];
    for (const key of headerItems) {
      if (key === "mode" && modeChip) {
        const txt = String(modeChip).toUpperCase();
        chipTokens.push(`mode:${txt}`);
        renderedChips.push(`<span class="hdr-chip">${_esc(txt)}</span>`);
      } else if (key === "firmware" && shortFw) {
        chipTokens.push(`fw:${shortFw}`);
        renderedChips.push(`<span class="hdr-chip pill-shape">${_esc(shortFw)}</span>`);
      } else if (key === "wan_ip" && wanIp) {
        chipTokens.push(`wan:${wanIp}`);
        renderedChips.push(
          `<button type="button" class="hdr-chip pill-shape clickable" data-action="copy-text" data-value="${_esc(wanIp)}" data-label="IP WAN" title="Klik untuk salin IP WAN">${_uiIconSvg("globe")}<span>WAN • ${_esc(wanIp)}</span></button>`
        );
      } else if (key === "lan_ip" && lanIp) {
        chipTokens.push(`lan:${lanIp}`);
        renderedChips.push(
          `<button type="button" class="hdr-chip pill-shape clickable" data-action="copy-text" data-value="${_esc(lanIp)}" data-label="IP LAN" title="Klik untuk salin IP LAN">${_uiIconSvg("lan")}<span>LAN • ${_esc(lanIp)}</span></button>`
        );
      } else if (key === "uptime" && uptimeStr) {
        chipTokens.push(`up:${uptimeStr}`);
        renderedChips.push(
          `<span class="hdr-chip pill-shape${uptimeMore ? " clickable" : ""}" ${uptimeMore}>${_uiIconSvg("clock")}<span>${_esc(uptimeStr)}</span></span>`
        );
      } else if (key === "clients" && totalClients !== null) {
        const cnt = Math.round(totalClients);
        chipTokens.push(`cli:${cnt}`);
        renderedChips.push(
          isModularHeader && cliMore
            ? `<button type="button" class="hdr-chip pill-shape clickable" ${cliMore}>${_uiIconSvg("devices")}<span>${_esc(cnt)} Client</span></button>`
            : `<button type="button" class="hdr-chip pill-shape clickable" data-action="jump-clients" data-filter="all" title="Lihat daftar client">${_uiIconSvg("devices")}<span>${_esc(cnt)} Client</span></button>`
        );
      } else if (key === "cpu" && cpuPct !== null) {
        const pct = Math.round(cpuPct);
        chipTokens.push(`cpu:${pct}`);
        renderedChips.push(
          `<span class="hdr-chip pill-shape${cpuMore ? " clickable" : ""}" ${cpuMore}>${_uiIconSvg("cpu")}<span>CPU ${_esc(pct)}%</span></span>`
        );
      } else if (key === "memory" && memPct !== null) {
        const pct = Math.round(memPct);
        chipTokens.push(`mem:${pct}`);
        renderedChips.push(
          `<span class="hdr-chip pill-shape${memMore ? " clickable" : ""}" ${memMore}>${_uiIconSvg("memory")}<span>RAM ${_esc(pct)}%</span></span>`
        );
      } else if (key === "traffic" && (downVal !== null || upVal !== null)) {
        const dFmt = _formatTrafficRate(downVal ?? 0, speedUnit, 1);
        const uFmt = _formatTrafficRate(upVal ?? 0, speedUnit, 1);
        const sameUnit = dFmt.unitText === uFmt.unitText;
        chipTokens.push(`tr:${speedUnit}:${dFmt.valueText}/${uFmt.valueText}`);
        renderedChips.push(
          `<span class="hdr-chip pill-shape${trafficMore ? " clickable" : ""}" ${trafficMore}>${_uiIconSvg("down")}<span>${_esc(dFmt.valueText)}${sameUnit ? "" : ` ${_esc(dFmt.unitText)}`}</span>${_uiIconSvg("up")}<span>${_esc(uFmt.valueText)} ${_esc(uFmt.unitText)}</span></span>`
        );
      } else if (key === "ports" && ports.length > 0) {
        chipTokens.push(`prt:${upPorts}/${ports.length}`);
        renderedChips.push(
          `<span class="hdr-chip pill-shape">${_uiIconSvg("rj45")}<span>${_esc(upPorts)}/${_esc(ports.length)} Port</span></span>`
        );
      } else if (key === "devices" && devLoad) {
        chipTokens.push(`dev:${devLoad.total}/${devLoad.capacity}`);
        renderedChips.push(
          `<span class="hdr-chip pill-shape${devMore ? " clickable" : ""}" ${devMore}>${_uiIconSvg("hub")}<span>Reyee ${_esc(devLoad.total)}/${_esc(devLoad.capacity)}</span></span>`
        );
      } else if (key === "serial" && serialStr) {
        chipTokens.push(`sn:${serialStr}`);
        renderedChips.push(
          `<button type="button" class="hdr-chip pill-shape clickable" data-action="copy-text" data-value="${_esc(serialStr)}" data-label="Serial Number" title="Klik untuk salin Serial">${_uiIconSvg("label")}<span>SN: ${_esc(serialStr)}</span></button>`
        );
      } else if (key === "mac" && macStr) {
        const macUp = macStr.toUpperCase();
        chipTokens.push(`mac:${macUp}`);
        renderedChips.push(
          `<button type="button" class="hdr-chip pill-shape clickable" data-action="copy-text" data-value="${_esc(macUp)}" data-label="MAC Router" title="Klik untuk salin MAC">${_uiIconSvg("label")}<span>${_esc(macUp)}</span></button>`
        );
      } else if (key === "hardware" && hwStr) {
        chipTokens.push(`hw:${hwStr}`);
        renderedChips.push(
          `<span class="hdr-chip pill-shape">${_uiIconSvg("tune")}<span>HW ${_esc(hwStr)}</span></span>`
        );
      }
    }

    const chipsHtml = renderedChips.join("");
    const fp = `${title}|${online}|${showStatus}|${showIcon}|${this._config.card_mode || "full"}|${chipTokens.join(",")}`;
    this._setSectionHtml("sec-header", "header", fp, () => `
      <div class="hero-card">
        <div class="hero-top">
          <div class="hero-meta">
            ${showStatus ? `
              <div class="hero-eyebrow">
                <span class="pill ${online ? "online" : "offline"}${internetMore ? " clickable" : ""}" ${internetMore}>
                  <span class="dot"></span>${online ? "Online" : "Offline"}
                </span>
              </div>
            ` : ""}
            <div class="hdr-title">${_esc(title)}</div>
            ${chipsHtml ? `<div class="hdr-sub">${chipsHtml}</div>` : ""}
          </div>
          ${showIcon ? _routerBadgeSvg(online) : ""}
        </div>
      </div>
    `);
  }

  _renderTabBar() {
    const tabs = [
      ["overview", "Ringkasan"],
      ["clients", "Client"],
      ["controls", "Kontrol"],
      ["network", "Jaringan"],
    ];
    const fp = `${this._activeTab}|${this._config.layout}`;
    this._setSectionHtml("tab-bar", "tabBar", fp, () =>
      tabs.map(([id, lbl]) => `
        <button class="tab-btn ${this._activeTab === id ? "active" : ""}" data-action="switch-tab" data-tab="${id}">
          <span class="m3-nav-pill">${_tabIconSvg(id)}</span>
          <span class="m3-nav-lbl">${lbl}</span>
        </button>
      `).join("")
    );
  }

  _resolveClientCapacity(data) {
    const clientAttrs = (data && data.clients && data.clients.attributes) || {};
    const gwAttr = (data && data.gateway && data.gateway.attributes) || {};
    const explicit = _num(clientAttrs.client_capacity, null) ?? _num(gwAttr.recommended_clients, null);
    if (explicit !== null && explicit > 0) return Math.round(explicit);

    const model = String((data && data.gateway && data.gateway.state) || "").toUpperCase();
    const modelCaps = [
      ["EG105", 100],
      ["EG209", 200],
      ["EG210", 200],
      ["EG305", 300],
      ["EG310", 300],
      ["EG3230", 600],
    ];
    for (const [prefix, cap] of modelCaps) {
      if (model.includes(prefix)) return cap;
    }

    const rawMax = _num(gwAttr.max_sta_num, null);
    if (rawMax !== null && rawMax > 0) {
      return rawMax >= 200 ? Math.round(rawMax / 2) : Math.round(rawMax);
    }
    return 100;
  }

  _resolveDeviceLoad(data) {
    const topoAttr = (data && data.topology && data.topology.attributes) || {};
    const gwAttr = (data && data.gateway && data.gateway.attributes) || {};
    const downstreamDevs = Array.isArray(topoAttr.devices) ? topoAttr.devices : [];
    const downstreamRaw = _num(topoAttr.downstream_count, null)
      ?? (data && data.topology ? _num(data.topology.state, downstreamDevs.length) : downstreamDevs.length);
    const downstream = Math.max(0, Math.round(downstreamRaw || 0));

    const explicitTotal = _num(topoAttr.online_reyee_devices, null) ?? _num(topoAttr.total_reyee_devices, null);
    const total = explicitTotal !== null && explicitTotal > 0 ? Math.round(explicitTotal) : 1 + downstream;

    let capacity = _num(topoAttr.device_capacity, null) ?? _num(gwAttr.max_ap_num, null);
    if (capacity === null || capacity <= 0) {
      const model = String((data && data.gateway && data.gateway.state) || "").toUpperCase();
      const modelCaps = [
        ["EG105", 32],
        ["EG209", 150],
        ["EG210", 150],
        ["EG305", 300],
        ["EG310", 300],
        ["EG3230", 500],
      ];
      for (const [prefix, cap] of modelCaps) {
        if (model.includes(prefix)) {
          capacity = cap;
          break;
        }
      }
    }
    if (capacity === null || capacity <= 0) capacity = 32;
    return { total, downstream, capacity: Math.max(1, Math.round(capacity)) };
  }

  _renderResources(data) {
    const el = this.shadowRoot.getElementById("sec-resources");
    const isForced = this._config.card_mode === "resources";
    if (!isForced && this._config.show_resources === false) {
      el.classList.add("hidden");
      return;
    }
    el.classList.remove("hidden");

    const cpuPct = data.cpu ? _num(data.cpu.state) : null;
    const cpuSource = (data.cpu && data.cpu.attributes && data.cpu.attributes.source) || "";
    const cpuPillLabel = cpuSource === "snmp" ? "CPU • SNMP" : "Beban CPU";
    const memPct = data.memory ? _num(data.memory.state) : null;
    const memAttrs = (data.memory && data.memory.attributes) || {};
    const memSub = (memAttrs.used_mb !== undefined && memAttrs.total_mb !== undefined)
      ? `${memAttrs.used_mb} / ${memAttrs.total_mb} MB`
      : "";
    const uptimeStr = data.uptime ? _fmtDuration(data.uptime.state) : null;

    const totalClients = data.clients ? _num(data.clients.state, 0) : 0;
    const clientCapacity = this._resolveClientCapacity(data);
    const clientAttrs = (data.clients && data.clients.attributes) || {};
    const wired = data.wired ? _num(data.wired.state, 0) : _num(clientAttrs.wired, 0);
    const wireless = data.wireless ? _num(data.wireless.state, 0) : _num(clientAttrs.wireless, 0);
    const vlans = Array.isArray(clientAttrs.vlans) ? clientAttrs.vlans : [];
    const onSsids = (data.ssids || []).filter((s) => this._isSwitchOn(s)).length;
    const totalSsids = (data.ssids || []).length;
    const devLoad = this._resolveDeviceLoad(data);

    const activeWanAttr = (data.activeWan && data.activeWan.attributes) || {};
    const activeWanName = ((data.activeWan && data.activeWan.state) || (data.internet && data.internet.attributes.active_wan) || "wan").toUpperCase();
    const wanProto = activeWanAttr.wan_ip_mode || (activeWanAttr.protocol ? String(activeWanAttr.protocol).toUpperCase() : "");
    const { wanIp, lanIp } = _extractNetworkAddrs(data);
    const ports = data.ports || [];
    const upPorts = ports.filter((p) => p.state === "up").length;

    const cpuMore = _moreInfoAttrs(data.cpu, "Klik untuk grafik CPU");
    const memMore = _moreInfoAttrs(data.memory, "Klik untuk grafik Memori");
    const cliMore = _moreInfoAttrs(data.clients, "Klik untuk grafik & riwayat Client");
    const devMore = _moreInfoAttrs(data.topology, "Klik untuk grafik & riwayat Perangkat");
    const upMore = _moreInfoAttrs(data.uptime, "Klik untuk riwayat Uptime Router");
    const wanMore = _moreInfoAttrs(data.activeWan || data.internet, "Klik untuk detail & riwayat WAN");

    const badges = this._activeSectionBadges();
    const showUptimeBadge = badges.has("uptime");
    const resChipKeys = Array.isArray(this._config.resource_chips)
      ? this._config.resource_chips
      : DEFAULT_RESOURCE_CHIPS;

    const chips = [];
    for (const key of resChipKeys) {
      if (key === "wan") {
        chips.push(["globe", wanProto ? `${activeWanName}: ${wanProto}` : `Uplink: ${activeWanName}`, wanMore]);
      } else if (key === "wifi" && totalSsids > 0) {
        chips.push(["wifi", `WiFi: ${onSsids}/${totalSsids} SSID`, ""]);
      } else if (key === "reyee") {
        chips.push(["hub", `Reyee: ${devLoad.total}/${devLoad.capacity}`, devMore]);
      } else if (key === "wan_ip" && wanIp) {
        chips.push(["globe", `IP: ${wanIp}`, _copyAttrs(wanIp, "IP WAN")]);
      } else if (key === "lan_ip" && lanIp) {
        chips.push(["lan", `LAN: ${lanIp}`, _copyAttrs(lanIp, "IP LAN")]);
      } else if (key === "uptime" && uptimeStr) {
        chips.push(["clock", `Uptime: ${uptimeStr}`, upMore]);
      } else if (key === "ports" && ports.length > 0) {
        chips.push(["rj45", `Port: ${upPorts}/${ports.length}`, ""]);
      } else if (key === "clients") {
        chips.push(["devices", `Client: ${totalClients}`, cliMore]);
      } else if (key === "vlans" && vlans.length > 0) {
        chips.push(["lan", `VLAN: ${vlans.length}`, ""]);
      }
    }

    const entityFp = [
      (data.cpu && data.cpu.entity_id) || "",
      (data.memory && data.memory.entity_id) || "",
      (data.clients && data.clients.entity_id) || "",
      (data.topology && data.topology.entity_id) || "",
      (data.uptime && data.uptime.entity_id) || "",
      (data.activeWan && data.activeWan.entity_id) || "",
      (data.internet && data.internet.entity_id) || "",
    ].join(",");
    const fp = `${cpuPct}|${cpuSource}|${memPct}|${memSub}|${uptimeStr}|${showUptimeBadge}|${totalClients}|${clientCapacity}|${wired}|${wireless}|${devLoad.total}|${devLoad.downstream}|${devLoad.capacity}|${onSsids}|${totalSsids}|${vlans.length}|${resChipKeys.join(",")}|${entityFp}|${chips.map((c) => c[1]).join(",")}`;
    this._setSectionHtml("sec-resources", "resources", fp, () => {
      const cpuTone = cpuPct !== null && cpuPct > 85 ? "bad" : (cpuPct !== null && cpuPct > 70 ? "warn" : "primary");
      const memTone = memPct !== null && memPct > 85 ? "bad" : (memPct !== null && memPct > 75 ? "warn" : "primary");
      const memCardCls = memTone === "bad" ? "bad" : (memTone === "warn" ? "warn" : "mem");
      const clientCapPct = Math.min(100, Math.round((totalClients / clientCapacity) * 100));
      const clientTone = clientCapPct > 85 ? "bad" : (clientCapPct > 70 ? "warn" : (cpuPct !== null ? "tertiary" : "primary"));
      const devCapPct = Math.min(100, Number(((devLoad.total / devLoad.capacity) * 100).toFixed(1)));
      const devTone = devCapPct > 85 ? "bad" : (devCapPct > 70 ? "warn" : "tertiary");
      const devSub = devLoad.downstream > 0 ? `Router + ${devLoad.downstream} Hilir` : "Router Standalone";

      const bentoHtml = cpuPct !== null
        ? `
          <div class="bento-hero-cpu${cpuMore ? " clickable-card" : ""}" ${cpuMore}>
            ${_wavyCircularGaugeSvg(cpuPct, "CPU", cpuPillLabel, cpuTone)}
            <span class="cpu-core-pill">${_esc(cpuPillLabel)}</span>
          </div>
          <div class="bento-stack">
            <div class="bento-metric-card ${memCardCls}${memMore ? " clickable-card" : ""}" ${memMore}>
              <div class="bento-metric-head">
                <div class="bento-metric-info">
                  <div class="bento-metric-title">Memori</div>
                  ${memSub ? `<div class="bento-metric-sub">${_esc(memSub)}</div>` : ""}
                </div>
                <div class="bento-metric-pct">${memPct !== null ? `${Math.round(memPct)}%` : "--"}</div>
              </div>
              ${_m3ProgressBarHtml(memPct ?? 0, memTone, false)}
            </div>
            <div class="bento-metric-card st${cliMore ? " clickable-card" : ""}" ${cliMore}>
              <div class="bento-metric-head">
                <div class="bento-metric-info">
                  <div class="bento-metric-title">Beban Client</div>
                  <div class="bento-metric-sub">Kabel ${wired} • WiFi ${wireless}</div>
                </div>
                <div class="bento-metric-pct">${totalClients}<span class="bento-metric-cap">/${clientCapacity}</span></div>
              </div>
              ${_m3ProgressBarHtml(clientCapPct, clientTone, true)}
            </div>
          </div>
        `
        : `
          <div class="bento-hero-cpu${memMore ? " clickable-card" : ""}" ${memMore}>
            ${_wavyCircularGaugeSvg(memPct, "RAM", memSub, memTone)}
            ${memSub ? `<span class="cpu-core-pill">${_esc(memSub)}</span>` : ""}
          </div>
          <div class="bento-stack">
            <div class="bento-metric-card mem${cliMore ? " clickable-card" : ""}" ${cliMore}>
              <div class="bento-metric-head">
                <div class="bento-metric-info">
                  <div class="bento-metric-title">Beban Client</div>
                  <div class="bento-metric-sub">Kabel ${wired} • WiFi ${wireless}</div>
                </div>
                <div class="bento-metric-pct">${totalClients}<span class="bento-metric-cap">/${clientCapacity}</span></div>
              </div>
              ${_m3ProgressBarHtml(clientCapPct, clientTone, true)}
            </div>
            <div class="bento-metric-card st${devMore ? " clickable-card" : ""}" ${devMore}>
              <div class="bento-metric-head">
                <div class="bento-metric-info">
                  <div class="bento-metric-title">Beban Perangkat</div>
                  <div class="bento-metric-sub">${_esc(devSub)}</div>
                </div>
                <div class="bento-metric-pct">${devLoad.total}<span class="bento-metric-cap">/${devLoad.capacity}</span></div>
              </div>
              ${_m3ProgressBarHtml(devCapPct, devTone, false)}
            </div>
          </div>
        `;

      return `
        <div class="section-title">
          <span>Sumber Daya Router</span>
          ${showUptimeBadge && uptimeStr ? `<span class="section-meta${upMore ? " clickable" : ""}" ${upMore}>Uptime ${_esc(uptimeStr)}</span>` : ""}
        </div>
        <div class="bento-compute">${bentoHtml}</div>
        ${chips.length ? `<div class="hw-chips">${chips.map(([ico, txt, moreAttr]) => `<span class="hw-chip${moreAttr ? " clickable" : ""}" ${moreAttr}>${_uiIconSvg(ico)} ${_esc(txt)}</span>`).join("")}</div>` : ""}
      `;
    });
  }

  _syncNetworkBridgeMotion(bridgeSlot, netStyle, speedMode, downVal, upVal, wanLabel, speedUnit = "mbps") {
    if (!bridgeSlot) return;
    const effectiveMode = this._config.animations === false ? "off" : speedMode;
    const downM = _calcFlowMetrics(downVal, effectiveMode);
    const upM = _calcFlowMetrics(upVal, effectiveMode);

    const classes = ["flow-bridge", `style-${netStyle}`];
    if (effectiveMode === "off") classes.push("bridge-static");
    if (downM.idle) classes.push("is-down-idle");
    if (upM.idle) classes.push("is-up-idle");
    if (downM.idle && upM.idle) classes.push("is-idle");
    const nextCls = classes.join(" ");
    if (bridgeSlot.className !== nextCls) bridgeSlot.className = nextCls;

    if (bridgeSlot.dataset) {
      bridgeSlot.dataset.netStyle = netStyle;
      bridgeSlot.dataset.speedMode = effectiveMode;
      bridgeSlot.dataset.downRate = downM.rate.toFixed(2);
      bridgeSlot.dataset.upRate = upM.rate.toFixed(2);
    }

    if (bridgeSlot.style && typeof bridgeSlot.style.setProperty === "function") {
      const combAmp = Math.max(downM.amp, upM.amp).toFixed(2);
      bridgeSlot.style.setProperty("--flow-amp", combAmp);
      bridgeSlot.style.setProperty("--flow-down-op", String(downM.op));
      bridgeSlot.style.setProperty("--flow-up-op", String(upM.op));

      if (typeof bridgeSlot.getAnimations === "function" && effectiveMode !== "off") {
        bridgeSlot.style.setProperty("--flow-down-base", "2.20s");
        bridgeSlot.style.setProperty("--flow-up-base", "2.20s");
        bridgeSlot.style.setProperty("--flow-spec-base", "1.80s");
        const combRate = Math.max(downM.rate, upM.rate);
        for (const anim of bridgeSlot.getAnimations({ subtree: true })) {
          const name = String(anim.animationName || "");
          try {
            if (name.startsWith("egFlowDown")) {
              anim.playbackRate = downM.rate;
            } else if (name.startsWith("egFlowUp")) {
              anim.playbackRate = upM.rate;
            } else if (name.startsWith("egFlowSpec") || name.startsWith("egFlowLed")) {
              anim.playbackRate = combRate;
            }
          } catch (_err) {
            // Defensive guard across partial Web Animations implementations
          }
        }
      } else {
        bridgeSlot.style.setProperty("--flow-down-base", downM.dur);
        bridgeSlot.style.setProperty("--flow-up-base", upM.dur);
        const combDur = Math.min(parseFloat(downM.dur), parseFloat(upM.dur));
        bridgeSlot.style.setProperty("--flow-spec-base", `${Math.max(0.45, combDur).toFixed(2)}s`);
      }
    }

    if (typeof bridgeSlot.querySelector === "function") {
      const wanEl = bridgeSlot.querySelector(".bridge-wan-lbl");
      if (wanEl && wanEl.textContent !== wanLabel) wanEl.textContent = wanLabel;
      if (netStyle === "rail") {
        const pillVal = bridgeSlot.querySelector(".mid-pill-val");
        if (pillVal) {
          const total = (downVal || 0) + (upVal || 0);
          const label = (downVal === null && upVal === null)
            ? wanLabel
            : (total < 0.05
                ? `${wanLabel} • Idle`
                : `${wanLabel} • ${_formatTrafficRate(total, speedUnit, 1).compactText}`);
          if (pillVal.textContent !== label) pillVal.textContent = label;
        }
      }
    }
  }

  _renderTraffic(data) {
    const wrap = this.shadowRoot.getElementById("sec-traffic-wrap");
    if (!wrap) return;
    const isForced = this._config.card_mode === "traffic";
    if (!isForced && this._config.show_traffic === false) {
      wrap.classList.add("hidden");
      return;
    }
    wrap.classList.remove("hidden");

    if (data._isPreview) {
      this._hadPreviewTraffic = true;
    } else if (this._hadPreviewTraffic) {
      this._hadPreviewTraffic = false;
      this._downHistory = [];
      this._upHistory = [];
      this._peakDown = 0;
      this._peakUp = 0;
      this._lastFlowStamp = "";
    }

    const downVal = _toMbps(data.wanDown);
    const upVal = _toMbps(data.wanUp);
    const downTs = data.wanDown ? (data.wanDown.last_reported || data.wanDown.last_updated || "") : "";
    const upTs = data.wanUp ? (data.wanUp.last_reported || data.wanUp.last_updated || "") : "";
    this._recordTraffic(downVal, upVal, downTs, upTs);

    const rawWan = (data.activeWan && data.activeWan.state) || (data.internet && data.internet.attributes.active_wan) || "wan";
    const wanLabel = (rawWan && rawWan !== "unknown" ? rawWan : "wan").toUpperCase();
    const pubIp = (data.publicIp && data.publicIp.state && data.publicIp.state !== "unknown")
      ? data.publicIp.state
      : ((data.activeWan && data.activeWan.attributes.public_ip) || (data.internet && data.internet.attributes.public_ip) || "");
    const metaText = pubIp ? `${wanLabel} • ${pubIp}` : wanLabel;
    const metaEl = this.shadowRoot.getElementById("net-iface-meta");
    const showWanBadge = this._activeSectionBadges().has("traffic_wan");
    if (metaEl) {
      metaEl.classList.toggle("hidden", !showWanBadge);
      if (metaEl.textContent !== metaText) metaEl.textContent = metaText;
      metaEl.classList.toggle("clickable", Boolean(pubIp));
      if (pubIp) {
        if (metaEl.dataset) {
          metaEl.dataset.action = "copy-ip";
          metaEl.dataset.ip = pubIp;
        }
        metaEl.title = "Klik untuk salin IP Publik";
      } else {
        if (metaEl.dataset) {
          delete metaEl.dataset.action;
          delete metaEl.dataset.ip;
        }
        metaEl.title = "";
      }
    }

    const netStyle = NETWORK_STYLES[this._config.network_style] ? this._config.network_style : "fiber";
    const speedMode = NETWORK_SPEED_MODES[this._config.network_speed_mode] ? this._config.network_speed_mode : "realtime";
    const speedUnit = SPEED_UNITS[this._config.speed_unit] ? this._config.speed_unit : "mbps";
    const bridgeSlot = this.shadowRoot.getElementById("net-bridge-slot");
    if (bridgeSlot) {
      if (netStyle === "none") {
        bridgeSlot.classList.add("hidden");
      } else {
        bridgeSlot.classList.remove("hidden");
        this._setSectionHtml("net-bridge-slot", "netBridge", netStyle, () => _networkBridgeHtml(netStyle, wanLabel));
        this._syncNetworkBridgeMotion(bridgeSlot, netStyle, speedMode, downVal, upVal, wanLabel, speedUnit);
      }
    }

    const downFmt = _formatTrafficRate(downVal, speedUnit, 2);
    const upFmt = _formatTrafficRate(upVal, speedUnit, 2);
    const peakDownText = _formatPeakRate(this._peakDown, speedUnit);
    const peakUpText = _formatPeakRate(this._peakUp, speedUnit);
    const downMore = _moreInfoAttrs(data.wanDown, "Klik untuk grafik riwayat Download");
    const upMore = _moreInfoAttrs(data.wanUp, "Klik untuk grafik riwayat Upload");
    const fp = `${speedUnit}|${(data.wanDown && data.wanDown.entity_id) || ""}|${(data.wanUp && data.wanUp.entity_id) || ""}|${downVal}|${upVal}|${this._peakDown}|${this._peakUp}|${this._downHistory.join(",")}|${this._upHistory.join(",")}`;
    this._setSectionHtml("sec-traffic", "traffic", fp, () => `
      <div class="flow-card down${downMore ? " clickable-card" : ""}" ${downMore}>
        <div class="flow-head"><span class="flow-lbl">${_uiIconSvg("down")} Download</span><span class="flow-peak">Peak ${_esc(peakDownText)}</span></div>
        <div class="flow-val">${_esc(downFmt.valueText)}<span class="flow-unit">${_esc(downFmt.unitText)}</span></div>
        ${_smoothSparkSvg(this._downHistory, "var(--md-sys-color-primary)", "egDownGrad")}
      </div>
      <div class="flow-card up${upMore ? " clickable-card" : ""}" ${upMore}>
        <div class="flow-head"><span class="flow-lbl">${_uiIconSvg("up")} Upload</span><span class="flow-peak">Peak ${_esc(peakUpText)}</span></div>
        <div class="flow-val">${_esc(upFmt.valueText)}<span class="flow-unit">${_esc(upFmt.unitText)}</span></div>
        ${_smoothSparkSvg(this._upHistory, "var(--md-sys-color-tertiary)", "egUpGrad")}
      </div>
    `);
  }

  _renderPorts(data) {
    const el = this.shadowRoot.getElementById("sec-ports");
    const ports = data.ports || [];
    const isForced = this._config.card_mode === "ports";
    if (!isForced && this._config.show_ports === false) {
      el.classList.add("hidden");
      return;
    }
    if (ports.length === 0) {
      if (isForced) {
        el.classList.remove("hidden");
        this._setSectionHtml("sec-ports", "ports", "empty", () => `<div class="empty-msg">Belum ada sensor Port Fisik RJ45 yang aktif.</div>`);
      } else {
        el.classList.add("hidden");
      }
      return;
    }
    el.classList.remove("hidden");

    const activeWanAttrs = (data.activeWan && data.activeWan.attributes) || {};

    const resolvePortInfo = (p) => {
      const a = p.attributes || {};
      const role = String(a.role || "");
      const isWan = role.toUpperCase().startsWith("WAN") || String(a.interface_type || "").toUpperCase() === "WAN";
      const portVlans = isWan ? [] : (Array.isArray(a.vlans) ? a.vlans : []);
      const ip = a.ip || (isWan ? (activeWanAttrs.public_ip || (data.publicIp && data.publicIp.state) || "") : "");
      const gateway = a.gateway || (isWan ? (activeWanAttrs.gateway || "") : "");
      const protocol = a.protocol || (isWan ? (activeWanAttrs.protocol || "") : "");
      const protoLow = String(protocol || "").toLowerCase();
      const wanCode = a.wan_mode_code || (protoLow.includes("static") ? "S" : protoLow.includes("pppoe") ? "P" : (protoLow.includes("dhcp") || protoLow.includes("dynamic")) ? "D" : "");
      const wanModeLabel = a.wan_ip_mode || (protoLow.includes("static") ? "Static IP" : protoLow.includes("pppoe") ? "PPPoE" : (protoLow.includes("dhcp") || protoLow.includes("dynamic")) ? "Dynamic IP" : "");
      const cidr = a.cidr || (!isWan && portVlans[0] ? (portVlans[0].cidr || "") : "");
      const vlanMode = a.vlan_mode || (!isWan ? (portVlans.length > 1 ? "trunk" : portVlans.length === 1 ? "access" : "") : "");
      const alias = a.alias ? String(a.alias).trim() : "";
      const interfaceType = a.interface_type || (isWan ? "WAN" : (vlanMode === "trunk" ? "Trunk" : vlanMode === "access" ? "Access" : ""));
      const vlanLabel = a.vlan_label || "";
      return { a, role, isWan, portVlans, ip, gateway, protocol, wanCode, wanModeLabel, cidr, vlanMode, alias, interfaceType, vlanLabel };
    };

    const badges = this._activeSectionBadges();
    const showPortsActive = badges.has("ports_active");
    const showPortsHint = badges.has("ports_hint");
    const fp = [
      this._selectedPortId || "",
      showPortsActive ? "1" : "0",
      showPortsHint ? "1" : "0",
      activeWanAttrs.public_ip || "",
      activeWanAttrs.gateway || "",
      activeWanAttrs.protocol || "",
      ...ports.map((p) => {
        const info = resolvePortInfo(p);
        const a = info.a;
        const vKey = info.portVlans.map((v) => `${v.name || ""}:${v.vlan_id || ""}:${v.gateway || ""}:${v.count ?? ""}`).join(",");
        return `${p.entity_id}:${p.state}:${a.speed_mbps}:${a.panel}:${a.role}:${info.ip}:${info.gateway}:${info.cidr}:${info.vlanMode}:${info.interfaceType}:${info.vlanLabel}:${info.alias}:${info.wanModeLabel}:${vKey}`;
      }),
    ].join("|");

    this._setSectionHtml("sec-ports", "ports", fp, () => {
      const upCount = ports.filter((p) => p.state === "up").length;
      const tiles = ports.map((p) => {
        const info = resolvePortInfo(p);
        const a = info.a;
        const pid = String(a.port_id || p.entity_id);
        const isUp = p.state === "up";
        const speed = _num(a.speed_mbps, 0);
        const ledColor = !isUp ? "var(--md-sys-color-outline)" : speed >= 1000 ? "var(--md-sys-color-success)" : "var(--md-sys-color-warning)";
        const speedText = !isUp ? "Off" : speed >= 1000 ? `${speed / 1000}G` : `${speed}M`;
        const panel = a.panel || pid;
        const selected = this._selectedPortId === pid;
        const shapeKey = selected ? "cookie12_40" : (info.isWan ? "clover4_40" : "squircle_40");
        const toneClass = selected ? "primary" : (isUp ? (speed >= 1000 ? "ok" : "warn") : "neutral");

        let subRole = info.role || "LAN";
        if (info.alias) {
          subRole = info.alias;
        } else if (info.isWan) {
          subRole = info.wanCode ? `WAN • ${info.wanCode}` : (info.role || "WAN");
        } else if (info.vlanMode === "trunk" && info.portVlans.length) {
          subRole = `Trunk • ${info.portVlans.length}V`;
        } else if (info.vlanMode === "access") {
          subRole = info.vlanLabel === "Default VLAN"
            ? "Default"
            : (info.portVlans[0] && info.portVlans[0].vlan_id ? `VLAN ${info.portVlans[0].vlan_id}` : "Access");
        }
        const tip = [
          panel,
          isUp ? `${speed} Mb/s` : "Down",
          info.interfaceType || "",
          info.vlanLabel || "",
          info.alias ? `Alias: ${info.alias}` : "",
          info.ip ? `IP ${info.ip}` : "",
        ].filter(Boolean).join(" • ");

        return `
          <div class="port-tile ${isUp ? "is-up" : ""} ${selected ? "selected" : ""}" data-action="inspect-port" data-port-id="${_esc(pid)}" title="${_esc(tip)}">
            <div class="port-top">
              <span class="port-led ${isUp ? "blink" : ""}" style="background:${ledColor}"></span>
              <span class="port-label">${_esc(panel)}</span>
            </div>
            ${_shapeIconBadgeHtml(shapeKey, _uiIconSvg(info.isWan ? "globe" : "rj45"), toneClass)}
            <div class="port-speed-row">
              <span class="port-speed" style="color:${isUp ? "var(--md-sys-color-on-surface)" : "var(--md-sys-color-on-surface-variant)"}">${_esc(speedText)}</span>
              ${info.isWan && info.wanCode ? `<span class="port-wan-code" title="${_esc(info.wanModeLabel)}">${_esc(info.wanCode)}</span>` : ""}
            </div>
            <div class="port-role">${_esc(subRole)}</div>
          </div>
        `;
      }).join("");

      let inspectorHtml = "";
      if (this._selectedPortId) {
        const selPort = ports.find((p) => String((p.attributes || {}).port_id || p.entity_id) === this._selectedPortId);
        if (selPort) {
          const info = resolvePortInfo(selPort);
          const a = info.a;
          const panel = a.panel || this._selectedPortId;
          const isUp = selPort.state === "up";
          const speed = _num(a.speed_mbps, 0);
          let modeBadge = info.role || "LAN";
          if (info.isWan) {
            modeBadge = info.wanModeLabel ? `WAN • ${info.wanModeLabel}` : (info.protocol ? `WAN • ${String(info.protocol).toUpperCase()}` : "WAN");
          } else if (info.interfaceType) {
            modeBadge = info.interfaceType;
          }

          const kvRows = [
            `<div class="m3-seg-item kv-seg"><span style="color:var(--md-sys-color-on-surface-variant);display:inline-flex;align-items:center;gap:6px">${_uiIconSvg("tune")}<span>Interface Type</span></span><strong>${_esc(info.isWan ? (info.wanModeLabel ? `WAN (${info.wanModeLabel})` : "WAN") : (info.interfaceType || info.role || "LAN"))}</strong></div>`,
          ];
          if (!info.isWan) {
            let vlanVal = info.vlanLabel || (info.portVlans.length ? info.portVlans.map((v) => v.name).join(", ") : "Terhubung ke Switch LAN");
            if (info.vlanMode === "trunk" && a.native_vlan && !vlanVal.includes("Native")) {
              vlanVal = `${vlanVal} • Native: ${a.native_vlan}`;
            }
            kvRows.push(`<div class="m3-seg-item kv-seg"><span style="color:var(--md-sys-color-on-surface-variant);display:inline-flex;align-items:center;gap:6px">${_uiIconSvg("lan")}<span>VLAN</span></span><strong>${_esc(vlanVal)}</strong></div>`);
          }
          if (info.alias) {
            kvRows.push(`<div class="m3-seg-item kv-seg"><span style="color:var(--md-sys-color-on-surface-variant);display:inline-flex;align-items:center;gap:6px">${_uiIconSvg("label")}<span>Interface Alias</span></span><strong>${_esc(info.alias)}</strong></div>`);
          }

          const specPills = [
            `<span class="hw-chip">${_uiIconSvg("bolt")} Kecepatan: ${_esc(speed)} Mb/s</span>`,
          ];
          if (a.duplex) {
            specPills.push(`<span class="hw-chip">${_uiIconSvg("swap")} Duplex: ${_esc(a.duplex)}</span>`);
          }
          if (info.ip && info.ip !== "unknown") {
            specPills.push(`<button type="button" class="hw-chip clickable" data-action="copy-text" data-value="${_esc(info.ip)}" data-label="${_esc(`IP Port ${panel}`)}" title="Klik untuk salin IP">${_uiIconSvg("globe")} ${_esc(info.ip)} ${_uiIconSvg("copy")}</button>`);
          }
          if (info.isWan && info.gateway) {
            specPills.push(`<span class="hw-chip">${_uiIconSvg("alt_route")} GW: ${_esc(info.gateway)}</span>`);
          } else if (!info.isWan && info.cidr) {
            specPills.push(`<span class="hw-chip">${_uiIconSvg("lan")} Subnet: ${_esc(info.cidr)}</span>`);
          }
          if (a.poe_enabled) {
            specPills.push(`<span class="hw-chip">${_uiIconSvg("bolt")} PoE Aktif</span>`);
          }

          let vlansHtml = "";
          if (!info.isWan && info.portVlans.length > 0) {
            const chips = info.portVlans.map((v) => {
              const meta = _vlanMeta(v.name);
              return `
                <button type="button" class="port-vlan-chip" data-action="jump-vlan" data-vlan="${_esc(v.name)}" title="Filter client pada VLAN ${_esc(v.name)}">
                  ${_uiIconSvg(meta.icon)}
                  <span>${_esc(v.name || "VLAN")}</span>
                  ${v.vlan_id ? `<span style="opacity:0.8">VLAN ${_esc(v.vlan_id)}</span>` : ""}
                  ${v.gateway ? `<span style="opacity:0.8">• ${_esc(v.gateway)}</span>` : ""}
                  ${v.isolated ? _uiIconSvg("lock") : ""}
                  ${(v.count !== undefined && v.count !== null) ? `<span class="port-vlan-cnt">${_esc(v.count)}</span>` : ""}
                </button>
              `;
            }).join("");
            vlansHtml = `
              <div class="port-insp-vlans">
                <div class="port-insp-vhead">
                  <span>VLAN pada Port (${info.portVlans.length})</span>
                  <span>Ketuk VLAN untuk filter client</span>
                </div>
                <div class="port-vlan-list">${chips}</div>
              </div>
            `;
          }

          inspectorHtml = `
            <div class="port-inspector">
              <div class="port-insp-head">
                <div class="port-insp-title">
                  <span>Port ${_esc(panel)}</span>
                  <span class="badge ${isUp ? "ok" : ""}">${_esc(selPort.state.toUpperCase())}</span>
                  <span class="badge primary">${_esc(modeBadge)}</span>
                </div>
                <div class="port-insp-actions">
                  <button class="mini-btn tonal" data-action="more-info" data-entity="${_esc(selPort.entity_id)}">${_uiIconSvg("open")} Detail HA</button>
                  <button class="mini-btn icon-only" data-action="close-port" aria-label="Tutup">${_uiIconSvg("close")}</button>
                </div>
              </div>
              <div class="m3-seg-list">${kvRows.join("")}</div>
              <div class="port-insp-specs">${specPills.join("")}</div>
              ${vlansHtml}
            </div>
          `;
        }
      }

      const rightBadges = [
        showPortsActive ? `<span class="faceplate-badge ${upCount === 0 ? "warn" : ""}">${upCount}/${ports.length} Aktif</span>` : "",
        showPortsHint ? `<span class="section-meta">Ketuk port</span>` : "",
      ].filter(Boolean).join("");
      return `
        <div class="section-title">
          <span>Port Fisik RJ45</span>
          ${rightBadges ? `<span class="section-title-right">${rightBadges}</span>` : ""}
        </div>
        <div class="faceplate-shell">
          <div class="faceplate ${ports.length > 6 ? "scroll" : ""}" style="--port-count:${Math.min(Math.max(ports.length, 1), 6)}">${tiles}</div>
        </div>
        ${inspectorHtml}
      `;
    });
  }

  _renderDevices(data) {
    const el = this.shadowRoot.getElementById("sec-devices");
    if (!el) return;
    const topoDevs = (data.topology && data.topology.attributes && data.topology.attributes.devices) || [];
    const isForced = this._config.card_mode === "devices";
    if (!isForced && this._config.show_devices === false) {
      el.classList.add("hidden");
      return;
    }
    if (topoDevs.length === 0) {
      if (isForced) {
        el.classList.remove("hidden");
        this._setSectionHtml("sec-devices", "devices", "empty", () => `<div class="empty-msg">Belum ada Access Point / perangkat Reyee terdeteksi.</div>`);
      } else {
        el.classList.add("hidden");
      }
      return;
    }
    el.classList.remove("hidden");

    const devLoad = this._resolveDeviceLoad(data);
    const gwModel = String((data.gateway && data.gateway.state) || "EG105G-V3").replace(/^RG-/i, "");
    const showDevBadge = this._activeSectionBadges().has("devices_count");
    const fp = `${showDevBadge ? "1" : "0"}|${this._expandedDeviceKey || ""}|${devLoad.total}|${devLoad.capacity}|${gwModel}|${JSON.stringify(topoDevs)}`;

    this._setSectionHtml("sec-devices", "devices", fp, () => {
      const linkText = (d) => {
        if (d.parent_port && d.uplink_port) return `${d.parent_port} ↔ ${d.uplink_port}`;
        if (d.parent_port) return `Port ${d.parent_port}`;
        if (d.uplink_port) return `Uplink ${d.uplink_port}`;
        return "";
      };
      const isApDev = (d) => {
        const up = String(d.role || d.type || d.model || "").toUpperCase();
        return up.includes("AP") || up.includes("RAP") || up.includes("EAP") || up.includes("WIFI");
      };

      const topoStripHtml = `
        <div class="topo-mini">
          ${topoDevs.map((d) => {
            const linkLbl = linkText(d);
            const medLbl = d.wireless_link ? "Mesh" : "Kabel";
            const midLbl = linkLbl ? `${linkLbl} • ${medLbl}` : medLbl;
            const ap = isApDev(d);
            const titleShort = d.name || d.model || "Reyee";
            return `
              <div class="topo-edge">
                <span class="topo-node">${_uiIconSvg("router")} <span>${_esc(gwModel)}</span></span>
                <div class="topo-link">
                  <span class="topo-wire"></span>
                  <span class="topo-link-lbl">${_esc(midLbl)}</span>
                  <span class="topo-wire"></span>
                </div>
                <span class="topo-node ${d.online ? "ap" : "off"}">
                  ${_uiIconSvg(ap ? "wifi" : "hub")}
                  <span>${_esc(titleShort)}</span>
                </span>
              </div>
            `;
          }).join("")}
        </div>
      `;

      const rowsHtml = topoDevs.map((d, idx) => {
        const devKey = String(d.sn || d.mac || d.ip || d.name || idx);
        const expanded = this._expandedDeviceKey === devKey;
        const ap = isApDev(d);
        const linkLbl = linkText(d);
        const fwShort = d.firmware ? String(d.firmware).split(";")[0].trim() : "";
        const subParts = [d.ip || "-", linkLbl, fwShort].filter(Boolean);
        const hasClients = d.clients !== undefined && d.clients !== null;

        let detailHtml = "";
        if (expanded) {
          const metaPairs = [
            ["Model", d.model || d.type || "-"],
            ["Role / Tipe", d.role || d.type || (ap ? "AP" : "Device")],
            ["IP Address", d.ip || "-"],
            ["MAC Address", d.mac ? String(d.mac).toUpperCase() : "-"],
            ["Serial Number", d.sn || "-"],
            ["Firmware", fwShort || "-"],
            ["Uplink", linkLbl ? `${linkLbl} • ${d.wireless_link ? "Mesh WiFi" : "Kabel"}` : (d.wireless_link ? "Mesh WiFi" : "Terhubung")],
            ["Client Aktif", hasClients ? `${d.clients} Client` : "-"],
          ];
          if (d.hardware) metaPairs.push(["Hardware", `v${d.hardware}`]);

          detailHtml = `
            <div class="row-detail">
              <div class="dev-meta-grid">
                ${metaPairs.map(([k, v]) => `
                  <div class="dev-meta-item">
                    <span class="dev-meta-k">${_esc(k)}</span>
                    <span class="dev-meta-v">${_esc(v)}</span>
                  </div>
                `).join("")}
              </div>
              <div class="row-detail-actions">
                ${d.ip ? `<button type="button" class="mini-btn" data-action="copy-text" data-value="${_esc(d.ip)}" data-label="IP Perangkat">${_uiIconSvg("copy")} Salin IP</button>` : ""}
                ${d.mac ? `<button type="button" class="mini-btn" data-action="copy-text" data-value="${_esc(String(d.mac).toUpperCase())}" data-label="MAC Perangkat">${_uiIconSvg("copy")} Salin MAC</button>` : ""}
                <button type="button" class="mini-btn tonal" data-action="jump-clients" data-filter="${ap ? "wireless" : "wired"}">${_uiIconSvg(ap ? "wifi" : "cable")} ${ap ? "Lihat Client WiFi" : "Lihat Client Kabel"}</button>
              </div>
            </div>
          `;
        }

        return `
          <div class="m3-seg-item dev-row ${expanded ? "is-expanded" : ""}" data-action="expand-device" data-dev-key="${_esc(devKey)}">
            <div class="row-top">
              <div class="row-left">
                ${_shapeIconBadgeHtml(ap ? "clover4_40" : "squircle_40", _uiIconSvg(ap ? "wifi" : "hub"), d.online ? "primary" : "bad")}
                <div class="row-meta">
                  <div class="row-title">
                    <span>${_esc(d.name || d.model || "Reyee AP")}</span>
                    ${d.model ? `<span class="ap-model-chip">${_esc(d.model)}</span>` : ""}
                    <span class="badge ${d.online ? "ok" : "bad"}">${d.online ? "Online" : "Offline"}</span>
                  </div>
                  <div class="row-sub">${_esc(subParts.join(" • "))}</div>
                </div>
              </div>
              <div class="row-actions">
                ${hasClients ? `<span class="ap-clients-pill">${_uiIconSvg("group")} ${_esc(d.clients)} Client</span>` : ""}
              </div>
            </div>
            ${detailHtml}
          </div>
        `;
      }).join("");

      const devMore = _moreInfoAttrs(data.topology, "Klik untuk riwayat Perangkat Reyee");
      return `
        <div class="section-title">
          <span>Access Point &amp; Reyee</span>
          ${showDevBadge ? `<span class="section-meta${devMore ? " clickable" : ""}" ${devMore}>${devLoad.total}/${devLoad.capacity} Perangkat</span>` : ""}
        </div>
        ${topoStripHtml}
        <div class="m3-seg-list">${rowsHtml}</div>
      `;
    });
  }

  _renderVlans(data) {
    const el = this.shadowRoot.getElementById("sec-vlans");
    const clientAttrs = (data.clients && data.clients.attributes) || {};
    const vlans = Array.isArray(clientAttrs.vlans) ? clientAttrs.vlans : [];
    const isForced = this._config.card_mode === "vlans";
    if (!isForced && this._config.show_vlans === false) {
      el.classList.add("hidden");
      return;
    }
    if (vlans.length === 0) {
      if (isForced) {
        el.classList.remove("hidden");
        this._setSectionHtml("sec-vlans", "vlans", "empty", () => `<div class="empty-msg">Belum ada segmen VLAN terdeteksi pada router.</div>`);
      } else {
        el.classList.add("hidden");
      }
      return;
    }
    el.classList.remove("hidden");

    const showVlanBadge = this._activeSectionBadges().has("vlans_count");
    const fp = `${showVlanBadge ? "1" : "0"}|${JSON.stringify(vlans)}`;
    this._setSectionHtml("sec-vlans", "vlans", fp, () => `
      <div class="section-title">
        <span>Segmen Jaringan &amp; VLAN</span>
        ${showVlanBadge ? `<span class="section-meta">${vlans.length} Segmen</span>` : ""}
      </div>
      <div class="vlan-card-grid">
        ${vlans.map((v) => {
          const meta = _vlanMeta(v.name);
          const ssids = Array.isArray(v.ssids) ? v.ssids : [];
          const anyOn = ssids.some((s) => s.enabled);
          const toneCls = meta.tone === "iot" ? "tertiary" : meta.tone === "cctv" ? "secondary" : "primary";
          const wifiHtml = ssids.length > 0
            ? `<span class="badge ${anyOn ? "ok" : ""}">${_uiIconSvg(anyOn ? "wifi" : "wifi_off")} WiFi ${anyOn ? "On" : "Off"}</span>`
            : `<span class="badge">${_uiIconSvg("cable")} Kabel</span>`;
          return `
            <button class="vlan-card" data-action="jump-vlan" data-vlan="${_esc(v.name)}">
              <div class="vlan-card-top">
                <span class="vlan-card-name">
                  ${_shapeIconBadgeHtml(meta.shape, _uiIconSvg(meta.icon), toneCls)}
                  <span>${_esc(v.name)}</span>
                </span>
                <span class="vlan-card-cnt">${Number(v.count || 0)}</span>
              </div>
              <div class="vlan-card-meta">
                <span>VLAN ${_esc(v.vlan_id || "-")}</span>
                ${v.cidr ? `<span>• ${_esc(v.cidr)}</span>` : ""}
              </div>
              <div style="display:flex;align-items:center;gap:5px;flex-wrap:wrap">
                ${wifiHtml}
                ${v.isolated ? `<span class="badge warn">${_uiIconSvg("lock")} Terisolasi</span>` : ""}
              </div>
            </button>
          `;
        }).join("")}
      </div>
    `);
  }

  _renderStats(data) {
    const el = this.shadowRoot.getElementById("sec-stats");
    const isForced = this._config.card_mode === "stats";
    if (!isForced && this._config.show_stats === false) {
      el.classList.add("hidden");
      return;
    }
    el.classList.remove("hidden");

    const clientAttrs = (data.clients && data.clients.attributes) || {};
    const totalClients = data.clients ? _num(data.clients.state, 0) : 0;
    const wired = data.wired ? _num(data.wired.state, 0) : _num(clientAttrs.wired, 0);
    const wireless = data.wireless ? _num(data.wireless.state, 0) : _num(clientAttrs.wireless, 0);
    const blocked = data.blocked ? _num(data.blocked.state, 0) : 0;
    const useMoreInfo = this._config.card_mode && this._config.card_mode !== "full";

    const tileAttr = (filterName, entityObj, hint) => (
      useMoreInfo && entityObj && entityObj.entity_id
        ? _moreInfoAttrs(entityObj, hint)
        : `data-action="jump-clients" data-filter="${filterName}"`
    );

    const fp = `${this._config.card_mode || "full"}|${totalClients}|${wired}|${wireless}|${blocked}`;
    this._setSectionHtml("sec-stats", "stats", fp, () => `
      <div class="stat-grid">
        <div class="stat-tile" ${tileAttr("all", data.clients, "Riwayat Total Client")}>
          <div class="stat-num">${totalClients}</div>
          <div class="stat-lbl">Total Client</div>
        </div>
        <div class="stat-tile" ${tileAttr("wired", data.wired || data.clients, "Riwayat Client Kabel")}>
          <div class="stat-num">${wired}</div>
          <div class="stat-lbl">Client Kabel</div>
        </div>
        <div class="stat-tile" ${tileAttr("wireless", data.wireless || data.clients, "Riwayat Client WiFi")}>
          <div class="stat-num">${wireless}</div>
          <div class="stat-lbl">Client WiFi</div>
        </div>
        <div class="stat-tile ${blocked > 0 ? "has-update" : ""}" ${tileAttr("blocked", data.blocked || data.clients, "Riwayat Client Diblokir")}>
          <div class="stat-num">${blocked}</div>
          <div class="stat-lbl">Diblokir</div>
        </div>
      </div>
    `);
  }

  _renderClientsSection(data) {
    const defs = [
      ["all", "Semua"],
      ["wireless", "WiFi"],
      ["wired", "Kabel"],
      ["blocked", "Diblokir"],
    ];
    this._setSectionHtml("client-filters", "clientFilters", this._filter, () =>
      defs.map(([k, lbl]) => `
        <button class="filter-pill ${this._filter === k ? "active" : ""}" data-action="filter-clients" data-filter="${k}">
          ${this._filter === k ? _uiIconSvg("check") : ""}<span>${lbl}</span>
        </button>
      `).join("")
    );

    const vlansList = (data.clients && data.clients.attributes && Array.isArray(data.clients.attributes.vlans))
      ? data.clients.attributes.vlans
      : [];
    const vlanEl = this.shadowRoot.getElementById("client-vlan-filters");
    if (vlanEl) {
      vlanEl.classList.toggle("hidden", vlansList.length === 0);
      this._setSectionHtml("client-vlan-filters", "clientVlanFilters", `${this._vlanFilter}|${JSON.stringify(vlansList.map((v) => [v.name, v.count]))}`, () => {
        if (vlansList.length === 0) return "";
        return [
          `<button class="filter-pill ${this._vlanFilter === "all" ? "active" : ""}" data-action="filter-vlan" data-vlan="all">${this._vlanFilter === "all" ? _uiIconSvg("check") : ""}<span>Semua VLAN</span></button>`,
          ...vlansList.map((v) => `
            <button class="filter-pill ${this._vlanFilter === v.name ? "active" : ""}" data-action="filter-vlan" data-vlan="${_esc(v.name)}">
              ${this._vlanFilter === v.name ? _uiIconSvg("check") : _uiIconSvg(_vlanMeta(v.name).icon)}<span>${_esc(v.name)} (${Number(v.count || 0)})</span>
            </button>
          `),
        ].join("");
      });
    }

    const sortBtn = this.shadowRoot.getElementById("client-sort-btn");
    const sortText = this._sortBy === "traffic" ? "Urut: Traffic" : "Urut: Nama";
    if (sortBtn) sortBtn.innerHTML = `${_uiIconSvg("sort")}<span>${_esc(sortText)}</span>`;
    this._renderClientsList(data);
  }

  _renderClientsList(data) {
    const listEl = this.shadowRoot.getElementById("client-list");
    const isForced = this._config.card_mode === "clients";
    if (!isForced && this._config.show_clients === false) {
      this._setSectionHtml("client-list", "clientsList", "hidden", () =>
        `<div class="empty-msg">Daftar client disembunyikan di konfigurasi card.</div>`
      );
      return;
    }

    const countLbl = this.shadowRoot.getElementById("clients-count-lbl");
    const activeClients = (data.clients && data.clients.attributes && data.clients.attributes.clients) || [];
    const blockRules = (data.blocked && data.blocked.attributes && data.blocked.attributes.rules) || [];

    const speedUnit = SPEED_UNITS[this._config.speed_unit] ? this._config.speed_unit : "mbps";
    const fp = JSON.stringify([speedUnit, this._filter, this._vlanFilter, this._expandedMac, this._sortBy, this._search, this._config.max_clients, activeClients, blockRules]);
    if (this._fp.clientsList === fp) return;
    this._fp.clientsList = fp;

    const prevScroll = listEl ? listEl.scrollTop : 0;

    const mergedByMac = new Map();
    for (const c of activeClients) {
      const mac = _normMac(c.mac);
      if (mac) mergedByMac.set(mac, { ...c, mac });
    }
    for (const r of blockRules) {
      const mac = _normMac(r.mac);
      if (!mac) continue;
      if (mergedByMac.has(mac)) {
        if (r.enabled) mergedByMac.get(mac).blocked = true;
      } else if (r.enabled) {
        mergedByMac.set(mac, {
          name: r.name || mac.toUpperCase(),
          ip: "Offline",
          mac,
          vlan: "-",
          connection: "offline",
          down_kbps: 0,
          up_kbps: 0,
          blocked: true,
        });
      }
    }

    let items = Array.from(mergedByMac.values());
    if (this._filter === "wireless") items = items.filter((c) => c.connection === "wireless");
    else if (this._filter === "wired") items = items.filter((c) => c.connection === "wired");
    else if (this._filter === "blocked") items = items.filter((c) => Boolean(c.blocked));
    if (this._vlanFilter && this._vlanFilter !== "all") {
      items = items.filter((c) => c.vlan === this._vlanFilter);
    }

    const q = this._search.trim().toLowerCase();
    if (q) {
      items = items.filter((c) =>
        [c.name, c.ip, c.mac, c.vlan, c.ssid].some((v) => String(v || "").toLowerCase().includes(q))
      );
    }

    if (this._sortBy === "name") {
      items.sort((a, b) => String(a.name || "").localeCompare(String(b.name || "")));
    } else {
      items.sort((a, b) => (Number(b.down_kbps || 0) + Number(b.up_kbps || 0)) - (Number(a.down_kbps || 0) + Number(a.up_kbps || 0)));
    }

    const maxRate = Math.max(100, ...items.map((c) => Number(c.down_kbps || 0) + Number(c.up_kbps || 0)));
    const totalMatching = items.length;
    const limit = Math.max(1, Number(this._config.max_clients || 12));
    const shown = items.slice(0, limit);
    if (countLbl) countLbl.textContent = `${shown.length} / ${totalMatching} tampil`;

    if (shown.length === 0) {
      listEl.innerHTML = `<div class="empty-msg">Tidak ada client yang cocok dengan filter.</div>`;
      return;
    }

    listEl.innerHTML = shown.map((c) => {
      const iconName = c.blocked
        ? "block"
        : c.connection === "wireless"
        ? "wifi"
        : c.connection === "wired"
        ? "cable"
        : c.connection === "offline"
        ? "warning"
        : _vlanMeta(c.vlan).icon;
      const shapeKey = c.blocked ? "cookie12_40" : (c.connection === "wireless" ? "clover4_40" : "squircle_40");
      const toneClass = c.blocked ? "bad" : (c.connection === "wireless" ? "primary" : (c.connection === "wired" ? "secondary" : "neutral"));
      const isBlocked = Boolean(c.blocked);
      const isExpanded = this._expandedMac === c.mac;
      const rateSum = Number(c.down_kbps || 0) + Number(c.up_kbps || 0);
      const bwPct = rateSum > 0 ? Math.max(5, Math.min(100, Math.round((rateSum / maxRate) * 100))) : 0;

      return `
        <div class="m3-seg-item ${isBlocked ? "blocked" : ""} ${isExpanded ? "is-expanded" : ""}">
          <div class="row-top">
            <div class="row-left" data-action="expand-client" data-mac="${_esc(c.mac)}">
              ${_shapeIconBadgeHtml(shapeKey, _uiIconSvg(iconName), toneClass)}
              <div class="row-meta">
                <div class="row-title">
                  <span>${_esc(c.name || c.mac)}</span>
                  ${c.vlan && c.vlan !== "-" ? `<span class="badge">${_esc(c.vlan)}</span>` : ""}
                </div>
                <div class="row-sub">
                  <span>${_esc(c.ip || "-")}</span>
                  ${c.ssid ? `<span>• ${_esc(c.ssid)}${c.rssi ? ` (${_esc(c.rssi)} dBm)` : ""}</span>` : ""}
                </div>
                ${bwPct > 0 ? `<div class="bw-mini"><div class="bw-mini-fill" style="width:${bwPct}%"></div></div>` : ""}
              </div>
            </div>
            <div class="row-actions">
              <div class="rate-stack">
                <div class="rate-line">${_uiIconSvg("down")}<span>${_esc(_fmtRate(c.down_kbps, speedUnit))}</span></div>
                <div class="rate-line">${_uiIconSvg("up")}<span>${_esc(_fmtRate(c.up_kbps, speedUnit))}</span></div>
              </div>
              <button
                class="mini-btn ${isBlocked ? "ok" : "danger"}"
                data-action="${isBlocked ? "unblock-client" : "block-client"}"
                data-mac="${_esc(c.mac)}"
                data-name="${_esc(c.name || "")}"
              >${isBlocked ? "Buka" : "Blokir"}</button>
            </div>
          </div>
          ${isExpanded ? `
            <div class="row-detail">
              <div>MAC: <strong>${_esc(c.mac)}</strong>${c.connection ? ` • Koneksi: ${_esc(c.connection)}` : " • ARP Aktif"}${c.ssid ? ` • SSID: ${_esc(c.ssid)}` : ""}</div>
              <div class="row-detail-actions">
                <button class="mini-btn tonal" data-action="copy-mac" data-mac="${_esc(c.mac)}">${_uiIconSvg("copy")} Salin MAC</button>
                ${c.ip && c.ip !== "Offline" ? `<button class="mini-btn" data-action="copy-text" data-value="${_esc(c.ip)}" data-label="IP Client">${_uiIconSvg("copy")} Salin IP</button>` : ""}
              </div>
            </div>
          ` : ""}
        </div>
      `;
    }).join("");

    if (listEl) listEl.scrollTop = prevScroll;
  }

  _segSwitchRow(st, label, iconKind, badgeText = "", subText = "") {
    const on = this._isSwitchOn(st);
    const shapeKey = iconKind === "wifi" ? "clover4_40" : (iconKind === "shield" ? "cookie12_40" : "squircle_40");
    const toneClass = on ? "primary" : "neutral";
    const ico = iconKind === "wifi" && !on ? "wifi_off" : _ctrlIconName(iconKind);
    return `
      <div class="m3-seg-item kv-seg">
        <div class="kv-seg-left">
          ${_shapeIconBadgeHtml(shapeKey, _uiIconSvg(ico), toneClass)}
          <div>
            <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap">
              <strong>${_esc(label)}</strong>
              ${badgeText ? `<span class="badge">${_esc(badgeText)}</span>` : ""}
            </div>
            <div class="kv-sub">${_esc(subText || (on ? "Aktif" : "Nonaktif"))}</div>
          </div>
        </div>
        ${_m3SwitchHtml(on, `data-action="toggle-switch" data-entity="${_esc(st.entity_id)}" aria-label="${_esc(label)}"`)}
      </div>
    `;
  }

  _renderFullControls(data) {
    const el = this.shadowRoot.getElementById("sec-controls-full");
    const isForced = this._config.card_mode === "controls";
    if (!isForced && this._config.show_controls === false) {
      this._setSectionHtml("sec-controls-full", "fullControls", "hidden", () =>
        `<div class="empty-msg">Kontrol router disembunyikan di konfigurasi card.</div>`
      );
      return;
    }

    const sel = data.primaryWanSelect;
    const wanOptions = (sel && sel.attributes && sel.attributes.options) || [];
    const dlNum = data.wifiDownloadLimit;
    const ulNum = data.wifiUploadLimit;

    const coreList = [
      data.flowControl && [data.flowControl, "Flow Control", "flow", "Kendali antrian & QoS paket"],
      data.p2pControl && [data.p2pControl, "Limit P2P", "p2p", "Batasi bandwidth torrent / P2P"],
      data.forcedFailover && [data.forcedFailover, "Forced WAN Failover", "failover", "Paksa alihkan trafik ke backup WAN"],
      data.allLeds && [data.allLeds, "Semua LED Perangkat", "led", "Matikan/nyalakan LED fisik di malam hari"],
    ].filter(Boolean);

    const fwList = (data.firewallRules || []).map((s) => [
      s,
      _cleanLabel(s, s.entity_id.split(".")[1]),
      "shield",
      `${(s.attributes && s.attributes.src) || "LAN"} → ${(s.attributes && s.attributes.dest) || "WAN"}`,
    ]);
    const advList = [
      ...data.features.map((s) => [s, _cleanLabel(s, s.entity_id.split(".")[1]), "shield"]),
      ...data.vpns.map((s) => [s, _cleanLabel(s, s.entity_id.split(".")[1]), "shield"]),
      ...data.deviceLeds.map((s) => [s, _cleanLabel(s, s.entity_id.split(".")[1]), "led"]),
    ];

    const fp = [
      sel ? `${sel.state}:${wanOptions.join(",")}` : "",
      dlNum ? dlNum.state : "",
      ulNum ? ulNum.state : "",
      ...coreList.map(([s]) => `${s.entity_id}:${this._isSwitchOn(s)}`),
      ...data.ssids.map((s) => `${s.entity_id}:${this._isSwitchOn(s)}`),
      ...fwList.map(([s]) => `${s.entity_id}:${this._isSwitchOn(s)}`),
      ...advList.map(([s]) => `${s.entity_id}:${this._isSwitchOn(s)}`),
    ].join("|");

    this._setSectionHtml("sec-controls-full", "fullControls", fp, () => {
      const presetRow = (entity, label) => {
        if (!entity) return "";
        const cur = _num(entity.state, 0);
        const presets = [[0, "Unlimited"], [5000, "5M"], [10000, "10M"], [25000, "25M"], [50000, "50M"]];
        return `
          <div class="m3-seg-item limit-seg">
            <div class="limit-seg-head">
              <span>${_esc(label)}</span>
              <span class="badge primary">${cur === 0 ? "Unlimited" : (cur >= 1000 ? `${+(cur / 1000).toFixed(1)} Mb/s` : `${cur} Kb/s`)}</span>
            </div>
            <div class="filter-pills">
              ${presets.map(([val, lbl]) => `
                <button class="filter-pill ${cur === val ? "active" : ""}" data-action="set-number" data-entity="${_esc(entity.entity_id)}" data-value="${val}">
                  ${cur === val ? _uiIconSvg("check") : ""}<span>${lbl}</span>
                </button>
              `).join("")}
            </div>
          </div>
        `;
      };

      const wanGroup = wanOptions.length > 0 ? `
        <div class="group-section">
          <div class="section-title"><span>Multi-WAN &amp; Failover</span><span class="section-meta">${_esc(String(sel.state || "wan").toUpperCase())}</span></div>
          <div class="action-box">
            <div class="filter-pills">
              ${wanOptions.map((opt) => `
                <button class="filter-pill ${sel.state === opt ? "active" : ""}" data-action="select-wan" data-entity="${_esc(sel.entity_id)}" data-option="${_esc(opt)}">
                  ${sel.state === opt ? _uiIconSvg("check") : ""}<span>Primary: ${_esc(String(opt).toUpperCase())}</span>
                </button>`).join("")}
            </div>
          </div>
        </div>
      ` : "";

      const ssidGroup = data.ssids.length > 0 ? `
        <div class="group-section">
          <div class="section-title"><span>Jaringan WiFi</span><span class="section-meta">${data.ssids.length} SSID</span></div>
          <div class="m3-seg-list">
            ${data.ssids.map((s) => {
              const a = s.attributes || {};
              const lbl = _cleanLabel(s, `SSID ${a.wlan_id || ""}`, true);
              const on = this._isSwitchOn(s);
              return this._segSwitchRow(s, lbl, "wifi", a.vlan ? `VLAN ${a.vlan}` : "", on ? "Menyala" : "Dimatikan");
            }).join("")}
          </div>
        </div>
      ` : "";

      const coreAndLimitRows = [
        ...coreList.map(([s, lbl, ico, sub]) => this._segSwitchRow(s, lbl, ico, "", sub)),
        presetRow(dlNum, "Limit Download WiFi"),
        presetRow(ulNum, "Limit Upload WiFi"),
      ].filter(Boolean);

      const coreGroup = coreAndLimitRows.length > 0 ? `
        <div class="group-section">
          <div class="section-title"><span>Kontrol Traffic &amp; LED</span></div>
          <div class="m3-seg-list">${coreAndLimitRows.join("")}</div>
        </div>
      ` : "";

      const fwGroup = fwList.length > 0 ? `
        <div class="group-section">
          <div class="section-title"><span>Firewall &amp; Keamanan</span><span class="section-meta">${fwList.length} Rule</span></div>
          <div class="m3-seg-list">
            ${fwList.map(([s, lbl, ico, sub]) => this._segSwitchRow(s, lbl, ico, "ACL", sub)).join("")}
          </div>
        </div>
      ` : "";

      const advGroup = advList.length > 0 ? `
        <div class="group-section">
          <div class="section-title"><span>Fitur Router &amp; VPN</span><span class="section-meta">${advList.length} Fitur</span></div>
          <div class="m3-seg-list">
            ${advList.map(([s, lbl, ico]) => this._segSwitchRow(s, lbl, ico)).join("")}
          </div>
        </div>
      ` : "";

      return `${wanGroup}${ssidGroup}${coreGroup}${fwGroup}${advGroup}` || `<div class="empty-msg">Tidak ada entitas kontrol yang tersedia.</div>`;
    });
    if (el && el.classList.contains("hidden")) el.classList.remove("hidden");
  }

  _renderNetwork(data) {
    const gwAttr = (data.gateway && data.gateway.attributes) || {};
    const wanAttr = (data.activeWan && data.activeWan.attributes) || {};
    const clientAttrs = (data.clients && data.clients.attributes) || {};
    const byVlan = clientAttrs.by_vlan || {};
    const vlansList = Array.isArray(clientAttrs.vlans) ? clientAttrs.vlans : [];
    const pfRules = (data.portForwards && data.portForwards.attributes && data.portForwards.attributes.rules) || [];
    const topoDevs = (data.topology && data.topology.attributes && data.topology.attributes.devices) || [];
    const cpuMissing = !data.cpu || _num(data.cpu.state) === null;
    const memMissing = !data.memory || _num(data.memory.state) === null;
    const refId = data.refreshButton ? data.refreshButton.entity_id : "";
    const rebId = data.rebootButton ? data.rebootButton.entity_id : "";

    const fp = JSON.stringify([
      data.gateway && data.gateway.state,
      gwAttr.firmware,
      gwAttr.serial_number,
      gwAttr.mac,
      data.activeWan && data.activeWan.state,
      wanAttr.public_ip,
      wanAttr.gateway,
      wanAttr.dns,
      wanAttr.protocol,
      byVlan,
      vlansList,
      pfRules,
      topoDevs,
      data.pppoe.map((p) => `${p.entity_id}:${p.state}`),
      cpuMissing,
      memMissing,
      refId,
      rebId,
      this._spinning,
      Boolean(data._isPreview),
    ]);

    this._setSectionHtml("sec-network", "network", fp, () => {
      const totalClients = Math.max(1, Object.values(byVlan).reduce((a, b) => a + Number(b || 0), 0));
      const vlanTones = { main: "primary", iot: "tertiary", cctv: "secondary", guest: "warn" };
      const fullFw = gwAttr.firmware || "-";
      const shortFw = String(fullFw).split(";")[0].trim();

      const gwRows = [
        ["Model / Mode", `${(data.gateway && data.gateway.state) || "EG105G-V3"} (${gwAttr.forward_mode || "ROUTER"})`],
        ["Versi Firmware", shortFw],
        ["Active WAN", `${(data.activeWan && data.activeWan.state) || "-"} (${wanAttr.protocol || "-"})`],
        ["IP Publik / Gateway", `${wanAttr.public_ip || "-"} / ${wanAttr.gateway || "-"}`],
        ["DNS", _fmtDns(wanAttr.dns)],
      ];
      if (gwAttr.mac) gwRows.push(["MAC Gateway", gwAttr.mac]);
      for (const p of data.pppoe) {
        gwRows.push([_cleanLabel(p, p.entity_id.split(".")[1]), `${p.state} (drops: ${(p.attributes && p.attributes.drop_count) ?? 0})`]);
      }

      const vlanBarsHtml = Object.keys(byVlan).length > 0 ? `
        <div class="group-section">
          <div class="section-title"><span>Distribusi Client per VLAN</span><span class="section-meta">${Object.keys(byVlan).length} VLAN</span></div>
          <div class="m3-seg-list">
            ${Object.entries(byVlan).map(([name, cnt]) => {
              const pct = Math.round((Number(cnt || 0) / totalClients) * 100);
              const tone = vlanTones[_vlanMeta(name).tone] || "primary";
              return `
                <div class="m3-seg-item">
                  <div class="bar-head">
                    <span>${_esc(name)}</span>
                    <span>${Number(cnt || 0)} client • <strong>${pct}%</strong></span>
                  </div>
                  ${_m3ProgressBarHtml(pct, tone, true)}
                </div>
              `;
            }).join("")}
          </div>
        </div>
      ` : "";

      const vlanSegHtml = vlansList.length > 0 ? `
        <div class="group-section">
          <div class="section-title"><span>Segmen VLAN &amp; Isolasi</span><span class="section-meta">${vlansList.length} Segmen</span></div>
          <div class="m3-seg-list">
            ${vlansList.map((v) => {
              const meta = _vlanMeta(v.name);
              const toneCls = meta.tone === "iot" ? "tertiary" : meta.tone === "cctv" ? "secondary" : "primary";
              return `
                <div class="m3-seg-item kv-seg">
                  <div class="kv-seg-left">
                    ${_shapeIconBadgeHtml(meta.shape, _uiIconSvg(meta.icon), toneCls)}
                    <div>
                      <strong>${_esc(v.name)}</strong> (VLAN ${_esc(v.vlan_id || "-")})
                      <div class="kv-sub">${_esc(v.cidr || v.gateway || "-")} • ${Number(v.count || 0)} client</div>
                    </div>
                  </div>
                  <span class="badge ${v.isolated ? "warn" : "ok"}">${v.isolated ? "Terisolasi" : "Terbuka"}</span>
                </div>
              `;
            }).join("")}
          </div>
        </div>
      ` : "";

      const topoHtml = topoDevs.length > 0 ? `
        <div class="group-section">
          <div class="section-title"><span>Perangkat Reyee Hilir</span><span class="section-meta">${topoDevs.length} Perangkat</span></div>
          <div class="m3-seg-list">
            ${topoDevs.map((d) => {
              const linkStr = d.parent_port && d.uplink_port ? `${d.parent_port} ↔ ${d.uplink_port}` : (d.parent_port || d.uplink_port || "");
              const fwStr = d.firmware ? String(d.firmware).split(";")[0].trim() : "";
              const subItems = [d.model || "Reyee", d.ip || "-", linkStr, fwStr].filter(Boolean);
              const apDev = String(d.role || d.type || d.model || "").toUpperCase().includes("AP");
              return `
                <div class="m3-seg-item kv-seg">
                  <div class="kv-seg-left">
                    ${_shapeIconBadgeHtml(apDev ? "clover4_40" : "squircle_40", _uiIconSvg(apDev ? "wifi" : "hub"), d.online ? "primary" : "bad")}
                    <div>
                      <strong>${_esc(d.name || d.model)}</strong>
                      <div class="kv-sub">${_esc(subItems.join(" • "))}</div>
                    </div>
                  </div>
                  <div class="row-actions">
                    ${(d.clients !== undefined && d.clients !== null) ? `<span class="ap-clients-pill">${_esc(d.clients)} Client</span>` : ""}
                    <span class="badge ${d.online ? "ok" : "bad"}">${d.online ? "Online" : "Offline"}</span>
                  </div>
                </div>
              `;
            }).join("")}
          </div>
        </div>
      ` : "";

      const pfHtml = pfRules.length > 0 ? `
        <div class="group-section">
          <div class="section-title"><span>Port Forwarding</span><span class="section-meta">${pfRules.length} Rule</span></div>
          <div class="m3-seg-list">
            ${pfRules.map((r) => `
              <div class="m3-seg-item kv-seg">
                <div class="kv-seg-left">
                  ${_shapeIconBadgeHtml("squircle_40", _uiIconSvg("alt_route"), "primary")}
                  <div>
                    <strong>${_esc(r.name)}</strong> (${_esc(r.protocol || "TCP")})
                    <div class="kv-sub">WAN:${_esc(r.wan_port)} → ${_esc(r.lan_ip)}:${_esc(r.lan_port)}</div>
                  </div>
                </div>
                <span class="badge ok">Aktif</span>
              </div>
            `).join("")}
          </div>
        </div>
      ` : "";

      const snmpHintHtml = cpuMissing && memMissing ? `
        <div class="group-section">
          <div class="hint-pill">${_uiIconSvg("info")}<span>CPU/RAM/Uptime belum tersedia via eWeb pada firmware ini. Aktifkan <strong>SNMPv2c fallback</strong> opsional di Configure bila diperlukan.</span></div>
        </div>
      ` : "";

      return `
        <div class="group-section">
          <div class="section-title"><span>Informasi WAN &amp; Gateway</span></div>
          <div class="m3-seg-list">
            ${gwRows.map(([k, v]) => `
              <div class="m3-seg-item kv-seg">
                <span style="color:var(--md-sys-color-on-surface-variant)">${_esc(k)}</span>
                <strong>${_esc(v)}</strong>
              </div>
            `).join("")}
          </div>
        </div>
        ${vlanBarsHtml}
        ${vlanSegHtml}
        ${topoHtml}
        ${pfHtml}
        ${snmpHintHtml}
        <div class="group-section">
          <div class="section-title"><span>Kontrol Daya &amp; Diagnostik</span></div>
          <div class="action-box">
            <div class="action-groups">
              <div class="pill-group">
                <button class="pill-btn ${this._spinning ? "spinning" : ""}" data-action="press" data-entity="${_esc(refId)}">
                  <span class="spin-ico">${_uiIconSvg("refresh")}</span> Segarkan Data
                </button>
                <button class="pill-btn tonal-alt" data-action="deep-probe">${_uiIconSvg("probe")} Deep API Probe</button>
              </div>
              ${rebId || data._isPreview ? `
                <div class="pill-group">
                  <button class="pill-btn danger-tonal" data-action="reboot" data-entity="${_esc(rebId)}">
                    ${_uiIconSvg("restart")} Reboot Router
                  </button>
                </div>
              ` : ""}
            </div>
          </div>
        </div>
      `;
    });
  }

  _callService(domain, service, serviceData) {
    if (!this._hass || typeof this._hass.callService !== "function") return;
    this._hass.callService(domain, service, serviceData);
  }

  _handleClick(ev) {
    const target = ev.target && ev.target.closest ? ev.target.closest("[data-action]") : null;
    if (!target) return;

    const action = target.dataset.action;

    if (action === "switch-tab" && target.dataset.tab) {
      this._activeTab = target.dataset.tab;
      this._renderTabBar();
      this._applyLayoutVisibility(true);
      return;
    }

    if (action === "jump-clients") {
      this._filter = target.dataset.filter || "all";
      this._vlanFilter = "all";
      this._activeTab = "clients";
      this._renderTabBar();
      this._renderClientsSection(this._discovered || PREVIEW_STATES);
      this._applyLayoutVisibility(true);
      return;
    }

    if (action === "jump-vlan" && target.dataset.vlan) {
      this._filter = "all";
      this._vlanFilter = target.dataset.vlan;
      this._activeTab = "clients";
      this._renderTabBar();
      this._renderClientsSection(this._discovered || PREVIEW_STATES);
      this._applyLayoutVisibility(true);
      return;
    }

    if (action === "inspect-port" && target.dataset.portId) {
      const pid = target.dataset.portId;
      this._selectedPortId = this._selectedPortId === pid ? null : pid;
      this._renderPorts(this._discovered || PREVIEW_STATES);
      return;
    }

    if (action === "close-port") {
      this._selectedPortId = null;
      this._renderPorts(this._discovered || PREVIEW_STATES);
      return;
    }

    if (action === "copy-ip") {
      const ip = target.dataset.ip || "";
      if (typeof navigator !== "undefined" && navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(ip).catch(() => {});
      }
      this._showToast(`IP Publik ${ip} disalin ke clipboard`);
      return;
    }

    if (action === "copy-text" && target.dataset.value) {
      const val = target.dataset.value;
      const label = target.dataset.label || "Nilai";
      if (typeof navigator !== "undefined" && navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(val).catch(() => {});
      }
      this._showToast(`${label} ${val} disalin ke clipboard`);
      return;
    }

    if (action === "noop") return;

    if (action === "cancel-confirm") {
      this._pendingConfirm = null;
      this._renderConfirm();
      return;
    }

    if (action === "confirm-action") {
      const pending = this._pendingConfirm;
      this._pendingConfirm = null;
      this._renderConfirm();
      if (pending && typeof pending.exec === "function") {
        pending.exec();
      }
      return;
    }

    if (action === "press" || action === "refresh") {
      const entityId = target.dataset.entity || "";
      this._runOrConfirm({
        title: "Perbarui Data Router?",
        desc: "Mengambil status port, client, VLAN, dan traffic terbaru langsung dari router.",
        confirmLabel: "Ya, Perbarui",
        danger: false,
        exec: () => {
          this._spinning = true;
          this._renderNetwork(this._discovered || PREVIEW_STATES);
          if (entityId) {
            this._callService("button", "press", { entity_id: entityId });
          }
          this._showToast("Memperbarui data router...");
          setTimeout(() => {
            this._spinning = false;
            if (this._discovered) this._renderNetwork(this._discovered);
          }, 900);
        },
      });
      return;
    }

    if (action === "reboot") {
      const entityId = target.dataset.entity || "";
      this._runOrConfirm({
        title: "Reboot Router EG105G-V3?",
        desc: "Semua koneksi internet & jaringan lokal akan terputus sementara (±60 detik) hingga router menyala kembali.",
        confirmLabel: "Ya, Reboot",
        danger: true,
        exec: () => {
          if (entityId) {
            this._callService("button", "press", { entity_id: entityId });
          } else {
            const eid = this._entryId();
            this._callService(DOMAIN, "reboot", eid && eid !== "preview" ? { entry_id: eid } : {});
          }
          this._showToast("Perintah reboot dikirim ke EG105G-V3");
        },
      });
      return;
    }

    if (action === "more-info" && target.dataset.entity) {
      this.dispatchEvent(new CustomEvent("hass-more-info", {
        detail: { entityId: target.dataset.entity },
        bubbles: true,
        composed: true,
      }));
      return;
    }

    if (action === "select-wan" && target.dataset.entity && target.dataset.option) {
      const entityId = target.dataset.entity;
      const opt = target.dataset.option;
      const curState = this._hass && this._hass.states && this._hass.states[entityId];
      if (curState && curState.state === opt) {
        this._showToast(`${String(opt).toUpperCase()} sudah menjadi WAN utama`);
        return;
      }
      this._runOrConfirm({
        title: `Ganti Primary WAN ke ${String(opt).toUpperCase()}?`,
        desc: `Jalur internet utama akan dialihkan ke ${String(opt).toUpperCase()}. Koneksi yang sedang berjalan dapat terputus sesaat.`,
        confirmLabel: "Ya, Pindahkan",
        danger: true,
        exec: () => {
          this._callService("select", "select_option", { entity_id: entityId, option: opt });
          this._showToast(`Mengganti Primary WAN ke ${String(opt).toUpperCase()}...`);
        },
      });
      return;
    }

    if (action === "toggle-switch" && target.dataset.entity) {
      const entityId = target.dataset.entity;
      const curState = this._hass && this._hass.states && this._hass.states[entityId];
      const a = (curState && curState.attributes) || {};
      const label = _cleanLabel(curState, entityId.split(".")[1]);
      const turningOff = this._isSwitchOn(curState);
      const verb = turningOff ? "Matikan" : "Nyalakan";
      const isDanger = Boolean(
        (a.wlan_id !== undefined && turningOff) ||
        (a.rule_type === "firewall" && turningOff) ||
        a.entity_role === "forced_failover" ||
        entityId.includes("forced_wan_failover") ||
        entityId.includes("wan_forced_failover") ||
        a.feature_name !== undefined ||
        a.vpn_name !== undefined
      );
      let desc = `Yakin ingin ${turningOff ? "mematikan" : "menyalakan"} kontrol "${label}"?`;
      if (a.wlan_id !== undefined && turningOff) {
        desc = `Perangkat yang terhubung ke WiFi "${label}" akan terputus hingga SSID ini dinyalakan kembali.`;
      } else if (a.rule_type === "firewall" && turningOff) {
        desc = `Menonaktifkan rule firewall "${label}" akan membuka isolasi atau filter akses pada rule tersebut.`;
      } else if (a.entity_role === "forced_failover" || entityId.includes("forced_wan_failover") || entityId.includes("wan_forced_failover")) {
        desc = "Mengubah Forced WAN Failover dapat mengalihkan jalur internet aktif sementara.";
      }
      this._runOrConfirm({
        title: `${verb} ${label}?`,
        desc,
        confirmLabel: `Ya, ${verb}`,
        danger: isDanger,
        exec: () => {
          const fresh = this._hass && this._hass.states && this._hass.states[entityId];
          const offNow = this._isSwitchOn(fresh);
          this._optimistic.set(entityId, { target: offNow ? "off" : "on", ts: Date.now() });
          this._renderResources(this._discovered || PREVIEW_STATES);
          this._renderFullControls(this._discovered || PREVIEW_STATES);
          this._callService("switch", "toggle", { entity_id: entityId });
          this._showToast(`${label} ${offNow ? "dimatikan" : "dinyalakan"}...`);
        },
      });
      return;
    }

    if (action === "set-number" && target.dataset.entity && target.dataset.value !== undefined) {
      const entityId = target.dataset.entity;
      const val = Number(target.dataset.value);
      const curState = this._hass && this._hass.states && this._hass.states[entityId];
      const label = _cleanLabel(curState, "Batas Kecepatan WiFi");
      const fmtVal = val === 0 ? "Unlimited" : (val >= 1000 ? `${+(val / 1000).toFixed(1)} Mb/s` : `${val} Kb/s`);
      this._runOrConfirm({
        title: "Ubah Batas Kecepatan WiFi?",
        desc: `Terapkan "${label}" menjadi ${fmtVal} untuk setiap client wireless?`,
        confirmLabel: "Ya, Terapkan",
        danger: false,
        exec: () => {
          this._callService("number", "set_value", { entity_id: entityId, value: val });
          this._showToast(`Batas kecepatan WiFi diatur ke ${fmtVal}`);
        },
      });
      return;
    }

    if (action === "filter-clients") {
      this._filter = target.dataset.filter || "all";
      this._renderClientsSection(this._discovered || PREVIEW_STATES);
      return;
    }

    if (action === "filter-vlan") {
      this._vlanFilter = target.dataset.vlan || "all";
      this._renderClientsSection(this._discovered || PREVIEW_STATES);
      return;
    }

    if (action === "expand-device" && target.dataset.devKey) {
      const dk = target.dataset.devKey;
      this._expandedDeviceKey = this._expandedDeviceKey === dk ? null : dk;
      this._fp.devices = null;
      this._renderDevices(this._discovered || PREVIEW_STATES);
      return;
    }

    if (action === "expand-client" && target.dataset.mac) {
      const mac = target.dataset.mac;
      this._expandedMac = this._expandedMac === mac ? null : mac;
      this._renderClientsList(this._discovered || PREVIEW_STATES);
      return;
    }

    if (action === "copy-mac" && target.dataset.mac) {
      const mac = target.dataset.mac;
      if (typeof navigator !== "undefined" && navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(mac).catch(() => {});
      }
      this._showToast(`MAC ${mac} disalin ke clipboard`);
      return;
    }

    if (action === "toggle-sort") {
      this._sortBy = this._sortBy === "traffic" ? "name" : "traffic";
      this._renderClientsSection(this._discovered || PREVIEW_STATES);
      return;
    }

    if (action === "block-client" && target.dataset.mac) {
      const mac = target.dataset.mac;
      const name = target.dataset.name || "";
      this._runOrConfirm({
        title: "Blokir Akses Internet?",
        desc: `Perangkat "${name || mac}" (${mac}) akan diblokir dari akses internet melalui firewall router.`,
        confirmLabel: "Ya, Blokir",
        danger: true,
        exec: () => {
          const payload = { mac };
          if (name) payload.name = name;
          const eid = this._entryId();
          if (eid && eid !== "preview") payload.entry_id = eid;
          this._callService(DOMAIN, "block_client", payload);
          this._showToast(`Memblokir ${name || mac}...`);
        },
      });
      return;
    }

    if (action === "unblock-client" && target.dataset.mac) {
      const mac = target.dataset.mac;
      this._runOrConfirm({
        title: "Buka Blokir Perangkat?",
        desc: `Aturan blokir internet untuk MAC ${mac} akan dihapus sehingga perangkat bisa online kembali.`,
        confirmLabel: "Ya, Buka Blokir",
        danger: false,
        exec: () => {
          const payload = { mac };
          const eid = this._entryId();
          if (eid && eid !== "preview") payload.entry_id = eid;
          this._callService(DOMAIN, "unblock_client", payload);
          this._showToast(`Membuka blokir ${mac}...`);
        },
      });
      return;
    }

    if (action === "deep-probe") {
      this._runOrConfirm({
        title: "Jalankan Deep API Probe?",
        desc: "Mengecek modul JSON eWeb read-only pada router dan mengirim ringkasan diagnostik (otomatis disensor) ke Notifications HA.",
        confirmLabel: "Ya, Jalankan",
        danger: false,
        exec: () => {
          const eid = this._entryId();
          const payload = eid && eid !== "preview" ? { entry_id: eid } : {};
          this._callService(DOMAIN, "deep_probe", payload);
          this._showToast("Deep API Probe dikirim — cek menu Notifications HA");
        },
      });
    }
  }
}

const _EDITOR_CHECKS = [
  ["show_header", "Tampilkan Banner Header Router"],
  ["show_header_status", "Badge Online/Offline Header"],
  ["show_header_icon", "Emblem Ikon Router Header"],
  ["show_clients", "Tab Daftar Client"],
  ["show_controls", "Tab Kontrol & WiFi SSID"],
  ["animations", "Animasi Spring M3"],
  ["require_confirm", "Konfirmasi Semua Tombol"],
  ["compact", "Mode Ringkas (Compact)"],
];

class RuijieReyeeEG105GCardEditor extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._config = { ...DEFAULT_CONFIG };
    this._hass = null;
    this._built = false;
    this._devicesFp = null;
    this._dragSec = null;
    this._dragHdr = null;
    this._dragResChip = null;
    this._scrollSnap = null;
    this._scrollSnapTs = 0;
    this._scrollTimers = [];
    this._cancelScrollLock = null;
  }

  disconnectedCallback() {
    this._cancelPendingScrollRestore();
  }

  setConfig(config) {
    this._config = _normalizeThemeConfig(config);
    this._ensureShell();
    this._sync();
  }

  set hass(hass) {
    this._hass = hass;
    this._ensureShell();
    this._sync();
  }

  _getScrollAncestors() {
    const out = [];
    let cur = this.parentElement || (typeof this.getRootNode === "function" ? this.getRootNode().host : null) || null;
    let hops = 0;
    while (cur && hops < 24) {
      const sh = Number(cur.scrollHeight);
      const ch = Number(cur.clientHeight);
      const st = Number(cur.scrollTop);
      if (Number.isFinite(sh) && Number.isFinite(ch) && sh > ch + 1 && Number.isFinite(st)) {
        const isDocScroller = typeof document !== "undefined" && cur === document.scrollingElement;
        let isScrollable = st > 0 || isDocScroller;
        if (!isScrollable) {
          if (typeof getComputedStyle === "function" && typeof window !== "undefined") {
            try {
              const oy = getComputedStyle(cur).overflowY;
              if (oy === "auto" || oy === "scroll" || oy === "overlay") isScrollable = true;
            } catch (_err) {
              isScrollable = true;
            }
          } else {
            isScrollable = true;
          }
        }
        if (isScrollable) {
          out.push({ el: cur, top: st });
        }
      }
      if (cur.parentElement) {
        cur = cur.parentElement;
      } else if (typeof cur.getRootNode === "function") {
        const rootNode = cur.getRootNode();
        cur = rootNode && rootNode.host ? rootNode.host : null;
      } else {
        cur = null;
      }
      hops += 1;
    }
    return out;
  }

  _captureScrollPositions() {
    const list = this._getScrollAncestors();
    if (list.length > 0) {
      this._scrollSnap = list;
      this._scrollSnapTs = Date.now();
    }
  }

  _cancelPendingScrollRestore() {
    if (Array.isArray(this._scrollTimers)) {
      for (const entry of this._scrollTimers) {
        if (entry.kind === "raf" && typeof cancelAnimationFrame === "function") {
          cancelAnimationFrame(entry.id);
        } else if (entry.kind === "timeout") {
          clearTimeout(entry.id);
        }
      }
    }
    this._scrollTimers = [];
    if (typeof this._cancelScrollLock === "function") {
      this._cancelScrollLock();
      this._cancelScrollLock = null;
    }
  }

  _scheduleScrollRestore() {
    const snap = Array.isArray(this._scrollSnap) && this._scrollSnap.length > 0 ? this._scrollSnap : null;
    if (!snap) return;
    this._cancelPendingScrollRestore();

    const applySnap = () => {
      for (const item of snap) {
        if (item.el && Number.isFinite(item.top) && Math.abs((Number(item.el.scrollTop) || 0) - item.top) > 1) {
          item.el.scrollTop = item.top;
        }
      }
    };

    applySnap();
    Promise.resolve().then(applySnap);

    const onUserScroll = () => {
      this._cancelPendingScrollRestore();
      this._scrollSnap = null;
    };
    if (typeof window !== "undefined" && typeof window.addEventListener === "function") {
      window.addEventListener("wheel", onUserScroll, { passive: true, once: true });
      window.addEventListener("touchmove", onUserScroll, { passive: true, once: true });
      this._cancelScrollLock = () => {
        window.removeEventListener("wheel", onUserScroll);
        window.removeEventListener("touchmove", onUserScroll);
      };
    }

    if (typeof requestAnimationFrame === "function") {
      const r1 = requestAnimationFrame(() => {
        applySnap();
        const r2 = requestAnimationFrame(() => applySnap());
        this._scrollTimers.push({ kind: "raf", id: r2 });
      });
      this._scrollTimers.push({ kind: "raf", id: r1 });
    }
    const t1 = setTimeout(() => {
      applySnap();
      this._cancelPendingScrollRestore();
    }, 90);
    this._scrollTimers.push({ kind: "timeout", id: t1 });
  }

  _emit(updated) {
    if (!this._scrollSnap || (Date.now() - (this._scrollSnapTs || 0)) > 400) {
      this._captureScrollPositions();
    }
    this._config = updated;
    this.dispatchEvent(new CustomEvent("config-changed", {
      detail: { config: updated },
      bubbles: true,
      composed: true,
    }));
    this._scheduleScrollRestore();
  }

  _moveSection(secKey, dir) {
    const cur = Array.isArray(this._config.section_order) && this._config.section_order.length
      ? [...this._config.section_order]
      : [...DEFAULT_SECTION_ORDER];
    const idx = cur.indexOf(secKey);
    const targetIdx = idx + dir;
    if (idx < 0 || targetIdx < 0 || targetIdx >= cur.length) return;
    cur.splice(idx, 1);
    cur.splice(targetIdx, 0, secKey);
    this._emit({ ...this._config, section_order: cur });
    this._sync();
  }

  _reorderArrayKey(cfgKey, fallback, dragKey, dropKey) {
    if (!dragKey || !dropKey || dragKey === dropKey) return;
    const raw = this._config[cfgKey];
    const cur = Array.isArray(raw) && (cfgKey !== "section_order" || raw.length)
      ? [...raw]
      : [...fallback];
    const fromIdx = cur.indexOf(dragKey);
    const toIdx = cur.indexOf(dropKey);
    if (fromIdx < 0 || toIdx < 0) return;
    cur.splice(fromIdx, 1);
    cur.splice(toIdx, 0, dragKey);
    this._emit({ ...this._config, [cfgKey]: cur });
    this._sync();
  }

  _reorderSection(dragKey, dropKey) {
    this._reorderArrayKey("section_order", DEFAULT_SECTION_ORDER, dragKey, dropKey);
  }

  _bindChipPicker(defs, idPrefix, cfgKey, defaults, dragField = null) {
    const root = this.shadowRoot;
    for (const [k] of defs) {
      const btn = root.getElementById(`${idPrefix}${k}`);
      if (!btn) continue;
      btn.addEventListener("click", () => {
        const cur = Array.isArray(this._config[cfgKey]) ? [...this._config[cfgKey]] : [...defaults];
        const next = cur.includes(k) ? cur.filter((item) => item !== k) : [...cur, k];
        this._emit({ ...this._config, [cfgKey]: next });
        this._sync();
      });
      if (!dragField) continue;
      btn.addEventListener("dragstart", (e) => {
        this[dragField] = k;
        btn.classList.add("is-dragging");
        if (e.dataTransfer) {
          e.dataTransfer.effectAllowed = "move";
          e.dataTransfer.setData("text/plain", k);
        }
      });
      btn.addEventListener("dragover", (e) => {
        if (!this[dragField] || this[dragField] === k) return;
        if (typeof e.preventDefault === "function") e.preventDefault();
        btn.classList.add("drag-over");
      });
      btn.addEventListener("dragleave", () => btn.classList.remove("drag-over"));
      btn.addEventListener("drop", (e) => {
        if (typeof e.preventDefault === "function") e.preventDefault();
        btn.classList.remove("drag-over");
        const dragKey = this[dragField];
        this[dragField] = null;
        this._reorderArrayKey(cfgKey, defaults, dragKey, k);
      });
      btn.addEventListener("dragend", () => {
        this[dragField] = null;
        btn.classList.remove("is-dragging");
      });
    }
  }

  _syncChipPicker(defs, idPrefix, cfgKey, defaults, checkSvg, reorderActiveFirst = true) {
    const root = this.shadowRoot;
    const list = Array.isArray(this._config[cfgKey]) ? this._config[cfgKey] : defaults;
    const activeSet = new Set(list);
    defs.forEach(([k], defIdx) => {
      const selected = activeSet.has(k);
      const btn = root.getElementById(`${idPrefix}${k}`);
      if (btn) {
        btn.classList.toggle("is-selected", selected);
        if (reorderActiveFirst && btn.style) {
          const ordStr = String(selected ? list.indexOf(k) : (99 + defIdx));
          if (btn.style.order !== ordStr) {
            btn.style.order = ordStr;
            if (typeof btn.style.setProperty === "function") btn.style.setProperty("order", ordStr);
          }
        }
      }
      const ico = root.getElementById(`${idPrefix}ico-${k}`);
      if (ico && ico.innerHTML !== (selected ? checkSvg : "")) {
        ico.innerHTML = selected ? checkSvg : "";
      }
    });
  }

  _devices() {
    const list = [];
    if (this._hass && this._hass.devices) {
      for (const dev of Object.values(this._hass.devices)) {
        const ids = dev.identifiers || [];
        if (ids.some((pair) => Array.isArray(pair) && pair[0] === DOMAIN) && !dev.via_device_id) {
          const cleanModel = _cleanDeviceLabel(dev.model || "", "Ruijie Reyee EG105G").replace(/\s*\([^)]+\)\s*$/, "") || "Ruijie Reyee EG105G";
          list.push({
            id: dev.id,
            name: _cleanDeviceLabel(dev.name || dev.model || dev.id, cleanModel),
          });
        }
      }
    }
    return list;
  }

  _ensureShell() {
    if (this._built) return;
    this._built = true;

    this.shadowRoot.innerHTML = `
      <style>
        :host {
          display: block;
          overflow-anchor: none;
          --md-ed-primary: var(--primary-color, #0b57d0);
          --md-ed-primary-filled: var(--md-ed-primary);
          --md-ed-surface: var(--ha-card-background, var(--card-background-color, #ffffff));
          --md-ed-text: var(--primary-text-color, #1d1b20);
          --md-ed-muted: var(--secondary-text-color, #49454f);
          --md-ed-container: color-mix(in srgb, var(--md-ed-surface) 92%, var(--md-ed-text) 8%);
          --md-ed-container-high: color-mix(in srgb, var(--md-ed-surface) 86%, var(--md-ed-text) 14%);
          --md-ed-outline: color-mix(in srgb, var(--md-ed-text) 38%, transparent);
        }
        .ed {
          display: flex; flex-direction: column; gap: 9px; padding: 4px 0;
          overflow-anchor: none;
          font-family: "Roboto Flex", "Google Sans", Roboto, "Liberation Sans", Arial, system-ui, sans-serif;
          color: var(--md-ed-text);
        }
        .ed-field {
          background: var(--md-ed-container);
          border-radius: 14px 14px 4px 4px;
          padding: 7px 11px 5px 11px;
          border-bottom: 1.5px solid var(--md-ed-outline);
          transition: border-color 150ms ease, background-color 150ms ease;
          min-width: 0;
        }
        .ed-field:focus-within {
          background: var(--md-ed-container-high);
          border-bottom: 2px solid var(--md-ed-primary);
        }
        .ed-field label {
          display: block; font-size: 11px; font-weight: 700; color: var(--md-ed-muted);
          margin-bottom: 3px; letter-spacing: 0.01em;
        }
        .ed-field label.ed-lbl-row { display: flex; align-items: center; justify-content: space-between; gap: 6px; }
        .ed-swatch-dot {
          width: 10px; height: 10px; border-radius: 50%; flex-shrink: 0; display: inline-block;
          background: var(--md-ed-primary);
          border: 1px solid color-mix(in srgb, var(--md-ed-text) 25%, transparent);
        }
        .ed-field:focus-within label { color: var(--md-ed-primary); }
        .grid-2 { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
        input[type="text"], input[type="number"], select {
          width: 100%; min-width: 0; box-sizing: border-box; border: none; background: transparent;
          color: var(--md-ed-text); font-size: 13px; font-weight: 600; font-family: inherit;
          outline: none; padding: 2px 0;
        }
        .ed-sec-lbl {
          font-size: 12px; font-weight: 800; color: var(--md-ed-text); margin-top: 2px;
        }
        .ed-sec-sub {
          font-size: 11px; font-weight: 500; color: var(--md-ed-muted);
          margin-top: -6px; margin-bottom: 2px; line-height: 1.35;
        }
        .ed-chip-grid {
          display: flex; flex-wrap: wrap; gap: 5px; overflow-anchor: none;
        }
        .ed-chip {
          display: inline-flex; align-items: center; gap: 5px;
          padding: 5px 10px; border-radius: 9999px;
          border: 1px solid var(--md-ed-outline);
          background: var(--md-ed-surface);
          color: var(--md-ed-text);
          font-family: inherit; font-size: 11.5px; font-weight: 600;
          cursor: pointer; user-select: none;
          transition: background-color 150ms ease, border-color 150ms ease, color 150ms ease, transform 150ms ease;
        }
        .ed-chip:hover { background: var(--md-ed-container); }
        .ed-chip:active { transform: scale(0.95); }
        .ed-chip.is-selected {
          background: color-mix(in srgb, var(--md-ed-primary) 20%, var(--md-ed-surface));
          border-color: var(--md-ed-primary);
          color: var(--md-ed-text);
          font-weight: 700;
        }
        .ed-chip-ico {
          display: inline-flex; align-items: center; justify-content: center;
          width: 0; overflow: hidden; color: var(--md-ed-primary);
          transition: width 150ms ease;
        }
        .ed-chip.is-selected .ed-chip-ico { width: 13px; }
        .checks { display: flex; flex-direction: column; gap: 3px; overflow-anchor: none; }
        .chk {
          position: relative; overflow: hidden;
          display: flex; align-items: center; justify-content: space-between; gap: 10px;
          font-size: 12.5px; font-weight: 600; cursor: pointer;
          padding: 8px 12px; border-radius: 6px;
          background: var(--md-ed-container); color: var(--md-ed-text);
        }
        .chk:first-child { border-top-left-radius: 22px; border-top-right-radius: 22px; }
        .chk:last-child { border-bottom-left-radius: 22px; border-bottom-right-radius: 22px; }
        .chk input[type="checkbox"],
        .sec-sw-wrap input[type="checkbox"] {
          position: absolute; inset: 0; width: 100%; height: 100%; margin: 0; opacity: 0; pointer-events: none;
        }
        .ed-sw-track {
          position: relative; width: 46px; height: 28px; border-radius: 9999px; flex-shrink: 0;
          background: var(--md-ed-container-high); border: 2px solid var(--md-ed-outline);
          box-sizing: border-box; display: inline-flex; align-items: center;
          transition: background-color 180ms ease, border-color 180ms ease;
        }
        .ed-sw-thumb {
          width: 14px; height: 14px; border-radius: 50%; background: var(--md-ed-outline);
          color: #ffffff; display: inline-flex; align-items: center; justify-content: center;
          transform: translateX(5px);
          transition: transform 320ms cubic-bezier(0.42, 1.67, 0.21, 0.90), width 250ms ease, height 250ms ease;
        }
        .chk.is-checked .ed-sw-track,
        .sec-sw-wrap.is-checked .ed-sw-track { background: var(--md-ed-primary-filled); border-color: var(--md-ed-primary-filled); }
        .chk.is-checked .ed-sw-thumb,
        .sec-sw-wrap.is-checked .ed-sw-thumb {
          width: 20px; height: 20px; background: #ffffff;
          color: var(--md-ed-primary);
          transform: translateX(20px);
        }
        .ed-sec-list { display: flex; flex-direction: column; gap: 3px; overflow-anchor: none; }
        .sec-sort-row {
          display: flex; align-items: center; gap: 8px;
          padding: 6px 10px; border-radius: 6px;
          background: var(--md-ed-container); color: var(--md-ed-text);
          font-size: 12.5px; font-weight: 600;
          transition: background-color 150ms ease, opacity 150ms ease;
        }
        .sec-sort-row.is-first { border-top-left-radius: 22px; border-top-right-radius: 22px; }
        .sec-sort-row.is-last { border-bottom-left-radius: 22px; border-bottom-right-radius: 22px; }
        .sec-sort-row.is-dragging { opacity: 0.45; }
        .sec-sort-row.drag-over { outline: 2px dashed var(--md-ed-primary); outline-offset: -2px; background: var(--md-ed-container-high); }
        .sec-drag-handle { display: inline-flex; align-items: center; color: var(--md-ed-muted); cursor: grab; flex-shrink: 0; }
        .sec-drag-handle .ui-ico { width: 16px; height: 16px; }
        .sec-sort-label { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
        .sec-sort-actions { display: inline-flex; align-items: center; gap: 5px; flex-shrink: 0; }
        .sec-move-btn {
          width: 26px; height: 26px; border-radius: 9999px; border: 1px solid var(--md-ed-outline);
          background: var(--md-ed-surface); color: var(--md-ed-text); font-size: 12px; font-weight: 800;
          display: inline-flex; align-items: center; justify-content: center; cursor: pointer; padding: 0;
          transition: background-color 150ms ease, border-color 150ms ease;
        }
        .sec-move-btn:hover:not(:disabled) { border-color: var(--md-ed-primary); background: var(--md-ed-container-high); }
        .sec-move-btn:disabled { opacity: 0.3; cursor: default; }
        .sec-sw-wrap { display: inline-flex; align-items: center; cursor: pointer; position: relative; overflow: hidden; }
        .ed-chip.is-dragging { opacity: 0.45; }
        .ed-chip.drag-over { outline: 2px dashed var(--md-ed-primary); outline-offset: 1px; }
        .ed-mod-hint {
          font-size: 11px; color: var(--md-ed-primary); font-weight: 700;
          background: color-mix(in srgb, var(--md-ed-primary) 12%, var(--md-ed-surface));
          padding: 8px 12px; border-radius: 12px; line-height: 1.35;
        }
        .ed-mod-hint.hidden { display: none; }
      </style>
      <div class="ed">
        <div class="ed-field">
          <label for="ed-title">Judul Card (Opsional)</label>
          <input id="ed-title" type="text" placeholder="Otomatis dari model router" />
        </div>
        <div class="ed-field">
          <label for="ed-dev">Perangkat Router Ruijie</label>
          <select id="ed-dev">
            <option value="">Otomatis (EG105G Pertama)</option>
          </select>
        </div>
        <div class="ed-field">
          <label for="ed-card-mode">Mode Card (Lengkap / Modular per Bagian)</label>
          <select id="ed-card-mode">
            ${Object.entries(CARD_MODES).map(([k, lbl]) => `<option value="${_esc(k)}">${_esc(lbl)}</option>`).join("")}
          </select>
        </div>
        <div id="ed-mod-hint" class="ed-mod-hint hidden">
          Mode modular aktif: tambahkan beberapa card dengan mode berbeda lalu seret bebas (drag &amp; drop) pada Dashboard Home Assistant.
        </div>
        <div class="grid-2">
          <div class="ed-field">
            <label for="ed-layout">Mode Tampilan</label>
            <select id="ed-layout">
              <option value="tabbed">Tabbed</option>
              <option value="stacked">Stacked</option>
            </select>
          </div>
          <div class="ed-field">
            <label for="ed-tab">Tab Awal</label>
            <select id="ed-tab">
              <option value="overview">Ringkasan</option>
              <option value="clients">Client</option>
              <option value="controls">Kontrol</option>
              <option value="network">Jaringan</option>
            </select>
          </div>
        </div>
        <div class="grid-2">
          <div class="ed-field">
            <label for="ed-color-theme" class="ed-lbl-row">
              <span>Tema Warna</span>
              <span class="ed-swatch-dot" id="ed-swatch-dot"></span>
            </label>
            <select id="ed-color-theme">
              ${Object.entries(COLOR_THEMES).map(([k, v]) => `<option value="${_esc(k)}">${_esc(v.label)}</option>`).join("")}
            </select>
          </div>
          <div class="ed-field">
            <label for="ed-theme-mode">Mode Tema</label>
            <select id="ed-theme-mode">
              <option value="auto">Otomatis</option>
              <option value="dark">Gelap</option>
              <option value="light">Terang</option>
            </select>
          </div>
        </div>
        <div class="grid-2">
          <div class="ed-field">
            <label for="ed-net-style">Gaya Jaringan</label>
            <select id="ed-net-style">
              ${Object.entries(NETWORK_STYLES).map(([k, lbl]) => `<option value="${_esc(k)}">${_esc(lbl)}</option>`).join("")}
            </select>
          </div>
          <div class="ed-field">
            <label for="ed-net-speed">Animasi Trafik</label>
            <select id="ed-net-speed">
              ${Object.entries(NETWORK_SPEED_MODES).map(([k, lbl]) => `<option value="${_esc(k)}">${_esc(lbl)}</option>`).join("")}
            </select>
          </div>
        </div>
        <div class="grid-2">
          <div class="ed-field">
            <label for="ed-speed-unit">Satuan Kecepatan</label>
            <select id="ed-speed-unit">
              ${Object.entries(SPEED_UNITS).map(([k, lbl]) => `<option value="${_esc(k)}">${_esc(lbl)}</option>`).join("")}
            </select>
          </div>
          <div class="ed-field">
            <label for="ed-max">Maksimal Client Ditampilkan</label>
            <input id="ed-max" type="number" min="1" max="80" />
          </div>
        </div>
        <div class="ed-sec-lbl">Chip Info Header</div>
        <div class="ed-sec-sub">Klik untuk pilih &amp; seret (drag &amp; drop) untuk mengatur urutan chip pada header</div>
        <div class="ed-chip-grid" id="ed-header-chips">
          ${HEADER_CHIP_DEFS.map(([k, lbl]) => `
            <button type="button" class="ed-chip" id="hdr-chip-${k}" data-hdr-item="${k}" draggable="true">
              <span class="ed-chip-ico" id="hdr-chip-ico-${k}"></span>
              <span>${_esc(lbl)}</span>
            </button>
          `).join("")}
        </div>
        <div class="ed-sec-lbl">Chip Info Sumber Daya</div>
        <div class="ed-sec-sub">Klik &amp; seret (drag &amp; drop) untuk mengatur chip pill di bawah gauge Sumber Daya Router</div>
        <div class="ed-chip-grid" id="ed-resource-chips">
          ${RESOURCE_CHIP_DEFS.map(([k, lbl]) => `
            <button type="button" class="ed-chip" id="res-chip-${k}" data-res-chip="${k}" draggable="true">
              <span class="ed-chip-ico" id="res-chip-ico-${k}"></span>
              <span>${_esc(lbl)}</span>
            </button>
          `).join("")}
        </div>
        <div class="ed-sec-lbl">Badge Judul Bagian</div>
        <div class="ed-sec-sub">Pilih pill/badge info kanan pada tiap judul seksi (Uptime, WAN IP, Port Aktif, Reyee, VLAN)</div>
        <div class="ed-chip-grid" id="ed-section-badges">
          ${SECTION_BADGE_DEFS.map(([k, lbl]) => `
            <button type="button" class="ed-chip" id="sec-badge-${k}" data-sec-badge="${k}">
              <span class="ed-chip-ico" id="sec-badge-ico-${k}"></span>
              <span>${_esc(lbl)}</span>
            </button>
          `).join("")}
        </div>
        <div class="ed-sec-lbl">Susunan &amp; Tampilkan Bagian Ringkasan</div>
        <div class="ed-sec-sub">Seret baris (drag &amp; drop) atau klik ↑ / ↓ untuk pindah posisi, lalu toggle tampil/sembunyi</div>
        <div class="ed-sec-list" id="ed-section-list">
          ${OVERVIEW_SECTIONS.map(([k, showKey, lbl]) => `
            <div class="sec-sort-row" id="sec-row-${k}" data-sec-key="${k}" draggable="true">
              <span class="sec-drag-handle" title="Seret untuk urutkan">${_uiIconSvg("drag")}</span>
              <span class="sec-sort-label">${_esc(lbl)}</span>
              <div class="sec-sort-actions">
                <button type="button" class="sec-move-btn" id="sec-up-${k}" data-move-sec="${k}" data-dir="-1" title="Geser naik" aria-label="Geser naik">&#8593;</button>
                <button type="button" class="sec-move-btn" id="sec-down-${k}" data-move-sec="${k}" data-dir="1" title="Geser turun" aria-label="Geser turun">&#8595;</button>
                <label class="sec-sw-wrap" id="chk-row-${showKey}">
                  <input id="chk-inp-${showKey}" type="checkbox" data-key="${showKey}" />
                  <span class="ed-sw-track">
                    <span class="ed-sw-thumb" id="chk-thumb-${showKey}"></span>
                  </span>
                </label>
              </div>
            </div>
          `).join("")}
        </div>
        <div class="ed-sec-lbl">Opsi Global, Header &amp; Animasi M3</div>
        <div class="checks">
          ${_EDITOR_CHECKS.map(([k, lbl]) => `
            <label class="chk" id="chk-row-${k}">
              <span>${lbl}</span>
              <input id="chk-inp-${k}" type="checkbox" data-key="${k}" />
              <span class="ed-sw-track">
                <span class="ed-sw-thumb" id="chk-thumb-${k}"></span>
              </span>
            </label>
          `).join("")}
        </div>
      </div>
    `;

    const root = this.shadowRoot;
    root.addEventListener("pointerdown", () => this._captureScrollPositions());
    for (const id of ["ed-title", "ed-max"]) {
      const inp = root.getElementById(id);
      if (inp) {
        for (const evName of ["keydown", "keyup", "keypress"]) {
          inp.addEventListener(evName, (e) => {
            if (e.key !== "Escape" && typeof e.stopPropagation === "function") {
              e.stopPropagation();
            }
          });
        }
      }
    }

    const titleEl = root.getElementById("ed-title");
    const onTitleUpdate = (e) => {
      this._emit({ ...this._config, title: e.target ? e.target.value : titleEl.value });
    };
    titleEl.addEventListener("input", onTitleUpdate);
    titleEl.addEventListener("change", onTitleUpdate);

    root.getElementById("ed-dev").addEventListener("change", (e) => {
      this._emit({ ...this._config, device_id: e.target ? e.target.value : "" });
    });
    root.getElementById("ed-card-mode").addEventListener("change", (e) => {
      this._emit({ ...this._config, card_mode: e.target ? e.target.value : "full" });
      this._sync();
    });
    root.getElementById("ed-layout").addEventListener("change", (e) => {
      this._emit({ ...this._config, layout: e.target ? e.target.value : "tabbed" });
    });
    root.getElementById("ed-tab").addEventListener("change", (e) => {
      this._emit({ ...this._config, default_tab: e.target ? e.target.value : "overview" });
    });
    root.getElementById("ed-color-theme").addEventListener("change", (e) => {
      this._emit({ ...this._config, color_theme: e.target ? e.target.value : "auto" });
      this._sync();
    });
    root.getElementById("ed-theme-mode").addEventListener("change", (e) => {
      this._emit({ ...this._config, theme_mode: e.target ? e.target.value : "auto" });
      this._sync();
    });
    root.getElementById("ed-net-style").addEventListener("change", (e) => {
      this._emit({ ...this._config, network_style: e.target ? e.target.value : "fiber" });
      this._sync();
    });
    root.getElementById("ed-net-speed").addEventListener("change", (e) => {
      this._emit({ ...this._config, network_speed_mode: e.target ? e.target.value : "realtime" });
      this._sync();
    });
    root.getElementById("ed-speed-unit").addEventListener("change", (e) => {
      this._emit({ ...this._config, speed_unit: e.target ? e.target.value : "mbps" });
      this._sync();
    });

    const maxEl = root.getElementById("ed-max");
    maxEl.addEventListener("input", (e) => {
      const raw = e.target ? e.target.value : maxEl.value;
      if (raw === "" || raw === null || raw === undefined) return;
      const n = Number(raw);
      if (Number.isFinite(n)) {
        this._emit({ ...this._config, max_clients: Math.max(1, n) });
      }
    });
    maxEl.addEventListener("change", (e) => {
      const raw = e.target ? e.target.value : maxEl.value;
      const n = Number(raw);
      this._emit({ ...this._config, max_clients: Math.max(1, Number.isFinite(n) && raw !== "" ? n : 12) });
    });

    root.querySelectorAll("input[type='checkbox']").forEach((el) => {
      el.addEventListener("change", (e) => {
        const key = e.target.dataset.key;
        this._emit({ ...this._config, [key]: Boolean(e.target.checked) });
        this._sync();
      });
    });

    this._bindChipPicker(HEADER_CHIP_DEFS, "hdr-chip-", "header_items", DEFAULT_HEADER_ITEMS, "_dragHdr");
    this._bindChipPicker(RESOURCE_CHIP_DEFS, "res-chip-", "resource_chips", DEFAULT_RESOURCE_CHIPS, "_dragResChip");
    this._bindChipPicker(SECTION_BADGE_DEFS, "sec-badge-", "section_badges", DEFAULT_SECTION_BADGES, null);

    for (const [k] of OVERVIEW_SECTIONS) {
      const upBtn = root.getElementById(`sec-up-${k}`);
      if (upBtn) upBtn.addEventListener("click", () => this._moveSection(k, -1));
      const dnBtn = root.getElementById(`sec-down-${k}`);
      if (dnBtn) dnBtn.addEventListener("click", () => this._moveSection(k, 1));
      const row = root.getElementById(`sec-row-${k}`);
      if (!row) continue;
      row.addEventListener("dragstart", (e) => {
        if (e.target && e.target.closest && e.target.closest("button, label, input")) {
          if (typeof e.preventDefault === "function") e.preventDefault();
          return;
        }
        this._dragSec = k;
        row.classList.add("is-dragging");
        if (e.dataTransfer) {
          e.dataTransfer.effectAllowed = "move";
          e.dataTransfer.setData("text/plain", k);
        }
      });
      row.addEventListener("dragover", (e) => {
        if (!this._dragSec || this._dragSec === k) return;
        if (typeof e.preventDefault === "function") e.preventDefault();
        row.classList.add("drag-over");
      });
      row.addEventListener("dragleave", () => row.classList.remove("drag-over"));
      row.addEventListener("drop", (e) => {
        if (typeof e.preventDefault === "function") e.preventDefault();
        row.classList.remove("drag-over");
        const dragKey = this._dragSec;
        this._dragSec = null;
        this._reorderSection(dragKey, k);
      });
      row.addEventListener("dragend", () => {
        this._dragSec = null;
        row.classList.remove("is-dragging");
      });
    }
  }

  _sync() {
    const root = this.shadowRoot;
    if (!root || !this._built) return;
    const c = this._config || DEFAULT_CONFIG;
    const active = root.activeElement || null;

    const titleEl = root.getElementById("ed-title");
    if (titleEl && active !== titleEl) {
      const nextTitle = c.title || "";
      if (titleEl.value !== nextTitle) titleEl.value = nextTitle;
    }

    const devEl = root.getElementById("ed-dev");
    if (devEl) {
      const devs = this._devices();
      const devsFp = JSON.stringify(devs);
      if (devsFp !== this._devicesFp && active !== devEl) {
        this._devicesFp = devsFp;
        devEl.innerHTML = `<option value="">Otomatis (EG105G Pertama)</option>${
          devs.map((d) => `<option value="${_esc(d.id)}" ${c.device_id === d.id ? "selected" : ""}>${_esc(d.name)}</option>`).join("")
        }`;
      }
      const nextDev = c.device_id || "";
      if (active !== devEl && devEl.value !== nextDev) devEl.value = nextDev;
    }

    const cardModeEl = root.getElementById("ed-card-mode");
    const nextCardMode = CARD_MODES[c.card_mode] ? c.card_mode : "full";
    if (cardModeEl && active !== cardModeEl && cardModeEl.value !== nextCardMode) {
      cardModeEl.value = nextCardMode;
    }
    const modHintEl = root.getElementById("ed-mod-hint");
    if (modHintEl) modHintEl.classList.toggle("hidden", nextCardMode === "full");

    const layoutEl = root.getElementById("ed-layout");
    if (layoutEl && active !== layoutEl) {
      const nextLayout = c.layout === "stacked" ? "stacked" : "tabbed";
      if (layoutEl.value !== nextLayout) layoutEl.value = nextLayout;
    }

    const tabEl = root.getElementById("ed-tab");
    if (tabEl && active !== tabEl) {
      const nextTab = c.default_tab || "overview";
      if (tabEl.value !== nextTab) tabEl.value = nextTab;
    }

    const colorEl = root.getElementById("ed-color-theme");
    const nextColor = COLOR_THEMES[c.color_theme] ? c.color_theme : "auto";
    if (colorEl && active !== colorEl && colorEl.value !== nextColor) {
      colorEl.value = nextColor;
    }
    const swatchEl = root.getElementById("ed-swatch-dot");
    if (swatchEl && swatchEl.style) {
      swatchEl.style.background = (COLOR_THEMES[nextColor] && COLOR_THEMES[nextColor].swatch) || "var(--md-ed-primary)";
    }

    const modeEl = root.getElementById("ed-theme-mode");
    if (modeEl && active !== modeEl) {
      const nextMode = ["auto", "dark", "light"].includes(c.theme_mode) ? c.theme_mode : "auto";
      if (modeEl.value !== nextMode) modeEl.value = nextMode;
    }

    const netStyleEl = root.getElementById("ed-net-style");
    if (netStyleEl && active !== netStyleEl) {
      const nextNetStyle = NETWORK_STYLES[c.network_style] ? c.network_style : "fiber";
      if (netStyleEl.value !== nextNetStyle) netStyleEl.value = nextNetStyle;
    }

    const netSpeedEl = root.getElementById("ed-net-speed");
    if (netSpeedEl && active !== netSpeedEl) {
      const nextNetSpeed = NETWORK_SPEED_MODES[c.network_speed_mode] ? c.network_speed_mode : "realtime";
      if (netSpeedEl.value !== nextNetSpeed) netSpeedEl.value = nextNetSpeed;
    }

    const speedUnitEl = root.getElementById("ed-speed-unit");
    if (speedUnitEl && active !== speedUnitEl) {
      const nextUnit = SPEED_UNITS[c.speed_unit] ? c.speed_unit : "mbps";
      if (speedUnitEl.value !== nextUnit) speedUnitEl.value = nextUnit;
    }

    const maxEl = root.getElementById("ed-max");
    if (maxEl && active !== maxEl) {
      const nextMax = String(Math.max(1, Number(c.max_clients || 12)));
      if (maxEl.value !== nextMax) maxEl.value = nextMax;
    }

    const checkSvg = '<svg width="12" height="12" viewBox="0 0 24 24"><path d="M9.55 17.65 4.9 13l1.4-1.4 3.25 3.25 7.45-7.45 1.4 1.4-8.85 8.85Z" fill="currentColor"/></svg>';
    this._syncChipPicker(HEADER_CHIP_DEFS, "hdr-chip-", "header_items", DEFAULT_HEADER_ITEMS, checkSvg, true);
    this._syncChipPicker(RESOURCE_CHIP_DEFS, "res-chip-", "resource_chips", DEFAULT_RESOURCE_CHIPS, checkSvg, true);
    this._syncChipPicker(SECTION_BADGE_DEFS, "sec-badge-", "section_badges", DEFAULT_SECTION_BADGES, checkSvg, false);

    const secOrder = Array.isArray(c.section_order) && c.section_order.length
      ? c.section_order
      : DEFAULT_SECTION_ORDER;
    secOrder.forEach((secKey, idx) => {
      const row = root.getElementById(`sec-row-${secKey}`);
      const ordStr = String(idx);
      if (row) {
        row.classList.toggle("is-first", idx === 0);
        row.classList.toggle("is-last", idx === secOrder.length - 1);
        if (row.style && row.style.order !== ordStr) {
          row.style.order = ordStr;
          if (typeof row.style.setProperty === "function") row.style.setProperty("order", ordStr);
        }
      }
      const upBtn = root.getElementById(`sec-up-${secKey}`);
      const dnBtn = root.getElementById(`sec-down-${secKey}`);
      const upDis = idx === 0;
      const dnDis = idx === secOrder.length - 1;
      if (upBtn && active === upBtn && upDis && dnBtn && !dnDis && typeof dnBtn.focus === "function") {
        dnBtn.focus({ preventScroll: true });
      }
      if (dnBtn && active === dnBtn && dnDis && upBtn && !upDis && typeof upBtn.focus === "function") {
        upBtn.focus({ preventScroll: true });
      }
      if (upBtn && upBtn.disabled !== upDis) upBtn.disabled = upDis;
      if (dnBtn && dnBtn.disabled !== dnDis) dnBtn.disabled = dnDis;
    });

    const allToggleKeys = [
      ..._EDITOR_CHECKS.map(([k]) => k),
      ...OVERVIEW_SECTIONS.map(([, showKey]) => showKey),
    ];
    for (const k of allToggleKeys) {
      const checked = k === "compact" ? Boolean(c[k]) : (c[k] !== false);
      const inp = root.getElementById(`chk-inp-${k}`);
      if (inp && inp.checked !== checked) inp.checked = checked;
      const row = root.getElementById(`chk-row-${k}`);
      if (row) row.classList.toggle("is-checked", checked);
      const thumb = root.getElementById(`chk-thumb-${k}`);
      if (thumb && thumb.innerHTML !== (checked ? checkSvg : "")) {
        thumb.innerHTML = checked ? checkSvg : "";
      }
    }
  }
}

if (typeof customElements !== "undefined") {
  if (!customElements.get(CARD_TAG)) {
    customElements.define(CARD_TAG, RuijieReyeeEG105GCard);
  }
  if (!customElements.get(EDITOR_TAG)) {
    customElements.define(EDITOR_TAG, RuijieReyeeEG105GCardEditor);
  }
}

if (typeof window !== "undefined") {
  window.customCards = window.customCards || [];
  if (!window.customCards.some((c) => c.type === CARD_TAG)) {
    window.customCards.push({
      type: CARD_TAG,
      name: "Ruijie Reyee EG105G Card",
      description: "Network Command Center Material Design 3 Expressive untuk Ruijie Reyee EG105G-V3.",
      preview: true,
    });
  }
  console.info(
    `%c RUIJIE-REYEE-EG105G-CARD %c v${CARD_VERSION} M3 Expressive `,
    "color:#fff;background:#0b57d0;font-weight:700;border-radius:6px 0 0 6px;padding:2px 4px",
    "color:#062e6f;background:#d3e3fd;font-weight:700;border-radius:0 6px 6px 0;padding:2px 6px"
  );
}
})();
