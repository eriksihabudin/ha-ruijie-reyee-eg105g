/**
 * Ruijie Reyee EG105G-V3 Interactive Command Center Card & Visual Editor
 * Zero-dependency Material Design 3 Expressive (M3E) Web Component with
 * Material You (--md-sys-color-*) dynamic color inheritance, spring physics,
 * shape morphing, pointer ink ripples, and per-section fingerprint diffing.
 */

const DOMAIN = "ruijie_reyee_eg";
const CARD_TAG = "ruijie-reyee-eg105g-card";
const EDITOR_TAG = "ruijie-reyee-eg105g-card-editor";
const CARD_VERSION = "1.6.0";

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
      protocol: "pppoe",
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
  if (low.includes("iot")) return { icon: "💡", tone: "iot" };
  if (low.includes("cctv") || low.includes("cam")) return { icon: "📹", tone: "cctv" };
  if (low.includes("guest") || low.includes("tamu")) return { icon: "👥", tone: "guest" };
  return { icon: "🏠", tone: "main" };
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

function _tabIconSvg(tabId) {
  const svgs = {
    overview: '<svg class="tab-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 13h6c.6 0 1-.4 1-1V4c0-.6-.4-1-1-1H4c-.6 0-1 .4-1 1v8c0 .6.4 1 1 1zm0 8h6c.6 0 1-.4 1-1v-4c0-.6-.4-1-1-1H4c-.6 0-1 .4-1 1v4c0 .6.4 1 1 1zm10 0h6c.6 0 1-.4 1-1v-8c0-.6-.4-1-1-1h-6c-.6 0-1 .4-1 1v8c0 .6.4 1 1 1zM13 4v4c0 .6.4 1 1 1h6c.6 0 1-.4 1-1V4c0-.6-.4-1-1-1h-6c-.6 0-1 .4-1 1z" fill="currentColor"/></svg>',
    clients: '<svg class="tab-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16v10H4V6zm-2 12h20v2H2v-2z" fill="currentColor"/></svg>',
    controls: '<svg class="tab-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 17v2h6v-2H3zM3 5v2h10V5H3zm10 16v-2h8v-2h-8v-2h-2v6h2zM7 9v2H3v2h4v2h2V9H7zm14 4v-2H11v2h10zm-6-4h2V7h4V5h-4V3h-2v6z" fill="currentColor"/></svg>',
    network: '<svg class="tab-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2zm6.9 6h-3.2a15.3 15.3 0 0 0-1.4-3.6A8 8 0 0 1 18.9 8zM12 4.1A13.5 13.5 0 0 1 13.9 8h-3.8A13.5 13.5 0 0 1 12 4.1zM4.3 14a8.2 8.2 0 0 1 0-4h3.4a16.5 16.5 0 0 0 0 4H4.3zm.8 2h3.2a15.3 15.3 0 0 0 1.4 3.6A8 8 0 0 1 5.1 16zm3.2-8H5.1a8 8 0 0 1 4.6-3.6A15.3 15.3 0 0 0 8.3 8zM12 19.9A13.5 13.5 0 0 1 10.1 16h3.8A13.5 13.5 0 0 1 12 19.9zM14.3 14H9.7a14.4 14.4 0 0 1 0-4h4.6a14.4 14.4 0 0 1 0 4zm0 5.6a15.3 15.3 0 0 0 1.4-3.6h3.2a8 8 0 0 1-4.6 3.6zM16.3 14a16.5 16.5 0 0 0 0-4h3.4a8.2 8.2 0 0 1 0 4h-3.4z" fill="currentColor"/></svg>',
  };
  return svgs[tabId] || "";
}

function _vlanSvgIcon(tone) {
  const svgs = {
    iot: '<svg viewBox="0 0 24 24"><path d="M9 21h6v-1.5H9V21zm3-19a7 7 0 0 0-4.3 12.5c.6.5 1.3 1.4 1.5 2.5h5.6c.2-1.1.9-2 1.5-2.5A7 7 0 0 0 12 2z" fill="currentColor"/></svg>',
    cctv: '<svg viewBox="0 0 24 24"><path d="M17 10.5V7a1 1 0 0 0-1-1H4a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-3.5l4 4v-11l-4 4z" fill="currentColor"/></svg>',
    guest: '<svg viewBox="0 0 24 24"><path d="M16 11a3 3 0 1 0-3-3 3 3 0 0 0 3 3zm-8 0a3 3 0 1 0-3-3 3 3 0 0 0 3 3zm0 2c-2.7 0-8 1.3-8 4v2h10v-2c0-1.5.8-2.8 2-3.7A10.7 10.7 0 0 0 8 13zm8 0c-.3 0-.6 0-1 .1 1.2.8 2 2.1 2 3.9v2h7v-2c0-2.7-5.3-4-8-4z" fill="currentColor"/></svg>',
    main: '<svg viewBox="0 0 24 24"><path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z" fill="currentColor"/></svg>',
  };
  return svgs[tone] || svgs.main;
}

function _ctrlIconSvg(kind) {
  const icons = {
    flow: '<svg viewBox="0 0 24 24"><path d="M12 16a2 2 0 1 0 0-4 2 2 0 0 0 0 4zm0-12a9 9 0 0 0-9 9c0 2.7 1.2 5.1 3.1 6.8l1.4-1.5A7 7 0 1 1 19 13h2a9 9 0 0 0-9-9zm3.5 6.5L12.7 13.3l1.4 1.4 2.8-2.8-1.4-1.4z" fill="currentColor"/></svg>',
    failover: '<svg viewBox="0 0 24 24"><path d="M16 3h5v5h-2V6.4l-5.3 5.3V21h-2v-9.3L6.4 6.4V8H4V3h5v2H7.8l4.2 4.2L16.2 5H16V3z" fill="currentColor"/></svg>',
    led: '<svg viewBox="0 0 24 24"><path d="M9 21h6v-1.5H9V21zm3-19a7 7 0 0 0-4.3 12.5c.6.5 1.3 1.4 1.5 2.5h5.6c.2-1.1.9-2 1.5-2.5A7 7 0 0 0 12 2zm3 11.1c-.8.7-1.4 1.5-1.7 2.4h-2.6c-.3-.9-.9-1.7-1.7-2.4A5 5 0 1 1 15 13.1z" fill="currentColor"/></svg>',
    p2p: '<svg viewBox="0 0 24 24"><path d="M7 7h10v3l4-4-4-4v3H5v6h2V7zm10 10H7v-3l-4 4 4 4v-3h12v-6h-2v4z" fill="currentColor"/></svg>',
    wifi: '<svg viewBox="0 0 24 24"><path d="M12 18a2 2 0 1 0 0 4 2 2 0 0 0 0-4zm-4.9-2.9l1.4 1.4a5 5 0 0 1 7 0l1.4-1.4a7 7 0 0 0-9.8 0zM4.2 12.2l1.4 1.4a9 9 0 0 1 12.8 0l1.4-1.4a11 11 0 0 0-15.6 0z" fill="currentColor"/></svg>',
    shield: '<svg viewBox="0 0 24 24"><path d="M12 2L4 5v6.1c0 5 3.4 9.7 8 10.9 4.6-1.2 8-5.9 8-10.9V5l-8-3zm0 17.9c-3.5-1-6-4.8-6-8.8V6.4l6-2.2 6 2.2v4.7c0 4-2.5 7.8-6 8.8z" fill="currentColor"/></svg>',
  };
  return icons[kind] || icons.shield;
}

function _m3SwitchHtml() {
  return `
    <span class="tg-track">
      <span class="tg-thumb">
        <svg class="tg-check" viewBox="0 0 16 16" aria-hidden="true">
          <path d="M6.4 11.4 3.2 8.2l1.1-1.1 2.1 2.1 5.3-5.3 1.1 1.1-6.4 6.4z" fill="currentColor"/>
        </svg>
      </span>
    </span>
  `;
}

function _smoothSparkSvg(values, stroke, fillId) {
  const pts = values.length >= 2 ? values : [0, ...(values.length ? values : [0])];
  const w = 160;
  const h = 40;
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
          <stop offset="0%" stop-color="${stroke}" stop-opacity="0.30" />
          <stop offset="100%" stop-color="${stroke}" stop-opacity="0.02" />
        </linearGradient>
      </defs>
      <path d="${areaPath}" fill="url(#${fillId})" />
      <path d="${linePath}" fill="none" stroke="${stroke}" stroke-width="2.4" stroke-linecap="round" />
      <circle class="spark-dot-halo" cx="${last.x.toFixed(1)}" cy="${last.y.toFixed(1)}" r="5.5" fill="${stroke}" opacity="0.24" />
      <circle cx="${last.x.toFixed(1)}" cy="${last.y.toFixed(1)}" r="3" fill="${stroke}" />
    </svg>
  `;
}

function _radialGaugeSvg(pct, label, color) {
  const r = 20;
  const circ = 2 * Math.PI * r;
  const safe = pct === null ? 0 : Math.max(0, Math.min(100, pct));
  const offset = circ * (1 - safe / 100);
  return `
    <div class="gauge-wrap">
      <svg class="gauge-svg" viewBox="0 0 54 54" aria-hidden="true">
        <circle cx="27" cy="27" r="${r}" fill="none" stroke="var(--m3-surface-container-highest)" stroke-width="5.5" />
        <circle class="gauge-arc" cx="27" cy="27" r="${r}" fill="none" stroke="${color}" stroke-width="5.5"
          stroke-linecap="round" stroke-dasharray="${circ.toFixed(2)}" stroke-dashoffset="${offset.toFixed(2)}"
          transform="rotate(-90 27 27)" />
      </svg>
      <div class="gauge-text">
        <div class="gauge-val">${pct !== null ? `${Math.round(pct)}%` : "--"}</div>
        <div class="gauge-lbl">${_esc(label)}</div>
      </div>
    </div>
  `;
}

function _rj45Svg(color, active) {
  return `
    <svg class="rj45-svg" viewBox="0 0 38 32" aria-hidden="true">
      <rect x="2" y="2" width="34" height="28" rx="7" fill="var(--m3-surface-container-lowest)" stroke="${color}" stroke-width="1.6"/>
      <path d="M9 11 H29 V23 H23 V26 H15 V23 H9 Z" fill="#090c10" stroke="var(--m3-outline-variant)" stroke-width="1"/>
      <path d="M12 12 V17 M15.5 12 V17 M19 12 V17 M22.5 12 V17 M26 12 V17" stroke="${active ? "var(--m3-warn)" : "var(--m3-outline)"}" stroke-width="1.35" stroke-linecap="round" opacity="${active ? "0.95" : "0.45"}"/>
    </svg>
  `;
}

function _routerSvg(online, spinning = false) {
  const container = online ? "var(--m3-primary-container)" : "var(--m3-error-container)";
  const glyphColor = online ? "var(--m3-on-primary-container)" : "var(--m3-on-error-container)";
  const ledColor = online ? "var(--m3-ok)" : "var(--m3-error)";
  return `
    <svg class="router-badge router-scallop ${spinning ? "is-refreshing" : ""}" viewBox="0 0 48 48" aria-hidden="true">
      <path class="scallop-body"
        d="M 41.7 16.7 Q 48.4 24.0 41.7 31.3 Q 41.2 41.2 31.3 41.7 Q 24.0 48.4 16.7 41.7 Q 6.8 41.2 6.3 31.3 Q -0.4 24.0 6.3 16.7 Q 6.8 6.8 16.7 6.3 Q 24.0 -0.4 31.3 6.3 Q 41.2 6.8 41.7 16.7 Z"
        fill="${container}"
        stroke="${online ? "var(--m3-primary)" : "var(--m3-error)"}"
        stroke-opacity="0.32"
        stroke-width="1.1"/>
      <g class="router-glyph" color="${glyphColor}">
        <path d="M16 20 A11.5 11.5 0 0 1 32 20" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"/>
        <path d="M19.5 23 A6.5 6.5 0 0 1 28.5 23" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"/>
        <rect x="13" y="26" width="22" height="7.5" rx="3.75" fill="currentColor"/>
        <circle cx="17.5" cy="29.75" r="1.25" fill="${container}"/>
        <circle cx="21.5" cy="29.75" r="1.25" fill="${container}"/>
        <circle cx="30" cy="29.75" r="1.5" fill="${ledColor}"/>
      </g>
    </svg>
  `;
}

const CARD_CSS = `
  :host {
    display: block;

    /* Level 0: Material 3 Base Color Roles (inherits Material You Utilities --md-sys-color-*) */
    --m3-surface: var(--md-sys-color-surface, var(--ha-card-background, var(--card-background-color, #111418)));
    --m3-on-surface: var(--md-sys-color-on-surface, var(--primary-text-color, #e2e6ed));
    --m3-on-surface-variant: var(--md-sys-color-on-surface-variant, var(--secondary-text-color, #a7b1c2));
    --m3-primary: var(--md-sys-color-primary, var(--primary-color, #8ecff8));
    --m3-on-primary: var(--md-sys-color-on-primary, #00344c);
    --m3-secondary: var(--md-sys-color-secondary, #b5cad9);
    --m3-tertiary: var(--md-sys-color-tertiary, #7bdca8);
    --m3-error: var(--md-sys-color-error, #ffb4ab);
    --m3-on-error: var(--md-sys-color-on-error, #690005);

    /* Level 1: Tonal Surface Elevation Hierarchy & Outlines (depends only on Level 0) */
    --m3-surface-container-lowest: var(--md-sys-color-surface-container-lowest, color-mix(in srgb, var(--m3-surface) 92%, #000000));
    --m3-surface-container-low: var(--md-sys-color-surface-container-low, color-mix(in srgb, var(--m3-surface) 95%, var(--m3-on-surface)));
    --m3-surface-container: var(--md-sys-color-surface-container, var(--m3-surface));
    --m3-surface-container-high: var(--md-sys-color-surface-container-high, color-mix(in srgb, var(--m3-surface) 89%, var(--m3-on-surface)));
    --m3-surface-container-highest: var(--md-sys-color-surface-container-highest, color-mix(in srgb, var(--m3-surface) 83%, var(--m3-on-surface)));
    --m3-outline: var(--md-sys-color-outline, color-mix(in srgb, var(--m3-on-surface-variant) 58%, transparent));
    --m3-outline-variant: var(--md-sys-color-outline-variant, var(--divider-color, color-mix(in srgb, var(--m3-on-surface) 14%, transparent)));

    /* Level 2: Tonal Containers (depends only on Level 0 & 1) */
    --m3-primary-container: var(--md-sys-color-primary-container, color-mix(in srgb, var(--m3-primary) 22%, var(--m3-surface-container-high)));
    --m3-on-primary-container: var(--md-sys-color-on-primary-container, var(--m3-on-surface));
    --m3-secondary-container: var(--md-sys-color-secondary-container, color-mix(in srgb, var(--m3-primary) 16%, var(--m3-surface-container-highest)));
    --m3-on-secondary-container: var(--md-sys-color-on-secondary-container, var(--m3-on-surface));
    --m3-tertiary-container: var(--md-sys-color-tertiary-container, color-mix(in srgb, var(--m3-tertiary) 20%, var(--m3-surface-container-high)));
    --m3-on-tertiary-container: var(--md-sys-color-on-tertiary-container, var(--m3-on-surface));
    --m3-error-container: var(--md-sys-color-error-container, color-mix(in srgb, #ef4444 22%, var(--m3-surface-container-high)));
    --m3-on-error-container: var(--md-sys-color-on-error-container, #ffdad6);

    /* Level 3: Semantic Status & Traffic Accents + Harmonized Aliases */
    --m3-down: var(--m3-primary);
    --m3-up: var(--md-sys-color-tertiary, #c6b6ff);
    --m3-ok: #5cdba3;
    --m3-warn: #f8be56;
    --m3-bad: var(--m3-error);

    --eg-accent: var(--m3-primary);
    --eg-ok: var(--m3-ok);
    --eg-bad: var(--m3-bad);
    --eg-down: var(--m3-down);
    --eg-up: var(--m3-up);
    --eg-text: var(--m3-on-surface);
    --eg-muted: var(--m3-on-surface-variant);

    /* M3 Expressive Shape Scale */
    --m3-shape-sm: 10px;
    --m3-shape-md: 14px;
    --m3-shape-lg: 20px;
    --m3-shape-xl: 28px;
    --m3-shape-full: 9999px;

    /* M3 Expressive Spring Physics Motion Tokens (Cubic-Bezier Fallbacks) */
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

  /* Curated M3 Expressive Color Schemes */
  ha-card[data-scheme="tonal_ocean"], #sec-confirm[data-scheme="tonal_ocean"] {
    --m3-surface: #0f1419;
    --m3-on-surface: #dee3ea;
    --m3-on-surface-variant: #9fb0be;
    --m3-surface-container-lowest: #0a0f14;
    --m3-surface-container-low: #171c22;
    --m3-surface-container: #1b2026;
    --m3-surface-container-high: #252c33;
    --m3-surface-container-highest: #30373f;
    --m3-outline: #798996;
    --m3-outline-variant: rgba(159, 176, 190, 0.18);
    --m3-primary: #84d2fb;
    --m3-on-primary: #003549;
    --m3-primary-container: #004d6c;
    --m3-on-primary-container: #c7e7ff;
    --m3-secondary: #b5cad9;
    --m3-secondary-container: #2c4455;
    --m3-on-secondary-container: #d2e7f7;
    --m3-tertiary: #78dca9;
    --m3-tertiary-container: #005136;
    --m3-on-tertiary-container: #95f9c4;
    --m3-error: #ffb4ab;
    --m3-on-error: #690005;
    --m3-error-container: #93000a;
    --m3-on-error-container: #ffdad6;
    --m3-down: #84d2fb;
    --m3-up: #78dca9;
    --m3-bad: #ffb4ab;
    --eg-accent: #84d2fb;
    --eg-bad: #ffb4ab;
    --eg-down: #84d2fb;
    --eg-up: #78dca9;
    --eg-text: #dee3ea;
    --eg-muted: #9fb0be;
  }

  ha-card[data-scheme="expressive_indigo"], #sec-confirm[data-scheme="expressive_indigo"] {
    --m3-surface: #12131b;
    --m3-on-surface: #e3e2ee;
    --m3-on-surface-variant: #a8acc2;
    --m3-surface-container-lowest: #0d0e15;
    --m3-surface-container-low: #191b24;
    --m3-surface-container: #1d1f29;
    --m3-surface-container-high: #272a36;
    --m3-surface-container-highest: #323542;
    --m3-outline: #82869c;
    --m3-outline-variant: rgba(168, 172, 194, 0.18);
    --m3-primary: #bac3ff;
    --m3-on-primary: #1a2878;
    --m3-primary-container: #303f9f;
    --m3-on-primary-container: #dee0ff;
    --m3-secondary: #c1c5dc;
    --m3-secondary-container: #3e4463;
    --m3-on-secondary-container: #dfe2fb;
    --m3-tertiary: #efb8c8;
    --m3-tertiary-container: #633b48;
    --m3-on-tertiary-container: #ffd8e4;
    --m3-error: #ffb4ab;
    --m3-on-error: #690005;
    --m3-error-container: #93000a;
    --m3-on-error-container: #ffdad6;
    --m3-down: #bac3ff;
    --m3-up: #efb8c8;
    --m3-bad: #ffb4ab;
    --eg-accent: #bac3ff;
    --eg-bad: #ffb4ab;
    --eg-down: #bac3ff;
    --eg-up: #efb8c8;
    --eg-text: #e3e2ee;
    --eg-muted: #a8acc2;
  }

  ha-card[data-scheme="emerald_sage"], #sec-confirm[data-scheme="emerald_sage"] {
    --m3-surface: #101512;
    --m3-on-surface: #dee5df;
    --m3-on-surface-variant: #9eb0a5;
    --m3-surface-container-lowest: #0b0f0d;
    --m3-surface-container-low: #171d19;
    --m3-surface-container: #1b211d;
    --m3-surface-container-high: #252c27;
    --m3-surface-container-highest: #303732;
    --m3-outline: #798a80;
    --m3-outline-variant: rgba(158, 176, 165, 0.18);
    --m3-primary: #82d9a8;
    --m3-on-primary: #00391f;
    --m3-primary-container: #005231;
    --m3-on-primary-container: #9ef6c3;
    --m3-secondary: #b5ccb9;
    --m3-secondary-container: #354b3e;
    --m3-on-secondary-container: #d0e8d7;
    --m3-tertiary: #9fd0ea;
    --m3-tertiary-container: #1a4c62;
    --m3-on-tertiary-container: #c3e8ff;
    --m3-error: #ffb4ab;
    --m3-on-error: #690005;
    --m3-error-container: #93000a;
    --m3-on-error-container: #ffdad6;
    --m3-down: #82d9a8;
    --m3-up: #9fd0ea;
    --m3-bad: #ffb4ab;
    --eg-accent: #82d9a8;
    --eg-bad: #ffb4ab;
    --eg-down: #82d9a8;
    --eg-up: #9fd0ea;
    --eg-text: #dee5df;
    --eg-muted: #9eb0a5;
  }

  ha-card[data-scheme="vibrant_violet"], #sec-confirm[data-scheme="vibrant_violet"] {
    --m3-surface: #15121b;
    --m3-on-surface: #e7e0ee;
    --m3-on-surface-variant: #b3a8c4;
    --m3-surface-container-lowest: #100d15;
    --m3-surface-container-low: #1d1923;
    --m3-surface-container: #211d28;
    --m3-surface-container-high: #2b2734;
    --m3-surface-container-highest: #363240;
    --m3-outline: #8d829e;
    --m3-outline-variant: rgba(179, 168, 196, 0.18);
    --m3-primary: #d3bcff;
    --m3-on-primary: #381e72;
    --m3-primary-container: #4f378b;
    --m3-on-primary-container: #eaddff;
    --m3-secondary: #ccc2dc;
    --m3-secondary-container: #4a4158;
    --m3-on-secondary-container: #e8def8;
    --m3-tertiary: #80d9c8;
    --m3-tertiary-container: #005047;
    --m3-on-tertiary-container: #9df5e4;
    --m3-error: #ffb4ab;
    --m3-on-error: #690005;
    --m3-error-container: #93000a;
    --m3-on-error-container: #ffdad6;
    --m3-down: #d3bcff;
    --m3-up: #80d9c8;
    --m3-bad: #ffb4ab;
    --eg-accent: #d3bcff;
    --eg-bad: #ffb4ab;
    --eg-down: #d3bcff;
    --eg-up: #80d9c8;
    --eg-text: #e7e0ee;
    --eg-muted: #b3a8c4;
  }

  /* M3 Standard Motion Scheme Override (Critically Damped) */
  ha-card.motion-standard, #sec-confirm.motion-standard {
    --m3-spring-fast-spatial: 220ms cubic-bezier(0.2, 0, 0, 1);
    --m3-spring-default-spatial: 320ms cubic-bezier(0.2, 0, 0, 1);
    --m3-spring-slow-spatial: 400ms cubic-bezier(0.2, 0, 0, 1);
  }

  /* Keyframes */
  @keyframes egPulse {
    0%, 100% { opacity: 1; }
    50% { opacity: 0.45; }
  }
  @keyframes egLedBreath {
    0%, 100% { opacity: 1; transform: scale(1); }
    50% { opacity: 0.56; transform: scale(0.92); }
  }
  @keyframes m3WaveShift {
    from { transform: translateX(0px); }
    to { transform: translateX(-16px); }
  }
  @keyframes m3Ripple {
    from { transform: scale(0); opacity: 0.24; }
    to { transform: scale(1); opacity: 0; }
  }
  @keyframes m3ScallopBreath {
    0%, 100% { transform: scale(1) rotate(0deg); }
    50% { transform: scale(1.03) rotate(5deg); }
  }
  @keyframes egSpin {
    from { transform: rotate(0deg); }
    to { transform: rotate(360deg); }
  }
  @keyframes egTabFade {
    0% { opacity: 0; transform: translateY(6px); }
    25% { opacity: 1; }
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
    25% { opacity: 1; }
    100% { opacity: 1; transform: translateY(0) scale(1); }
  }

  /* Interactive M3 Ripple & State Layer Utility */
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

  /* Card Surface & Elevation */
  ha-card {
    display: block;
    position: relative;
    overflow: hidden;
    background: var(--m3-surface-container);
    color: var(--m3-on-surface);
    border-radius: var(--ha-card-border-radius, var(--m3-shape-xl));
    padding: 18px;
    border: 1px solid var(--m3-outline-variant);
    box-shadow: 0 2px 10px rgba(0, 0, 0, 0.16);
    box-sizing: border-box;
    font-variant-numeric: tabular-nums;
    font-family: var(--paper-font-body1_-_font-family, "Plus Jakarta Sans", "Roboto", system-ui, -apple-system, sans-serif);
  }
  ha-card::before {
    content: "";
    position: absolute;
    inset: 0 0 auto 0;
    height: 140px;
    background: radial-gradient(circle at 12% 0%, color-mix(in srgb, var(--m3-primary) 16%, transparent), transparent 60%),
                radial-gradient(circle at 88% 0%, color-mix(in srgb, var(--m3-tertiary) 12%, transparent), transparent 58%);
    pointer-events: none;
  }
  ha-card.is-offline::before {
    background: radial-gradient(circle at 18% 0%, color-mix(in srgb, var(--m3-error) 18%, transparent), transparent 65%);
  }
  .compact { padding: 13px; }
  .hidden { display: none !important; }
  .section { margin-top: 16px; position: relative; }
  .compact .section { margin-top: 11px; }
  .no-anim * { animation: none !important; transition: none !important; }
  .no-anim .m3-ripple-wave { display: none !important; }

  @media (prefers-reduced-motion: reduce) {
    * { animation: none !important; transition: none !important; }
  }

  .section-title {
    font-size: 11.5px;
    font-weight: 700;
    letter-spacing: 0.05em;
    text-transform: uppercase;
    color: var(--m3-on-surface-variant);
    margin-bottom: 10px;
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  .inline-toast {
    margin-top: 10px;
    padding: 10px 14px;
    border-radius: var(--m3-shape-md);
    font-size: 12px;
    font-weight: 600;
    background: var(--m3-primary-container);
    border: 1px solid color-mix(in srgb, var(--m3-primary) 28%, transparent);
    color: var(--m3-on-primary-container);
    animation: egToastIn var(--m3-spring-fast-spatial);
  }

  /* Hero Header & M3 Expressive Cookie-8 Badge */
  .hdr {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    flex-wrap: wrap;
  }
  .hdr-left { display: flex; align-items: center; gap: 12px; min-width: 0; }
  .router-badge { width: 46px; height: 46px; flex-shrink: 0; }
  .router-scallop .scallop-body {
    transform-box: fill-box;
    transform-origin: center;
    animation: m3ScallopBreath 8s ease-in-out infinite;
  }
  ha-card.is-offline .router-scallop .scallop-body { animation: none; }
  .router-scallop.is-refreshing .scallop-body { animation: egSpin 0.7s linear infinite; }
  .hdr-title {
    font-size: 18px;
    font-weight: 700;
    letter-spacing: -0.02em;
    line-height: 1.22;
    color: var(--m3-on-surface);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .hdr-sub { font-size: 11px; color: var(--m3-on-surface-variant); margin-top: 5px; display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
  .hdr-chip {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    padding: 3px 9px;
    border-radius: var(--m3-shape-sm);
    font-size: 10.5px;
    font-weight: 600;
    background: var(--m3-surface-container-high);
    border: 1px solid var(--m3-outline-variant);
    color: var(--m3-on-surface);
  }
  .hdr-actions { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
  .pill {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 6px 12px;
    border-radius: var(--m3-shape-full);
    font-size: 11.5px;
    font-weight: 700;
    background: var(--m3-surface-container-high);
    border: 1px solid transparent;
  }
  .pill.online {
    color: var(--m3-on-tertiary-container);
    background: var(--m3-tertiary-container);
    border-color: color-mix(in srgb, var(--m3-tertiary) 32%, transparent);
  }
  .pill.offline {
    color: var(--m3-on-error-container);
    background: var(--m3-error-container);
    border-color: color-mix(in srgb, var(--m3-error) 35%, transparent);
  }
  .dot { width: 7px; height: 7px; border-radius: 50%; background: var(--m3-ok); }
  .pill.offline .dot { background: var(--m3-error); }
  .pill.online .dot { animation: egPulse 2.4s ease-in-out infinite; }

  .pill-btn {
    cursor: pointer;
    border: 1px solid transparent;
    background: var(--m3-secondary-container);
    color: var(--m3-on-secondary-container);
    border-radius: var(--m3-shape-full);
    padding: 6px 12px;
    font-family: inherit;
    font-size: 11.5px;
    font-weight: 600;
    display: inline-flex;
    align-items: center;
    gap: 5px;
    transition: border-radius var(--m3-spring-fast-spatial),
                transform var(--m3-spring-fast-spatial),
                background-color var(--m3-spring-fast-effects);
  }
  .pill-btn:hover { transform: translateY(-1px); }
  .pill-btn:active { border-radius: var(--m3-shape-sm); transform: scale(0.96); }
  .pill-btn.spinning .spin-ico { display: inline-block; animation: egSpin 0.7s linear infinite; }
  .pill-btn.danger-btn {
    background: var(--m3-error);
    color: var(--m3-on-error);
    font-weight: 700;
    padding: 8px 16px;
  }

  /* M3 Expressive Wavy Flow Pipeline & Traffic Cards */
  .flow-bridge {
    display: flex;
    align-items: center;
    gap: 10px;
    margin-bottom: 10px;
    padding: 7px 14px;
    border-radius: var(--m3-shape-full);
    background: var(--m3-surface-container-low);
    border: 1px solid var(--m3-outline-variant);
    font-size: 11px;
    font-weight: 700;
    color: var(--m3-on-surface-variant);
  }
  .bridge-line { flex: 1; height: 18px; min-width: 48px; }
  .bridge-wave { animation: m3WaveShift var(--flow-speed, 1.4s) linear infinite; will-change: transform; }
  .bridge-photon { animation: egPhoton var(--flow-speed, 1.5s) linear infinite; will-change: transform, opacity; }
  .bridge-photon-up { animation: egPhotonUp var(--flow-up-speed, 2.2s) linear infinite; will-change: transform, opacity; }
  .spark-dot-halo { transform-box: fill-box; transform-origin: center; animation: egDotPing 2s ease-in-out infinite; }

  .traffic-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
  .flow-card {
    background: var(--m3-surface-container-low);
    border: 1px solid var(--m3-outline-variant);
    border-radius: 24px;
    padding: 14px 16px;
    display: flex;
    flex-direction: column;
    gap: 5px;
    position: relative;
    overflow: hidden;
    transition: transform var(--m3-spring-fast-spatial), border-color var(--m3-spring-fast-effects);
  }
  .flow-card:hover { transform: translateY(-2px); border-color: var(--m3-outline); }
  .flow-card.down {
    background: color-mix(in srgb, var(--m3-down) 9%, var(--m3-surface-container-low));
    border-color: color-mix(in srgb, var(--m3-down) 26%, transparent);
  }
  .flow-card.up {
    background: color-mix(in srgb, var(--m3-up) 10%, var(--m3-surface-container-low));
    border-color: color-mix(in srgb, var(--m3-up) 26%, transparent);
  }
  .flow-head { display: flex; align-items: center; justify-content: space-between; gap: 6px; }
  .flow-lbl { font-size: 11px; font-weight: 700; letter-spacing: 0.04em; color: var(--m3-on-surface-variant); }
  .flow-peak {
    font-size: 10px;
    font-weight: 600;
    color: var(--m3-on-surface-variant);
    background: var(--m3-surface-container-high);
    border-radius: var(--m3-shape-full);
    padding: 2px 8px;
  }
  .flow-val { font-size: 24px; font-weight: 800; line-height: 1.08; letter-spacing: -0.02em; }
  .flow-unit { font-size: 11.5px; font-weight: 600; color: var(--m3-on-surface-variant); margin-left: 4px; }
  .spark { width: 100%; height: 40px; display: block; margin-top: 2px; }

  /* M3 Expressive Connected Button Group Tabs */
  .tab-bar {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 4px;
    margin-top: 16px;
    padding: 4px;
    border-radius: var(--m3-shape-full);
    background: var(--m3-surface-container-highest);
    border: none;
  }
  .tab-btn {
    border: none;
    background: transparent;
    color: var(--m3-on-surface-variant);
    padding: 9px 6px;
    border-radius: 12px;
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
  .tab-ico { width: 15px; height: 15px; flex-shrink: 0; opacity: 0.85; }
  .tab-btn:hover { color: var(--m3-on-surface); }
  .tab-btn:active { border-radius: var(--m3-shape-sm); transform: scale(0.96); }
  .tab-btn.active {
    border-radius: var(--m3-shape-full);
    background: var(--m3-secondary-container);
    color: var(--m3-on-secondary-container);
    box-shadow: 0 2px 6px rgba(0, 0, 0, 0.16);
  }
  .tab-btn.active .tab-ico { opacity: 1; }
  .tab-panel.tab-enter { animation: egTabFade var(--m3-spring-default-spatial); }

  /* 5-Port Faceplate (M3 Expressive Tonal Panel + Shape-Morph Selection) */
  .faceplate-shell {
    border-radius: 24px;
    overflow: hidden;
    border: 1px solid var(--m3-outline-variant);
    background: var(--m3-surface-container-low);
  }
  .faceplate-bar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 8px 14px;
    font-size: 11px;
    font-weight: 700;
    color: var(--m3-on-surface-variant);
    background: var(--m3-surface-container-high);
    border-bottom: 1px solid var(--m3-outline-variant);
  }
  .faceplate-badge {
    padding: 3px 10px;
    border-radius: var(--m3-shape-full);
    font-size: 10.5px;
    font-weight: 700;
    background: var(--m3-tertiary-container);
    color: var(--m3-on-tertiary-container);
  }
  .faceplate {
    display: grid;
    grid-template-columns: repeat(var(--port-count, 5), minmax(0, 1fr));
    gap: 6px;
    padding: 10px 8px;
  }
  .faceplate.scroll {
    grid-template-columns: repeat(var(--port-count, 5), minmax(52px, 1fr));
    overflow-x: auto;
  }
  .port-tile {
    position: relative;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 4px;
    padding: 8px 3px 9px;
    min-width: 0;
    overflow: hidden;
    border-radius: 16px;
    background: var(--m3-surface-container);
    cursor: pointer;
    border: 1px solid var(--m3-outline-variant);
    transition: border-radius var(--m3-spring-fast-spatial),
                transform var(--m3-spring-fast-spatial),
                background-color var(--m3-spring-fast-effects),
                border-color var(--m3-spring-fast-effects);
  }
  .port-tile.is-up {
    background: color-mix(in srgb, var(--m3-ok) 10%, var(--m3-surface-container-high));
    border-color: color-mix(in srgb, var(--m3-ok) 30%, transparent);
  }
  .port-tile.is-up::after {
    content: "";
    position: absolute;
    left: 24%;
    right: 24%;
    bottom: 3px;
    height: 3px;
    border-radius: var(--m3-shape-full);
    background: currentColor;
    opacity: 0.78;
  }
  .port-tile:hover { border-radius: var(--m3-shape-lg); transform: translateY(-2px); }
  .port-tile:active { border-radius: var(--m3-shape-sm); transform: scale(0.95); }
  .port-tile.selected {
    border-radius: 24px;
    background: var(--m3-primary-container);
    border: 1.5px solid var(--m3-primary);
  }
  .port-top { display: flex; align-items: center; justify-content: center; gap: 3px; font-size: 9.5px; font-weight: 700; white-space: nowrap; width: 100%; max-width: 100%; }
  .port-label { overflow: hidden; text-overflow: ellipsis; min-width: 0; }
  .port-led { width: 6px; height: 6px; border-radius: 50%; flex-shrink: 0; }
  .port-led.blink { animation: egLedBreath 2.6s ease-in-out infinite; }
  .rj45-svg { width: 28px; height: 24px; }
  .port-speed-row { display: inline-flex; align-items: center; justify-content: center; gap: 3px; }
  .port-speed { font-size: 10px; font-weight: 700; white-space: nowrap; }
  .port-wan-code {
    font-size: 8.5px;
    font-weight: 800;
    line-height: 1;
    width: 14px;
    height: 14px;
    border-radius: 50%;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    background: var(--m3-primary-container);
    color: var(--m3-on-primary-container);
    border: 1px solid color-mix(in srgb, var(--m3-primary) 45%, transparent);
    flex-shrink: 0;
  }
  .port-role { font-size: 9px; color: var(--m3-on-surface-variant); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 100%; padding: 0 2px; }
  .port-tile.selected .port-role { color: var(--m3-on-primary-container); font-weight: 600; }

  /* Port Inspector Drawer */
  .port-kv-box {
    display: flex;
    flex-direction: column;
    gap: 4px;
    padding: 10px 14px;
    border-radius: 16px;
    background: var(--m3-surface-container-low);
    border: 1px solid var(--m3-outline-variant);
  }
  .port-kv-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    font-size: 12px;
    padding: 4px 0;
    border-bottom: 1px solid var(--m3-outline-variant);
  }
  .port-kv-row:last-child { border-bottom: none; }
  .port-kv-lbl { color: var(--m3-on-surface-variant); font-weight: 500; }
  .port-kv-val { color: var(--m3-on-surface); font-weight: 700; text-align: right; }
  .port-inspector {
    margin-top: 10px;
    padding: 14px 16px;
    border-radius: 24px;
    background: var(--m3-surface-container-high);
    border: 1px solid color-mix(in srgb, var(--m3-primary) 35%, transparent);
    display: flex;
    flex-direction: column;
    gap: 10px;
    animation: egDrawerIn var(--m3-spring-default-spatial);
  }
  .port-insp-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    flex-wrap: wrap;
  }
  .port-insp-title {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 13.5px;
    font-weight: 700;
    flex-wrap: wrap;
  }
  .port-insp-status {
    padding: 2px 9px;
    border-radius: var(--m3-shape-full);
    font-size: 10px;
    font-weight: 800;
    letter-spacing: 0.04em;
  }
  .port-insp-status.up { background: var(--m3-tertiary-container); color: var(--m3-on-tertiary-container); }
  .port-insp-status.down { background: var(--m3-surface-container-highest); color: var(--m3-on-surface-variant); }
  .port-insp-mode {
    padding: 2px 9px;
    border-radius: var(--m3-shape-full);
    font-size: 10.5px;
    font-weight: 700;
    background: var(--m3-primary-container);
    color: var(--m3-on-primary-container);
  }
  .port-insp-specs { display: flex; flex-wrap: wrap; gap: 6px; }
  .port-spec-pill {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    padding: 6px 10px;
    border-radius: var(--m3-shape-sm);
    background: var(--m3-surface-container-low);
    border: 1px solid var(--m3-outline-variant);
    font-family: inherit;
    font-size: 11px;
    font-weight: 600;
    color: var(--m3-on-surface);
    white-space: nowrap;
  }
  .port-spec-pill.clickable {
    cursor: pointer;
    transition: border-radius var(--m3-spring-fast-spatial),
                transform var(--m3-spring-fast-spatial),
                border-color var(--m3-spring-fast-effects),
                background-color var(--m3-spring-fast-effects);
  }
  .port-spec-pill.clickable:hover {
    border-radius: var(--m3-shape-full);
    border-color: var(--m3-primary);
    background: var(--m3-secondary-container);
    color: var(--m3-on-secondary-container);
    transform: translateY(-1px);
  }
  .port-spec-pill.clickable:active { border-radius: var(--m3-shape-sm); transform: scale(0.96); }
  .port-insp-vlans {
    border-top: 1px solid var(--m3-outline-variant);
    padding-top: 9px;
    display: flex;
    flex-direction: column;
    gap: 7px;
  }
  .port-insp-vhead {
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 11px;
    color: var(--m3-on-surface-variant);
    font-weight: 600;
    gap: 8px;
    flex-wrap: wrap;
  }
  .port-vlan-list { display: flex; flex-wrap: wrap; gap: 6px; }
  .port-vlan-chip {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 5px 10px;
    border-radius: 12px;
    border: 1px solid var(--m3-outline-variant);
    background: var(--m3-surface-container-low);
    color: var(--m3-on-surface);
    font-family: inherit;
    font-size: 11px;
    font-weight: 600;
    cursor: pointer;
    transition: border-radius var(--m3-spring-fast-spatial),
                transform var(--m3-spring-fast-spatial),
                border-color var(--m3-spring-fast-effects);
  }
  .port-vlan-chip:hover {
    border-radius: var(--m3-shape-full);
    border-color: var(--m3-primary);
    transform: translateY(-1px);
  }
  .port-vlan-chip:active { border-radius: var(--m3-shape-sm); transform: scale(0.96); }
  .port-vlan-chip .vlan-ico { width: 18px; height: 18px; border-radius: 6px; }
  .port-vlan-chip .vlan-ico svg { width: 11px; height: 11px; }
  .port-vlan-ip { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 10px; color: var(--m3-on-surface-variant); }
  .port-vlan-cnt { padding: 1px 6px; border-radius: var(--m3-shape-full); font-size: 9.5px; font-weight: 800; background: var(--m3-primary-container); color: var(--m3-on-primary-container); }

  /* M3 Expressive Gauges, Linear Indicators & Stat Tiles */
  .res-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; margin-bottom: 10px; }
  .gauge-card {
    background: var(--m3-surface-container-low);
    border: 1px solid var(--m3-outline-variant);
    border-radius: 22px;
    padding: 12px 14px;
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
  .gauge-wrap { display: flex; align-items: center; gap: 11px; }
  .gauge-svg { width: 52px; height: 52px; }
  .gauge-arc { transition: stroke-dashoffset var(--m3-spring-slow-spatial); }
  .gauge-val { font-size: 17px; font-weight: 800; line-height: 1.1; }
  .gauge-lbl { font-size: 11px; color: var(--m3-on-surface-variant); font-weight: 600; margin-top: 2px; }

  .stat-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px; }
  .stat-tile {
    background: var(--m3-surface-container-low);
    border: 1px solid var(--m3-outline-variant);
    border-radius: 20px;
    padding: 12px 8px;
    text-align: center;
    cursor: pointer;
    transition: border-radius var(--m3-spring-fast-spatial),
                transform var(--m3-spring-fast-spatial),
                border-color var(--m3-spring-fast-effects),
                background-color var(--m3-spring-fast-effects);
  }
  .stat-tile:hover {
    border-radius: 24px;
    border-color: var(--m3-primary);
    background: color-mix(in srgb, var(--m3-primary) 8%, var(--m3-surface-container-high));
    transform: translateY(-2px);
  }
  .stat-tile:active { border-radius: 12px; transform: scale(0.96); }
  .stat-num { font-size: 20px; font-weight: 800; line-height: 1.15; }
  .stat-lbl { font-size: 10.5px; font-weight: 600; color: var(--m3-on-surface-variant); margin-top: 3px; }

  /* M3 Expressive Control Tiles & Authentic Material 3 Checkmark Switches */
  .ctrl-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
  .ctrl-tile {
    display: flex;
    flex-direction: column;
    align-items: stretch;
    justify-content: space-between;
    gap: 11px;
    padding: 14px;
    min-width: 0;
    border-radius: 22px;
    border: 1px solid var(--m3-outline-variant);
    background: var(--m3-surface-container-low);
    color: var(--m3-on-surface);
    font-family: inherit;
    cursor: pointer;
    text-align: left;
    transition: border-radius var(--m3-spring-fast-spatial),
                transform var(--m3-spring-fast-spatial),
                border-color var(--m3-spring-fast-effects),
                background-color var(--m3-spring-fast-effects);
  }
  .ctrl-tile:hover { border-radius: 26px; border-color: var(--m3-primary); transform: translateY(-2px); }
  .ctrl-tile:active { border-radius: 14px; transform: scale(0.97); }
  .ctrl-tile.on {
    background: color-mix(in srgb, var(--m3-primary-container) 78%, var(--m3-surface-container-low));
    border-color: color-mix(in srgb, var(--m3-primary) 42%, transparent);
    color: var(--m3-on-primary-container);
  }
  .ctrl-tile-top { display: flex; align-items: center; justify-content: space-between; gap: 8px; width: 100%; }
  .ctrl-tile-body { display: flex; flex-direction: column; gap: 2px; min-width: 0; width: 100%; }
  .ctrl-tile-left { display: flex; align-items: center; gap: 10px; min-width: 0; flex: 1; }
  .ctrl-ico {
    width: 34px;
    height: 34px;
    border-radius: 12px;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    background: var(--m3-surface-container-highest);
    color: var(--m3-on-surface-variant);
    transition: border-radius var(--m3-spring-fast-spatial),
                background-color var(--m3-spring-fast-effects),
                color var(--m3-spring-fast-effects);
  }
  .ctrl-ico svg { width: 18px; height: 18px; }
  .ctrl-tile.on .ctrl-ico, .ssid-row.on .ctrl-ico {
    border-radius: 50%;
    background: var(--m3-primary);
    color: var(--m3-on-primary);
  }
  .ctrl-txt { min-width: 0; flex: 1; }
  .ctrl-name { font-size: 13px; font-weight: 700; line-height: 1.25; }
  .ctrl-tile .ctrl-name { white-space: normal; overflow-wrap: anywhere; }
  .ssid-row .ctrl-name { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .ctrl-state { font-size: 11px; color: var(--m3-on-surface-variant); margin-top: 2px; }
  .ctrl-tile.on .ctrl-state, .ssid-row.on .ctrl-state { color: var(--m3-on-primary-container); font-weight: 600; opacity: 0.9; }

  /* Authentic Material 3 Switch */
  .tg-track {
    width: 48px;
    height: 28px;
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
    width: 14px;
    height: 14px;
    border-radius: 50%;
    background: var(--m3-outline);
    color: transparent;
    display: flex;
    align-items: center;
    justify-content: center;
    transform: translateX(5px);
    transition: transform var(--m3-spring-fast-spatial),
                width var(--m3-spring-fast-spatial),
                height var(--m3-spring-fast-spatial),
                background-color var(--m3-spring-fast-effects);
  }
  .tg-check {
    width: 13px;
    height: 13px;
    opacity: 0;
    transform: scale(0.3);
    transition: opacity var(--m3-spring-fast-effects), transform var(--m3-spring-fast-spatial);
  }
  .on .tg-track {
    background: var(--m3-primary);
    border-color: var(--m3-primary);
  }
  .on .tg-thumb {
    width: 22px;
    height: 22px;
    background: var(--m3-on-primary);
    color: var(--m3-primary);
    transform: translateX(20px);
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.25);
  }
  .on .tg-check {
    opacity: 1;
    transform: scale(1);
    color: var(--m3-primary);
  }
  button:active .tg-thumb { width: 24px; height: 24px; }

  /* Clean M3 Expressive WiFi SSID Rows */
  .ssid-list { display: flex; flex-direction: column; gap: 8px; margin-top: 8px; }
  .ssid-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    padding: 12px 14px;
    border-radius: 20px;
    border: 1px solid var(--m3-outline-variant);
    background: var(--m3-surface-container-low);
    color: var(--m3-on-surface);
    font-family: inherit;
    cursor: pointer;
    text-align: left;
    transition: border-radius var(--m3-spring-fast-spatial),
                border-color var(--m3-spring-fast-effects),
                background-color var(--m3-spring-fast-effects);
  }
  .ssid-row:hover { border-color: var(--m3-primary); }
  .ssid-row:active { border-radius: 14px; transform: scale(0.98); }
  .ssid-row.on {
    background: color-mix(in srgb, var(--m3-primary-container) 70%, var(--m3-surface-container-low));
    border-color: color-mix(in srgb, var(--m3-primary) 38%, transparent);
    color: var(--m3-on-primary-container);
  }
  .vlan-pill {
    display: inline-block;
    margin-left: 6px;
    padding: 2px 7px;
    border-radius: var(--m3-shape-full);
    font-size: 10px;
    font-weight: 700;
    background: var(--m3-surface-container-highest);
    color: var(--m3-on-surface-variant);
  }

  .ctrl-group {
    background: var(--m3-surface-container-low);
    border: 1px solid var(--m3-outline-variant);
    border-radius: 24px;
    padding: 14px 16px;
    margin-bottom: 10px;
  }

  /* M3 Expressive Connected Button Group */
  .seg-row { display: flex; gap: 4px; flex-wrap: wrap; }
  .seg-btn {
    flex: 1;
    min-width: 72px;
    padding: 9px 12px;
    border-radius: 12px;
    border: 1px solid var(--m3-outline-variant);
    background: var(--m3-surface-container);
    color: var(--m3-on-surface-variant);
    font-family: inherit;
    font-size: 12px;
    font-weight: 700;
    cursor: pointer;
    text-align: center;
    transition: border-radius var(--m3-spring-fast-spatial),
                transform var(--m3-spring-fast-spatial),
                background-color var(--m3-spring-fast-effects),
                color var(--m3-spring-fast-effects);
  }
  .seg-btn:first-child:not(.active) { border-top-left-radius: var(--m3-shape-full); border-bottom-left-radius: var(--m3-shape-full); }
  .seg-btn:last-child:not(.active) { border-top-right-radius: var(--m3-shape-full); border-bottom-right-radius: var(--m3-shape-full); }
  .seg-btn:active { border-radius: var(--m3-shape-sm); transform: scale(0.96); }
  .seg-btn.active {
    border-radius: var(--m3-shape-full);
    background: var(--m3-secondary-container);
    border-color: transparent;
    color: var(--m3-on-secondary-container);
  }

  .limit-row { display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap; margin-top: 12px; }
  .preset-row { display: flex; gap: 6px; flex-wrap: wrap; }
  .preset-btn {
    padding: 5px 10px;
    border-radius: var(--m3-shape-sm);
    border: 1px solid var(--m3-outline-variant);
    background: var(--m3-surface-container);
    color: var(--m3-on-surface-variant);
    font-family: inherit;
    font-size: 11px;
    font-weight: 700;
    cursor: pointer;
    transition: border-radius var(--m3-spring-fast-spatial),
                transform var(--m3-spring-fast-spatial),
                background-color var(--m3-spring-fast-effects);
  }
  .preset-btn:active { transform: scale(0.95); }
  .preset-btn.active {
    border-radius: var(--m3-shape-full);
    border-color: transparent;
    color: var(--m3-on-secondary-container);
    background: var(--m3-secondary-container);
  }

  /* Clients Tab */
  .client-toolbar { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; margin-bottom: 8px; }
  .filter-pills { display: flex; gap: 6px; flex-wrap: wrap; }
  .filter-pill {
    padding: 6px 12px;
    border-radius: var(--m3-shape-sm);
    border: 1px solid var(--m3-outline-variant);
    background: var(--m3-surface-container-low);
    color: var(--m3-on-surface-variant);
    font-family: inherit;
    font-size: 11px;
    font-weight: 700;
    cursor: pointer;
    transition: border-radius var(--m3-spring-fast-spatial),
                transform var(--m3-spring-fast-spatial),
                background-color var(--m3-spring-fast-effects),
                color var(--m3-spring-fast-effects);
  }
  .filter-pill:active { transform: scale(0.95); }
  .filter-pill.active {
    border-radius: var(--m3-shape-full);
    background: var(--m3-secondary-container);
    border-color: transparent;
    color: var(--m3-on-secondary-container);
  }
  .search-input {
    flex: 1;
    min-width: 140px;
    padding: 8px 16px;
    border-radius: var(--m3-shape-full);
    border: 1.5px solid transparent;
    background: var(--m3-surface-container-highest);
    color: var(--m3-on-surface);
    font-family: inherit;
    font-size: 12px;
    outline: none;
    box-sizing: border-box;
    transition: border-color var(--m3-spring-fast-effects);
  }
  .search-input::placeholder { color: var(--m3-on-surface-variant); }
  .search-input:focus { border-color: var(--m3-primary); }
  .client-list { display: flex; flex-direction: column; gap: 8px; max-height: 450px; overflow-y: auto; }
  .client-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    padding: 11px 14px;
    border-radius: 20px;
    background: var(--m3-surface-container-low);
    border: 1px solid var(--m3-outline-variant);
  }
  .client-row.blocked {
    border-color: color-mix(in srgb, var(--m3-error) 45%, transparent);
    background: color-mix(in srgb, var(--m3-error-container) 55%, var(--m3-surface-container-low));
  }
  .client-main { min-width: 0; flex: 1; cursor: pointer; }
  .client-detail {
    margin-top: 8px;
    padding-top: 8px;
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

  /* Resource Banner & M3 Expressive VLAN Cards */
  .res-banner { display: flex; align-items: stretch; justify-content: space-between; gap: 10px; margin-bottom: 10px; flex-wrap: wrap; }
  .res-banner .gauge-card { flex: 1.15; min-width: 175px; flex-direction: column; align-items: stretch; gap: 8px; }
  .mem-bar { width: 100%; height: 8px; border-radius: var(--m3-shape-full); background: var(--m3-surface-container-highest); overflow: hidden; }
  .mem-fill { height: 100%; border-radius: var(--m3-shape-full); transition: width var(--m3-spring-slow-spatial); }
  .uptime-card {
    flex: 1;
    min-width: 145px;
    background: color-mix(in srgb, var(--m3-primary-container) 48%, var(--m3-surface-container-low));
    border: 1px solid color-mix(in srgb, var(--m3-primary) 28%, transparent);
    border-radius: 22px;
    padding: 12px 14px;
    display: flex;
    flex-direction: column;
    justify-content: center;
    gap: 4px;
  }
  .uptime-val { font-size: 18px; font-weight: 800; line-height: 1.18; }
  .uptime-sub { font-size: 11px; color: var(--m3-on-surface-variant); }

  .vlan-card-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
  .vlan-card {
    background: var(--m3-surface-container-low);
    border: 1px solid var(--m3-outline-variant);
    border-radius: 22px;
    padding: 12px 14px;
    cursor: pointer;
    text-align: left;
    color: var(--m3-on-surface);
    font-family: inherit;
    transition: border-radius var(--m3-spring-fast-spatial),
                transform var(--m3-spring-fast-spatial),
                border-color var(--m3-spring-fast-effects),
                background-color var(--m3-spring-fast-effects);
    display: flex;
    flex-direction: column;
    gap: 7px;
    min-width: 0;
  }
  .vlan-card:hover { border-radius: 26px; border-color: var(--m3-primary); transform: translateY(-2px); }
  .vlan-card:active { border-radius: 14px; transform: scale(0.97); }
  .vlan-ico {
    width: 30px;
    height: 30px;
    border-radius: 11px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    background: var(--m3-surface-container-highest);
    color: var(--m3-primary);
    transition: border-radius var(--m3-spring-fast-spatial);
  }
  .vlan-card:hover .vlan-ico { border-radius: 50%; }
  .vlan-ico svg { width: 15px; height: 15px; }
  .vlan-tone-main {
    border-color: color-mix(in srgb, var(--m3-primary) 26%, transparent);
    background: color-mix(in srgb, var(--m3-primary) 8%, var(--m3-surface-container-low));
  }
  .vlan-tone-main .vlan-ico { background: var(--m3-primary-container); color: var(--m3-on-primary-container); }
  .vlan-tone-iot {
    border-color: color-mix(in srgb, var(--m3-ok) 28%, transparent);
    background: color-mix(in srgb, var(--m3-ok) 8%, var(--m3-surface-container-low));
  }
  .vlan-tone-iot .vlan-ico { background: var(--m3-tertiary-container); color: var(--m3-on-tertiary-container); }
  .vlan-tone-cctv {
    border-color: color-mix(in srgb, var(--m3-up) 28%, transparent);
    background: color-mix(in srgb, var(--m3-up) 8%, var(--m3-surface-container-low));
  }
  .vlan-tone-cctv .vlan-ico { background: var(--m3-secondary-container); color: var(--m3-on-secondary-container); }
  .vlan-tone-guest {
    border-color: color-mix(in srgb, var(--m3-warn) 28%, transparent);
    background: color-mix(in srgb, var(--m3-warn) 8%, var(--m3-surface-container-low));
  }
  .vlan-tone-guest .vlan-ico { background: color-mix(in srgb, var(--m3-warn) 22%, var(--m3-surface-container-high)); color: var(--m3-warn); }
  .vlan-wifi-dot { display: inline-block; width: 6px; height: 6px; border-radius: 50%; background: var(--m3-ok); animation: egPulse 2.4s ease-in-out infinite; vertical-align: middle; margin-right: 3px; }
  .vlan-card-top { display: flex; align-items: center; justify-content: space-between; gap: 6px; }
  .vlan-card-name { font-size: 13px; font-weight: 700; display: flex; align-items: center; gap: 8px; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .vlan-card-cnt { font-size: 11px; font-weight: 800; padding: 2px 9px; border-radius: var(--m3-shape-full); background: var(--m3-secondary-container); color: var(--m3-on-secondary-container); flex-shrink: 0; }
  .vlan-card-meta { font-size: 10.5px; color: var(--m3-on-surface-variant); display: flex; align-items: center; gap: 5px; flex-wrap: wrap; }
  .iso-badge {
    padding: 2px 8px;
    border-radius: var(--m3-shape-full);
    font-size: 9.5px;
    font-weight: 700;
    background: color-mix(in srgb, var(--m3-warn) 16%, var(--m3-surface-container-high));
    color: var(--m3-warn);
    border: 1px solid color-mix(in srgb, var(--m3-warn) 32%, transparent);
  }
  .fw-group {
    border-color: color-mix(in srgb, var(--m3-warn) 30%, transparent);
    background: color-mix(in srgb, var(--m3-warn) 6%, var(--m3-surface-container-low));
  }
  .client-name { font-size: 13px; font-weight: 700; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .client-meta { font-size: 11px; color: var(--m3-on-surface-variant); margin-top: 2px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .bw-mini { margin-top: 5px; height: 4px; border-radius: var(--m3-shape-full); background: var(--m3-surface-container-highest); overflow: hidden; }
  .bw-mini-fill { height: 100%; background: linear-gradient(90deg, var(--m3-down), var(--m3-up)); border-radius: var(--m3-shape-full); }
  .client-right { display: flex; align-items: center; gap: 9px; flex-shrink: 0; }
  .rate-badge { font-size: 10.5px; color: var(--m3-on-surface-variant); text-align: right; line-height: 1.3; }
  .act-btn {
    padding: 7px 14px;
    border-radius: var(--m3-shape-full);
    border: none;
    font-family: inherit;
    font-size: 11px;
    font-weight: 700;
    cursor: pointer;
    background: var(--m3-error-container);
    color: var(--m3-on-error-container);
    transition: border-radius var(--m3-spring-fast-spatial), transform var(--m3-spring-fast-spatial);
  }
  .act-btn:active { border-radius: var(--m3-shape-sm); transform: scale(0.95); }
  .act-btn.unblock { background: var(--m3-tertiary-container); color: var(--m3-on-tertiary-container); }

  /* Network Tab */
  .net-grid { display: flex; flex-direction: column; gap: 10px; }
  .kv-row { display: flex; justify-content: space-between; gap: 8px; font-size: 12px; padding: 6px 0; border-bottom: 1px solid var(--m3-outline-variant); }
  .kv-row:last-child { border-bottom: none; }
  .vlan-row { margin-bottom: 9px; }
  .vlan-top { display: flex; justify-content: space-between; font-size: 11.5px; font-weight: 600; margin-bottom: 4px; }
  .vlan-bar { height: 8px; border-radius: var(--m3-shape-full); background: var(--m3-surface-container-highest); overflow: hidden; }
  .vlan-fill { height: 100%; border-radius: var(--m3-shape-full); background: linear-gradient(90deg, var(--m3-primary), var(--m3-tertiary)); }
  .hint-pill { font-size: 11.5px; color: var(--m3-on-surface-variant); padding: 10px 14px; border-radius: 16px; border: 1px dashed var(--m3-outline-variant); background: var(--m3-surface-container-low); }
  .empty-msg { font-size: 12px; color: var(--m3-on-surface-variant); padding: 14px; text-align: center; }
  .danger-zone {
    border-radius: 24px;
    border-color: color-mix(in srgb, var(--m3-error) 35%, transparent);
    background: color-mix(in srgb, var(--m3-error-container) 55%, var(--m3-surface-container-low));
  }

  /* M3 Expressive Confirmation Dialog */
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
    width: min(390px, 100%);
    background: var(--m3-surface-container-high);
    color: var(--m3-on-surface);
    border: 1px solid var(--m3-outline-variant);
    border-radius: var(--m3-shape-xl);
    padding: 24px;
    box-shadow: 0 24px 48px rgba(0, 0, 0, 0.48);
    display: flex;
    flex-direction: column;
    gap: 16px;
    animation: egModalIn var(--m3-spring-default-spatial);
    font-family: var(--paper-font-body1_-_font-family, "Plus Jakarta Sans", "Roboto", system-ui, -apple-system, sans-serif);
    box-sizing: border-box;
  }
  .confirm-card.danger {
    border-color: color-mix(in srgb, var(--m3-error) 45%, transparent);
    background: color-mix(in srgb, var(--m3-error-container) 35%, var(--m3-surface-container-high));
  }
  .confirm-head { display: flex; align-items: flex-start; gap: 14px; }
  .confirm-ico {
    width: 44px;
    height: 44px;
    border-radius: 16px;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    background: var(--m3-primary-container);
    color: var(--m3-on-primary-container);
  }
  .confirm-card.danger .confirm-ico {
    border-radius: 50%;
    background: var(--m3-error-container);
    color: var(--m3-on-error-container);
  }
  .confirm-ico svg { width: 20px; height: 20px; }
  .confirm-title { font-size: 16px; font-weight: 700; line-height: 1.3; margin-bottom: 4px; }
  .confirm-desc { font-size: 13px; color: var(--m3-on-surface-variant); line-height: 1.48; }
  .confirm-actions { display: flex; justify-content: flex-end; gap: 8px; margin-top: 2px; }
  .confirm-btn {
    cursor: pointer;
    font-family: inherit;
    font-size: 12.5px;
    font-weight: 700;
    padding: 10px 18px;
    border-radius: var(--m3-shape-full);
    border: none;
    transition: border-radius var(--m3-spring-fast-spatial),
                transform var(--m3-spring-fast-spatial),
                background-color var(--m3-spring-fast-effects);
  }
  .confirm-btn:active { border-radius: var(--m3-shape-sm); transform: scale(0.96); }
  .confirm-btn.cancel { background: transparent; color: var(--m3-primary); }
  .confirm-btn.primary { background: var(--m3-primary); color: var(--m3-on-primary); }
  .confirm-btn.danger { background: var(--m3-error); color: var(--m3-on-error); }

  @media (max-width: 480px) {
    .traffic-grid, .res-grid { grid-template-columns: 1fr; }
    .stat-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .tab-btn { font-size: 11px; padding: 8px 4px; }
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

  _applySchemeAndMotion(el, scheme, motionStandard, noAnim, extraClasses = []) {
    if (!el) return;
    if (scheme && scheme !== "auto") {
      if (el.dataset) el.dataset.scheme = scheme;
      if (typeof el.setAttribute === "function") el.setAttribute("data-scheme", scheme);
    } else {
      if (el.dataset) delete el.dataset.scheme;
      if (typeof el.removeAttribute === "function") el.removeAttribute("data-scheme");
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
          <div class="client-toolbar">
            <div class="filter-pills" id="client-filters"></div>
            <button class="filter-pill m3-ripple" id="client-sort-btn" data-action="toggle-sort">Urut: Traffic</button>
            <input id="client-search" class="search-input" type="search" placeholder="Cari nama, IP, MAC, VLAN..." />
          </div>
          <div class="filter-pills" id="client-vlan-filters" style="margin-bottom:8px"></div>
          <div id="client-list" class="client-list"></div>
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
    const motionStandard = this._config.motion_scheme === "standard";
    const noAnim = this._config.animations === false;

    const cardExtra = [];
    if (this._config.compact) cardExtra.push("compact");
    if (!online) cardExtra.push("is-offline");

    this._applySchemeAndMotion(card, scheme, motionStandard, noAnim, cardExtra);
    this._applySchemeAndMotion(confirmHost, scheme, motionStandard, noAnim, []);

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
      this._toastMsg ? `<div class="inline-toast">${_esc(this._toastMsg)}</div>` : ""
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
    const ico = p.danger
      ? `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 9v4"/><path d="M12 17h.01"/><path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/></svg>`
      : `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg>`;

    el.innerHTML = `
      <div class="confirm-backdrop" data-action="cancel-confirm">
        <div class="confirm-card ${p.danger ? "danger" : ""}" data-action="noop" role="dialog" aria-modal="true">
          <div class="confirm-head">
            <div class="confirm-ico">${ico}</div>
            <div>
              <div class="confirm-title">${_esc(p.title)}</div>
              <div class="confirm-desc">${_esc(p.desc)}</div>
            </div>
          </div>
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

    const fp = [title, shortFw, online, cleanWan, pubIp, uptimeStr, this._spinning, refId, data._isPreview].join("|");
    this._setSectionHtml("sec-header", "header", fp, () => `
      <div class="hdr">
        <div class="hdr-left">
          ${_routerSvg(online, this._spinning)}
          <div style="min-width:0">
            <div class="hdr-title">${_esc(title)}</div>
            <div class="hdr-sub">
              <span class="hdr-chip">${_esc(shortFw)}</span>
              ${cleanWan ? `<span class="hdr-chip">${_esc(cleanWan.toUpperCase())}</span>` : ""}
              ${uptimeStr ? `<span class="hdr-chip">⏱ ${_esc(uptimeStr)}</span>` : ""}
              ${pubIp && pubIp !== "unknown" ? `<button class="pill-btn m3-ripple" data-action="copy-ip" data-ip="${_esc(pubIp)}" title="Salin IP Publik">${_esc(pubIp)}</button>` : ""}
            </div>
          </div>
        </div>
        <div class="hdr-actions">
          <span class="pill ${online ? "online" : "offline"}"><span class="dot"></span>${online ? "Online" : "Offline"}</span>
          ${refId || data._isPreview ? `<button class="pill-btn m3-ripple ${this._spinning ? "spinning" : ""}" data-action="press" data-entity="${_esc(refId)}" title="Refresh Sekarang"><span class="spin-ico">↻</span> Refresh</button>` : ""}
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
    const downRate = downVal || 0;
    const upRate = upVal || 0;
    const totalRate = downRate + upRate;
    const speedSec = totalRate > 50 ? "0.7s" : totalRate > 10 ? "1.2s" : "1.8s";
    const upSpeedSec = upRate > 20 ? "1.0s" : upRate > 3 ? "1.7s" : "2.4s";

    const wavePath = `M 0 9 Q 4 5.2 8 9 T 16 9 T 24 9 T 32 9 T 40 9 T 48 9 T 56 9 T 64 9 T 72 9 T 80 9 T 88 9 T 96 9 T 104 9 T 112 9 T 120 9 T 128 9 T 136 9 T 144 9 T 152 9 T 160 9 T 168 9 T 176 9`;

    const fp = [downVal, upVal, online, activeWan, speedSec, upSpeedSec, this._downHistory.length, this._peakDown, this._peakUp].join("|");
    this._setSectionHtml("sec-traffic", "traffic", fp, () => `
      <div class="flow-bridge" style="--flow-speed:${speedSec};--flow-up-speed:${upSpeedSec}">
        <span>🌐 ${_esc(activeWan.toUpperCase())}</span>
        <svg class="bridge-line" viewBox="0 0 160 18" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <clipPath id="egWaveClip">
              <rect x="2" y="0" width="156" height="18" rx="2" />
            </clipPath>
          </defs>
          ${online ? `
            <g clip-path="url(#egWaveClip)">
              <line x1="2" y1="9" x2="158" y2="9" stroke="var(--m3-outline-variant)" stroke-width="1.4" opacity="0.45" />
              <path class="bridge-wave" d="${wavePath}" fill="none" stroke="var(--m3-primary)" stroke-width="2.1" stroke-linecap="round" />
            </g>
            <circle class="bridge-photon" cx="6" cy="5.5" r="2.3" fill="var(--m3-down)" />
            <circle class="bridge-photon-up" cx="154" cy="12.5" r="2.0" fill="var(--m3-up)" />
          ` : `
            <line x1="2" y1="9" x2="158" y2="9" stroke="var(--m3-error)" stroke-width="2" stroke-linecap="round" opacity="0.55" />
          `}
        </svg>
        <span>🛡 EG105G</span>
      </div>
      <div class="traffic-grid">
        <div class="flow-card down">
          <div class="flow-head">
            <span class="flow-lbl">↓ DOWNLOAD</span>
            <span class="flow-peak">Peak ${this._peakDown.toFixed(1)} Mbps</span>
          </div>
          <div class="flow-val" style="color:var(--m3-down)">${downVal !== null ? downVal.toFixed(2) : "--"}<span class="flow-unit">Mbps</span></div>
          ${_smoothSparkSvg(this._downHistory, "var(--m3-down)", "egDownArea")}
        </div>
        <div class="flow-card up">
          <div class="flow-head">
            <span class="flow-lbl">↑ UPLOAD</span>
            <span class="flow-peak">Peak ${this._peakUp.toFixed(1)} Mbps</span>
          </div>
          <div class="flow-val" style="color:var(--m3-up)">${upVal !== null ? upVal.toFixed(2) : "--"}<span class="flow-unit">Mbps</span></div>
          ${_smoothSparkSvg(this._upHistory, "var(--m3-up)", "egUpArea")}
        </div>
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
        ["overview", "Overview"],
        ["clients", `Clients (${totalClients})`],
        ["controls", "Kontrol"],
        ["network", "Jaringan"],
      ];
      return tabs.map(([id, lbl]) => `
        <button class="tab-btn m3-ripple ${this._activeTab === id ? "active" : ""}" data-action="switch-tab" data-tab="${id}">
          <span class="tab-btn-inner">${_tabIconSvg(id)}<span>${_esc(lbl)}</span></span>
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
              <span class="port-led ${isUp ? "blink" : ""}" style="background:${color};box-shadow:${isUp ? `0 0 6px ${color}` : "none"}"></span>
              <span class="port-label">${_esc(panel)}</span>
            </div>
            ${_rj45Svg(color, isUp)}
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
            `<div class="port-kv-row"><span class="port-kv-lbl">Interface Type</span><span class="port-kv-val">${_esc(info.isWan ? (info.wanModeLabel ? `WAN (${info.wanModeLabel})` : "WAN") : (info.interfaceType || info.role || "LAN"))}</span></div>`,
          ];
          if (!info.isWan) {
            const vlanVal = info.vlanLabel || (info.portVlans.length ? info.portVlans.map((v) => v.name).join(", ") : "Terhubung ke Switch LAN");
            kvRows.push(`<div class="port-kv-row"><span class="port-kv-lbl">VLAN</span><span class="port-kv-val">${_esc(vlanVal)}</span></div>`);
          }
          if (info.alias) {
            kvRows.push(`<div class="port-kv-row"><span class="port-kv-lbl">Interface Alias</span><span class="port-kv-val">${_esc(info.alias)}</span></div>`);
          }

          const specPills = [
            `<span class="port-spec-pill">⚡ Kecepatan: ${_esc(speed)} Mbps</span>`,
          ];
          if (a.duplex) {
            specPills.push(`<span class="port-spec-pill">⇄ Duplex: ${_esc(a.duplex)}</span>`);
          }
          if (info.ip && info.ip !== "unknown") {
            specPills.push(`<button type="button" class="port-spec-pill m3-ripple clickable" data-action="copy-text" data-value="${_esc(info.ip)}" data-label="${_esc(`IP Port ${panel}`)}" title="Klik untuk salin IP">🌐 IP: ${_esc(info.ip)} 📋</button>`);
          }
          if (info.isWan && info.gateway) {
            specPills.push(`<span class="port-spec-pill">🧭 GW: ${_esc(info.gateway)}</span>`);
          } else if (!info.isWan && info.cidr) {
            specPills.push(`<span class="port-spec-pill">🗂 Subnet: ${_esc(info.cidr)}</span>`);
          }
          if (a.poe_enabled) {
            specPills.push(`<span class="port-spec-pill">🔌 PoE Aktif</span>`);
          }

          let vlansHtml = "";
          if (!info.isWan && info.portVlans.length > 0) {
            const chips = info.portVlans.map((v) => {
              const meta = _vlanMeta(v.name);
              return `
                <button type="button" class="port-vlan-chip m3-ripple vlan-tone-${meta.tone}" data-action="jump-vlan" data-vlan="${_esc(v.name)}" title="Filter client pada VLAN ${_esc(v.name)}">
                  <span class="vlan-ico">${_vlanSvgIcon(meta.tone)}</span>
                  <span>${_esc(v.name || "VLAN")}</span>
                  ${v.vlan_id ? `<span class="port-vlan-ip">VLAN ${_esc(v.vlan_id)}</span>` : ""}
                  ${v.gateway ? `<span class="port-vlan-ip">• ${_esc(v.gateway)}</span>` : ""}
                  ${v.isolated ? `<span title="Terisolasi">🔒</span>` : ""}
                  ${(v.count !== undefined && v.count !== null) ? `<span class="port-vlan-cnt">${_esc(v.count)}</span>` : ""}
                </button>
              `;
            }).join("");
            vlansHtml = `
              <div class="port-insp-vlans">
                <div class="port-insp-vhead">
                  <span>VLAN pada Port (${info.portVlans.length})</span>
                  <span>Klik VLAN → lihat client</span>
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
                  <button class="pill-btn m3-ripple" data-action="more-info" data-entity="${_esc(selPort.entity_id)}">Detail HA</button>
                  <button class="pill-btn m3-ripple" data-action="close-port">✕</button>
                </div>
              </div>
              <div class="port-kv-box">${kvRows.join("")}</div>
              <div class="port-insp-specs">${specPills.join("")}</div>
              ${vlansHtml}
            </div>
          `;
        }
      }

      return `
        <div class="section-title"><span>Port Fisik RJ45 (${ports.length})</span><span style="font-weight:500;text-transform:none">Klik port untuk detail IP &amp; VLAN</span></div>
        <div class="faceplate-shell">
          <div class="faceplate-bar">
            <span>🔌 EG105G-V3 • Gigabit Chassis</span>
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
      const memClr = gaugeColor(mem, "var(--m3-up)");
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
          ? `${_radialGaugeSvg(mem, memSub || "Memory RAM", memClr)}<div class="mem-bar"><div class="mem-fill" style="width:${memPct}%;background:${memClr}"></div></div>`
          : _radialGaugeSvg(cpu, "CPU Load", gaugeColor(cpu, "var(--m3-primary)"));
        metricsHtml = `
          <div class="res-banner">
            <div class="gauge-card">${gHtml}</div>
            ${uptime ? `
              <div class="uptime-card">
                <div class="gauge-lbl">⏱ Uptime Aktif</div>
                <div class="uptime-val">${_esc(uptime)}</div>
                <div class="uptime-sub">${_esc(upSub)}</div>
              </div>` : ""}
          </div>`;
      }

      return `
        <div class="section-title">
          <span>${cpu !== null || mem !== null ? "Resource & Ringkasan" : "Ringkasan Perangkat"}</span>
          ${uptime ? `<span>Uptime: ${_esc(uptime)}</span>` : ""}
        </div>
        ${metricsHtml}
        <div class="stat-grid">
          <div class="stat-tile m3-ripple" data-action="jump-clients" data-filter="all"><div class="stat-num">${totalClients}</div><div class="stat-lbl">● Total Client</div></div>
          <div class="stat-tile m3-ripple" data-action="jump-clients" data-filter="wired"><div class="stat-num">${wired}</div><div class="stat-lbl" style="color:var(--m3-primary)">● Kabel (LAN)</div></div>
          <div class="stat-tile m3-ripple" data-action="jump-clients" data-filter="wireless"><div class="stat-num">${wireless}</div><div class="stat-lbl" style="color:var(--m3-ok)">● WiFi</div></div>
          <div class="stat-tile m3-ripple" data-action="jump-clients" data-filter="blocked"><div class="stat-num" style="color:${blocked > 0 ? "var(--m3-bad)" : "inherit"}">${blocked}</div><div class="stat-lbl">● Diblokir</div></div>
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
        <span style="font-weight:500;text-transform:none">Klik untuk filter client</span>
      </div>
      <div class="vlan-card-grid">
        ${vlans.map((v) => {
          const meta = _vlanMeta(v.name);
          const ssids = Array.isArray(v.ssids) ? v.ssids : [];
          const anyOn = ssids.some((s) => s.enabled);
          const wifiHtml = ssids.length > 0
            ? `<span>• ${anyOn ? `<span class="vlan-wifi-dot"></span>` : ""}WiFi ${anyOn ? "On" : "Off"}</span>`
            : `<span>• Kabel</span>`;
          return `
            <button class="vlan-card m3-ripple vlan-tone-${_esc(meta.tone)}" data-action="jump-vlan" data-vlan="${_esc(v.name)}">
              <div class="vlan-card-top">
                <span class="vlan-card-name"><span class="vlan-ico">${_vlanSvgIcon(meta.tone)}</span><span>${_esc(v.name)}</span></span>
                <span class="vlan-card-cnt">${Number(v.count || 0)}</span>
              </div>
              <div class="vlan-card-meta">
                <span>VLAN ${_esc(v.vlan_id || "-")}</span>
                ${v.cidr ? `<span>• ${_esc(v.cidr)}</span>` : ""}
                ${wifiHtml}
                ${v.isolated ? `<span class="iso-badge">🔒 Terisolasi</span>` : ""}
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
          <div class="ctrl-ico">${_ctrlIconSvg(iconKind)}</div>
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
      <button class="ssid-row m3-ripple ${on ? "on" : ""}" data-action="toggle-switch" data-entity="${_esc(st.entity_id)}">
        <div class="ctrl-tile-left">
          <div class="ctrl-ico">${_ctrlIconSvg("wifi")}</div>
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
              WAN: ${_esc(String(opt).toUpperCase())}
            </button>`).join("")}</div>`
        : "";
      const tilesHtml = sysControls.length > 0
        ? `<div class="ctrl-grid">${sysControls.map((c) => this._tileHtml(c.st, c.label, c.icon)).join("")}</div>`
        : "";
      const ssidsHtml = data.ssids.length > 0
        ? `<div class="section-title" style="margin-top:14px"><span>Jaringan WiFi (${data.ssids.length})</span></div>
           <div class="ssid-list">${data.ssids.slice(0, 4).map((s) => this._ssidRowHtml(s)).join("")}</div>`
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
            <span style="font-size:12px;font-weight:600">${_esc(label)}: <strong>${cur === 0 ? "Unlimited" : `${cur} kbps`}</strong></span>
            <div class="preset-row">
              ${presets.map(([val, lbl]) => `
                <button class="preset-btn m3-ripple ${cur === val ? "active" : ""}" data-action="set-number" data-entity="${_esc(entity.entity_id)}" data-value="${val}">${lbl}</button>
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
                  Primary: ${_esc(String(opt).toUpperCase())}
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
            <div class="ssid-list">${data.ssids.map((s) => this._ssidRowHtml(s)).join("")}</div>
          </div>` : ""}

        ${fwList.length > 0 ? `
          <div class="ctrl-group fw-group">
            <div class="section-title"><span>🛡 Firewall &amp; Keamanan (${fwList.length})</span></div>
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
      return `
        <div class="net-grid">
          <div class="ctrl-group">
            <div class="section-title"><span>Informasi WAN & Gateway</span></div>
            <div class="kv-row"><span>Model / Mode</span><strong>${_esc((data.gateway && data.gateway.state) || "EG105G-V3")} (${_esc(gwAttr.forward_mode || "router")})</strong></div>
            <div class="kv-row"><span>Active WAN</span><strong>${_esc((data.activeWan && data.activeWan.state) || "-")} (${_esc(wanAttr.protocol || "-")})</strong></div>
            <div class="kv-row"><span>IP Publik / Gateway</span><strong>${_esc(wanAttr.public_ip || "-")} / ${_esc(wanAttr.gateway || "-")}</strong></div>
            <div class="kv-row"><span>DNS</span><strong>${_esc(_fmtDns(wanAttr.dns))}</strong></div>
            ${data.pppoe.map((p) => `<div class="kv-row"><span>${_esc(_cleanLabel(p, p.entity_id.split(".")[1]))}</span><strong>${_esc(p.state)} (drops: ${_esc(p.attributes && p.attributes.drop_count)})</strong></div>`).join("")}
          </div>

          ${Object.keys(byVlan).length > 0 ? `
            <div class="ctrl-group">
              <div class="section-title"><span>Distribusi Client per VLAN</span></div>
              ${Object.entries(byVlan).map(([name, cnt]) => {
                const pct = Math.round((Number(cnt || 0) / totalClients) * 100);
                return `
                  <div class="vlan-row">
                    <div class="vlan-top"><span>${_esc(name)}</span><span>${Number(cnt || 0)} (${pct}%)</span></div>
                    <div class="vlan-bar"><div class="vlan-fill" style="width:${pct}%"></div></div>
                  </div>
                `;
              }).join("")}
            </div>` : ""}

          ${vlansList.length > 0 ? `
            <div class="ctrl-group">
              <div class="section-title"><span>Segmen VLAN & Isolasi (${vlansList.length})</span></div>
              ${vlansList.map((v) => `
                <div class="kv-row">
                  <span>${_vlanMeta(v.name).icon} ${_esc(v.name)} (VLAN ${_esc(v.vlan_id || "-")})</span>
                  <strong>${_esc(v.cidr || v.gateway || "-")} • ${Number(v.count || 0)} client${v.isolated ? " 🔒" : ""}</strong>
                </div>
              `).join("")}
            </div>` : ""}

          ${topoDevs.length > 0 ? `
            <div class="ctrl-group">
              <div class="section-title"><span>Perangkat Reyee Hilir (${topoDevs.length})</span></div>
              ${topoDevs.map((d) => `
                <div class="kv-row">
                  <span>${_esc(d.name || d.model)} (${_esc(d.ip || "-")})</span>
                  <strong style="color:${d.online ? "var(--m3-ok)" : "var(--m3-bad)"}">${d.online ? "Online" : "Offline"}</strong>
                </div>
              `).join("")}
            </div>` : ""}

          ${pfRules.length > 0 ? `
            <div class="ctrl-group">
              <div class="section-title"><span>Port Forwarding (${pfRules.length})</span></div>
              ${pfRules.map((r) => `
                <div class="kv-row">
                  <span>${_esc(r.name)} (${_esc(r.protocol || "TCP")})</span>
                  <strong>WAN:${_esc(r.wan_port)} → ${_esc(r.lan_ip)}:${_esc(r.lan_port)}</strong>
                </div>
              `).join("")}
            </div>` : ""}

          ${cpuMissing && memMissing ? `<div class="hint-pill">ℹ️ CPU/RAM/Uptime belum tersedia via eWeb pada firmware ini. Aktifkan <strong>SNMPv2c fallback</strong> opsional di Configure bila diperlukan.</div>` : ""}

          <div class="ctrl-group" style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap">
            <div>
              <div style="font-size:13px;font-weight:700">Diagnostik API eWeb Router</div>
              <div style="font-size:11px;color:var(--m3-on-surface-variant)">Periksa modul JSON yang aktif & kirim hasilnya ke Notifications HA.</div>
            </div>
            <button class="pill-btn m3-ripple" data-action="deep-probe">🔍 Deep API Probe</button>
          </div>

          ${rebId || data._isPreview ? `
            <div class="ctrl-group danger-zone" style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap">
              <div>
                <div style="font-size:13px;font-weight:700">Pemeliharaan Router</div>
                <div style="font-size:11px;color:var(--m3-on-surface-variant)">Restart EG105G-V3 akan memutus koneksi jaringan sementara (±60 detik).</div>
              </div>
              <button class="pill-btn m3-ripple danger-btn" data-action="reboot" data-entity="${_esc(rebId)}">⏻ Reboot Router</button>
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
        <button class="filter-pill m3-ripple ${this._filter === k ? "active" : ""}" data-action="filter-clients" data-filter="${k}">${lbl}</button>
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
          `<button class="filter-pill m3-ripple ${this._vlanFilter === "all" ? "active" : ""}" data-action="filter-vlan" data-vlan="all">Semua VLAN</button>`,
          ...vlansList.map((v) => `
            <button class="filter-pill m3-ripple ${this._vlanFilter === v.name ? "active" : ""}" data-action="filter-vlan" data-vlan="${_esc(v.name)}">
              ${_vlanMeta(v.name).icon} ${_esc(v.name)} (${Number(v.count || 0)})
            </button>
          `),
        ].join("");
      });
    }

    const sortBtn = this.shadowRoot.getElementById("client-sort-btn");
    const sortText = this._sortBy === "traffic" ? "Urut: Traffic" : "Urut: Nama";
    if (sortBtn && sortBtn.textContent !== sortText) sortBtn.textContent = sortText;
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
      const connIcon = c.connection === "wireless"
        ? "📶"
        : c.connection === "wired"
        ? "🔌"
        : c.connection === "offline"
        ? "⏸"
        : _vlanMeta(c.vlan).icon;
      const metaParts = [c.ip || "-", c.vlan || "-", c.ssid ? `${c.ssid}${c.rssi ? ` (${c.rssi} dBm)` : ""}` : ""].filter(Boolean);
      const isBlocked = Boolean(c.blocked);
      const isExpanded = this._expandedMac === c.mac;
      const rateSum = Number(c.down_kbps || 0) + Number(c.up_kbps || 0);
      const bwPct = rateSum > 0 ? Math.max(5, Math.min(100, Math.round((rateSum / maxRate) * 100))) : 0;

      return `
        <div class="client-row ${isBlocked ? "blocked" : ""}">
          <div class="client-main" data-action="expand-client" data-mac="${_esc(c.mac)}">
            <div class="client-name">${connIcon} ${_esc(c.name || c.mac)}</div>
            <div class="client-meta">${_esc(metaParts.join(" • "))}</div>
            ${bwPct > 0 ? `<div class="bw-mini"><div class="bw-mini-fill" style="width:${bwPct}%"></div></div>` : ""}
            ${isExpanded ? `
              <div class="client-detail">
                <span>MAC: <strong>${_esc(c.mac)}</strong>${c.ssid ? ` • SSID: ${_esc(c.ssid)}` : ""}${c.connection ? ` • ${_esc(c.connection)}` : " • ARP Aktif"}</span>
                <button class="pill-btn m3-ripple" data-action="copy-mac" data-mac="${_esc(c.mac)}">Salin MAC</button>
              </div>
            ` : ""}
          </div>
          <div class="client-right">
            <div class="rate-badge">
              <div>↓ ${_esc(_fmtRate(c.down_kbps))}</div>
              <div>↑ ${_esc(_fmtRate(c.up_kbps))}</div>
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

class RuijieReyeeEG105GCardEditor extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._config = { ...DEFAULT_CONFIG };
    this._hass = null;
  }

  setConfig(config) {
    this._config = { ...DEFAULT_CONFIG, ...(config || {}) };
    this._render();
  }

  set hass(hass) {
    this._hass = hass;
    this._render();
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

  _render() {
    const c = this._config;
    const devs = this._devices();
    this.shadowRoot.innerHTML = `
      <style>
        .ed {
          display: flex;
          flex-direction: column;
          gap: 14px;
          font-family: var(--paper-font-body1_-_font-family, "Plus Jakarta Sans", "Roboto", system-ui, sans-serif);
          padding: 8px 0;
          color: var(--md-sys-color-on-surface, var(--primary-text-color, #e2e6ed));
        }
        .ed-card {
          display: flex;
          flex-direction: column;
          gap: 12px;
          padding: 14px;
          border-radius: 20px;
          background: var(--md-sys-color-surface-container-low, var(--secondary-background-color, rgba(148,163,184,0.08)));
          border: 1px solid var(--md-sys-color-outline-variant, var(--divider-color, rgba(148,163,184,0.2)));
        }
        .row { display: flex; flex-direction: column; gap: 5px; }
        .grid-2 { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
        label {
          font-size: 11.5px;
          font-weight: 700;
          letter-spacing: 0.02em;
          color: var(--md-sys-color-on-surface-variant, var(--secondary-text-color, #94a3b8));
        }
        input[type="text"], input[type="number"], select {
          padding: 10px 12px;
          border-radius: 14px;
          border: 1px solid var(--md-sys-color-outline-variant, var(--divider-color, #cbd5e1));
          background: var(--md-sys-color-surface-container-highest, var(--card-background-color, #fff));
          color: var(--md-sys-color-on-surface, var(--primary-text-color, #1f2937));
          font-family: inherit;
          font-size: 13px;
          font-weight: 600;
          outline: none;
          transition: border-color 0.16s ease;
        }
        input[type="text"]:focus, input[type="number"]:focus, select:focus {
          border-color: var(--md-sys-color-primary, var(--primary-color, #0ea5e9));
        }
        .checks { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }
        .chk {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
          padding: 9px 12px;
          border-radius: 14px;
          border: 1px solid var(--md-sys-color-outline-variant, var(--divider-color, rgba(148,163,184,0.2)));
          background: var(--md-sys-color-surface-container, rgba(148,163,184,0.06));
          font-size: 12.5px;
          font-weight: 600;
          color: var(--md-sys-color-on-surface, var(--primary-text-color, #1f2937));
          cursor: pointer;
        }
        .chk input[type="checkbox"] {
          accent-color: var(--md-sys-color-primary, var(--primary-color, #0ea5e9));
          width: 17px;
          height: 17px;
          cursor: pointer;
        }
      </style>
      <div class="ed">
        <div class="ed-card">
          <div class="row">
            <label for="ed-title">Judul Card (Opsional)</label>
            <input id="ed-title" type="text" value="${_esc(c.title || "")}" placeholder="Otomatis dari model router" />
          </div>
          <div class="row">
            <label for="ed-dev">Perangkat Router</label>
            <select id="ed-dev">
              <option value="">Otomatis (EG105G Pertama)</option>
              ${devs.map((d) => `<option value="${_esc(d.id)}" ${c.device_id === d.id ? "selected" : ""}>${_esc(d.name)}</option>`).join("")}
            </select>
          </div>
          <div class="grid-2">
            <div class="row">
              <label for="ed-layout">Mode Tampilan</label>
              <select id="ed-layout">
                <option value="tabbed" ${c.layout !== "stacked" ? "selected" : ""}>Tabbed (4 Tab Rapi)</option>
                <option value="stacked" ${c.layout === "stacked" ? "selected" : ""}>Stacked (Semua Terbuka)</option>
              </select>
            </div>
            <div class="row">
              <label for="ed-tab">Tab Awal</label>
              <select id="ed-tab">
                <option value="overview" ${c.default_tab === "overview" ? "selected" : ""}>Overview</option>
                <option value="clients" ${c.default_tab === "clients" ? "selected" : ""}>Clients</option>
                <option value="controls" ${c.default_tab === "controls" ? "selected" : ""}>Kontrol</option>
                <option value="network" ${c.default_tab === "network" ? "selected" : ""}>Jaringan</option>
              </select>
            </div>
          </div>
          <div class="grid-2">
            <div class="row">
              <label for="ed-scheme">Skema Warna M3</label>
              <select id="ed-scheme">
                <option value="auto" ${(c.color_scheme || "auto") === "auto" ? "selected" : ""}>Auto (Ikuti Tema HA / M3)</option>
                <option value="tonal_ocean" ${c.color_scheme === "tonal_ocean" ? "selected" : ""}>Tonal Ocean</option>
                <option value="expressive_indigo" ${c.color_scheme === "expressive_indigo" ? "selected" : ""}>Expressive Indigo</option>
                <option value="emerald_sage" ${c.color_scheme === "emerald_sage" ? "selected" : ""}>Emerald Sage</option>
                <option value="vibrant_violet" ${c.color_scheme === "vibrant_violet" ? "selected" : ""}>Vibrant Violet</option>
              </select>
            </div>
            <div class="row">
              <label for="ed-motion">Gaya Animasi M3</label>
              <select id="ed-motion">
                <option value="expressive" ${(c.motion_scheme || "expressive") !== "standard" ? "selected" : ""}>Expressive (Spring Physics)</option>
                <option value="standard" ${c.motion_scheme === "standard" ? "selected" : ""}>Standard (Halus)</option>
              </select>
            </div>
          </div>
          <div class="row">
            <label for="ed-max">Maksimal Client Ditampilkan</label>
            <input id="ed-max" type="number" min="1" max="80" value="${Number(c.max_clients || 12)}" />
          </div>
        </div>
        <div class="ed-card">
          <div class="checks">
            ${[
              ["animations", "Animasi & Glow"],
              ["require_confirm", "Konfirmasi Semua Tombol"],
              ["show_traffic", "Traffic WAN Live"],
              ["show_ports", "Visual 5 Port RJ45"],
              ["show_resources", "CPU, RAM & Uptime"],
              ["show_controls", "Quick Controls"],
              ["show_clients", "Daftar Client & Blokir"],
              ["compact", "Mode Ringkas (Compact)"],
            ].map(([k, lbl]) => `
              <label class="chk">
                <span>${lbl}</span>
                <input type="checkbox" data-key="${k}" ${c[k] !== false ? (k === "compact" ? (c[k] ? "checked" : "") : "checked") : ""} />
              </label>
            `).join("")}
          </div>
        </div>
      </div>
    `;

    const root = this.shadowRoot;
    root.getElementById("ed-title").addEventListener("change", (e) => {
      this._emit({ ...this._config, title: e.target.value });
    });
    root.getElementById("ed-dev").addEventListener("change", (e) => {
      this._emit({ ...this._config, device_id: e.target.value });
    });
    root.getElementById("ed-layout").addEventListener("change", (e) => {
      this._emit({ ...this._config, layout: e.target.value });
    });
    root.getElementById("ed-tab").addEventListener("change", (e) => {
      this._emit({ ...this._config, default_tab: e.target.value });
    });
    root.getElementById("ed-scheme").addEventListener("change", (e) => {
      this._emit({ ...this._config, color_scheme: e.target.value });
    });
    root.getElementById("ed-motion").addEventListener("change", (e) => {
      this._emit({ ...this._config, motion_scheme: e.target.value });
    });
    root.getElementById("ed-max").addEventListener("change", (e) => {
      this._emit({ ...this._config, max_clients: Math.max(1, Number(e.target.value || 12)) });
    });
    root.querySelectorAll("input[type='checkbox']").forEach((el) => {
      el.addEventListener("change", (e) => {
        const key = e.target.dataset.key;
        this._emit({ ...this._config, [key]: Boolean(e.target.checked) });
      });
    });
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
  console.info(`%c RUIJIE-REYEE-EG105G-CARD %c v${CARD_VERSION} `, "color:#00344c;background:#8ecff8;font-weight:700", "color:#8ecff8;background:#111418;font-weight:700");
}
