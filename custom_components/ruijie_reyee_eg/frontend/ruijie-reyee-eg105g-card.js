/**
 * Ruijie Reyee EG105G-V3 Command Center Card & Visual Editor
 * Ground-up Material Design 3 Expressive (m3.material.io) & Material Web architecture:
 * - Acyclic Material You (--md-sys-color-*) dynamic color inheritance + Light/Dark presets
 * - Zero-emoji Material Symbols Rounded inline vector iconography
 * - M3 Expressive Shape Language (Sunny-12, Cookie-8, Clover-4, Pill Morphing)
 * - Spring Physics Motion (CSS linear() springs), State Layers & Pointer Ink Ripples
 * - Android 16 / M3E Grouped Settings Lists, Track-Gap Gauges & Segmented Progress
 */

const DOMAIN = "ruijie_reyee_eg";
const CARD_TAG = "ruijie-reyee-eg105g-card";
const EDITOR_TAG = "ruijie-reyee-eg105g-card-editor";
const CARD_VERSION = "2.1.1";

const DEFAULT_CONFIG = {
  type: `custom:${CARD_TAG}`,
  title: "",
  device_id: "",
  layout: "tabbed",
  default_tab: "overview",
  color_scheme: "auto",
  motion_scheme: "expressive",
  animations: true,
  require_confirm: true,
  show_ports: true,
  show_traffic: true,
  show_resources: true,
  show_controls: true,
  show_clients: true,
  compact: false,
  max_clients: 12,
};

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
      forward_mode: "router",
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
  wanDown: { entity_id: "sensor.rg_eg105g_v3_wan_download", state: "84.62", attributes: { raw_bytes_per_sec: 10577500 }, last_updated: "p1" },
  wanUp: { entity_id: "sensor.rg_eg105g_v3_wan_upload", state: "19.35", attributes: { raw_bytes_per_sec: 2418750 }, last_updated: "p1" },
  cpu: { entity_id: "sensor.rg_eg105g_v3_cpu_usage", state: "18", attributes: {} },
  memory: { entity_id: "sensor.rg_eg105g_v3_memory_usage", state: "44", attributes: { used_mb: 56.3, total_mb: 128.0 } },
  uptime: { entity_id: "sensor.rg_eg105g_v3_uptime", state: "361420", attributes: { local_time: "2026/12/15 00:35:00" } },
  clients: {
    entity_id: "sensor.rg_eg105g_v3_connected_clients",
    state: "18",
    attributes: {
      wired: 5,
      wireless: 13,
      by_vlan: { Main: 12, IoT: 4, CCTV: 2, Guest: 0 },
      vlans: [
        { name: "Main", vlan_id: "10", cidr: "192.168.0.0/24", gateway: "192.168.0.1", count: 12, isolated: false, ssids: [{ name: "MyHome WiFi", enabled: true }] },
        { name: "IoT", vlan_id: "20", cidr: "192.168.20.0/24", gateway: "192.168.20.1", count: 4, isolated: true, ssids: [{ name: "MyHome IoT", enabled: true }] },
        { name: "CCTV", vlan_id: "30", cidr: "192.168.30.0/24", gateway: "192.168.30.1", count: 2, isolated: true, ssids: [{ name: "MyHome CCTV", enabled: true }] },
        { name: "Guest", vlan_id: "40", cidr: "192.168.40.0/24", gateway: "192.168.40.1", count: 0, isolated: true, ssids: [{ name: "MyHome Guest", enabled: true }] },
      ],
      clients: [
        { name: "Home Server", ip: "192.168.110.10", mac: "00:11:22:33:44:10", vlan: "Main", connection: "wired", down_kbps: 4200, up_kbps: 850, blocked: false },
        { name: "User Phone", ip: "192.168.110.51", mac: "aa:bb:cc:dd:ee:02", vlan: "Main", connection: "wireless", ssid: "MyHome WiFi", rssi: "-52", down_kbps: 1450, up_kbps: 310, blocked: false },
        { name: "Tablet Anak", ip: "192.168.110.65", mac: "aa:bb:cc:dd:ee:09", vlan: "Main", connection: "wireless", ssid: "MyHome WiFi", rssi: "-61", down_kbps: 0, up_kbps: 0, blocked: true },
      ],
    },
  },
  wired: { entity_id: "sensor.rg_eg105g_v3_wired_clients", state: "5", attributes: {} },
  wireless: { entity_id: "sensor.rg_eg105g_v3_wireless_clients", state: "13", attributes: {} },
  blocked: { entity_id: "sensor.rg_eg105g_v3_blocked_clients", state: "1", attributes: { rules: [{ uuid: "prev1", name: "Tablet Anak", mac: "aa:bb:cc:dd:ee:09", enabled: true }] } },
  portForwards: {
    entity_id: "sensor.rg_eg105g_v3_port_forwards",
    state: "1",
    attributes: { rules: [{ name: "Home Assistant", protocol: "TCP", wan_port: "8123", lan_ip: "192.168.110.10", lan_port: "8123" }] },
  },
  topology: {
    entity_id: "sensor.rg_eg105g_v3_downstream_reyee_devices",
    state: "2",
    attributes: {
      devices: [
        { name: "AP Ruang Tamu", type: "EAP", model: "RG-RAP2260", ip: "192.168.110.2", online: true },
        { name: "Switch Ruang Kerja", type: "ES", model: "RG-ES209GC-P", ip: "192.168.110.3", online: true },
      ],
    },
  },
  ports: [
    { entity_id: "sensor.port_wan0", state: "up", attributes: { port_id: "1", panel: "WAN0", role: "WAN", interface_type: "WAN", speed_mbps: 1000, duplex: "full", ip: "203.0.113.45", gateway: "203.0.113.1", protocol: "static", wan_ip_mode: "Static IP", wan_mode_code: "S", vlan_mode: null, vlan_label: null, vlans: [] } },
    { entity_id: "sensor.port_lan1", state: "up", attributes: { port_id: "2", panel: "LAN1", role: "LAN", interface_type: "Access", vlan_mode: "access", vlan_label: "Default VLAN", alias: "Home Server", speed_mbps: 1000, duplex: "full", ip: "192.168.0.1", cidr: "192.168.0.0/24", vlans: [{ name: "Main", vlan_id: "10", gateway: "192.168.0.1", cidr: "192.168.0.0/24", count: 8, isolated: false }] } },
    { entity_id: "sensor.port_lan2", state: "up", attributes: { port_id: "3", panel: "LAN2", role: "LAN", interface_type: "Trunk", vlan_mode: "trunk", vlan_label: "Trunk (4 VLAN)", alias: "AP Uplink", speed_mbps: 1000, duplex: "full", ip: "192.168.0.1", cidr: "192.168.0.0/24", vlans: [{ name: "Main", vlan_id: "10", gateway: "192.168.0.1", cidr: "192.168.0.0/24", count: 8, isolated: false }, { name: "IoT", vlan_id: "20", gateway: "192.168.20.1", cidr: "192.168.20.0/24", count: 4, isolated: true }, { name: "CCTV", vlan_id: "30", gateway: "192.168.30.1", cidr: "192.168.30.0/24", count: 2, isolated: true }, { name: "Guest", vlan_id: "40", gateway: "192.168.40.1", cidr: "192.168.40.0/24", count: 0, isolated: true }] } },
    { entity_id: "sensor.port_lan3", state: "down", attributes: { port_id: "4", panel: "LAN3", role: "LAN", interface_type: "Access", vlan_mode: "access", vlan_label: "Default VLAN", speed_mbps: 0, vlans: [{ name: "Main", vlan_id: "10", gateway: "192.168.0.1", cidr: "192.168.0.0/24", count: 8, isolated: false }] } },
    { entity_id: "sensor.port_lan4", state: "up", attributes: { port_id: "5", panel: "LAN4", role: "LAN", interface_type: "Access", vlan_mode: "access", vlan_label: "CCTV (VLAN 30)", alias: "NVR CCTV", speed_mbps: 1000, duplex: "full", ip: "192.168.30.1", cidr: "192.168.30.0/24", vlans: [{ name: "CCTV", vlan_id: "30", gateway: "192.168.30.1", cidr: "192.168.30.0/24", count: 2, isolated: true }] } },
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
  ],
  deviceLeds: [{ entity_id: "switch.rg_eg105g_v3_led_gateway", state: "on", attributes: { device_label: "Gateway" } }],
  features: [{ entity_id: "switch.rg_eg105g_v3_hardware_nat", state: "on", attributes: { feature_name: "Hardware NAT" } }],
  firewallRules: [
    { entity_id: "switch.rg_eg105g_v3_firewall_isolate", state: "on", attributes: { rule_type: "firewall", rule_name: "Isolate IoT Guest", src: "vlan20,vlan30,vlan40", dest: "wan" } },
  ],
  vpns: [{ entity_id: "switch.rg_eg105g_v3_openvpn_server", state: "off", attributes: { vpn_name: "OpenVPN Server" } }],
  blockRules: [],
  refreshButton: null,
  rebootButton: null,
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
  if (sec === null) return "--";
  const d = Math.floor(sec / 86400);
  const h = Math.floor((sec % 86400) / 3600);
  const m = Math.floor((sec % 3600) / 60);
  if (d > 0) return `${d}h ${h}j ${m}m`;
  if (h > 0) return `${h}j ${m}m`;
  return `${m}m`;
}

function _fmtRate(kbpsVal) {
  const kbps = _num(kbpsVal, 0);
  if (kbps >= 1000) return `${(kbps / 1000).toFixed(1)} Mbps`;
  if (kbps > 0) return `${Math.round(kbps)} kbps`;
  return "0";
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
  if (low.includes("iot")) return { icon: "lightbulb", tone: "iot" };
  if (low.includes("cctv") || low.includes("cam")) return { icon: "videocam", tone: "cctv" };
  if (low.includes("guest") || low.includes("tamu")) return { icon: "group", tone: "guest" };
  return { icon: "home", tone: "main" };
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

/* Material Symbols Rounded Vector Paths (Zero OS Emojis) */
const _M3_ICON_PATHS = {
  router: "M20.2 5.9l.8-.8C19.6 3.7 17.8 3 16 3s-3.6.7-5 2.1l.8.8C13 4.8 14.5 4.2 16 4.2s3 .6 4.2 1.7zm-.9.8c-.9-.9-2.1-1.4-3.3-1.4s-2.4.5-3.3 1.4l.8.8c.7-.7 1.6-1 2.5-1s1.8.3 2.5 1l.8-.8zM19 13h-2V9h-2v4H5c-1.1 0-2 .9-2 2v4c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2v-4c0-1.1-.9-2-2-2zM8 18H6v-2h2v2zm3.5 0h-2v-2h2v2zm3.5 0h-2v-2h2v2z",
  wifi: "M1 9l2 2c4.97-4.97 13.03-4.97 18 0l2-2C16.93 2.93 7.08 2.93 1 9zm8 8l3 3 3-3a4.237 4.237 0 0 0-6 0zm-4-4l2 2a7.074 7.074 0 0 1 10 0l2-2C15.14 9.14 8.87 9.14 5 13z",
  wifi_off: "M22.99 9C19.15 5.16 13.8 3.76 8.84 4.78l2.52 2.52c3.47-.17 6.99 1.05 9.63 3.7l2-2zm-4 4a9.793 9.793 0 0 0-4.49-2.56l3.53 3.53.96-.97zM2 3.05L5.07 6.1C3.6 6.82 2.22 7.78 1 9l2 2c1.23-1.23 2.65-2.16 4.17-2.78l2.24 2.24A9.876 9.876 0 0 0 5 13l2 2a7.043 7.043 0 0 1 4.58-2.06l1.95 1.95A4.19 4.19 0 0 0 9 17l3 3 3-3c-.54-.54-1.21-.91-1.92-1.1l6.15 6.15L20.5 20.8 3.27 3.57 2 3.05z",
  cable: "M20 5V4c0-1.1-.9-2-2-2h-4c-1.1 0-2 .9-2 2v1h-1v4c0 .55.45 1 1 1h1v7c0 1.1-.9 2-2 2s-2-.9-2-2V7c0-2.21-1.79-4-4-4S3 4.79 3 7v7H2v4c0 .55.45 1 1 1h1v1c0 1.1.9 2 2 2h4c1.1 0 2-.9 2-2v-1h1v-4c0-.55-.45-1-1-1h-1V7c0-1.1.9-2 2-2s2 .9 2 2v10c0 2.21 1.79 4 4 4s4-1.79 4-4v-7h1c.55 0 1-.45 1-1V5h-1z",
  settings_ethernet: "M7.77 6.76L6.23 5.48.82 12l5.41 6.52 1.54-1.28L3.42 12l4.35-5.24zM7 13h2v-2H7v2zm10-2h-2v2h2v-2zm-6 2h2v-2h-2v2zm6.77-7.52l-1.54 1.28L20.58 12l-4.35 5.24 1.54 1.28L23.18 12l-5.41-6.52z",
  public: "M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z",
  shield: "M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm0 10.99h7c-.53 4.12-3.28 7.79-7 8.94V12H5V6.3l7-3.11v8.8z",
  lock: "M18 8h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2zm-6 9c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zm3.1-9H8.9V6c0-1.71 1.39-3.1 3.1-3.1 1.71 0 3.1 1.39 3.1 3.1v2z",
  bolt: "M11 21h-1l1-7H7.5c-.88 0-.33-.75-.31-.78C8.48 10.94 10.42 7.54 13.01 3h1l-1 7h3.51c.4 0 .62.19.4.66C12.97 17.55 11 21 11 21z",
  swap_horiz: "M6.99 11L3 15l3.99 4v-3H14v-2H6.99v-3zM21 9l-3.99-4v3H10v2h7.01v3L21 9z",
  content_copy: "M16 1H4c-1.1 0-2 .9-2 2v14h2V3h12V1zm3 4H8c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h11c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2zm0 16H8V7h11v14z",
  check: "M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z",
  close: "M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z",
  refresh: "M17.65 6.35A7.958 7.958 0 0 0 12 4c-4.42 0-7.99 3.58-7.99 8s3.57 8 7.99 8c3.73 0 6.84-2.55 7.73-6h-2.08A5.99 5.99 0 0 1 12 18c-3.31 0-6-2.69-6-6s2.69-6 6-6c1.66 0 3.14.69 4.22 1.78L13 11h7V4l-2.35 2.35z",
  power: "M13 3h-2v10h2V3zm4.83 2.17l-1.42 1.42A6.92 6.92 0 0 1 19 12c0 3.87-3.13 7-7 7s-7-3.13-7-7c0-2.05.88-3.89 2.29-5.17L5.88 5.42A8.957 8.957 0 0 0 3 12a9 9 0 0 0 18 0c0-2.74-1.23-5.18-3.17-6.83z",
  search: "M15.5 14h-.79l-.28-.27A6.471 6.471 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z",
  tune: "M3 17v2h6v-2H3zM3 5v2h10V5H3zm10 16v-2h8v-2h-8v-2h-2v6h2zM7 9v2H3v2h4v2h2V9H7zm14 4v-2H11v2h10zm-6-4h2V7h4V5h-4V3h-2v6z",
  dashboard: "M4 13h6c.55 0 1-.45 1-1V4c0-.55-.45-1-1-1H4c-.55 0-1 .45-1 1v8c0 .55.45 1 1 1zm0 8h6c.55 0 1-.45 1-1v-4c0-.55-.45-1-1-1H4c-.55 0-1 .45-1 1v4c0 .55.45 1 1 1zm10 0h6c.55 0 1-.45 1-1v-8c0-.55-.45-1-1-1h-6c-.55 0-1 .45-1 1v8c0 .55.45 1 1 1zM13 4v4c0 .55.45 1 1 1h6c.55 0 1-.45 1-1V4c0-.55-.45-1-1-1h-6c-.55 0-1 .45-1 1z",
  devices: "M4 6h18V4H4c-1.1 0-2 .9-2 2v11H0v3h14v-3H4V6zm19 2h-6c-.55 0-1 .45-1 1v10c0 .55.45 1 1 1h6c.55 0 1-.45 1-1V9c0-.55-.45-1-1-1zm-1 9h-4v-7h4v7z",
  hub: "M8.4 14.3L5.6 17.1c-.4-.2-.9-.3-1.4-.3-1.7 0-3 1.3-3 3s1.3 3 3 3 3-1.3 3-3c0-.5-.1-1-.3-1.4l2.8-2.8c.9.7 2.1 1.2 3.3 1.2v2.4c-1.2.4-2 1.5-2 2.8 0 1.7 1.3 3 3 3s3-1.3 3-3c0-1.3-.8-2.4-2-2.8v-2.4c2.8-.5 5-2.9 5-5.8 0-3.3-2.7-6-6-6-1.3 0-2.5.4-3.5 1.1L7.7 5.3c.2-.4.3-.9.3-1.4 0-1.7-1.3-3-3-3S2 2.2 2 3.9s1.3 3 3 3c.5 0 1-.1 1.4-.3l1.9 1.9C7.5 9.5 7 10.7 7 12c0 .9.5 1.7 1.4 2.3z",
  schedule: "M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67z",
  speed: "M20.38 8.57l-1.23 1.85a8 8 0 0 1-.22 7.58H5.07A8 8 0 0 1 15.58 6.85l1.85-1.23A10 10 0 0 0 3.35 19a2 2 0 0 0 1.72 1h13.85a2 2 0 0 0 1.74-1 10 10 0 0 0-.27-10.44zm-9.79 6.84a2 2 0 0 0 2.83 0l5.66-8.49-8.49 5.66a2 2 0 0 0 0 2.83z",
  block: "M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zM4 12c0-4.42 3.58-8 8-8 1.85 0 3.55.63 4.9 1.69L5.69 16.9A7.902 7.902 0 0 1 4 12zm8 8c-1.85 0-3.55-.63-4.9-1.69L18.31 7.1A7.902 7.902 0 0 1 20 12c0 4.42-3.58 8-8 8z",
  check_circle: "M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z",
  warning: "M1 21h22L12 2 1 21zm12-3h-2v-2h2v2zm0-4h-2v-4h2v4z",
  home: "M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z",
  lightbulb: "M9 21c0 .55.45 1 1 1h4c.55 0 1-.45 1-1v-1H9v1zm3-19C8.14 2 5 5.14 5 9c0 2.38 1.19 4.47 3 5.74V17c0 .55.45 1 1 1h6c.55 0 1-.45 1-1v-2.26c1.81-1.27 3-3.36 3-5.74 0-3.86-3.14-7-7-7z",
  videocam: "M17 10.5V7c0-.55-.45-1-1-1H4c-.55 0-1 .45-1 1v10c0 .55.45 1 1 1h12c.55 0 1-.45 1-1v-3.5l4 4v-11l-4 4z",
  group: "M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z",
  memory: "M15 9H9v6h6V9zm-2 4h-2v-2h2v2zm8-2V9h-2V7c0-1.1-.9-2-2-2h-2V3h-2v2h-2V3H9v2H7c-1.1 0-2 .9-2 2v2H3v2h2v2H3v2h2v2c0 1.1.9 2 2 2h2v2h2v-2h2v2h2v-2h2c1.1 0 2-.9 2-2v-2h2v-2h-2v-2h2zm-4 6H7V7h10v10z",
  arrow_down: "M20 12l-1.41-1.41L13 16.17V4h-2v12.17l-5.58-5.59L4 12l8 8 8-8z",
  arrow_up: "M4 12l1.41 1.41L11 7.83V20h2V7.83l5.58 5.59L20 12l-8-8-8 8z",
  arrow_forward: "M12 4l-1.41 1.41L16.17 11H4v2h12.17l-5.58 5.59L12 20l8-8z",
  sort: "M3 18h6v-2H3v2zM3 6v2h18V6H3zm0 7h12v-2H3v2z",
  dns: "M20 13H4c-.55 0-1 .45-1 1v6c0 .55.45 1 1 1h16c.55 0 1-.45 1-1v-6c0-.55-.45-1-1-1zM7 19c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zM20 3H4c-.55 0-1 .45-1 1v6c0 .55.45 1 1 1h16c.55 0 1-.45 1-1V4c0-.55-.45-1-1-1zM7 9c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2z",
  open_in_new: "M19 19H5V5h7V3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14c1.1 0 2-.9 2-2v-7h-2v7zM14 3v2h3.59l-9.83 9.83 1.41 1.41L19 6.41V10h2V3h-7z",
  bug_report: "M20 8h-2.81c-.45-.78-1.07-1.45-1.82-1.96L17 4.41 15.59 3l-2.17 2.17C12.96 5.06 12.49 5 12 5s-.96.06-1.41.17L8.41 3 7 4.41l1.62 1.63C7.88 6.55 7.26 7.22 6.81 8H4v2h2.09c-.05.33-.09.66-.09 1v1H4v2h2v1c0 .34.04.67.09 1H4v2h2.81c1.04 1.79 2.97 3 5.19 3s4.15-1.21 5.19-3H20v-2h-2.09c.05-.33.09-.66.09-1v-1h2v-2h-2v-1c0-.34-.04-.67-.09-1H20V8zm-6 8h-4v-2h4v2zm0-4h-4v-2h4v2z",
  alt_route: "M9.78 11.16l-1.42 1.42a7.177 7.177 0 0 1-1.36-1.4L8.4 9.75c.41.52.87.99 1.38 1.41zM11 6.01L11 2l-4 4 4 4V8h.12c1.1 0 1.99.9 1.99 2v10h2V10c0-2.21-1.79-4-4-4zm6 4L13 6l4-4v3.01c2.21 0 4 1.79 4 4V11h-2V9c0-1.1-.89-2-2-2z",
  lan: "M13 22h8v-7h-3v-4h-5V9h3V2H8v7h3v2H6v4H3v7h8v-7H8v-2h8v2h-3v7z",
  info: "M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z",
  label: "M17.63 5.84C17.27 5.33 16.67 5 16 5L5 5.01C3.9 5.01 3 5.9 3 7v10c0 1.1.9 1.99 2 1.99L16 19c.67 0 1.27-.33 1.63-.84L22 12l-4.37-6.16z",
  led: "M9 21c0 .55.45 1 1 1h4c.55 0 1-.45 1-1v-1H9v1zm3-19C8.14 2 5 5.14 5 9c0 2.38 1.19 4.47 3 5.74V17c0 .55.45 1 1 1h6c.55 0 1-.45 1-1v-2.26c1.81-1.27 3-3.36 3-5.74 0-3.86-3.14-7-7-7zm2.85 11.1l-.85.6V16h-4v-2.3l-.85-.6A4.997 4.997 0 0 1 7 9c0-2.76 2.24-5 5-5s5 2.24 5 5c0 1.63-.8 3.16-2.15 4.1z",
  failover: "M16 3h5v5h-2V6.4l-5.3 5.3V21h-2v-9.3L6.4 6.4V8H4V3h5v2H7.8l4.2 4.2L16.2 5H16V3z",
  p2p: "M7 7h10v3l4-4-4-4v3H5v6h2V7zm10 10H7v-3l-4 4 4 4v-3h12v-6h-2v4z",
};

function _m3Icon(name, cls = "m3-ico") {
  const d = _M3_ICON_PATHS[name] || _M3_ICON_PATHS.info;
  return `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}" fill="currentColor"/></svg>`;
}

function _buildOrganicLobePath(cx, cy, rBase, rAmp, lobes, phase = 0) {
  const steps = lobes * 2;
  const h = Math.PI / lobes;
  const pts = [];
  for (let i = 0; i < steps; i += 1) {
    const t = phase + i * h;
    const r = rBase + rAmp * Math.cos(lobes * (t - phase));
    pts.push({
      x: cx + r * Math.cos(t),
      y: cy + r * Math.sin(t),
      tx: -r * Math.sin(t),
      ty: r * Math.cos(t),
      h: h * 0.40,
    });
  }
  let d = `M ${pts[0].x.toFixed(2)} ${pts[0].y.toFixed(2)}`;
  for (let i = 0; i < steps; i += 1) {
    const p0 = pts[i];
    const p1 = pts[(i + 1) % steps];
    const c1x = p0.x + p0.tx * p0.h;
    const c1y = p0.y + p0.ty * p0.h;
    const c2x = p1.x - p1.tx * p1.h;
    const c2y = p1.y - p1.ty * p1.h;
    d += ` C ${c1x.toFixed(2)} ${c1y.toFixed(2)}, ${c2x.toFixed(2)} ${c2y.toFixed(2)}, ${p1.x.toFixed(2)} ${p1.y.toFixed(2)}`;
  }
  return `${d} Z`;
}

const _SUNNY_12_PATH = _buildOrganicLobePath(27, 27, 23.4, 2.5, 12, 0);
const _COOKIE_8_PATH = _buildOrganicLobePath(18, 18, 15.2, 1.8, 8, 0);
const _CLOVER_4_PATH = _buildOrganicLobePath(18, 18, 13.8, 3.1, 4, Math.PI / 4);

function _ctrlIconName(kind) {
  const map = { flow: "speed", failover: "failover", led: "led", p2p: "p2p", wifi: "wifi", shield: "shield" };
  return map[kind] || "shield";
}

function _m3SwitchHtml() {
  return `
    <span class="tg-track">
      <span class="tg-thumb">
        <svg class="tg-check" viewBox="0 0 16 16" aria-hidden="true">
          <path d="M6.4 11.4 3.2 8.2l1.1-1.1 2.1 2.1 5.3-5.3 1.1 1.1-6.4 6.4z" fill="currentColor"/>
        </svg>
        <svg class="tg-close" viewBox="0 0 16 16" aria-hidden="true">
          <path d="M11.6 5.2 10.8 4.4 8 7.2 5.2 4.4 4.4 5.2 7.2 8 4.4 10.8 5.2 11.6 8 8.8 10.8 11.6 11.6 10.8 8.8 8z" fill="currentColor"/>
        </svg>
      </span>
    </span>
  `;
}

function _m3LinearProgressHtml(pct, color = "var(--m3-primary)", height = 10) {
  const safe = pct === null || pct === undefined ? 0 : Math.max(0, Math.min(100, Number(pct)));
  return `
    <div class="m3-lin-track" style="height:${height}px">
      ${safe > 0 ? `<div class="m3-lin-fill" style="width:${Math.max(4, safe).toFixed(1)}%;background:${color}"></div>` : ""}
      <div class="m3-lin-rest">
        ${safe < 96 ? `<span class="m3-lin-stop" style="background:${color}"></span>` : ""}
      </div>
    </div>
  `;
}

function _smoothSparkSvg(values, stroke, fillId) {
  const pts = values.length >= 2 ? values : [0, ...(values.length ? values : [0])];
  const w = 160;
  const h = 42;
  const max = Math.max(1, ...pts);
  const step = w / Math.max(1, pts.length - 1);
  const coords = pts.map((v, i) => ({
    x: i * step,
    y: h - 5 - (Math.max(0, v) / max) * (h - 10),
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
          <stop offset="0%" stop-color="${stroke}" stop-opacity="0.28" />
          <stop offset="100%" stop-color="${stroke}" stop-opacity="0.02" />
        </linearGradient>
      </defs>
      <path d="${areaPath}" fill="url(#${fillId})" />
      <path d="${linePath}" fill="none" stroke="${stroke}" stroke-width="2.6" stroke-linecap="round" />
      <circle class="spark-dot-halo" cx="${last.x.toFixed(1)}" cy="${last.y.toFixed(1)}" r="5.5" fill="${stroke}" opacity="0.25" />
      <circle cx="${last.x.toFixed(1)}" cy="${last.y.toFixed(1)}" r="3.1" fill="${stroke}" />
    </svg>
  `;
}

function _radialGaugeSvg(pct, label, color) {
  const r = 23;
  const circ = 2 * Math.PI * r;
  const safe = pct === null ? 0 : Math.max(0, Math.min(100, pct));
  const activeLen = safe <= 0 ? 0 : safe >= 99.5 ? circ : Math.max(3, (safe / 100) * circ - 4);
  const gapTotal = 12;
  const remLen = safe >= 98 ? 0 : safe <= 0 ? circ : Math.max(0, circ - activeLen - gapTotal);
  const remOffset = safe <= 0 ? 0 : -(activeLen + gapTotal / 2);

  return `
    <div class="gauge-wrap">
      <svg class="gauge-svg" viewBox="0 0 60 60" aria-hidden="true">
        ${remLen > 0 ? `<circle cx="30" cy="30" r="${r}" fill="none" stroke="var(--m3-surface-container-highest)" stroke-width="6"
          stroke-linecap="round" stroke-dasharray="${remLen.toFixed(2)} ${circ.toFixed(2)}" stroke-dashoffset="${remOffset.toFixed(2)}"
          transform="rotate(-90 30 30)" />` : ""}
        ${activeLen > 0 ? `<circle class="gauge-arc" cx="30" cy="30" r="${r}" fill="none" stroke="${color}" stroke-width="6"
          stroke-linecap="round" stroke-dasharray="${activeLen.toFixed(2)} ${circ.toFixed(2)}"
          transform="rotate(-90 30 30)" />` : ""}
      </svg>
      <div class="gauge-text">
        <div class="gauge-val">${pct !== null ? `${Math.round(pct)}%` : "--"}</div>
        <div class="gauge-lbl">${_esc(label)}</div>
      </div>
    </div>
  `;
}

function _rj45Svg(color, active, selected = false) {
  const bodyFill = selected
    ? "color-mix(in srgb, var(--m3-surface-container-lowest) 70%, transparent)"
    : "var(--m3-surface-container-lowest)";
  const cavityFill = selected ? "rgba(16, 20, 24, 0.72)" : "rgba(16, 20, 24, 0.78)";
  const strokeClr = selected ? "var(--m3-primary)" : color;
  return `
    <svg class="rj45-svg" viewBox="0 0 38 32" aria-hidden="true">
      <rect x="2" y="2" width="34" height="28" rx="8" fill="${bodyFill}" stroke="${strokeClr}" stroke-width="1.6"/>
      <path d="M9 11 H29 V23 H23 V26 H15 V23 H9 Z" fill="${cavityFill}"/>
      <path d="M12 12 V17 M15.5 12 V17 M19 12 V17 M22.5 12 V17 M26 12 V17" stroke="${active ? "var(--m3-warn)" : "var(--m3-outline)"}" stroke-width="1.45" stroke-linecap="round" opacity="${active ? "0.95" : "0.45"}"/>
    </svg>
  `;
}

function _routerHeroSvg(online, spinning = false) {
  const container = online ? "var(--m3-primary-container)" : "var(--m3-error-container)";
  const glyphColor = online ? "var(--m3-on-primary-container)" : "var(--m3-on-error-container)";
  const ledColor = online ? "var(--m3-ok)" : "var(--m3-error)";
  return `
    <svg class="router-badge m3-shape-sunny ${spinning ? "is-refreshing" : ""}" viewBox="0 0 54 54" aria-hidden="true">
      <path class="sunny-body" d="${_SUNNY_12_PATH}" fill="${container}" />
      <g class="router-glyph" color="${glyphColor}">
        <path d="M18.5 22.5 A12.5 12.5 0 0 1 35.5 22.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>
        <path d="M22.2 25.8 A7 7 0 0 1 31.8 25.8" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>
        <rect x="14" y="29" width="26" height="8.8" rx="4.4" fill="currentColor"/>
        <circle cx="18.0" cy="33.4" r="1.05" fill="${container}"/>
        <circle cx="21.4" cy="33.4" r="1.05" fill="${container}"/>
        <circle cx="24.8" cy="33.4" r="1.05" fill="${container}"/>
        <circle cx="28.2" cy="33.4" r="1.05" fill="${container}"/>
        <rect x="31.3" y="32.0" width="5.4" height="2.8" rx="1.4" fill="${ledColor}"/>
        ${online ? `<circle cx="35.1" cy="33.4" r="0.7" fill="rgba(255,255,255,0.78)"/>` : ""}
      </g>
    </svg>
  `;
}

function _vlanShapeBadge(tone, iconName) {
  if (tone === "iot") {
    return `
      <span class="vlan-shape-badge vlan-tone-iot">
        <svg class="vlan-shape-bg" viewBox="0 0 36 36" aria-hidden="true"><path d="${_CLOVER_4_PATH}" fill="currentColor"/></svg>
        ${_m3Icon(iconName, "vlan-shape-ico")}
      </span>
    `;
  }
  if (tone === "cctv") {
    return `
      <span class="vlan-shape-badge vlan-tone-cctv">
        <svg class="vlan-shape-bg" viewBox="0 0 36 36" aria-hidden="true"><path d="${_COOKIE_8_PATH}" fill="currentColor"/></svg>
        ${_m3Icon(iconName, "vlan-shape-ico")}
      </span>
    `;
  }
  return `<span class="vlan-ico">${_m3Icon(iconName, "m3-ico")}</span>`;
}

const CARD_CSS = `
  :host {
    display: block;

    /* M3 Expressive Shape Tokens */
    --m3-shape-xs: 6px;
    --m3-shape-sm: 10px;
    --m3-shape-md: 14px;
    --m3-shape-lg: 20px;
    --m3-shape-xl: 28px;
    --m3-shape-xxl: 32px;
    --m3-shape-full: 9999px;

    /* M3 Expressive Spring Physics (Cubic-Bezier Fallback) */
    --m3-spring-fast-spatial: 340ms cubic-bezier(0.38, 1.24, 0.22, 1);
    --m3-spring-default-spatial: 440ms cubic-bezier(0.34, 1.12, 0.22, 1);
    --m3-spring-slow-spatial: 560ms cubic-bezier(0.3, 1.08, 0.2, 1);
    --m3-spring-fast-effects: 160ms cubic-bezier(0.2, 0, 0, 1);
    --m3-spring-default-effects: 260ms cubic-bezier(0.2, 0, 0, 1);
  }

  @supports (transition-timing-function: linear(0, 1)) {
    :host {
      --m3-spring-fast-spatial: 350ms linear(0, 0.012, 0.047 2.4%, 0.18 6%, 0.52 12%, 0.84 18%, 1.01 23%, 1.068 29%, 1.062 34%, 1.028 42%, 0.996 52%, 0.991 60%, 1.001 74%, 1);
      --m3-spring-default-spatial: 450ms linear(0, 0.008, 0.032 2.5%, 0.13 6%, 0.42 13%, 0.74 21%, 0.94 30%, 1.015 41%, 1.012 50%, 1.001 64%, 0.999 78%, 1);
      --m3-spring-slow-spatial: 560ms linear(0, 0.006, 0.025 2.5%, 0.11 6.5%, 0.36 14%, 0.68 23%, 0.91 34%, 1.012 46%, 1.008 58%, 1.001 74%, 1);
    }
  }

  /* Level 0–3 Auto Theme Tokens (inherits Nerwyn Material You --md-sys-color-*, Fluvy, or HA Dark) */
  ha-card, #sec-confirm {
    --m3-surface: var(--md-sys-color-surface, var(--primary-background-color, #11140f));
    --m3-card-bg: var(--ha-card-background, var(--md-sys-color-surface-container-low, var(--card-background-color, #181c15)));
    --m3-on-surface: var(--md-sys-color-on-surface, var(--primary-text-color, #e1e4da));
    --m3-on-surface-variant: var(--md-sys-color-on-surface-variant, var(--secondary-text-color, #a7afa0));
    --m3-primary: var(--md-sys-color-primary, var(--primary-color, #b4d0a7));
    --m3-on-primary: var(--md-sys-color-on-primary, var(--text-primary-color, #1d3317));
    --m3-secondary: var(--md-sys-color-secondary, color-mix(in srgb, var(--m3-primary) 42%, var(--m3-on-surface-variant)));
    --m3-tertiary: var(--md-sys-color-tertiary, var(--accent-color, #9ccbc9));
    --m3-on-tertiary: var(--md-sys-color-on-tertiary, #0d3334);
    --m3-error: var(--md-sys-color-error, var(--error-color, #f2b8b5));
    --m3-on-error: var(--md-sys-color-on-error, #601410);

    /* Non-inverted 5-tier Tonal Elevation Ladder */
    --m3-surface-container-lowest: var(--md-sys-color-surface-container-lowest, color-mix(in srgb, var(--m3-card-bg) 78%, #000000));
    --m3-surface-container-low: var(--md-sys-color-surface-container-low, var(--m3-card-bg));
    --m3-surface-container: var(--md-sys-color-surface-container, color-mix(in srgb, var(--m3-card-bg) 93%, var(--m3-on-surface)));
    --m3-surface-container-high: var(--md-sys-color-surface-container-high, color-mix(in srgb, var(--m3-card-bg) 87%, var(--m3-on-surface)));
    --m3-surface-container-highest: var(--md-sys-color-surface-container-highest, color-mix(in srgb, var(--m3-card-bg) 80%, var(--m3-on-surface)));
    --m3-outline: var(--md-sys-color-outline, color-mix(in srgb, var(--m3-on-surface-variant) 55%, transparent));
    --m3-outline-variant: var(--md-sys-color-outline-variant, var(--divider-color, color-mix(in srgb, var(--m3-on-surface) 13%, transparent)));

    /* Harmonized Tonal Containers */
    --m3-primary-container: var(--md-sys-color-primary-container, color-mix(in srgb, var(--m3-primary) 24%, var(--m3-surface-container-high)));
    --m3-on-primary-container: var(--md-sys-color-on-primary-container, var(--m3-on-surface));
    --m3-secondary-container: var(--md-sys-color-secondary-container, color-mix(in srgb, var(--m3-primary) 14%, var(--m3-surface-container-high)));
    --m3-on-secondary-container: var(--md-sys-color-on-secondary-container, var(--m3-on-surface));
    --m3-tertiary-container: var(--md-sys-color-tertiary-container, color-mix(in srgb, var(--m3-tertiary) 24%, var(--m3-surface-container-high)));
    --m3-on-tertiary-container: var(--md-sys-color-on-tertiary-container, var(--m3-on-surface));
    --m3-error-container: var(--md-sys-color-error-container, color-mix(in srgb, var(--m3-error) 24%, var(--m3-surface-container-high)));
    --m3-on-error-container: var(--md-sys-color-on-error-container, #f9dedc);

    /* Semantic Roles */
    --m3-down: var(--m3-primary);
    --m3-up: var(--m3-tertiary);
    --m3-ok: var(--success-color, #8dd3a5);
    --m3-warn: var(--warning-color, #e8c26b);
    --m3-bad: var(--m3-error);

    --eg-accent: var(--m3-primary);
    --eg-ok: var(--m3-ok);
    --eg-bad: var(--m3-bad);
    --eg-down: var(--m3-down);
    --eg-up: var(--m3-up);
    --eg-text: var(--m3-on-surface);
    --eg-muted: var(--m3-on-surface-variant);
  }

  /* Auto Light Mode (adapts Material You Light or standard HA Light themes) */
  ha-card:not([data-scheme])[data-ha-mode="light"],
  #sec-confirm:not([data-scheme])[data-ha-mode="light"] {
    --m3-surface: var(--md-sys-color-surface, var(--primary-background-color, #f4f6f9));
    --m3-card-bg: var(--ha-card-background, var(--md-sys-color-surface-container-low, var(--card-background-color, #ffffff)));
    --m3-on-surface: var(--md-sys-color-on-surface, var(--primary-text-color, #191c18));
    --m3-on-surface-variant: var(--md-sys-color-on-surface-variant, var(--secondary-text-color, #44483f));
    --m3-primary: var(--md-sys-color-primary, var(--primary-color, #3d6838));
    --m3-on-primary: var(--md-sys-color-on-primary, #ffffff);
    --m3-secondary: var(--md-sys-color-secondary, color-mix(in srgb, var(--m3-primary) 42%, var(--m3-on-surface-variant)));
    --m3-tertiary: var(--md-sys-color-tertiary, var(--accent-color, #256768));
    --m3-on-tertiary: var(--md-sys-color-on-tertiary, #ffffff);
    --m3-error: var(--md-sys-color-error, var(--error-color, #ba1a1a));
    --m3-on-error: var(--md-sys-color-on-error, #ffffff);

    --m3-surface-container-lowest: var(--md-sys-color-surface-container-lowest, #ffffff);
    --m3-surface-container-low: var(--md-sys-color-surface-container-low, var(--m3-card-bg));
    --m3-surface-container: var(--md-sys-color-surface-container, color-mix(in srgb, var(--m3-card-bg) 95%, var(--m3-on-surface)));
    --m3-surface-container-high: var(--md-sys-color-surface-container-high, color-mix(in srgb, var(--m3-card-bg) 90%, var(--m3-on-surface)));
    --m3-surface-container-highest: var(--md-sys-color-surface-container-highest, color-mix(in srgb, var(--m3-card-bg) 85%, var(--m3-on-surface)));
    --m3-outline: var(--md-sys-color-outline, color-mix(in srgb, var(--m3-on-surface-variant) 55%, transparent));
    --m3-outline-variant: var(--md-sys-color-outline-variant, var(--divider-color, color-mix(in srgb, var(--m3-on-surface) 14%, transparent)));

    --m3-primary-container: var(--md-sys-color-primary-container, color-mix(in srgb, var(--m3-primary) 18%, var(--m3-card-bg)));
    --m3-on-primary-container: var(--md-sys-color-on-primary-container, var(--m3-on-surface));
    --m3-secondary-container: var(--md-sys-color-secondary-container, color-mix(in srgb, var(--m3-primary) 12%, var(--m3-card-bg)));
    --m3-on-secondary-container: var(--md-sys-color-on-secondary-container, var(--m3-on-surface));
    --m3-tertiary-container: var(--md-sys-color-tertiary-container, color-mix(in srgb, var(--m3-tertiary) 18%, var(--m3-card-bg)));
    --m3-on-tertiary-container: var(--md-sys-color-on-tertiary-container, var(--m3-on-surface));
    --m3-error-container: var(--md-sys-color-error-container, #ffdad6);
    --m3-on-error-container: var(--md-sys-color-on-error-container, #410002);

    --m3-down: var(--m3-primary);
    --m3-up: var(--m3-tertiary);
    --m3-ok: var(--success-color, #146c43);
    --m3-warn: var(--warning-color, #9a5b00);
    --m3-bad: var(--m3-error);

    --eg-accent: var(--m3-primary);
    --eg-ok: var(--m3-ok);
    --eg-bad: var(--m3-bad);
    --eg-down: var(--m3-down);
    --eg-up: var(--m3-up);
    --eg-text: var(--m3-on-surface);
    --eg-muted: var(--m3-on-surface-variant);
  }

  /* Curated M3 Expressive Dark & Light Palettes */
  ha-card[data-scheme="olive_sage"], #sec-confirm[data-scheme="olive_sage"] {
    --m3-surface: #11140f;
    --m3-card-bg: #181c15;
    --m3-on-surface: #e1e4da;
    --m3-on-surface-variant: #a7afa0;
    --m3-surface-container-lowest: #0d100b;
    --m3-surface-container-low: #181c15;
    --m3-surface-container: #1f241c;
    --m3-surface-container-high: #282e24;
    --m3-surface-container-highest: #333a2e;
    --m3-outline: #8d9387;
    --m3-outline-variant: rgba(195, 200, 188, 0.14);
    --m3-primary: #b4d0a7;
    --m3-on-primary: #20361a;
    --m3-primary-container: #364d2e;
    --m3-on-primary-container: #d0ecc2;
    --m3-secondary: #bfcbad;
    --m3-secondary-container: #3f4a39;
    --m3-on-secondary-container: #dbe7c8;
    --m3-tertiary: #a0cfd0;
    --m3-on-tertiary: #003738;
    --m3-tertiary-container: #1e4d4f;
    --m3-on-tertiary-container: #bcebed;
    --m3-error: #f2b8b5;
    --m3-on-error: #601410;
    --m3-error-container: #8c1d18;
    --m3-on-error-container: #f9dedc;
    --m3-down: #b4d0a7; --m3-up: #a0cfd0; --m3-ok: #96d6a8; --m3-warn: #e8c26b; --m3-bad: #f2b8b5;
    --eg-accent: #b4d0a7; --eg-ok: #96d6a8; --eg-bad: #f2b8b5; --eg-down: #b4d0a7; --eg-up: #a0cfd0; --eg-text: #e1e4da; --eg-muted: #a7afa0;
  }

  ha-card[data-scheme="tonal_ocean"], #sec-confirm[data-scheme="tonal_ocean"] {
    --m3-surface: #0f1419;
    --m3-card-bg: #171c22;
    --m3-on-surface: #dee3ea;
    --m3-on-surface-variant: #9fb0be;
    --m3-surface-container-lowest: #0a0f14;
    --m3-surface-container-low: #171c22;
    --m3-surface-container: #1d232b;
    --m3-surface-container-high: #262e37;
    --m3-surface-container-highest: #303943;
    --m3-outline: #7c8c99;
    --m3-outline-variant: rgba(159, 176, 190, 0.14);
    --m3-primary: #8fcdf0;
    --m3-on-primary: #06344b;
    --m3-primary-container: #184359;
    --m3-on-primary-container: #cce9ff;
    --m3-secondary: #b5cad9;
    --m3-secondary-container: #314452;
    --m3-on-secondary-container: #d2e7f7;
    --m3-tertiary: #84d5b1;
    --m3-on-tertiary: #063726;
    --m3-tertiary-container: #134736;
    --m3-on-tertiary-container: #aaf3cf;
    --m3-error: #f2b8b5;
    --m3-on-error: #601410;
    --m3-error-container: #8c1d18;
    --m3-on-error-container: #f9dedc;
    --m3-down: #8fcdf0; --m3-up: #84d5b1; --m3-ok: #7fd4a8; --m3-warn: #e8c26b; --m3-bad: #f2b8b5;
    --eg-accent: #8fcdf0; --eg-ok: #7fd4a8; --eg-bad: #f2b8b5; --eg-down: #8fcdf0; --eg-up: #84d5b1; --eg-text: #dee3ea; --eg-muted: #9fb0be;
  }

  ha-card[data-scheme="expressive_indigo"], #sec-confirm[data-scheme="expressive_indigo"] {
    --m3-surface: #12131b;
    --m3-card-bg: #191b24;
    --m3-on-surface: #e3e2ee;
    --m3-on-surface-variant: #a8acc2;
    --m3-surface-container-lowest: #0d0e15;
    --m3-surface-container-low: #191b24;
    --m3-surface-container: #20232f;
    --m3-surface-container-high: #292d3b;
    --m3-surface-container-highest: #333747;
    --m3-outline: #82869c;
    --m3-outline-variant: rgba(168, 172, 194, 0.14);
    --m3-primary: #bac3ff;
    --m3-on-primary: #1a2878;
    --m3-primary-container: #313d78;
    --m3-on-primary-container: #dee0ff;
    --m3-secondary: #c1c5dc;
    --m3-secondary-container: #3d435e;
    --m3-on-secondary-container: #dfe2fb;
    --m3-tertiary: #e6b8c9;
    --m3-on-tertiary: #492532;
    --m3-tertiary-container: #5c3947;
    --m3-on-tertiary-container: #ffd8e4;
    --m3-error: #f2b8b5;
    --m3-on-error: #601410;
    --m3-error-container: #8c1d18;
    --m3-on-error-container: #f9dedc;
    --m3-down: #bac3ff; --m3-up: #e6b8c9; --m3-ok: #8ad3a7; --m3-warn: #e8c26b; --m3-bad: #f2b8b5;
    --eg-accent: #bac3ff; --eg-ok: #8ad3a7; --eg-bad: #f2b8b5; --eg-down: #bac3ff; --eg-up: #e6b8c9; --eg-text: #e3e2ee; --eg-muted: #a8acc2;
  }

  ha-card[data-scheme="emerald_sage"], #sec-confirm[data-scheme="emerald_sage"] {
    --m3-surface: #101512;
    --m3-card-bg: #171d19;
    --m3-on-surface: #dee5df;
    --m3-on-surface-variant: #9eb0a5;
    --m3-surface-container-lowest: #0b0f0d;
    --m3-surface-container-low: #171d19;
    --m3-surface-container: #1d2520;
    --m3-surface-container-high: #262f29;
    --m3-surface-container-highest: #303a34;
    --m3-outline: #798a80;
    --m3-outline-variant: rgba(158, 176, 165, 0.14);
    --m3-primary: #8fd6ae;
    --m3-on-primary: #073821;
    --m3-primary-container: #1b4b32;
    --m3-on-primary-container: #b7f3cf;
    --m3-secondary: #b5ccb9;
    --m3-secondary-container: #34483c;
    --m3-on-secondary-container: #d0e8d7;
    --m3-tertiary: #a2cde2;
    --m3-on-tertiary: #063448;
    --m3-tertiary-container: #1b485b;
    --m3-on-tertiary-container: #c5e8fa;
    --m3-error: #f2b8b5;
    --m3-on-error: #601410;
    --m3-error-container: #8c1d18;
    --m3-on-error-container: #f9dedc;
    --m3-down: #8fd6ae; --m3-up: #a2cde2; --m3-ok: #8fd6ae; --m3-warn: #e8c26b; --m3-bad: #f2b8b5;
    --eg-accent: #8fd6ae; --eg-ok: #8fd6ae; --eg-bad: #f2b8b5; --eg-down: #8fd6ae; --eg-up: #a2cde2; --eg-text: #dee5df; --eg-muted: #9eb0a5;
  }

  ha-card[data-scheme="vibrant_violet"], #sec-confirm[data-scheme="vibrant_violet"] {
    --m3-surface: #15121b;
    --m3-card-bg: #1d1923;
    --m3-on-surface: #e7e0ee;
    --m3-on-surface-variant: #b3a8c4;
    --m3-surface-container-lowest: #100d15;
    --m3-surface-container-low: #1d1923;
    --m3-surface-container: #24202c;
    --m3-surface-container-high: #2e2938;
    --m3-surface-container-highest: #383344;
    --m3-outline: #8d829e;
    --m3-outline-variant: rgba(179, 168, 196, 0.14);
    --m3-primary: #d0bcff;
    --m3-on-primary: #381e72;
    --m3-primary-container: #49387a;
    --m3-on-primary-container: #eaddff;
    --m3-secondary: #ccc2dc;
    --m3-secondary-container: #453d54;
    --m3-on-secondary-container: #e8def8;
    --m3-tertiary: #8cd3c6;
    --m3-on-tertiary: #063631;
    --m3-tertiary-container: #194a43;
    --m3-on-tertiary-container: #a8f0e2;
    --m3-error: #f2b8b5;
    --m3-on-error: #601410;
    --m3-error-container: #8c1d18;
    --m3-on-error-container: #f9dedc;
    --m3-down: #d0bcff; --m3-up: #8cd3c6; --m3-ok: #8ad3a7; --m3-warn: #e8c26b; --m3-bad: #f2b8b5;
    --eg-accent: #d0bcff; --eg-ok: #8ad3a7; --eg-bad: #f2b8b5; --eg-down: #d0bcff; --eg-up: #8cd3c6; --eg-text: #e7e0ee; --eg-muted: #b3a8c4;
  }

  ha-card[data-scheme="material_light"], #sec-confirm[data-scheme="material_light"] {
    --m3-surface: #f4f6fa;
    --m3-card-bg: #ffffff;
    --m3-on-surface: #191c20;
    --m3-on-surface-variant: #444952;
    --m3-surface-container-lowest: #ffffff;
    --m3-surface-container-low: #f7f9fc;
    --m3-surface-container: #f1f4f9;
    --m3-surface-container-high: #e8edf5;
    --m3-surface-container-highest: #dfe5ef;
    --m3-outline: #737882;
    --m3-outline-variant: rgba(25, 28, 32, 0.11);
    --m3-primary: #0b6190;
    --m3-on-primary: #ffffff;
    --m3-primary-container: #d3e9fb;
    --m3-on-primary-container: #07283d;
    --m3-secondary: #51606f;
    --m3-secondary-container: #dce6f2;
    --m3-on-secondary-container: #132231;
    --m3-tertiary: #116b4d;
    --m3-on-tertiary: #ffffff;
    --m3-tertiary-container: #c7f0dc;
    --m3-on-tertiary-container: #08291d;
    --m3-error: #b3261e;
    --m3-on-error: #ffffff;
    --m3-error-container: #f9dedc;
    --m3-on-error-container: #410e0b;
    --m3-down: #0b6190; --m3-up: #116b4d; --m3-ok: #146c43; --m3-warn: #9a5b00; --m3-bad: #b3261e;
    --eg-accent: #0b6190; --eg-ok: #146c43; --eg-bad: #b3261e; --eg-down: #0b6190; --eg-up: #116b4d; --eg-text: #191c20; --eg-muted: #444952;
  }

  /* Standard Motion Scheme (Critically Damped, Zero Bounce) */
  ha-card.motion-standard, #sec-confirm.motion-standard {
    --m3-spring-fast-spatial: 220ms cubic-bezier(0.2, 0, 0, 1);
    --m3-spring-default-spatial: 320ms cubic-bezier(0.2, 0, 0, 1);
    --m3-spring-slow-spatial: 400ms cubic-bezier(0.2, 0, 0, 1);
  }

  /* Animations */
  @keyframes egPulse {
    0%, 100% { opacity: 1; }
    50% { opacity: 0.42; }
  }
  @keyframes egLedBreath {
    0%, 100% { opacity: 1; transform: scale(1); }
    50% { opacity: 0.55; transform: scale(0.9); }
  }
  @keyframes m3WaveShift {
    from { transform: translateX(0px); }
    to { transform: translateX(-16px); }
  }
  @keyframes m3Ripple {
    from { transform: scale(0); opacity: 0.24; }
    to { transform: scale(1); opacity: 0; }
  }
  @keyframes m3SunnyBreath {
    0%, 100% { transform: scale(1) rotate(0deg); }
    50% { transform: scale(1.035) rotate(8deg); }
  }
  @keyframes egSpin {
    from { transform: rotate(0deg); }
    to { transform: rotate(360deg); }
  }
  @keyframes egTabFade {
    0% { opacity: 0; transform: translateY(8px); }
    24% { opacity: 1; }
    100% { opacity: 1; transform: translateY(0); }
  }
  @keyframes egPhoton {
    0% { transform: translateX(0px); opacity: 0; }
    12% { opacity: 1; }
    88% { opacity: 1; }
    100% { transform: translateX(148px); opacity: 0; }
  }
  @keyframes egPhotonUp {
    0% { transform: translateX(0px); opacity: 0; }
    12% { opacity: 0.95; }
    88% { opacity: 0.95; }
    100% { transform: translateX(-148px); opacity: 0; }
  }
  @keyframes egDotPing {
    0%, 100% { transform: scale(0.95); opacity: 0.28; }
    50% { transform: scale(1.45); opacity: 0.08; }
  }
  @keyframes egToastIn {
    0% { opacity: 0; transform: translateY(-6px) scale(0.96); }
    25% { opacity: 1; }
    100% { opacity: 1; transform: translateY(0) scale(1); }
  }
  @keyframes egDrawerIn {
    0% { opacity: 0; transform: translateY(-8px) scale(0.98); }
    22% { opacity: 1; }
    100% { opacity: 1; transform: translateY(0) scale(1); }
  }
  @keyframes egFadeIn {
    from { opacity: 0; }
    to { opacity: 1; }
  }
  @keyframes egModalIn {
    0% { opacity: 0; transform: translateY(14px) scale(0.94); }
    24% { opacity: 1; }
    100% { opacity: 1; transform: translateY(0) scale(1); }
  }

  /* Icon Base Sizes */
  .m3-ico { width: 16px; height: 16px; flex-shrink: 0; display: inline-block; vertical-align: middle; }
  .m3-ico-sm { width: 14px; height: 14px; flex-shrink: 0; }
  .m3-ico-lg { width: 20px; height: 20px; flex-shrink: 0; }

  /* M3 State Layer & Ripple Utility */
  .m3-ripple {
    position: relative;
    overflow: hidden;
    -webkit-tap-highlight-color: transparent;
  }
  .m3-ripple::before {
    content: "";
    position: absolute;
    inset: 0;
    border-radius: inherit;
    background: currentColor;
    opacity: 0;
    pointer-events: none;
    transition: opacity var(--m3-spring-fast-effects);
  }
  .m3-ripple:hover::before { opacity: 0.08; }
  .m3-ripple:active::before { opacity: 0.12; }
  .m3-ripple-wave {
    position: absolute;
    border-radius: 50%;
    background: currentColor;
    pointer-events: none;
    transform: scale(0);
    opacity: 0.24;
    animation: m3Ripple 520ms cubic-bezier(0.2, 0, 0, 1) forwards;
  }

  /* Main Surface Container (Seamless HA / Material You Card Shell) */
  ha-card {
    display: block;
    position: relative;
    overflow: hidden;
    background: var(--m3-card-bg);
    color: var(--m3-on-surface);
    border-radius: var(--ha-card-border-radius, var(--m3-shape-xxl));
    padding: 20px;
    border: var(--ha-card-border-width, 1px) solid var(--ha-card-border-color, var(--m3-outline-variant));
    box-shadow: var(--ha-card-box-shadow, none);
    box-sizing: border-box;
    font-variant-numeric: tabular-nums;
    font-family: var(--paper-font-body1_-_font-family, "Plus Jakarta Sans", "Roboto", system-ui, -apple-system, sans-serif);
  }
  ha-card[data-scheme] {
    border: 1px solid var(--m3-outline-variant);
    box-shadow: none;
  }
  .compact { padding: 14px; }
  .hidden { display: none !important; }
  .section { margin-top: 16px; position: relative; }
  .compact .section { margin-top: 12px; }
  .no-anim * { animation: none !important; transition: none !important; }
  .no-anim .m3-ripple-wave { display: none !important; }

  @media (prefers-reduced-motion: reduce) {
    * { animation: none !important; transition: none !important; }
  }

  .section-title {
    font-size: 12px;
    font-weight: 700;
    letter-spacing: 0.03em;
    color: var(--m3-on-surface-variant);
    margin: 0 2px 10px;
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  .inline-toast {
    margin-top: 10px;
    padding: 11px 16px;
    border-radius: 16px;
    font-size: 12.5px;
    font-weight: 600;
    display: flex;
    align-items: center;
    gap: 8px;
    background: var(--m3-primary-container);
    color: var(--m3-on-primary-container);
    animation: egToastIn var(--m3-spring-fast-spatial);
  }

  /* 1. Editorial Top App Bar + Sunny-12 Hero Shape */
  .hdr {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
  }
  .hdr-left { display: flex; align-items: center; gap: 14px; min-width: 0; flex: 1; }
  .router-badge { width: 54px; height: 54px; flex-shrink: 0; }
  .m3-shape-sunny .sunny-body {
    transform-box: fill-box;
    transform-origin: center;
    animation: m3SunnyBreath 10s ease-in-out infinite;
  }
  ha-card.is-offline .m3-shape-sunny .sunny-body { animation: none; }
  .m3-shape-sunny.is-refreshing .sunny-body { animation: egSpin 0.7s linear infinite; }
  .hdr-title {
    font-size: 20px;
    font-weight: 800;
    letter-spacing: -0.025em;
    line-height: 1.15;
    color: var(--m3-on-surface);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .hdr-sub {
    font-size: 12px;
    font-weight: 500;
    color: var(--m3-on-surface-variant);
    margin-top: 4px;
    display: flex;
    align-items: center;
    gap: 6px;
    flex-wrap: wrap;
  }
  .hdr-meta-item { display: inline-flex; align-items: center; gap: 4px; }
  .hdr-actions { display: flex; align-items: center; gap: 8px; flex-shrink: 0; }
  .pill {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 7px 13px;
    border-radius: var(--m3-shape-full);
    font-size: 12px;
    font-weight: 700;
  }
  .pill.online {
    background: color-mix(in srgb, var(--m3-ok) 15%, var(--m3-surface-container-high));
    color: var(--m3-ok);
    border: 1px solid color-mix(in srgb, var(--m3-ok) 26%, transparent);
  }
  .pill.offline {
    background: color-mix(in srgb, var(--m3-error) 15%, var(--m3-surface-container-high));
    color: var(--m3-error);
    border: 1px solid color-mix(in srgb, var(--m3-error) 28%, transparent);
  }
  .dot { width: 7px; height: 7px; border-radius: 50%; background: currentColor; }
  .pill.online .dot { animation: egPulse 2.4s ease-in-out infinite; }

  .m3-icon-btn {
    cursor: pointer;
    width: 40px;
    height: 40px;
    border: none;
    border-radius: 50%;
    background: var(--m3-secondary-container);
    color: var(--m3-on-secondary-container);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    padding: 0;
    transition: border-radius var(--m3-spring-fast-spatial), transform var(--m3-spring-fast-spatial);
  }
  .m3-icon-btn:hover { transform: scale(1.04); }
  .m3-icon-btn:active { border-radius: 14px; transform: scale(0.94); }
  .m3-icon-btn.spinning .m3-ico-lg { animation: egSpin 0.7s linear infinite; }

  .pill-btn {
    cursor: pointer;
    border: none;
    background: var(--m3-secondary-container);
    color: var(--m3-on-secondary-container);
    border-radius: var(--m3-shape-full);
    padding: 7px 14px;
    font-family: inherit;
    font-size: 12px;
    font-weight: 700;
    display: inline-flex;
    align-items: center;
    gap: 6px;
    transition: border-radius var(--m3-spring-fast-spatial), transform var(--m3-spring-fast-spatial);
  }
  .pill-btn:hover { transform: translateY(-1px); }
  .pill-btn:active { border-radius: var(--m3-shape-sm); transform: scale(0.96); }
  .pill-btn.danger-btn {
    background: color-mix(in srgb, var(--m3-error) 16%, var(--m3-surface-container-high));
    color: var(--m3-error);
    border: 1px solid color-mix(in srgb, var(--m3-error) 34%, transparent);
    padding: 9px 18px;
  }

  /* 2. Editorial Hero Traffic Bento Cards + Expressive Wavy WAN Bridge */
  .hero-traffic-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
  .flow-card {
    border-radius: 28px;
    padding: 16px 16px 12px;
    display: flex;
    flex-direction: column;
    gap: 6px;
    position: relative;
    overflow: hidden;
    transition: transform var(--m3-spring-fast-spatial);
  }
  .flow-card:hover { transform: translateY(-2px); }
  .flow-card.down {
    background: linear-gradient(155deg, color-mix(in srgb, var(--m3-primary-container) 54%, var(--m3-surface-container)), color-mix(in srgb, var(--m3-primary-container) 22%, var(--m3-surface-container)));
    color: var(--m3-on-surface);
    border: 1px solid color-mix(in srgb, var(--m3-primary) 20%, transparent);
  }
  .flow-card.up {
    background: linear-gradient(155deg, color-mix(in srgb, var(--m3-tertiary-container) 50%, var(--m3-surface-container)), color-mix(in srgb, var(--m3-tertiary-container) 20%, var(--m3-surface-container)));
    color: var(--m3-on-surface);
    border: 1px solid color-mix(in srgb, var(--m3-tertiary) 20%, transparent);
  }
  .flow-head { display: flex; align-items: center; justify-content: space-between; gap: 6px; }
  .flow-lbl-wrap { display: inline-flex; align-items: center; gap: 7px; font-size: 12px; font-weight: 700; }
  .flow-ico-badge {
    width: 26px;
    height: 26px;
    border-radius: 50%;
    display: inline-flex;
    align-items: center;
    justify-content: center;
  }
  .down .flow-ico-badge { background: var(--m3-primary); color: var(--m3-on-primary); }
  .up .flow-ico-badge { background: var(--m3-tertiary); color: var(--m3-on-tertiary); }
  .flow-peak {
    font-size: 10.5px;
    font-weight: 700;
    border-radius: var(--m3-shape-full);
    padding: 3px 9px;
    background: color-mix(in srgb, var(--m3-on-surface) 8%, transparent);
    color: var(--m3-on-surface-variant);
  }
  .flow-val { font-size: 30px; font-weight: 800; line-height: 1.04; letter-spacing: -0.03em; margin-top: 2px; }
  .flow-unit { font-size: 12.5px; font-weight: 700; opacity: 0.78; margin-left: 4px; }
  .spark { width: 100%; height: 42px; display: block; margin-top: 2px; }

  .flow-bridge {
    display: flex;
    align-items: center;
    gap: 10px;
    margin-top: 10px;
    padding: 7px 8px 7px 14px;
    border-radius: var(--m3-shape-full);
    background: var(--m3-surface-container);
    font-size: 11.5px;
    font-weight: 700;
    color: var(--m3-on-surface-variant);
  }
  .wan-chip-lbl { display: inline-flex; align-items: center; gap: 6px; color: var(--m3-on-surface); white-space: nowrap; }
  .bridge-line { flex: 1; height: 20px; min-width: 48px; }
  .bridge-wave { animation: m3WaveShift var(--flow-speed, 1.4s) linear infinite; will-change: transform; }
  .bridge-photon { animation: egPhoton var(--flow-speed, 1.5s) linear infinite; will-change: transform, opacity; }
  .bridge-photon-up { animation: egPhotonUp var(--flow-up-speed, 2.2s) linear infinite; will-change: transform, opacity; }
  .spark-dot-halo { transform-box: fill-box; transform-origin: center; animation: egDotPing 2s ease-in-out infinite; }
  .ip-copy-chip {
    cursor: pointer;
    border: none;
    border-radius: var(--m3-shape-full);
    padding: 5px 11px;
    font-family: inherit;
    font-size: 11px;
    font-weight: 700;
    display: inline-flex;
    align-items: center;
    gap: 5px;
    background: var(--m3-surface-container-highest);
    color: var(--m3-on-surface);
    white-space: nowrap;
    transition: border-radius var(--m3-spring-fast-spatial), transform var(--m3-spring-fast-spatial);
  }
  .ip-copy-chip:active { border-radius: var(--m3-shape-sm); transform: scale(0.95); }

  /* 3. M3 Expressive Floating Pill Navigation Toolbar */
  .tab-bar {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 4px;
    margin-top: 16px;
    padding: 5px;
    border-radius: var(--m3-shape-full);
    background: var(--m3-surface-container-high);
    border: 1px solid var(--m3-outline-variant);
    box-shadow: none;
  }
  .tab-btn {
    border: none;
    background: transparent;
    color: var(--m3-on-surface-variant);
    padding: 10px 6px;
    border-radius: 14px;
    font-family: inherit;
    font-size: 12px;
    font-weight: 700;
    cursor: pointer;
    transition: border-radius var(--m3-spring-fast-spatial),
                transform var(--m3-spring-fast-spatial),
                background-color var(--m3-spring-fast-effects),
                color var(--m3-spring-fast-effects);
    white-space: nowrap;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .tab-btn:first-child:not(.active) { border-top-left-radius: var(--m3-shape-full); border-bottom-left-radius: var(--m3-shape-full); }
  .tab-btn:last-child:not(.active) { border-top-right-radius: var(--m3-shape-full); border-bottom-right-radius: var(--m3-shape-full); }
  .tab-btn-inner { display: inline-flex; align-items: center; justify-content: center; gap: 5px; }
  .tab-ico { width: 16px; height: 16px; flex-shrink: 0; }
  .tab-cnt-badge {
    padding: 1px 6px;
    border-radius: var(--m3-shape-full);
    font-size: 10px;
    font-weight: 800;
    background: color-mix(in srgb, currentColor 16%, transparent);
  }
  .tab-btn:hover { color: var(--m3-on-surface); }
  .tab-btn:active { border-radius: var(--m3-shape-sm); transform: scale(0.95); }
  .tab-btn.active {
    border-radius: var(--m3-shape-full);
    background: var(--m3-primary);
    color: var(--m3-on-primary);
  }
  .tab-panel.tab-enter { animation: egTabFade var(--m3-spring-default-spatial); }

  /* 4. Sculptural 5-Port Switchboard & Tonal Inspector */
  .faceplate-shell {
    border-radius: 28px;
    background: var(--m3-surface-container);
    padding: 14px;
  }
  .faceplate-bar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 2px 12px;
    font-size: 12px;
    font-weight: 700;
    color: var(--m3-on-surface);
  }
  .faceplate-title-wrap { display: inline-flex; align-items: center; gap: 7px; }
  .faceplate-badge {
    padding: 4px 11px;
    border-radius: var(--m3-shape-full);
    font-size: 11px;
    font-weight: 700;
    background: color-mix(in srgb, var(--m3-ok) 15%, var(--m3-surface-container-high));
    color: var(--m3-ok);
    border: 1px solid color-mix(in srgb, var(--m3-ok) 24%, transparent);
  }
  .faceplate {
    display: grid;
    grid-template-columns: repeat(var(--port-count, 5), minmax(0, 1fr));
    gap: 6px;
  }
  .faceplate.scroll {
    grid-template-columns: repeat(var(--port-count, 5), minmax(54px, 1fr));
    overflow-x: auto;
  }
  .port-tile {
    position: relative;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 4px;
    padding: 10px 2px 10px;
    min-width: 0;
    overflow: hidden;
    border-radius: 18px;
    background: var(--m3-surface-container-lowest);
    cursor: pointer;
    border: none;
    transition: border-radius var(--m3-spring-fast-spatial),
                transform var(--m3-spring-fast-spatial),
                background-color var(--m3-spring-fast-effects);
  }
  .port-tile.is-up { background: var(--m3-surface-container-high); }
  .port-tile:hover { border-radius: 22px; transform: translateY(-2px); }
  .port-tile:active { border-radius: var(--m3-shape-sm); transform: scale(0.94); }
  .port-tile.selected {
    border-radius: 24px;
    background: color-mix(in srgb, var(--m3-primary-container) 78%, var(--m3-surface-container-high));
    color: var(--m3-on-primary-container) !important;
    box-shadow: inset 0 0 0 1.5px var(--m3-primary), 0 4px 12px rgba(0, 0, 0, 0.14);
  }
  .port-top { display: flex; align-items: center; justify-content: center; gap: 3px; font-size: 9.5px; letter-spacing: -0.02em; font-weight: 700; white-space: nowrap; width: 100%; max-width: 100%; }
  .port-label { overflow: hidden; text-overflow: ellipsis; min-width: 0; }
  .port-led { width: 5px; height: 5px; border-radius: 50%; flex-shrink: 0; }
  .port-led.blink { animation: egLedBreath 2.6s ease-in-out infinite; }
  .rj45-svg { width: 30px; height: 25px; }
  .port-speed-row { display: inline-flex; align-items: center; justify-content: center; gap: 3px; }
  .port-speed { font-size: 10.5px; font-weight: 800; white-space: nowrap; }
  .port-wan-code {
    font-size: 8.5px;
    font-weight: 800;
    line-height: 1;
    width: 15px;
    height: 15px;
    border-radius: 50%;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    background: var(--m3-primary-container);
    color: var(--m3-on-primary-container);
    flex-shrink: 0;
  }
  .port-tile.selected .port-wan-code { background: var(--m3-primary); color: var(--m3-on-primary); }
  .port-role { font-size: 9.5px; font-weight: 600; color: var(--m3-on-surface-variant); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 100%; padding: 0 2px; }
  .port-tile.selected .port-role, .port-tile.selected .port-speed { color: var(--m3-on-primary-container) !important; }

  /* Android 16 / M3 Expressive Grouped List Architecture */
  .m3-group-list {
    display: flex;
    flex-direction: column;
    gap: 3px;
  }
  .m3-group-item {
    border-radius: var(--m3-shape-xs);
    background: var(--m3-surface-container);
    transition: border-radius var(--m3-spring-fast-spatial), background-color var(--m3-spring-fast-effects);
  }
  .m3-group-item:first-child { border-top-left-radius: 22px; border-top-right-radius: 22px; }
  .m3-group-item:last-child { border-bottom-left-radius: 22px; border-bottom-right-radius: 22px; }
  .m3-group-item:only-child { border-radius: 22px; }

  /* Port Inspector */
  .port-inspector {
    margin-top: 10px;
    padding: 16px;
    border-radius: 26px;
    background: var(--m3-surface-container-high);
    display: flex;
    flex-direction: column;
    gap: 12px;
    animation: egDrawerIn var(--m3-spring-default-spatial);
  }
  .port-insp-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap; }
  .port-insp-title { display: flex; align-items: center; gap: 7px; font-size: 14.5px; font-weight: 800; flex-wrap: wrap; }
  .port-insp-status { padding: 3px 10px; border-radius: var(--m3-shape-full); font-size: 10px; font-weight: 800; letter-spacing: 0.04em; }
  .port-insp-status.up { background: color-mix(in srgb, var(--m3-ok) 15%, var(--m3-surface-container-highest)); color: var(--m3-ok); border: 1px solid color-mix(in srgb, var(--m3-ok) 26%, transparent); }
  .port-insp-status.down { background: var(--m3-surface-container-highest); color: var(--m3-on-surface-variant); }
  .port-insp-mode { padding: 3px 10px; border-radius: var(--m3-shape-full); font-size: 10.5px; font-weight: 700; background: var(--m3-primary-container); color: var(--m3-on-primary-container); }
  .port-kv-item {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    padding: 10px 14px;
    font-size: 12.5px;
    background: var(--m3-surface-container);
  }
  .port-kv-lbl { display: inline-flex; align-items: center; gap: 8px; color: var(--m3-on-surface-variant); font-weight: 600; }
  .port-kv-val { color: var(--m3-on-surface); font-weight: 800; text-align: right; }
  .port-insp-specs { display: flex; flex-wrap: wrap; gap: 6px; }
  .port-spec-pill {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 7px 12px;
    border-radius: 12px;
    background: var(--m3-surface-container);
    border: none;
    font-family: inherit;
    font-size: 11.5px;
    font-weight: 600;
    color: var(--m3-on-surface);
    white-space: nowrap;
  }
  .port-spec-pill.clickable {
    cursor: pointer;
    background: var(--m3-secondary-container);
    color: var(--m3-on-secondary-container);
    border-radius: var(--m3-shape-full);
    transition: border-radius var(--m3-spring-fast-spatial), transform var(--m3-spring-fast-spatial);
  }
  .port-spec-pill.clickable:hover { transform: translateY(-1px); }
  .port-spec-pill.clickable:active { border-radius: var(--m3-shape-sm); transform: scale(0.95); }
  .port-insp-vlans { padding-top: 4px; display: flex; flex-direction: column; gap: 8px; }
  .port-insp-vhead {
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 11px;
    color: var(--m3-on-surface-variant);
    font-weight: 700;
    gap: 8px;
  }
  .port-vlan-list { display: flex; flex-wrap: wrap; gap: 6px; }
  .port-vlan-chip {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 6px 12px;
    border-radius: var(--m3-shape-full);
    border: none;
    background: var(--m3-surface-container);
    color: var(--m3-on-surface);
    font-family: inherit;
    font-size: 11.5px;
    font-weight: 700;
    cursor: pointer;
    transition: border-radius var(--m3-spring-fast-spatial), transform var(--m3-spring-fast-spatial);
  }
  .port-vlan-chip:hover { transform: translateY(-1px); }
  .port-vlan-chip:active { border-radius: var(--m3-shape-sm); transform: scale(0.95); }
  .port-vlan-chip .vlan-ico { width: 20px; height: 20px; border-radius: 50%; }
  .port-vlan-chip .vlan-ico .m3-ico { width: 12px; height: 12px; }
  .port-vlan-ip { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 10.5px; color: var(--m3-on-surface-variant); font-weight: 500; }
  .port-vlan-cnt { padding: 1px 7px; border-radius: var(--m3-shape-full); font-size: 10px; font-weight: 800; background: var(--m3-primary-container); color: var(--m3-on-primary-container); }

  /* 5. M3 Expressive Track-Gap Gauges, Segmented Linear Bars & Stat Bento */
  .res-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; margin-bottom: 10px; }
  .gauge-card {
    background: var(--m3-surface-container);
    border-radius: 26px;
    padding: 14px 16px;
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
  .gauge-wrap { display: flex; align-items: center; gap: 12px; }
  .gauge-svg { width: 58px; height: 58px; flex-shrink: 0; }
  .gauge-arc { transition: stroke-dasharray var(--m3-spring-slow-spatial); }
  .gauge-val { font-size: 20px; font-weight: 800; line-height: 1.08; letter-spacing: -0.02em; }
  .gauge-lbl { font-size: 11.5px; color: var(--m3-on-surface-variant); font-weight: 600; margin-top: 2px; }

  .m3-lin-track { display: flex; align-items: center; gap: 4px; width: 100%; }
  .m3-lin-fill { height: 100%; border-radius: var(--m3-shape-full); transition: width var(--m3-spring-slow-spatial); flex-shrink: 0; }
  .m3-lin-rest { flex: 1; height: 100%; border-radius: var(--m3-shape-full); background: var(--m3-surface-container-highest); position: relative; min-width: 0; }
  .m3-lin-stop { position: absolute; right: 3px; top: 50%; transform: translateY(-50%); width: 4px; height: 4px; border-radius: 50%; }

  .stat-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px; }
  .stat-tile {
    background: var(--m3-surface-container);
    border-radius: 22px;
    padding: 12px 8px;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 4px;
    cursor: pointer;
    transition: border-radius var(--m3-spring-fast-spatial), transform var(--m3-spring-fast-spatial), background-color var(--m3-spring-fast-effects);
  }
  .stat-tile:hover { border-radius: 26px; background: var(--m3-surface-container-high); transform: translateY(-2px); }
  .stat-tile:active { border-radius: 12px; transform: scale(0.95); }
  .stat-tile.has-blocked {
    background: color-mix(in srgb, var(--m3-error-container) 32%, var(--m3-surface-container));
    color: var(--m3-on-surface);
    box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--m3-error) 28%, transparent);
  }
  .stat-ico-pill {
    width: 28px;
    height: 28px;
    border-radius: 50%;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    background: var(--m3-surface-container-highest);
    color: var(--m3-on-surface-variant);
    margin-bottom: 2px;
  }
  .stat-tile.has-blocked .stat-ico-pill {
    background: color-mix(in srgb, var(--m3-error) 18%, var(--m3-surface-container-high));
    color: var(--m3-error);
  }
  .stat-num { font-size: 22px; font-weight: 800; line-height: 1.05; letter-spacing: -0.02em; }
  .stat-tile.has-blocked .stat-num { color: var(--m3-error); }
  .stat-lbl { font-size: 11px; font-weight: 700; color: var(--m3-on-surface-variant); }
  .stat-tile.has-blocked .stat-lbl { color: var(--m3-on-surface-variant); }

  /* 6. Expressive VLAN Segment Bento (Distinct M3 Shapes) */
  .res-banner { display: flex; align-items: stretch; justify-content: space-between; gap: 10px; margin-bottom: 10px; flex-wrap: wrap; }
  .res-banner .gauge-card { flex: 1.2; min-width: 155px; flex-direction: column; align-items: stretch; gap: 10px; }
  .uptime-card {
    flex: 1;
    min-width: 120px;
    background: color-mix(in srgb, var(--m3-secondary-container) 62%, var(--m3-surface-container));
    color: var(--m3-on-secondary-container);
    border-radius: 26px;
    padding: 14px 16px;
    display: flex;
    flex-direction: column;
    justify-content: center;
    gap: 5px;
  }
  .uptime-head { display: inline-flex; align-items: center; gap: 6px; font-size: 11.5px; font-weight: 700; opacity: 0.86; }
  .uptime-val { font-size: 20px; font-weight: 800; line-height: 1.15; letter-spacing: -0.02em; }
  .uptime-sub { font-size: 11px; opacity: 0.78; }

  .vlan-card-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
  .vlan-card {
    background: var(--m3-surface-container);
    border: 1px solid var(--m3-outline-variant);
    border-radius: 26px;
    padding: 14px 15px;
    cursor: pointer;
    text-align: left;
    color: var(--m3-on-surface);
    font-family: inherit;
    transition: border-radius var(--m3-spring-fast-spatial), transform var(--m3-spring-fast-spatial);
    display: flex;
    flex-direction: column;
    gap: 9px;
    min-width: 0;
  }
  .vlan-card:hover { border-radius: 30px; transform: translateY(-2px); }
  .vlan-card:active { border-radius: 14px; transform: scale(0.96); }
  .vlan-ico {
    width: 34px;
    height: 34px;
    border-radius: 12px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    transition: border-radius var(--m3-spring-fast-spatial);
  }
  .vlan-card:hover .vlan-ico { border-radius: 50%; }
  .vlan-shape-badge {
    position: relative;
    width: 36px;
    height: 36px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }
  .vlan-shape-bg { width: 36px; height: 36px; display: block; transition: transform var(--m3-spring-fast-spatial); }
  .vlan-card:hover .vlan-shape-bg { transform: rotate(10deg) scale(1.06); }
  .vlan-shape-ico { position: absolute; width: 17px; height: 17px; }

  .vlan-tone-main { background: color-mix(in srgb, var(--m3-primary-container) 14%, var(--m3-surface-container)); }
  .vlan-tone-main .vlan-ico { background: var(--m3-primary-container); color: var(--m3-on-primary-container); }
  .vlan-tone-iot { background: color-mix(in srgb, var(--m3-tertiary-container) 14%, var(--m3-surface-container)); }
  .vlan-shape-badge.vlan-tone-iot { background: transparent; color: var(--m3-tertiary-container); }
  .vlan-shape-badge.vlan-tone-iot .vlan-shape-ico { color: var(--m3-on-tertiary-container); }
  .vlan-tone-cctv { background: color-mix(in srgb, var(--m3-secondary-container) 14%, var(--m3-surface-container)); }
  .vlan-shape-badge.vlan-tone-cctv { background: transparent; color: var(--m3-secondary-container); }
  .vlan-shape-badge.vlan-tone-cctv .vlan-shape-ico { color: var(--m3-on-secondary-container); }
  .vlan-tone-guest { background: color-mix(in srgb, var(--m3-warn) 5%, var(--m3-surface-container)); }
  .vlan-tone-guest .vlan-ico { border-radius: 50%; background: color-mix(in srgb, var(--m3-warn) 18%, var(--m3-surface-container-high)); color: var(--m3-warn); }

  .vlan-wifi-chip {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    padding: 2px 8px;
    border-radius: var(--m3-shape-full);
    font-size: 10px;
    font-weight: 700;
    background: color-mix(in srgb, var(--m3-surface-container-highest) 80%, transparent);
    color: var(--m3-on-surface);
  }
  .vlan-wifi-dot { display: inline-block; width: 6px; height: 6px; border-radius: 50%; background: var(--m3-ok); animation: egPulse 2.4s ease-in-out infinite; }
  .vlan-card-top { display: flex; align-items: center; justify-content: space-between; gap: 6px; }
  .vlan-card-name { font-size: 13.5px; font-weight: 800; display: flex; align-items: center; gap: 9px; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .vlan-card-cnt { font-size: 11.5px; font-weight: 800; padding: 3px 10px; border-radius: var(--m3-shape-full); background: var(--m3-surface-container-highest); color: var(--m3-on-surface); flex-shrink: 0; }
  .vlan-card-meta { font-size: 11px; color: var(--m3-on-surface-variant); font-weight: 600; display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
  .iso-badge {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    padding: 2px 8px;
    border-radius: var(--m3-shape-full);
    font-size: 10px;
    font-weight: 700;
    background: color-mix(in srgb, var(--m3-warn) 14%, var(--m3-surface-container-high));
    color: var(--m3-warn);
  }

  /* 7. Control Tiles + Authentic Material Web 52x32 Switches (checkmark + close icons) */
  .ctrl-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
  .ctrl-tile {
    display: flex;
    flex-direction: column;
    align-items: stretch;
    justify-content: space-between;
    gap: 14px;
    padding: 15px;
    min-width: 0;
    border-radius: 26px;
    border: none;
    background: var(--m3-surface-container);
    color: var(--m3-on-surface);
    font-family: inherit;
    cursor: pointer;
    text-align: left;
    transition: border-radius var(--m3-spring-fast-spatial), transform var(--m3-spring-fast-spatial), background-color var(--m3-spring-fast-effects);
  }
  .ctrl-tile:hover { border-radius: 30px; transform: translateY(-2px); }
  .ctrl-tile:active { border-radius: 16px; transform: scale(0.96); }
  .ctrl-tile.on {
    background: color-mix(in srgb, var(--m3-primary-container) 44%, var(--m3-surface-container));
    color: var(--m3-on-surface);
    box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--m3-primary) 24%, transparent);
  }
  .ctrl-tile-top { display: flex; align-items: center; justify-content: space-between; gap: 8px; width: 100%; }
  .ctrl-tile-body { display: flex; flex-direction: column; gap: 2px; min-width: 0; width: 100%; }
  .ctrl-tile-left { display: flex; align-items: center; gap: 12px; min-width: 0; flex: 1; }
  .ctrl-ico {
    width: 38px;
    height: 38px;
    border-radius: 13px;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    background: var(--m3-surface-container-highest);
    color: var(--m3-on-surface-variant);
    transition: border-radius var(--m3-spring-fast-spatial), background-color var(--m3-spring-fast-effects), color var(--m3-spring-fast-effects);
  }
  .ctrl-tile.on .ctrl-ico, .ssid-row.on .ctrl-ico {
    border-radius: 50%;
    background: var(--m3-primary-container);
    color: var(--m3-on-primary-container);
  }
  .ctrl-txt { min-width: 0; flex: 1; }
  .ctrl-name { font-size: 13.5px; font-weight: 800; line-height: 1.25; }
  .ctrl-tile .ctrl-name { white-space: normal; overflow-wrap: anywhere; }
  .ssid-row .ctrl-name { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .ctrl-state { font-size: 11px; color: var(--m3-on-surface-variant); font-weight: 600; margin-top: 2px; }
  .ctrl-tile.on .ctrl-state, .ssid-row.on .ctrl-state { color: var(--m3-primary); opacity: 1; }

  /* Material Web <md-switch icons> 52x32 Track */
  .tg-track {
    width: 52px;
    height: 32px;
    border-radius: var(--m3-shape-full);
    background: var(--m3-surface-container-highest);
    border: 2px solid var(--m3-outline);
    padding: 0;
    box-sizing: border-box;
    flex-shrink: 0;
    display: flex;
    align-items: center;
    position: relative;
    transition: background-color var(--m3-spring-fast-effects), border-color var(--m3-spring-fast-effects);
  }
  .tg-thumb {
    width: 20px;
    height: 20px;
    border-radius: 50%;
    background: var(--m3-outline);
    color: var(--m3-surface-container-highest);
    display: flex;
    align-items: center;
    justify-content: center;
    position: relative;
    transform: translateX(4px);
    transition: transform var(--m3-spring-fast-spatial), width var(--m3-spring-fast-spatial), height var(--m3-spring-fast-spatial), background-color var(--m3-spring-fast-effects);
  }
  .tg-check, .tg-close { position: absolute; width: 14px; height: 14px; transition: opacity var(--m3-spring-fast-effects), transform var(--m3-spring-fast-spatial); }
  .tg-close { opacity: 1; transform: scale(1); color: var(--m3-surface-container-highest); }
  .tg-check { opacity: 0; transform: scale(0.3); color: var(--m3-on-primary-container); }
  .on .tg-track { background: var(--m3-primary); border-color: var(--m3-primary); }
  .on .tg-thumb {
    width: 24px;
    height: 24px;
    background: var(--m3-on-primary);
    transform: translateX(22px);
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.22);
  }
  .on .tg-close { opacity: 0; transform: scale(0.3); }
  .on .tg-check { opacity: 1; transform: scale(1); color: var(--m3-primary); }
  button:active .tg-thumb { width: 26px; height: 26px; }

  /* Android 16 Grouped WiFi SSID List */
  .ssid-list { margin-top: 8px; }
  .ssid-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: 13px 15px;
    border: none;
    background: var(--m3-surface-container);
    color: var(--m3-on-surface);
    font-family: inherit;
    cursor: pointer;
    text-align: left;
  }
  .ssid-row:active { border-radius: 22px; transform: scale(0.99); }
  .ssid-row.on { background: color-mix(in srgb, var(--m3-primary-container) 28%, var(--m3-surface-container)); color: var(--m3-on-surface); }
  .vlan-pill {
    display: inline-block;
    margin-left: 6px;
    padding: 2px 8px;
    border-radius: var(--m3-shape-full);
    font-size: 10px;
    font-weight: 700;
    background: color-mix(in srgb, var(--m3-on-surface) 10%, transparent);
    vertical-align: middle;
  }

  .ctrl-group {
    background: var(--m3-surface-container-low);
    border: 1px solid var(--m3-outline-variant);
    border-radius: 28px;
    padding: 16px;
    margin-bottom: 10px;
  }
  .fw-group { background: var(--m3-surface-container-low); border: 1px solid color-mix(in srgb, var(--m3-warn) 24%, transparent); }
  .fw-group .section-title svg { color: var(--m3-warn); }

  /* Connected Segmented Button Group & Filter Chips */
  .seg-row { display: flex; gap: 4px; flex-wrap: wrap; background: var(--m3-surface-container-highest); padding: 4px; border-radius: var(--m3-shape-full); }
  .seg-btn {
    flex: 1;
    min-width: 72px;
    padding: 9px 12px;
    border-radius: 12px;
    border: none;
    background: transparent;
    color: var(--m3-on-surface-variant);
    font-family: inherit;
    font-size: 12px;
    font-weight: 700;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    transition: border-radius var(--m3-spring-fast-spatial), transform var(--m3-spring-fast-spatial), background-color var(--m3-spring-fast-effects);
  }
  .seg-btn:first-child:not(.active) { border-top-left-radius: var(--m3-shape-full); border-bottom-left-radius: var(--m3-shape-full); }
  .seg-btn:last-child:not(.active) { border-top-right-radius: var(--m3-shape-full); border-bottom-right-radius: var(--m3-shape-full); }
  .seg-btn:active { border-radius: var(--m3-shape-sm); transform: scale(0.95); }
  .seg-btn.active { border-radius: var(--m3-shape-full); background: var(--m3-secondary-container); color: var(--m3-on-secondary-container); }

  .limit-row { display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap; margin-top: 12px; padding-top: 10px; border-top: 1px solid var(--m3-outline-variant); }
  .preset-row { display: flex; gap: 6px; flex-wrap: wrap; }
  .preset-btn {
    padding: 6px 12px;
    border-radius: var(--m3-shape-sm);
    border: 1px solid var(--m3-outline-variant);
    background: var(--m3-surface-container);
    color: var(--m3-on-surface-variant);
    font-family: inherit;
    font-size: 11px;
    font-weight: 700;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    gap: 4px;
    transition: border-radius var(--m3-spring-fast-spatial), transform var(--m3-spring-fast-spatial), background-color var(--m3-spring-fast-effects);
  }
  .preset-btn:active { transform: scale(0.95); }
  .preset-btn.active { border-radius: var(--m3-shape-full); border-color: transparent; background: var(--m3-secondary-container); color: var(--m3-on-secondary-container); }

  /* 8. Clients Tab: Pill Search Bar, Checkmark Filter Chips & Android 16 Grouped List */
  .search-pill-bar {
    display: flex;
    align-items: center;
    gap: 10px;
    height: 48px;
    padding: 0 7px 0 16px;
    border-radius: var(--m3-shape-full);
    background: var(--m3-surface-container-highest);
    margin-bottom: 10px;
    color: var(--m3-on-surface-variant);
  }
  .search-input {
    flex: 1;
    min-width: 100px;
    border: none;
    background: transparent;
    color: var(--m3-on-surface);
    font-family: inherit;
    font-size: 13px;
    font-weight: 500;
    outline: none;
  }
  .search-input::placeholder { color: var(--m3-on-surface-variant); }
  .sort-pill-btn {
    border: none;
    height: 36px;
    padding: 0 13px;
    border-radius: var(--m3-shape-full);
    background: var(--m3-secondary-container);
    color: var(--m3-on-secondary-container);
    font-family: inherit;
    font-size: 11.5px;
    font-weight: 700;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    gap: 5px;
    white-space: nowrap;
    transition: border-radius var(--m3-spring-fast-spatial), transform var(--m3-spring-fast-spatial);
  }
  .sort-pill-btn:active { border-radius: var(--m3-shape-sm); transform: scale(0.95); }

  .filter-pills { display: flex; gap: 6px; flex-wrap: wrap; margin-bottom: 8px; }
  .filter-pill {
    padding: 7px 13px;
    border-radius: var(--m3-shape-sm);
    border: 1px solid var(--m3-outline-variant);
    background: var(--m3-surface-container);
    color: var(--m3-on-surface-variant);
    font-family: inherit;
    font-size: 11.5px;
    font-weight: 700;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    gap: 5px;
    transition: border-radius var(--m3-spring-fast-spatial), transform var(--m3-spring-fast-spatial), background-color var(--m3-spring-fast-effects);
  }
  .filter-pill:active { transform: scale(0.95); }
  .filter-pill.active {
    border-radius: var(--m3-shape-full);
    background: var(--m3-secondary-container);
    border-color: transparent;
    color: var(--m3-on-secondary-container);
  }

  .client-list { max-height: 460px; overflow-y: auto; }
  .client-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: 12px 14px;
    background: var(--m3-surface-container);
  }
  .client-row.is-expanded { border-radius: 22px; background: var(--m3-surface-container-high); }
  .client-row.blocked {
    border-radius: 22px;
    background: color-mix(in srgb, var(--m3-error-container) 30%, var(--m3-surface-container));
    color: var(--m3-on-surface);
    box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--m3-error) 26%, transparent);
  }
  .client-row.blocked .client-meta, .client-row.blocked .rate-badge { color: var(--m3-on-surface-variant); opacity: 1; }
  .client-avatar {
    width: 40px;
    height: 40px;
    border-radius: 14px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    background: var(--m3-surface-container-highest);
    color: var(--m3-primary);
  }
  .client-row.blocked .client-avatar {
    border-radius: 50%;
    background: color-mix(in srgb, var(--m3-error) 20%, var(--m3-surface-container-high));
    color: var(--m3-error);
  }
  .client-main { min-width: 0; flex: 1; cursor: pointer; display: flex; align-items: center; gap: 11px; }
  .client-info { min-width: 0; flex: 1; }
  .client-name { font-size: 13.5px; font-weight: 800; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .client-meta { font-size: 11px; color: var(--m3-on-surface-variant); margin-top: 2px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .bw-mini { margin-top: 6px; height: 5px; border-radius: var(--m3-shape-full); background: var(--m3-surface-container-highest); overflow: hidden; }
  .bw-mini-fill { height: 100%; background: linear-gradient(90deg, var(--m3-down), var(--m3-up)); border-radius: var(--m3-shape-full); }
  .client-detail {
    margin-top: 9px;
    padding-top: 9px;
    border-top: 1px dashed var(--m3-outline-variant);
    font-size: 11px;
    color: var(--m3-on-surface-variant);
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    flex-wrap: wrap;
    animation: egDrawerIn var(--m3-spring-default-spatial);
  }
  .client-right { display: flex; align-items: center; gap: 9px; flex-shrink: 0; }
  .rate-badge { font-size: 10.5px; font-weight: 600; color: var(--m3-on-surface-variant); text-align: right; line-height: 1.35; }
  .rate-line { display: flex; align-items: center; justify-content: flex-end; gap: 3px; }
  .act-btn {
    padding: 8px 15px;
    border-radius: var(--m3-shape-full);
    border: 1px solid color-mix(in srgb, var(--m3-error) 24%, transparent);
    font-family: inherit;
    font-size: 11.5px;
    font-weight: 700;
    cursor: pointer;
    background: color-mix(in srgb, var(--m3-error) 13%, var(--m3-surface-container-high));
    color: var(--m3-error);
    transition: border-radius var(--m3-spring-fast-spatial), transform var(--m3-spring-fast-spatial);
  }
  .act-btn:active { border-radius: var(--m3-shape-sm); transform: scale(0.95); }
  .act-btn.unblock {
    background: color-mix(in srgb, var(--m3-ok) 16%, var(--m3-surface-container-high));
    color: var(--m3-ok);
    border-color: color-mix(in srgb, var(--m3-ok) 30%, transparent);
  }

  /* 9. Network Tab: Grouped Rows & Error Maintenance Surface */
  .net-grid { display: flex; flex-direction: column; gap: 12px; }
  .net-kv-item {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    padding: 12px 15px;
    font-size: 12.5px;
    background: var(--m3-surface-container);
  }
  .net-kv-lbl { display: inline-flex; align-items: center; gap: 9px; color: var(--m3-on-surface-variant); font-weight: 600; min-width: 0; }
  .net-kv-val { font-weight: 800; color: var(--m3-on-surface); text-align: right; }
  .vlan-row { margin-bottom: 12px; }
  .vlan-row:last-child { margin-bottom: 0; }
  .vlan-top { display: flex; justify-content: space-between; font-size: 12px; font-weight: 700; margin-bottom: 5px; }
  .hint-pill {
    display: flex;
    align-items: center;
    gap: 9px;
    font-size: 11.5px;
    color: var(--m3-on-surface-variant);
    padding: 12px 15px;
    border-radius: 20px;
    background: var(--m3-surface-container);
  }
  .empty-msg { font-size: 12.5px; color: var(--m3-on-surface-variant); padding: 18px; text-align: center; }
  .danger-zone {
    border-radius: 28px;
    padding: 16px;
    background: color-mix(in srgb, var(--m3-error-container) 28%, var(--m3-surface-container));
    color: var(--m3-on-surface);
    border: 1px solid color-mix(in srgb, var(--m3-error) 26%, transparent);
  }
  .danger-zone .sub-muted { font-size: 11.5px; color: var(--m3-on-surface-variant); opacity: 1; margin-top: 2px; }

  /* 10. M3 Expressive Confirmation Dialog */
  .confirm-backdrop {
    position: fixed;
    inset: 0;
    z-index: 9999;
    background: rgba(0, 0, 0, 0.56);
    backdrop-filter: blur(6px);
    -webkit-backdrop-filter: blur(6px);
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 16px;
    animation: egFadeIn var(--m3-spring-fast-effects);
  }
  .confirm-card {
    width: min(380px, 100%);
    background: var(--m3-surface-container-high);
    color: var(--m3-on-surface);
    border: 1px solid var(--m3-outline-variant);
    border-radius: var(--m3-shape-xl);
    padding: 24px;
    box-shadow: 0 24px 48px rgba(0, 0, 0, 0.45);
    display: flex;
    flex-direction: column;
    align-items: center;
    text-align: center;
    gap: 14px;
    animation: egModalIn var(--m3-spring-default-spatial);
    font-family: var(--paper-font-body1_-_font-family, "Plus Jakarta Sans", "Roboto", system-ui, -apple-system, sans-serif);
    box-sizing: border-box;
  }
  .confirm-card.danger {
    background: var(--m3-surface-container-high);
    border-color: color-mix(in srgb, var(--m3-error) 28%, transparent);
  }
  .confirm-ico-wrap {
    position: relative;
    width: 56px;
    height: 56px;
    display: flex;
    align-items: center;
    justify-content: center;
    color: var(--m3-primary-container);
  }
  .confirm-card.danger .confirm-ico-wrap { color: color-mix(in srgb, var(--m3-error-container) 58%, var(--m3-surface-container-highest)); }
  .confirm-shape-bg { width: 56px; height: 56px; }
  .confirm-ico-svg { position: absolute; width: 26px; height: 26px; color: var(--m3-on-primary-container); }
  .confirm-card.danger .confirm-ico-svg { color: var(--m3-error); }
  .confirm-title { font-size: 19px; font-weight: 800; line-height: 1.25; letter-spacing: -0.02em; }
  .confirm-desc { font-size: 13px; color: var(--m3-on-surface-variant); line-height: 1.5; max-width: 310px; }
  .confirm-actions { display: flex; justify-content: flex-end; width: 100%; gap: 8px; margin-top: 4px; }
  .confirm-btn {
    cursor: pointer;
    font-family: inherit;
    font-size: 13px;
    font-weight: 700;
    padding: 10px 20px;
    border-radius: var(--m3-shape-full);
    border: none;
    transition: border-radius var(--m3-spring-fast-spatial), transform var(--m3-spring-fast-spatial);
  }
  .confirm-btn:active { border-radius: var(--m3-shape-sm); transform: scale(0.95); }
  .confirm-btn.cancel { background: transparent; color: var(--m3-primary); }
  .confirm-btn.primary { background: var(--m3-primary); color: var(--m3-on-primary); }
  .confirm-btn.danger { background: var(--m3-error); color: var(--m3-on-error); }

  @media (max-width: 480px) {
    .hero-traffic-grid, .res-grid { grid-template-columns: 1fr; }
    .stat-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .tab-btn { font-size: 11px; padding: 9px 4px; }
  }
  @media (max-width: 320px) {
    .ctrl-grid, .vlan-card-grid { grid-template-columns: 1fr; }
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
    this._selectedPortId = null;
    this._filter = "all";
    this._vlanFilter = "all";
    this._expandedMac = null;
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
    this._optimistic = new Map();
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
    this._config = { ...DEFAULT_CONFIG, ...(config || {}) };
    if (this._config.default_tab) {
      this._activeTab = this._config.default_tab;
    }
    this._fp = {};
    this._render();
  }

  getCardSize() {
    if (this._config.layout === "stacked") return 9;
    return 6;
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

  _detectHaMode() {
    if (this._hass && this._hass.themes && typeof this._hass.themes.darkMode === "boolean") {
      return this._hass.themes.darkMode ? "dark" : "light";
    }
    if (typeof window !== "undefined" && typeof window.matchMedia === "function" && window.matchMedia("(prefers-color-scheme: light)").matches) {
      return "light";
    }
    return "dark";
  }

  _applySchemeAndMotion(el, scheme, motionStandard, noAnim, extraClasses = [], haMode = "dark") {
    if (!el) return;
    if (scheme && scheme !== "auto") {
      if (el.dataset) {
        el.dataset.scheme = scheme;
        delete el.dataset.haMode;
      }
      if (typeof el.setAttribute === "function") el.setAttribute("data-scheme", scheme);
      if (typeof el.removeAttribute === "function") el.removeAttribute("data-ha-mode");
    } else {
      if (el.dataset) {
        delete el.dataset.scheme;
        el.dataset.haMode = haMode;
      }
      if (typeof el.removeAttribute === "function") el.removeAttribute("data-scheme");
      if (typeof el.setAttribute === "function") el.setAttribute("data-ha-mode", haMode);
    }
    const nextClasses = [...extraClasses];
    if (motionStandard) nextClasses.push("motion-standard");
    if (noAnim) nextClasses.push("no-anim");
    const joined = nextClasses.join(" ");
    if (el.className !== joined) el.className = joined;
  }

  _spawnRipple(ev) {
    if (this._config.animations === false) return;
    const target = ev && ev.target && ev.target.closest ? ev.target.closest(".m3-ripple") : null;
    if (!target || typeof target.getBoundingClientRect !== "function" || typeof target.appendChild !== "function") return;
    const rect = target.getBoundingClientRect();
    const size = Math.max(rect.width || 0, rect.height || 0, 24) * 2.1;
    const x = typeof ev.clientX === "number" ? ev.clientX - rect.left - size / 2 : (rect.width || 24) / 2 - size / 2;
    const y = typeof ev.clientY === "number" ? ev.clientY - rect.top - size / 2 : (rect.height || 24) / 2 - size / 2;
    const wave = document.createElement("span");
    wave.className = "m3-ripple-wave";
    if (wave.style) {
      wave.style.width = `${size}px`;
      wave.style.height = `${size}px`;
      wave.style.left = `${x}px`;
      wave.style.top = `${y}px`;
    }
    target.appendChild(wave);
    setTimeout(() => {
      if (typeof wave.remove === "function") wave.remove();
      else if (wave.parentNode && typeof wave.parentNode.removeChild === "function") wave.parentNode.removeChild(wave);
    }, 540);
  }

  _isSwitchOn(st) {
    if (!st) return false;
    const opt = this._optimistic.get(st.entity_id);
    if (opt) {
      if (Date.now() - opt.ts > 3500 || st.state === opt.target) {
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
    }, 2400);
  }

  _ensureShell() {
    if (this._shellBuilt) return;
    this.shadowRoot.innerHTML = `
      <style>${CARD_CSS}</style>
      <ha-card id="card-root">
        <div id="sec-header"></div>
        <div id="sec-toast"></div>
        <div id="sec-traffic" class="section"></div>
        <div id="tab-bar" class="tab-bar"></div>

        <div id="tab-overview" class="tab-panel">
          <div id="sec-ports" class="section"></div>
          <div id="sec-resources" class="section"></div>
          <div id="sec-vlans" class="section"></div>
          <div id="sec-quick-controls" class="section"></div>
        </div>

        <div id="tab-clients" class="tab-panel section">
          <div class="section-title">
            <span>Perangkat Client</span>
            <span id="clients-count-lbl"></span>
          </div>
          <div class="search-pill-bar">
            ${_m3Icon("search", "m3-ico")}
            <input id="client-search" class="search-input" type="search" placeholder="Cari nama, IP, MAC, VLAN..." />
            <button class="sort-pill-btn m3-ripple" id="client-sort-btn" data-action="toggle-sort">Urut: Traffic</button>
          </div>
          <div class="filter-pills" id="client-filters"></div>
          <div class="filter-pills" id="client-vlan-filters"></div>
          <div id="client-list" class="m3-group-list client-list"></div>
        </div>

        <div id="tab-controls" class="tab-panel section">
          <div id="sec-controls-full"></div>
        </div>

        <div id="tab-network" class="tab-panel section">
          <div id="sec-network"></div>
        </div>
      </ha-card>
      <div id="sec-confirm"></div>
    `;

    const root = this.shadowRoot;
    root.getElementById("client-search").addEventListener("input", (ev) => {
      this._search = ev.target.value || "";
      this._fp.clientsList = null;
      this._renderClientsList(this._discovered || PREVIEW_STATES);
    });
    root.addEventListener("pointerdown", (ev) => this._spawnRipple(ev));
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
        else if (role === "wan_down") res.wanDown = st;
        else if (role === "wan_up") res.wanUp = st;
        else if (a.raw_bytes_per_sec !== undefined) {
          if (id.endsWith("_wan_download") || (id.endsWith("wan_download") && !id.includes("line_"))) res.wanDown = st;
          else if (id.endsWith("_wan_upload") || (id.endsWith("wan_upload") && !id.includes("line_"))) res.wanUp = st;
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

  _render() {
    this._ensureShell();
    const data = this._discoverEntities();
    this._discovered = data;

    const root = this.shadowRoot;
    const card = root.getElementById("card-root");
    const confirmHost = root.getElementById("sec-confirm");
    const online = data.internet ? data.internet.state === "on" : true;
    const scheme = this._config.color_scheme || "auto";
    const haMode = this._detectHaMode();
    const motionStandard = this._config.motion_scheme === "standard";
    const noAnim = this._config.animations === false;

    const cardExtra = [];
    if (this._config.compact) cardExtra.push("compact");
    if (!online) cardExtra.push("is-offline");

    this._applySchemeAndMotion(card, scheme, motionStandard, noAnim, cardExtra, haMode);
    this._applySchemeAndMotion(confirmHost, scheme, motionStandard, noAnim, [], haMode);

    this._renderHeader(data);
    this._renderToast();
    this._renderTraffic(data);
    this._renderTabBar(data);
    this._renderPorts(data);
    this._renderResources(data);
    this._renderVlans(data);
    this._renderQuickControls(data);
    this._renderClientsSection(data);
    this._renderFullControls(data);
    this._renderNetwork(data);
    this._syncTabVisibility(false);
  }

  _renderToast() {
    this._setSectionHtml("sec-toast", "toast", this._toastMsg, () =>
      this._toastMsg ? `<div class="inline-toast">${_m3Icon("check_circle", "m3-ico")}<span>${_esc(this._toastMsg)}</span></div>` : ""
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
          <div class="confirm-ico-wrap">
            <svg class="confirm-shape-bg" viewBox="0 0 36 36" aria-hidden="true">
              <path d="${p.danger ? _COOKIE_8_PATH : _CLOVER_4_PATH}" fill="currentColor"/>
            </svg>
            ${_m3Icon(p.danger ? "warning" : "shield", "confirm-ico-svg")}
          </div>
          <div class="confirm-title">${_esc(p.title)}</div>
          <div class="confirm-desc">${_esc(p.desc)}</div>
          <div class="confirm-actions">
            <button type="button" class="confirm-btn m3-ripple cancel" data-action="cancel-confirm">Batal</button>
            <button type="button" class="confirm-btn m3-ripple ${p.danger ? "danger" : "primary"}" data-action="confirm-action">${_esc(p.confirmLabel || "Ya, Lanjutkan")}</button>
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
    const fullFw = gwAttr.firmware || (data._isPreview ? "Preview Mode" : "eWeb Local");
    const shortFw = String(fullFw).split(";")[0].trim();
    const online = data.internet ? data.internet.state === "on" : true;
    const activeWan = (data.activeWan && data.activeWan.state) || (data.internet && data.internet.attributes.active_wan) || "";
    const cleanWan = activeWan && activeWan !== "unknown" ? activeWan : "";
    const pubIp = (data.publicIp && data.publicIp.state) || (data.internet && data.internet.attributes.public_ip) || "";
    const uptimeVal = data.uptime ? _num(data.uptime.state) : null;
    const uptimeStr = uptimeVal !== null ? _fmtDuration(uptimeVal) : "";
    const refId = data.refreshButton ? data.refreshButton.entity_id : "";

    const fp = [title, shortFw, online, cleanWan, pubIp, uptimeStr, this._spinning, refId, data._isPreview, this._config.show_traffic].join("|");
    this._setSectionHtml("sec-header", "header", fp, () => `
      <div class="hdr">
        <div class="hdr-left">
          ${_routerHeroSvg(online, this._spinning)}
          <div style="min-width:0">
            <div class="hdr-title">${_esc(title)}</div>
            <div class="hdr-sub">
              <span>${_esc(shortFw)}</span>
              ${cleanWan ? `<span>•</span><span>${_esc(cleanWan.toUpperCase())}</span>` : ""}
              ${uptimeStr ? `<span>•</span><span class="hdr-meta-item">${_m3Icon("schedule", "m3-ico-sm")}<span>${_esc(uptimeStr)}</span></span>` : ""}
              ${!this._config.show_traffic && pubIp && pubIp !== "unknown" ? `<button class="ip-copy-chip m3-ripple" data-action="copy-ip" data-ip="${_esc(pubIp)}" title="Salin IP Publik">${_m3Icon("content_copy", "m3-ico-sm")}<span>${_esc(pubIp)}</span></button>` : ""}
            </div>
          </div>
        </div>
        <div class="hdr-actions">
          <span class="pill ${online ? "online" : "offline"}"><span class="dot"></span>${online ? "Online" : "Offline"}</span>
          ${refId || data._isPreview ? `<button class="m3-icon-btn m3-ripple ${this._spinning ? "spinning" : ""}" data-action="press" data-entity="${_esc(refId)}" title="Refresh Data Router" aria-label="Refresh">${_m3Icon("refresh", "m3-ico-lg")}</button>` : ""}
        </div>
      </div>
    `);
  }

  _renderTraffic(data) {
    const el = this.shadowRoot.getElementById("sec-traffic");
    if (!this._config.show_traffic) {
      el.classList.add("hidden");
      return;
    }
    el.classList.remove("hidden");

    const downVal = data.wanDown ? _num(data.wanDown.state, 0) : null;
    const upVal = data.wanUp ? _num(data.wanUp.state, 0) : null;
    this._recordTraffic(
      downVal,
      upVal,
      data.wanDown && data.wanDown.last_updated,
      data.wanUp && data.wanUp.last_updated
    );

    const online = data.internet ? data.internet.state === "on" : true;
    const rawWan = (data.activeWan && data.activeWan.state) || (data.internet && data.internet.attributes.active_wan) || "wan";
    const activeWan = rawWan && rawWan !== "unknown" ? rawWan : "wan";
    const pubIp = (data.publicIp && data.publicIp.state) || (data.activeWan && data.activeWan.attributes.public_ip) || (data.internet && data.internet.attributes.public_ip) || "";
    const downRate = downVal || 0;
    const upRate = upVal || 0;
    const totalRate = downRate + upRate;
    const speedSec = totalRate > 50 ? "0.7s" : totalRate > 10 ? "1.2s" : "1.8s";
    const upSpeedSec = upRate > 20 ? "1.0s" : upRate > 3 ? "1.7s" : "2.4s";
    const wavePath = "M 0 10 Q 4 5.2 8 10 T 16 10 T 24 10 T 32 10 T 40 10 T 48 10 T 56 10 T 64 10 T 72 10 T 80 10 T 88 10 T 96 10 T 104 10 T 112 10 T 120 10 T 128 10 T 136 10 T 144 10 T 152 10 T 160 10 T 168 10 T 176 10";

    const fp = [downVal, upVal, online, activeWan, pubIp, speedSec, upSpeedSec, this._downHistory.length, this._peakDown, this._peakUp].join("|");
    this._setSectionHtml("sec-traffic", "traffic", fp, () => `
      <div class="hero-traffic-grid">
        <div class="flow-card down">
          <div class="flow-head">
            <span class="flow-lbl-wrap">
              <span class="flow-ico-badge">${_m3Icon("arrow_down", "m3-ico-sm")}</span>
              <span>Download</span>
            </span>
            <span class="flow-peak">Peak ${this._peakDown.toFixed(1)}</span>
          </div>
          <div class="flow-val">${downVal !== null ? downVal.toFixed(2) : "--"}<span class="flow-unit">Mbps</span></div>
          ${_smoothSparkSvg(this._downHistory, "var(--m3-primary)", "egDownArea")}
        </div>
        <div class="flow-card up">
          <div class="flow-head">
            <span class="flow-lbl-wrap">
              <span class="flow-ico-badge">${_m3Icon("arrow_up", "m3-ico-sm")}</span>
              <span>Upload</span>
            </span>
            <span class="flow-peak">Peak ${this._peakUp.toFixed(1)}</span>
          </div>
          <div class="flow-val">${upVal !== null ? upVal.toFixed(2) : "--"}<span class="flow-unit">Mbps</span></div>
          ${_smoothSparkSvg(this._upHistory, "var(--m3-tertiary)", "egUpArea")}
        </div>
      </div>
      <div class="flow-bridge" style="--flow-speed:${speedSec};--flow-up-speed:${upSpeedSec}">
        <span class="wan-chip-lbl">${_m3Icon("public", "m3-ico-sm")}<span>${_esc(activeWan.toUpperCase())}</span></span>
        <svg class="bridge-line" viewBox="0 0 160 20" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <clipPath id="egWaveClip"><rect x="2" y="0" width="156" height="20" rx="2" /></clipPath>
          </defs>
          ${online ? `
            <g clip-path="url(#egWaveClip)">
              <line x1="2" y1="10" x2="158" y2="10" stroke="var(--m3-surface-container-highest)" stroke-width="1.5" />
              <path class="bridge-wave" d="${wavePath}" fill="none" stroke="var(--m3-primary)" stroke-width="2.6" stroke-linecap="round" />
            </g>
            <circle class="bridge-photon" cx="6" cy="5.5" r="2.4" fill="var(--m3-primary)" />
            <circle class="bridge-photon-up" cx="154" cy="14.5" r="2.1" fill="var(--m3-tertiary)" />
          ` : `
            <line x1="2" y1="10" x2="158" y2="10" stroke="var(--m3-error)" stroke-width="2.2" stroke-linecap="round" opacity="0.65" />
          `}
        </svg>
        ${pubIp && pubIp !== "unknown"
          ? `<button class="ip-copy-chip m3-ripple" data-action="copy-ip" data-ip="${_esc(pubIp)}" title="Salin IP Publik">${_esc(pubIp)}${_m3Icon("content_copy", "m3-ico-sm")}</button>`
          : `<span class="wan-chip-lbl">${_m3Icon("shield", "m3-ico-sm")}<span>EG105G</span></span>`}
      </div>
    `);
  }

  _renderTabBar(data) {
    const bar = this.shadowRoot.getElementById("tab-bar");
    if (this._config.layout === "stacked") {
      bar.classList.add("hidden");
      return;
    }
    bar.classList.remove("hidden");
    const totalClients = data.clients ? _num(data.clients.state, 0) : 0;
    const fp = `${this._activeTab}|${totalClients}`;
    this._setSectionHtml("tab-bar", "tabBar", fp, () => {
      const tabs = [
        ["overview", "Overview", "dashboard", null],
        ["clients", "Clients", "devices", totalClients],
        ["controls", "Kontrol", "tune", null],
        ["network", "Jaringan", "hub", null],
      ];
      return tabs.map(([id, lbl, ico, badge]) => `
        <button class="tab-btn m3-ripple ${this._activeTab === id ? "active" : ""}" data-action="switch-tab" data-tab="${id}">
          <span class="tab-btn-inner">${_m3Icon(ico, "tab-ico")}<span>${_esc(lbl)}</span>${badge !== null ? `<span class="tab-cnt-badge">${badge}</span>` : ""}</span>
        </button>
      `).join("");
    });
  }

  _syncTabVisibility(animateEnter = false) {
    const stacked = this._config.layout === "stacked";
    const map = [
      ["tab-overview", "overview"],
      ["tab-clients", "clients"],
      ["tab-controls", "controls"],
      ["tab-network", "network"],
    ];
    for (const [domId, tabKey] of map) {
      const el = this.shadowRoot.getElementById(domId);
      const show = stacked || this._activeTab === tabKey;
      el.classList.toggle("hidden", !show);
      if (animateEnter && show) {
        el.classList.remove("tab-enter");
        if (el.offsetWidth !== undefined) void el.offsetWidth;
        el.classList.add("tab-enter");
      }
    }
    if (stacked && !this._config.show_clients) {
      this.shadowRoot.getElementById("tab-clients").classList.add("hidden");
    }
    if (stacked && !this._config.show_controls) {
      this.shadowRoot.getElementById("tab-controls").classList.add("hidden");
    }
  }

  _renderPorts(data) {
    const el = this.shadowRoot.getElementById("sec-ports");
    const ports = data.ports || [];
    if (!this._config.show_ports || ports.length === 0) {
      el.classList.add("hidden");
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

    const fp = [
      this._selectedPortId || "",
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
        const color = !isUp ? "var(--m3-outline)" : speed >= 1000 ? "var(--m3-ok)" : "var(--m3-warn)";
        const speedText = !isUp ? "Off" : speed >= 1000 ? `${speed / 1000}G` : `${speed}M`;
        const panel = a.panel || pid;
        const selected = this._selectedPortId === pid;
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
          isUp ? `${speed} Mbps` : "Down",
          info.interfaceType || "",
          info.vlanLabel || "",
          info.alias ? `Alias: ${info.alias}` : "",
          info.ip ? `IP ${info.ip}` : "",
        ].filter(Boolean).join(" • ");

        return `
          <div class="port-tile m3-ripple ${isUp ? "is-up" : ""} ${selected ? "selected" : ""}" style="color:${color}" data-action="inspect-port" data-port-id="${_esc(pid)}" title="${_esc(tip)}">
            <div class="port-top" style="color:${selected ? "var(--m3-on-primary-container)" : "var(--m3-on-surface)"}">
              <span class="port-led ${isUp ? "blink" : ""}" style="background:${selected ? (isUp ? "var(--m3-ok)" : "var(--m3-on-primary-container)") : color}"></span>
              <span class="port-label">${_esc(panel)}</span>
            </div>
            ${_rj45Svg(color, isUp, selected)}
            <div class="port-speed-row">
              <span class="port-speed" style="color:${color}">${_esc(speedText)}</span>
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
            `<div class="m3-group-item port-kv-item"><span class="port-kv-lbl">${_m3Icon("tune", "m3-ico-sm")}<span>Interface Type</span></span><span class="port-kv-val">${_esc(info.isWan ? (info.wanModeLabel ? `WAN (${info.wanModeLabel})` : "WAN") : (info.interfaceType || info.role || "LAN"))}</span></div>`,
          ];
          if (!info.isWan) {
            const vlanVal = info.vlanLabel || (info.portVlans.length ? info.portVlans.map((v) => v.name).join(", ") : "Terhubung ke Switch LAN");
            kvRows.push(`<div class="m3-group-item port-kv-item"><span class="port-kv-lbl">${_m3Icon("lan", "m3-ico-sm")}<span>VLAN</span></span><span class="port-kv-val">${_esc(vlanVal)}</span></div>`);
          }
          if (info.alias) {
            kvRows.push(`<div class="m3-group-item port-kv-item"><span class="port-kv-lbl">${_m3Icon("label", "m3-ico-sm")}<span>Interface Alias</span></span><span class="port-kv-val">${_esc(info.alias)}</span></div>`);
          }

          const specPills = [
            `<span class="port-spec-pill">${_m3Icon("bolt", "m3-ico-sm")}<span>Kecepatan: ${_esc(speed)} Mbps</span></span>`,
          ];
          if (a.duplex) {
            specPills.push(`<span class="port-spec-pill">${_m3Icon("swap_horiz", "m3-ico-sm")}<span>Duplex: ${_esc(a.duplex)}</span></span>`);
          }
          if (info.ip && info.ip !== "unknown") {
            specPills.push(`<button type="button" class="port-spec-pill m3-ripple clickable" data-action="copy-text" data-value="${_esc(info.ip)}" data-label="${_esc(`IP Port ${panel}`)}" title="Klik untuk salin IP">${_m3Icon("public", "m3-ico-sm")}<span>${_esc(info.ip)}</span>${_m3Icon("content_copy", "m3-ico-sm")}</button>`);
          }
          if (info.isWan && info.gateway) {
            specPills.push(`<span class="port-spec-pill">${_m3Icon("alt_route", "m3-ico-sm")}<span>GW: ${_esc(info.gateway)}</span></span>`);
          } else if (!info.isWan && info.cidr) {
            specPills.push(`<span class="port-spec-pill">${_m3Icon("lan", "m3-ico-sm")}<span>Subnet: ${_esc(info.cidr)}</span></span>`);
          }
          if (a.poe_enabled) {
            specPills.push(`<span class="port-spec-pill">${_m3Icon("bolt", "m3-ico-sm")}<span>PoE Aktif</span></span>`);
          }

          let vlansHtml = "";
          if (!info.isWan && info.portVlans.length > 0) {
            const chips = info.portVlans.map((v) => {
              const meta = _vlanMeta(v.name);
              return `
                <button type="button" class="port-vlan-chip m3-ripple vlan-tone-${meta.tone}" data-action="jump-vlan" data-vlan="${_esc(v.name)}" title="Filter client pada VLAN ${_esc(v.name)}">
                  <span class="vlan-ico">${_m3Icon(meta.icon, "m3-ico")}</span>
                  <span>${_esc(v.name || "VLAN")}</span>
                  ${v.vlan_id ? `<span class="port-vlan-ip">VLAN ${_esc(v.vlan_id)}</span>` : ""}
                  ${v.gateway ? `<span class="port-vlan-ip">• ${_esc(v.gateway)}</span>` : ""}
                  ${v.isolated ? _m3Icon("lock", "m3-ico-sm") : ""}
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
                  <span class="port-insp-status ${isUp ? "up" : "down"}">${_esc(selPort.state.toUpperCase())}</span>
                  <span class="port-insp-mode">${_esc(modeBadge)}</span>
                </div>
                <div style="display:flex;gap:6px">
                  <button class="pill-btn m3-ripple" data-action="more-info" data-entity="${_esc(selPort.entity_id)}">${_m3Icon("open_in_new", "m3-ico-sm")}<span>Detail HA</span></button>
                  <button class="m3-icon-btn m3-ripple" style="width:32px;height:32px" data-action="close-port" aria-label="Tutup">${_m3Icon("close", "m3-ico")}</button>
                </div>
              </div>
              <div class="m3-group-list">${kvRows.join("")}</div>
              <div class="port-insp-specs">${specPills.join("")}</div>
              ${vlansHtml}
            </div>
          `;
        }
      }

      return `
        <div class="faceplate-shell">
          <div class="faceplate-bar">
            <span class="faceplate-title-wrap">${_m3Icon("settings_ethernet", "m3-ico")}<span>Port Fisik RJ45 (${ports.length})</span></span>
            <span class="faceplate-badge">${upCount}/${ports.length} Port Aktif</span>
          </div>
          <div class="faceplate ${ports.length > 6 ? "scroll" : ""}" style="--port-count:${ports.length}">${tiles}</div>
        </div>
        ${inspectorHtml}
      `;
    });
  }

  _renderResources(data) {
    const el = this.shadowRoot.getElementById("sec-resources");
    if (!this._config.show_resources) {
      el.classList.add("hidden");
      return;
    }
    el.classList.remove("hidden");

    const cpu = data.cpu ? _num(data.cpu.state) : null;
    const mem = data.memory ? _num(data.memory.state) : null;
    const memAttrs = (data.memory && data.memory.attributes) || {};
    const memSub = (memAttrs.used_mb !== undefined && memAttrs.total_mb !== undefined)
      ? `${memAttrs.used_mb} / ${memAttrs.total_mb} MB`
      : "";
    const uptimeVal = data.uptime ? _num(data.uptime.state) : null;
    const uptime = uptimeVal !== null ? _fmtDuration(uptimeVal) : null;
    const upAttrs = (data.uptime && data.uptime.attributes) || {};
    const upSub = upAttrs.local_time ? `Waktu: ${upAttrs.local_time}` : "Mode Router";
    const totalClients = data.clients ? _num(data.clients.state, 0) : 0;
    const clientAttrs = (data.clients && data.clients.attributes) || {};
    const wired = data.wired ? _num(data.wired.state, 0) : _num(clientAttrs.wired, 0);
    const wireless = data.wireless ? _num(data.wireless.state, 0) : _num(clientAttrs.wireless, 0);
    const blocked = data.blocked ? _num(data.blocked.state, 0) : 0;

    const fp = [cpu, mem, memSub, uptime, upSub, totalClients, wired, wireless, blocked].join("|");
    this._setSectionHtml("sec-resources", "resources", fp, () => {
      const gaugeColor = (v, base) => (v === null ? base : v > 80 ? "var(--m3-bad)" : v > 60 ? "var(--m3-warn)" : base);
      const memClr = gaugeColor(mem, "var(--m3-tertiary)");
      const memPct = mem !== null ? Math.max(0, Math.min(100, mem)) : 0;
      let metricsHtml = "";
      if (cpu !== null && mem !== null) {
        metricsHtml = `
          <div class="res-grid">
            <div class="gauge-card">${_radialGaugeSvg(cpu, "CPU Load", gaugeColor(cpu, "var(--m3-primary)"))}</div>
            <div class="gauge-card">${_radialGaugeSvg(mem, memSub || "Memory RAM", memClr)}</div>
          </div>`;
      } else if (mem !== null || cpu !== null) {
        const gHtml = mem !== null
          ? `${_radialGaugeSvg(mem, memSub || "Memory RAM", memClr)}${_m3LinearProgressHtml(memPct, memClr, 8)}`
          : _radialGaugeSvg(cpu, "CPU Load", gaugeColor(cpu, "var(--m3-primary)"));
        metricsHtml = `
          <div class="res-banner">
            <div class="gauge-card">${gHtml}</div>
            ${uptime ? `
              <div class="uptime-card">
                <div class="uptime-head">${_m3Icon("schedule", "m3-ico-sm")}<span>Uptime Aktif</span></div>
                <div class="uptime-val">${_esc(uptime)}</div>
                <div class="uptime-sub">${_esc(upSub)}</div>
              </div>` : ""}
          </div>`;
      }

      return `
        <div class="section-title">
          <span>${cpu !== null || mem !== null ? "Kesehatan Sistem & Client" : "Ringkasan Client"}</span>
          ${uptime ? `<span>Uptime: ${_esc(uptime)}</span>` : ""}
        </div>
        ${metricsHtml}
        <div class="stat-grid">
          <div class="stat-tile m3-ripple" data-action="jump-clients" data-filter="all">
            <span class="stat-ico-pill">${_m3Icon("devices", "m3-ico-sm")}</span>
            <div class="stat-num">${totalClients}</div>
            <div class="stat-lbl">Total Client</div>
          </div>
          <div class="stat-tile m3-ripple" data-action="jump-clients" data-filter="wired">
            <span class="stat-ico-pill" style="color:var(--m3-primary)">${_m3Icon("cable", "m3-ico-sm")}</span>
            <div class="stat-num">${wired}</div>
            <div class="stat-lbl" style="color:var(--m3-primary)">Kabel</div>
          </div>
          <div class="stat-tile m3-ripple" data-action="jump-clients" data-filter="wireless">
            <span class="stat-ico-pill" style="color:var(--m3-ok)">${_m3Icon("wifi", "m3-ico-sm")}</span>
            <div class="stat-num">${wireless}</div>
            <div class="stat-lbl" style="color:var(--m3-ok)">WiFi</div>
          </div>
          <div class="stat-tile m3-ripple ${blocked > 0 ? "has-blocked" : ""}" data-action="jump-clients" data-filter="blocked">
            <span class="stat-ico-pill">${_m3Icon("block", "m3-ico-sm")}</span>
            <div class="stat-num">${blocked}</div>
            <div class="stat-lbl">Diblokir</div>
          </div>
        </div>
      `;
    });
  }

  _renderVlans(data) {
    const el = this.shadowRoot.getElementById("sec-vlans");
    const clientAttrs = (data.clients && data.clients.attributes) || {};
    const vlans = Array.isArray(clientAttrs.vlans) ? clientAttrs.vlans : [];
    if (!this._config.show_clients || vlans.length === 0) {
      el.classList.add("hidden");
      return;
    }
    el.classList.remove("hidden");

    const fp = JSON.stringify(vlans);
    this._setSectionHtml("sec-vlans", "vlans", fp, () => `
      <div class="section-title">
        <span>Segmen Jaringan & VLAN (${vlans.length})</span>
        <span style="font-weight:500">Ketuk untuk filter</span>
      </div>
      <div class="vlan-card-grid">
        ${vlans.map((v) => {
          const meta = _vlanMeta(v.name);
          const ssids = Array.isArray(v.ssids) ? v.ssids : [];
          const anyOn = ssids.some((s) => s.enabled);
          const wifiHtml = ssids.length > 0
            ? `<span class="vlan-wifi-chip">${anyOn ? `<span class="vlan-wifi-dot"></span>` : _m3Icon("wifi_off", "m3-ico-sm")}<span>WiFi ${anyOn ? "On" : "Off"}</span></span>`
            : `<span class="vlan-wifi-chip">${_m3Icon("cable", "m3-ico-sm")}<span>Kabel</span></span>`;
          return `
            <button class="vlan-card m3-ripple vlan-tone-${_esc(meta.tone)}" data-action="jump-vlan" data-vlan="${_esc(v.name)}">
              <div class="vlan-card-top">
                <span class="vlan-card-name">${_vlanShapeBadge(meta.tone, meta.icon)}<span>${_esc(v.name)}</span></span>
                <span class="vlan-card-cnt">${Number(v.count || 0)}</span>
              </div>
              <div class="vlan-card-meta">
                <span>VLAN ${_esc(v.vlan_id || "-")}</span>
                ${v.cidr ? `<span>• ${_esc(v.cidr)}</span>` : ""}
                ${wifiHtml}
                ${v.isolated ? `<span class="iso-badge">${_m3Icon("lock", "m3-ico-sm")}<span>Terisolasi</span></span>` : ""}
              </div>
            </button>
          `;
        }).join("")}
      </div>
    `);
  }

  _tileHtml(st, label, iconKind) {
    const on = this._isSwitchOn(st);
    return `
      <button class="ctrl-tile m3-ripple ${on ? "on" : ""}" data-action="toggle-switch" data-entity="${_esc(st.entity_id)}">
        <div class="ctrl-tile-top">
          <div class="ctrl-ico">${_m3Icon(_ctrlIconName(iconKind), "m3-ico")}</div>
          ${_m3SwitchHtml()}
        </div>
        <div class="ctrl-tile-body">
          <div class="ctrl-name">${_esc(label)}</div>
          <div class="ctrl-state">${on ? "Aktif" : "Nonaktif"}</div>
        </div>
      </button>
    `;
  }

  _ssidRowHtml(st) {
    const on = this._isSwitchOn(st);
    const a = st.attributes || {};
    const label = _cleanLabel(st, `SSID ${a.wlan_id || ""}`, true);
    const vlanTag = a.vlan ? `<span class="vlan-pill">VLAN ${_esc(a.vlan)}</span>` : "";
    return `
      <button class="m3-group-item ssid-row m3-ripple ${on ? "on" : ""}" data-action="toggle-switch" data-entity="${_esc(st.entity_id)}">
        <div class="ctrl-tile-left">
          <div class="ctrl-ico">${_m3Icon(on ? "wifi" : "wifi_off", "m3-ico")}</div>
          <div class="ctrl-txt">
            <div class="ctrl-name">${_esc(label)}${vlanTag}</div>
            <div class="ctrl-state">${on ? "Menyala" : "Dimatikan"}</div>
          </div>
        </div>
        ${_m3SwitchHtml()}
      </button>
    `;
  }

  _renderQuickControls(data) {
    const el = this.shadowRoot.getElementById("sec-quick-controls");
    if (!this._config.show_controls) {
      el.classList.add("hidden");
      return;
    }

    const sel = data.primaryWanSelect;
    const wanOptions = (sel && sel.attributes && sel.attributes.options) || [];
    const sysControls = [
      data.flowControl && { st: data.flowControl, label: "Flow Control", icon: "flow" },
      data.forcedFailover && { st: data.forcedFailover, label: "Forced Failover", icon: "failover" },
      data.allLeds && { st: data.allLeds, label: "Semua LED", icon: "led" },
      data.p2pControl && { st: data.p2pControl, label: "Limit P2P", icon: "p2p" },
    ].filter(Boolean);

    if (wanOptions.length <= 1 && sysControls.length === 0 && data.ssids.length === 0) {
      el.classList.add("hidden");
      return;
    }
    el.classList.remove("hidden");

    const fp = [
      sel ? `${sel.state}:${wanOptions.join(",")}` : "",
      ...sysControls.map((c) => `${c.st.entity_id}:${this._isSwitchOn(c.st)}`),
      ...data.ssids.map((s) => `${s.entity_id}:${this._isSwitchOn(s)}:${_cleanLabel(s, "", true)}`),
    ].join("|");

    this._setSectionHtml("sec-quick-controls", "quickControls", fp, () => {
      const wanHtml = wanOptions.length > 1
        ? `<div class="seg-row" style="margin-bottom:10px">${wanOptions.map((opt) => `
            <button class="seg-btn m3-ripple ${sel.state === opt ? "active" : ""}" data-action="select-wan" data-entity="${_esc(sel.entity_id)}" data-option="${_esc(opt)}">
              ${sel.state === opt ? _m3Icon("check", "m3-ico-sm") : ""}<span>WAN: ${_esc(String(opt).toUpperCase())}</span>
            </button>`).join("")}</div>`
        : "";
      const tilesHtml = sysControls.length > 0
        ? `<div class="ctrl-grid">${sysControls.map((c) => this._tileHtml(c.st, c.label, c.icon)).join("")}</div>`
        : "";
      const ssidsHtml = data.ssids.length > 0
        ? `<div class="section-title" style="margin-top:14px"><span>Jaringan WiFi (${data.ssids.length})</span></div>
           <div class="m3-group-list ssid-list">${data.ssids.slice(0, 4).map((s) => this._ssidRowHtml(s)).join("")}</div>`
        : "";

      return `
        <div class="section-title"><span>Kontrol Cepat</span></div>
        ${wanHtml}
        ${tilesHtml}
        ${ssidsHtml}
      `;
    });
  }

  _renderFullControls(data) {
    const sel = data.primaryWanSelect;
    const wanOptions = (sel && sel.attributes && sel.attributes.options) || [];
    const dlNum = data.wifiDownloadLimit;
    const ulNum = data.wifiUploadLimit;

    const coreList = [
      data.flowControl && [data.flowControl, "Flow Control", "flow"],
      data.p2pControl && [data.p2pControl, "Limit P2P", "p2p"],
      data.forcedFailover && [data.forcedFailover, "Forced Failover", "failover"],
      data.allLeds && [data.allLeds, "Semua LED", "led"],
    ].filter(Boolean);

    const fwList = (data.firewallRules || []).map((s) => [s, _cleanLabel(s, s.entity_id.split(".")[1]), "shield"]);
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
          <div class="limit-row">
            <span style="font-size:12px;font-weight:700">${_esc(label)}: <strong style="color:var(--m3-primary)">${cur === 0 ? "Unlimited" : `${cur} kbps`}</strong></span>
            <div class="preset-row">
              ${presets.map(([val, lbl]) => `
                <button class="preset-btn m3-ripple ${cur === val ? "active" : ""}" data-action="set-number" data-entity="${_esc(entity.entity_id)}" data-value="${val}">
                  ${cur === val ? _m3Icon("check", "m3-ico-sm") : ""}<span>${lbl}</span>
                </button>
              `).join("")}
            </div>
          </div>
        `;
      };

      return `
        ${wanOptions.length > 0 ? `
          <div class="ctrl-group">
            <div class="section-title"><span>Multi-WAN & Failover</span></div>
            <div class="seg-row">
              ${wanOptions.map((opt) => `
                <button class="seg-btn m3-ripple ${sel.state === opt ? "active" : ""}" data-action="select-wan" data-entity="${_esc(sel.entity_id)}" data-option="${_esc(opt)}">
                  ${sel.state === opt ? _m3Icon("check", "m3-ico-sm") : ""}<span>Primary: ${_esc(String(opt).toUpperCase())}</span>
                </button>`).join("")}
            </div>
          </div>` : ""}

        <div class="ctrl-group">
          <div class="section-title"><span>Kontrol Traffic & LED</span></div>
          <div class="ctrl-grid">${coreList.map(([s, lbl, ico]) => this._tileHtml(s, lbl, ico)).join("")}</div>
          ${presetRow(dlNum, "Limit Download WiFi")}
          ${presetRow(ulNum, "Limit Upload WiFi")}
        </div>

        ${data.ssids.length > 0 ? `
          <div class="ctrl-group">
            <div class="section-title"><span>Jaringan WiFi (${data.ssids.length})</span></div>
            <div class="m3-group-list ssid-list">${data.ssids.map((s) => this._ssidRowHtml(s)).join("")}</div>
          </div>` : ""}

        ${fwList.length > 0 ? `
          <div class="ctrl-group fw-group">
            <div class="section-title"><span style="display:inline-flex;align-items:center;gap:6px">${_m3Icon("shield", "m3-ico-sm")}<span>Firewall &amp; Keamanan (${fwList.length})</span></span></div>
            <div class="ctrl-grid">${fwList.map(([s, lbl, ico]) => this._tileHtml(s, lbl, ico)).join("")}</div>
          </div>` : ""}

        ${advList.length > 0 ? `
          <div class="ctrl-group">
            <div class="section-title"><span>Fitur Router, VPN & LED</span></div>
            <div class="ctrl-grid">${advList.map(([s, lbl, ico]) => this._tileHtml(s, lbl, ico)).join("")}</div>
          </div>` : ""}
      `;
    });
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
    const rebId = data.rebootButton ? data.rebootButton.entity_id : "";

    const fp = JSON.stringify([
      data.gateway && data.gateway.state,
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
      rebId,
      Boolean(data._isPreview),
    ]);

    this._setSectionHtml("sec-network", "network", fp, () => {
      const totalClients = Math.max(1, Object.values(byVlan).reduce((a, b) => a + Number(b || 0), 0));
      const vlanColors = { main: "var(--m3-primary)", iot: "var(--m3-tertiary)", cctv: "var(--m3-secondary)", guest: "var(--m3-warn)" };

      return `
        <div class="net-grid">
          <div>
            <div class="section-title"><span>Informasi WAN & Gateway</span></div>
            <div class="m3-group-list">
              <div class="m3-group-item net-kv-item"><span class="net-kv-lbl">${_m3Icon("router", "m3-ico-sm")}<span>Model / Mode</span></span><span class="net-kv-val">${_esc((data.gateway && data.gateway.state) || "EG105G-V3")} (${_esc(gwAttr.forward_mode || "router")})</span></div>
              <div class="m3-group-item net-kv-item"><span class="net-kv-lbl">${_m3Icon("swap_horiz", "m3-ico-sm")}<span>Active WAN</span></span><span class="net-kv-val">${_esc((data.activeWan && data.activeWan.state) || "-")} (${_esc(wanAttr.protocol || "-")})</span></div>
              <div class="m3-group-item net-kv-item"><span class="net-kv-lbl">${_m3Icon("public", "m3-ico-sm")}<span>IP Publik / Gateway</span></span><span class="net-kv-val">${_esc(wanAttr.public_ip || "-")} / ${_esc(wanAttr.gateway || "-")}</span></div>
              <div class="m3-group-item net-kv-item"><span class="net-kv-lbl">${_m3Icon("dns", "m3-ico-sm")}<span>DNS</span></span><span class="net-kv-val">${_esc(_fmtDns(wanAttr.dns))}</span></div>
              ${data.pppoe.map((p) => `<div class="m3-group-item net-kv-item"><span class="net-kv-lbl">${_m3Icon("cable", "m3-ico-sm")}<span>${_esc(_cleanLabel(p, p.entity_id.split(".")[1]))}</span></span><span class="net-kv-val">${_esc(p.state)} (drops: ${_esc(p.attributes && p.attributes.drop_count)})</span></div>`).join("")}
            </div>
          </div>

          ${Object.keys(byVlan).length > 0 ? `
            <div class="ctrl-group" style="margin-bottom:0">
              <div class="section-title"><span>Distribusi Client per VLAN</span></div>
              ${Object.entries(byVlan).map(([name, cnt]) => {
                const pct = Math.round((Number(cnt || 0) / totalClients) * 100);
                const toneClr = vlanColors[_vlanMeta(name).tone] || "var(--m3-primary)";
                return `
                  <div class="vlan-row">
                    <div class="vlan-top"><span>${_esc(name)}</span><span>${Number(cnt || 0)} (${pct}%)</span></div>
                    ${_m3LinearProgressHtml(pct, toneClr, 12)}
                  </div>
                `;
              }).join("")}
            </div>` : ""}

          ${vlansList.length > 0 ? `
            <div>
              <div class="section-title"><span>Segmen VLAN & Isolasi (${vlansList.length})</span></div>
              <div class="m3-group-list">
                ${vlansList.map((v) => {
                  const meta = _vlanMeta(v.name);
                  return `
                    <div class="m3-group-item net-kv-item">
                      <span class="net-kv-lbl">${_m3Icon(meta.icon, "m3-ico-sm")}<span>${_esc(v.name)} (VLAN ${_esc(v.vlan_id || "-")})</span></span>
                      <span class="net-kv-val" style="display:inline-flex;align-items:center;gap:5px">${_esc(v.cidr || v.gateway || "-")} • ${Number(v.count || 0)} client${v.isolated ? _m3Icon("lock", "m3-ico-sm") : ""}</span>
                    </div>
                  `;
                }).join("")}
              </div>
            </div>` : ""}

          ${topoDevs.length > 0 ? `
            <div>
              <div class="section-title"><span>Perangkat Reyee Hilir (${topoDevs.length})</span></div>
              <div class="m3-group-list">
                ${topoDevs.map((d) => `
                  <div class="m3-group-item net-kv-item">
                    <span class="net-kv-lbl">${_m3Icon("hub", "m3-ico-sm")}<span>${_esc(d.name || d.model)} (${_esc(d.ip || "-")})</span></span>
                    <span class="net-kv-val" style="display:inline-flex;align-items:center;gap:4px;color:${d.online ? "var(--m3-ok)" : "var(--m3-bad)"}">${_m3Icon(d.online ? "check_circle" : "warning", "m3-ico-sm")}<span>${d.online ? "Online" : "Offline"}</span></span>
                  </div>
                `).join("")}
              </div>
            </div>` : ""}

          ${pfRules.length > 0 ? `
            <div>
              <div class="section-title"><span>Port Forwarding (${pfRules.length})</span></div>
              <div class="m3-group-list">
                ${pfRules.map((r) => `
                  <div class="m3-group-item net-kv-item">
                    <span class="net-kv-lbl">${_m3Icon("alt_route", "m3-ico-sm")}<span>${_esc(r.name)} (${_esc(r.protocol || "TCP")})</span></span>
                    <span class="net-kv-val" style="display:inline-flex;align-items:center;gap:4px">WAN:${_esc(r.wan_port)} ${_m3Icon("arrow_forward", "m3-ico-sm")} ${_esc(r.lan_ip)}:${_esc(r.lan_port)}</span>
                  </div>
                `).join("")}
              </div>
            </div>` : ""}

          ${cpuMissing && memMissing ? `<div class="hint-pill">${_m3Icon("info", "m3-ico")}<span>CPU/RAM/Uptime belum tersedia via eWeb pada firmware ini. Aktifkan <strong>SNMPv2c fallback</strong> opsional di Configure bila diperlukan.</span></div>` : ""}

          <div class="ctrl-group" style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-bottom:0">
            <div>
              <div style="font-size:13.5px;font-weight:800">Diagnostik API eWeb Router</div>
              <div style="font-size:11.5px;color:var(--m3-on-surface-variant);margin-top:2px">Periksa modul JSON aktif &amp; kirim hasilnya ke Notifications HA.</div>
            </div>
            <button class="pill-btn m3-ripple" data-action="deep-probe">${_m3Icon("bug_report", "m3-ico")}<span>Deep API Probe</span></button>
          </div>

          ${rebId || data._isPreview ? `
            <div class="danger-zone" style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap">
              <div>
                <div style="font-size:13.5px;font-weight:800">Pemeliharaan Router</div>
                <div class="sub-muted">Restart EG105G-V3 akan memutus koneksi jaringan sementara (±60 detik).</div>
              </div>
              <button class="pill-btn m3-ripple danger-btn" data-action="reboot" data-entity="${_esc(rebId)}">${_m3Icon("power", "m3-ico")}<span>Reboot Router</span></button>
            </div>` : ""}
        </div>
      `;
    });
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
        <button class="filter-pill m3-ripple ${this._filter === k ? "active" : ""}" data-action="filter-clients" data-filter="${k}">
          ${this._filter === k ? _m3Icon("check", "m3-ico-sm") : ""}<span>${lbl}</span>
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
          `<button class="filter-pill m3-ripple ${this._vlanFilter === "all" ? "active" : ""}" data-action="filter-vlan" data-vlan="all">${this._vlanFilter === "all" ? _m3Icon("check", "m3-ico-sm") : ""}<span>Semua VLAN</span></button>`,
          ...vlansList.map((v) => `
            <button class="filter-pill m3-ripple ${this._vlanFilter === v.name ? "active" : ""}" data-action="filter-vlan" data-vlan="${_esc(v.name)}">
              ${this._vlanFilter === v.name ? _m3Icon("check", "m3-ico-sm") : _m3Icon(_vlanMeta(v.name).icon, "m3-ico-sm")}<span>${_esc(v.name)} (${Number(v.count || 0)})</span>
            </button>
          `),
        ].join("");
      });
    }

    const sortBtn = this.shadowRoot.getElementById("client-sort-btn");
    const sortText = this._sortBy === "traffic" ? "Urut: Traffic" : "Urut: Nama";
    if (sortBtn) sortBtn.innerHTML = `${_m3Icon("sort", "m3-ico-sm")}<span>${_esc(sortText)}</span>`;
    this._renderClientsList(data);
  }

  _renderClientsList(data) {
    const listEl = this.shadowRoot.getElementById("client-list");
    const countLbl = this.shadowRoot.getElementById("clients-count-lbl");
    const activeClients = (data.clients && data.clients.attributes && data.clients.attributes.clients) || [];
    const blockRules = (data.blocked && data.blocked.attributes && data.blocked.attributes.rules) || [];

    const fp = JSON.stringify([this._filter, this._vlanFilter, this._expandedMac, this._sortBy, this._search, this._config.max_clients, activeClients, blockRules]);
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
    if (countLbl) countLbl.textContent = `${shown.length} / ${totalMatching}`;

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
      const metaParts = [c.ip || "-", c.vlan || "-", c.ssid ? `${c.ssid}${c.rssi ? ` (${c.rssi} dBm)` : ""}` : ""].filter(Boolean);
      const isBlocked = Boolean(c.blocked);
      const isExpanded = this._expandedMac === c.mac;
      const rateSum = Number(c.down_kbps || 0) + Number(c.up_kbps || 0);
      const bwPct = rateSum > 0 ? Math.max(5, Math.min(100, Math.round((rateSum / maxRate) * 100))) : 0;

      return `
        <div class="m3-group-item client-row ${isBlocked ? "blocked" : ""} ${isExpanded ? "is-expanded" : ""}">
          <div class="client-main" data-action="expand-client" data-mac="${_esc(c.mac)}">
            <span class="client-avatar">${_m3Icon(iconName, "m3-ico-lg")}</span>
            <div class="client-info">
              <div class="client-name">${_esc(c.name || c.mac)}</div>
              <div class="client-meta">${_esc(metaParts.join(" • "))}</div>
              ${bwPct > 0 ? `<div class="bw-mini"><div class="bw-mini-fill" style="width:${bwPct}%"></div></div>` : ""}
              ${isExpanded ? `
                <div class="client-detail">
                  <span>MAC: <strong>${_esc(c.mac)}</strong>${c.ssid ? ` • SSID: ${_esc(c.ssid)}` : ""}${c.connection ? ` • ${_esc(c.connection)}` : " • ARP Aktif"}</span>
                  <button class="pill-btn m3-ripple" data-action="copy-mac" data-mac="${_esc(c.mac)}">${_m3Icon("content_copy", "m3-ico-sm")}<span>Salin MAC</span></button>
                </div>
              ` : ""}
            </div>
          </div>
          <div class="client-right">
            <div class="rate-badge">
              <div class="rate-line">${_m3Icon("arrow_down", "m3-ico-sm")}<span>${_esc(_fmtRate(c.down_kbps))}</span></div>
              <div class="rate-line">${_m3Icon("arrow_up", "m3-ico-sm")}<span>${_esc(_fmtRate(c.up_kbps))}</span></div>
            </div>
            <button
              class="act-btn m3-ripple ${isBlocked ? "unblock" : ""}"
              data-action="${isBlocked ? "unblock-client" : "block-client"}"
              data-mac="${_esc(c.mac)}"
              data-name="${_esc(c.name || "")}"
            >${isBlocked ? "Buka" : "Blokir"}</button>
          </div>
        </div>
      `;
    }).join("");

    if (listEl) listEl.scrollTop = prevScroll;
  }

  _callService(domain, service, serviceData) {
    if (!this._hass || typeof this._hass.callService !== "function") return;
    this._hass.callService(domain, service, serviceData);
  }

  _entryId() {
    const gw = this._discovered && this._discovered.gateway;
    return (gw && gw.attributes && gw.attributes.entry_id) || undefined;
  }

  _handleClick(ev) {
    const target = ev.target.closest ? ev.target.closest("[data-action]") : null;
    if (!target) return;

    const action = target.dataset.action;

    if (action === "switch-tab" && target.dataset.tab) {
      this._activeTab = target.dataset.tab;
      this._renderTabBar(this._discovered || PREVIEW_STATES);
      this._syncTabVisibility(true);
      return;
    }

    if (action === "jump-clients") {
      this._filter = target.dataset.filter || "all";
      this._vlanFilter = "all";
      this._activeTab = "clients";
      this._renderTabBar(this._discovered || PREVIEW_STATES);
      this._renderClientsSection(this._discovered || PREVIEW_STATES);
      this._syncTabVisibility(true);
      return;
    }

    if (action === "jump-vlan" && target.dataset.vlan) {
      this._filter = "all";
      this._vlanFilter = target.dataset.vlan;
      this._activeTab = "clients";
      this._renderTabBar(this._discovered || PREVIEW_STATES);
      this._renderClientsSection(this._discovered || PREVIEW_STATES);
      this._syncTabVisibility(true);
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

    if (action === "press" && target.dataset.entity) {
      const entityId = target.dataset.entity;
      this._runOrConfirm({
        title: "Perbarui Data Router?",
        desc: "Mengambil status port, client, VLAN, dan traffic terbaru langsung dari router.",
        confirmLabel: "Ya, Perbarui",
        danger: false,
        exec: () => {
          this._spinning = true;
          this._renderHeader(this._discovered || PREVIEW_STATES);
          this._callService("button", "press", { entity_id: entityId });
          this._showToast("Memperbarui data router...");
          setTimeout(() => {
            this._spinning = false;
            if (this._discovered) this._renderHeader(this._discovered);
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
          this._renderQuickControls(this._discovered || PREVIEW_STATES);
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
      const fmtVal = val === 0 ? "Unlimited" : (val >= 1000 ? `${val / 1000} Mbps` : `${val} kbps`);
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
  ["animations", "Animasi Pegas & Ink Ripple"],
  ["require_confirm", "Konfirmasi Semua Tombol"],
  ["show_traffic", "Traffic WAN Hero & Wavy Flow"],
  ["show_ports", "Visual 5 Port RJ45"],
  ["show_resources", "CPU, RAM & Uptime"],
  ["show_controls", "Quick Controls"],
  ["show_clients", "Daftar Client & Blokir"],
  ["compact", "Mode Ringkas (Compact)"],
];

class RuijieReyeeEG105GCardEditor extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._config = { ...DEFAULT_CONFIG };
    this._hass = null;
    this._shellBuilt = false;
    this._devFp = "";
  }

  setConfig(config) {
    this._config = { ...DEFAULT_CONFIG, ...(config || {}) };
    this._ensureShell();
    this._syncDeviceOptions();
    this._syncValues();
  }

  set hass(hass) {
    this._hass = hass;
    if (!this._shellBuilt) return;
    this._syncDeviceOptions();
  }

  _emit(updated) {
    this._config = updated;
    this.dispatchEvent(new CustomEvent("config-changed", {
      detail: { config: updated },
      bubbles: true,
      composed: true,
    }));
  }

  _devices() {
    const list = [];
    if (this._hass && this._hass.devices) {
      for (const dev of Object.values(this._hass.devices)) {
        const ids = dev.identifiers || [];
        if (ids.some((pair) => Array.isArray(pair) && pair[0] === DOMAIN) && !dev.via_device_id) {
          list.push({ id: dev.id, name: dev.name || dev.model || dev.id });
        }
      }
    }
    return list;
  }

  _ensureShell() {
    if (this._shellBuilt) return;
    this.shadowRoot.innerHTML = `
      <style>
        .ed {
          display: flex;
          flex-direction: column;
          gap: 14px;
          font-family: var(--paper-font-body1_-_font-family, "Plus Jakarta Sans", "Roboto", system-ui, sans-serif);
          padding: 8px 0;
          color: var(--md-sys-color-on-surface, var(--primary-text-color, inherit));
        }
        .ed-card {
          display: flex;
          flex-direction: column;
          gap: 12px;
          padding: 16px;
          border-radius: 24px;
          border: 1px solid var(--md-sys-color-outline-variant, var(--divider-color, rgba(128, 128, 128, 0.22)));
          background: var(--md-sys-color-surface-container-low, var(--ha-card-background, var(--secondary-background-color, rgba(128, 128, 128, 0.08))));
        }
        .row { display: flex; flex-direction: column; gap: 5px; min-width: 0; }
        .grid-2 { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
        label {
          font-size: 11.5px;
          font-weight: 700;
          letter-spacing: 0.02em;
          color: var(--md-sys-color-on-surface-variant, var(--secondary-text-color, #9aa396));
        }
        input[type="text"], input[type="number"], select {
          width: 100%;
          min-width: 0;
          box-sizing: border-box;
          padding: 11px 14px;
          border-radius: 16px;
          border: 1px solid var(--md-sys-color-outline-variant, var(--divider-color, rgba(128, 128, 128, 0.22)));
          background: var(--md-sys-color-surface-container-highest, var(--secondary-background-color, var(--card-background-color, rgba(128, 128, 128, 0.14))));
          color: var(--md-sys-color-on-surface, var(--primary-text-color, inherit));
          font-family: inherit;
          font-size: 13px;
          font-weight: 600;
          outline: 2px solid transparent;
          transition: outline-color 0.16s ease;
        }
        input[type="text"]:focus, input[type="number"]:focus, select:focus {
          outline-color: var(--md-sys-color-primary, var(--primary-color, #b4d0a7));
        }
        .checks { display: flex; flex-direction: column; gap: 3px; }
        .chk {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          padding: 11px 14px;
          border-radius: 6px;
          background: var(--md-sys-color-surface-container, var(--secondary-background-color, rgba(128, 128, 128, 0.1)));
          font-size: 13px;
          font-weight: 600;
          color: var(--md-sys-color-on-surface, var(--primary-text-color, inherit));
          cursor: pointer;
        }
        .chk:first-child { border-top-left-radius: 20px; border-top-right-radius: 20px; }
        .chk:last-child { border-bottom-left-radius: 20px; border-bottom-right-radius: 20px; }
        .chk input[type="checkbox"] {
          accent-color: var(--md-sys-color-primary, var(--primary-color, #b4d0a7));
          width: 18px;
          height: 18px;
          cursor: pointer;
        }
      </style>
      <div class="ed">
        <div class="ed-card">
          <div class="row">
            <label for="ed-title">Judul Card (Opsional)</label>
            <input id="ed-title" type="text" placeholder="Otomatis dari model router" />
          </div>
          <div class="row">
            <label for="ed-dev">Perangkat Router</label>
            <select id="ed-dev">
              <option value="">Otomatis (EG105G Pertama)</option>
            </select>
          </div>
          <div class="grid-2">
            <div class="row">
              <label for="ed-layout">Mode Tampilan</label>
              <select id="ed-layout">
                <option value="tabbed">Tabbed (4 Tab Rapi)</option>
                <option value="stacked">Stacked (Semua Terbuka)</option>
              </select>
            </div>
            <div class="row">
              <label for="ed-tab">Tab Awal</label>
              <select id="ed-tab">
                <option value="overview">Overview</option>
                <option value="clients">Clients</option>
                <option value="controls">Kontrol</option>
                <option value="network">Jaringan</option>
              </select>
            </div>
          </div>
          <div class="row">
            <label for="ed-scheme">Skema Warna M3</label>
            <select id="ed-scheme">
              <option value="auto">Auto (Material You / Tema HA)</option>
              <option value="olive_sage">Material Sage (Dark)</option>
              <option value="tonal_ocean">Tonal Ocean (Dark)</option>
              <option value="expressive_indigo">Expressive Indigo (Dark)</option>
              <option value="emerald_sage">Emerald Sage (Dark)</option>
              <option value="vibrant_violet">Vibrant Violet (Dark)</option>
              <option value="material_light">Material Light (Cerahan Siang)</option>
            </select>
          </div>
          <div class="grid-2">
            <div class="row">
              <label for="ed-motion">Gaya Animasi M3</label>
              <select id="ed-motion">
                <option value="expressive">Expressive (Spring)</option>
                <option value="standard">Standard (Halus)</option>
              </select>
            </div>
            <div class="row">
              <label for="ed-max">Maks. Client</label>
              <input id="ed-max" type="number" min="1" max="80" />
            </div>
          </div>
        </div>
        <div class="ed-card">
          <div class="checks">
            ${_EDITOR_CHECKS.map(([k, lbl]) => `
              <label class="chk">
                <span>${lbl}</span>
                <input id="ed-chk-${k}" type="checkbox" data-key="${k}" />
              </label>
            `).join("")}
          </div>
        </div>
      </div>
    `;

    const root = this.shadowRoot;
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
    root.getElementById("ed-layout").addEventListener("change", (e) => {
      this._emit({ ...this._config, layout: e.target ? e.target.value : "tabbed" });
    });
    root.getElementById("ed-tab").addEventListener("change", (e) => {
      this._emit({ ...this._config, default_tab: e.target ? e.target.value : "overview" });
    });
    root.getElementById("ed-scheme").addEventListener("change", (e) => {
      this._emit({ ...this._config, color_scheme: e.target ? e.target.value : "auto" });
    });
    root.getElementById("ed-motion").addEventListener("change", (e) => {
      this._emit({ ...this._config, motion_scheme: e.target ? e.target.value : "expressive" });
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

    for (const [k] of _EDITOR_CHECKS) {
      const chkEl = root.getElementById(`ed-chk-${k}`);
      if (chkEl) {
        chkEl.addEventListener("change", (e) => {
          this._emit({ ...this._config, [k]: Boolean(e.target ? e.target.checked : chkEl.checked) });
        });
      }
    }

    this._shellBuilt = true;
  }

  _syncDeviceOptions() {
    if (!this._shellBuilt) return;
    const devs = this._devices();
    const fp = JSON.stringify(devs);
    if (fp === this._devFp) return;
    const devEl = this.shadowRoot.getElementById("ed-dev");
    if (!devEl) return;
    const active = this.shadowRoot.activeElement || null;
    if (active && active === devEl) return;
    this._devFp = fp;
    devEl.innerHTML = `
      <option value="">Otomatis (EG105G Pertama)</option>
      ${devs.map((d) => `<option value="${_esc(d.id)}">${_esc(d.name)}</option>`).join("")}
    `;
    devEl.value = this._config.device_id || "";
  }

  _syncValues() {
    if (!this._shellBuilt) return;
    const c = this._config;
    const root = this.shadowRoot;
    const active = root.activeElement || null;

    const assignIfIdle = (id, val) => {
      const el = root.getElementById(id);
      if (el && el !== active && el.value !== val) {
        el.value = val;
      }
    };

    assignIfIdle("ed-title", c.title || "");
    assignIfIdle("ed-dev", c.device_id || "");
    assignIfIdle("ed-layout", c.layout === "stacked" ? "stacked" : "tabbed");
    assignIfIdle("ed-tab", c.default_tab || "overview");
    assignIfIdle("ed-scheme", c.color_scheme || "auto");
    assignIfIdle("ed-motion", c.motion_scheme === "standard" ? "standard" : "expressive");
    assignIfIdle("ed-max", String(Number(c.max_clients || 12)));

    for (const [k] of _EDITOR_CHECKS) {
      const chkEl = root.getElementById(`ed-chk-${k}`);
      if (chkEl) {
        chkEl.checked = k === "compact" ? Boolean(c[k]) : c[k] !== false;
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
  console.info(`%c RUIJIE-REYEE-EG105G-CARD %c v${CARD_VERSION} `, "color:#20361a;background:#b4d0a7;font-weight:700", "color:#b4d0a7;background:#181c15;font-weight:700");
}
