/**
 * Ruijie Reyee EG105G-V3 Interactive Command Center Card & Visual Editor
 * Zero-dependency vanilla JS Web Component with per-section diffing (zero-glitch)
 * and modern Material 3 / Fluvy-inspired toggle tiles.
 */

const DOMAIN = "ruijie_reyee_eg";
const CARD_TAG = "ruijie-reyee-eg105g-card";
const EDITOR_TAG = "ruijie-reyee-eg105g-card-editor";
const CARD_VERSION = "1.5.4";

const DEFAULT_CONFIG = {
  type: `custom:${CARD_TAG}`,
  title: "",
  device_id: "",
  layout: "tabbed",
  default_tab: "overview",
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
  // Strip HA device-title prefixes such as "EG105G-V3 (https://192.0.2.10) " or "RG-EG105G-V3 (192.168.110.1) "
  raw = raw.replace(/^(?:RG-)?EG[A-Za-z0-9-]*\s*\([^)]*\)\s*/i, "");
  // Strip entity-organization prefixes such as "Traffic: ", "Firewall: ", "WiFi: ", "Network: "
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

function _smoothSparkSvg(values, stroke, fillId) {
  const pts = values.length >= 2 ? values : [0, ...(values.length ? values : [0])];
  const w = 160;
  const h = 38;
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
          <stop offset="0%" stop-color="${stroke}" stop-opacity="0.32" />
          <stop offset="100%" stop-color="${stroke}" stop-opacity="0.01" />
        </linearGradient>
      </defs>
      <path d="${areaPath}" fill="url(#${fillId})" />
      <path d="${linePath}" fill="none" stroke="${stroke}" stroke-width="2.1" stroke-linecap="round" />
      <circle class="spark-dot-halo" cx="${last.x.toFixed(1)}" cy="${last.y.toFixed(1)}" r="5.5" fill="${stroke}" opacity="0.22" />
      <circle cx="${last.x.toFixed(1)}" cy="${last.y.toFixed(1)}" r="2.7" fill="${stroke}" />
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
      <svg class="gauge-svg" viewBox="0 0 52 52" aria-hidden="true">
        <circle cx="26" cy="26" r="${r}" fill="none" stroke="rgba(148,163,184,0.18)" stroke-width="4.5" />
        <circle class="gauge-arc" cx="26" cy="26" r="${r}" fill="none" stroke="${color}" stroke-width="4.5"
          stroke-linecap="round" stroke-dasharray="${circ.toFixed(2)}" stroke-dashoffset="${offset.toFixed(2)}"
          transform="rotate(-90 26 26)" />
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
      <rect x="2" y="2" width="34" height="28" rx="5" fill="rgba(15,23,42,0.72)" stroke="${color}" stroke-width="1.6"/>
      <path d="M9 11 H29 V23 H23 V26 H15 V23 H9 Z" fill="rgba(2,6,23,0.9)" stroke="rgba(148,163,184,0.4)" stroke-width="1"/>
      <path d="M12 12 V17 M15.5 12 V17 M19 12 V17 M22.5 12 V17 M26 12 V17" stroke="${active ? "#fbbf24" : "#64748b"}" stroke-width="1.3" stroke-linecap="round" opacity="${active ? "0.95" : "0.45"}"/>
    </svg>
  `;
}

function _routerSvg(online) {
  return `
    <svg class="router-badge" viewBox="0 0 42 42" aria-hidden="true">
      <defs>
        <linearGradient id="egBadgeGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="${online ? "#0ea5e9" : "#64748b"}"/>
          <stop offset="100%" stop-color="${online ? "#14b8a6" : "#475569"}"/>
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="38" height="38" rx="11" fill="url(#egBadgeGrad)"/>
      <path d="M12 17 A10 10 0 0 1 30 17" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/>
      <path d="M16 20.5 A5.5 5.5 0 0 1 26 20.5" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/>
      <rect x="9" y="24" width="24" height="8" rx="2.8" fill="#fff"/>
      <circle cx="14" cy="28" r="1.3" fill="#0ea5e9"/>
      <circle cx="18.2" cy="28" r="1.3" fill="#0ea5e9"/>
      <circle cx="28" cy="28" r="1.5" fill="${online ? "#10b981" : "#ef4444"}"/>
    </svg>
  `;
}

const CARD_CSS = `
  :host {
    display: block;
    --eg-bg: var(--ha-card-background, var(--card-background-color, #ffffff));
    --eg-text: var(--primary-text-color, #1e293b);
    --eg-muted: var(--secondary-text-color, #64748b);
    --eg-border: var(--divider-color, rgba(148, 163, 184, 0.22));
    --eg-surface: var(--secondary-background-color, rgba(148, 163, 184, 0.08));
    --eg-surface-2: rgba(148, 163, 184, 0.11);
    --eg-accent: var(--primary-color, #0ea5e9);
    --eg-down: #06b6d4;
    --eg-up: #6366f1;
    --eg-ok: #10b981;
    --eg-warn: #f59e0b;
    --eg-bad: #ef4444;
  }

  @keyframes egPulse {
    0%, 100% { opacity: 1; }
    50% { opacity: 0.45; }
  }
  @keyframes egLedBreath {
    0%, 100% { opacity: 1; }
    50% { opacity: 0.58; }
  }
  @keyframes egFlowDash {
    to { stroke-dashoffset: -28; }
  }
  @keyframes egSpin {
    from { transform: rotate(0deg); }
    to { transform: rotate(360deg); }
  }
  @keyframes egTabFade {
    from { opacity: 0; transform: translateY(3px); }
    to { opacity: 1; transform: translateY(0); }
  }
  @keyframes egPhoton {
    0% { transform: translateX(0px); opacity: 0; }
    12% { opacity: 1; }
    88% { opacity: 1; }
    100% { transform: translateX(112px); opacity: 0; }
  }
  @keyframes egPhotonUp {
    0% { transform: translateX(0px); opacity: 0; }
    12% { opacity: 0.95; }
    88% { opacity: 0.95; }
    100% { transform: translateX(-112px); opacity: 0; }
  }
  @keyframes egDotPing {
    0%, 100% { transform: scale(0.95); opacity: 0.28; }
    50% { transform: scale(1.45); opacity: 0.08; }
  }
  @keyframes egAmbientShift {
    0%, 100% { opacity: 0.9; }
    50% { opacity: 1; }
  }
  @keyframes egAura {
    0%, 100% { box-shadow: 0 0 0 0 rgba(16, 185, 129, 0.34); }
    50% { box-shadow: 0 0 0 6px rgba(16, 185, 129, 0); }
  }
  @keyframes egToastIn {
    from { opacity: 0; transform: translateY(-4px) scale(0.98); }
    to { opacity: 1; transform: translateY(0) scale(1); }
  }
  @keyframes egDrawerIn {
    from { opacity: 0; transform: translateY(-4px); }
    to { opacity: 1; transform: translateY(0); }
  }
  @keyframes egFadeIn {
    from { opacity: 0; }
    to { opacity: 1; }
  }
  @keyframes egModalIn {
    from { opacity: 0; transform: translateY(8px) scale(0.97); }
    to { opacity: 1; transform: translateY(0) scale(1); }
  }

  ha-card {
    display: block;
    position: relative;
    overflow: hidden;
    background: var(--eg-bg);
    color: var(--eg-text);
    border-radius: var(--ha-card-border-radius, 18px);
    padding: 16px;
    border: 1px solid var(--eg-border);
    box-shadow: 0 10px 28px -12px rgba(2, 6, 23, 0.32);
    box-sizing: border-box;
    font-variant-numeric: tabular-nums;
    font-family: var(--paper-font-body1_-_font-family, system-ui, -apple-system, sans-serif);
  }
  ha-card::before {
    content: "";
    position: absolute;
    inset: 0 0 auto 0;
    height: 128px;
    background: radial-gradient(circle at 10% 0%, rgba(14,165,233,0.2), transparent 58%),
                radial-gradient(circle at 52% -10%, rgba(99,102,241,0.12), transparent 55%),
                radial-gradient(circle at 90% 0%, rgba(20,184,166,0.16), transparent 55%);
    pointer-events: none;
    animation: egAmbientShift 6s ease-in-out infinite;
  }
  ha-card.is-offline::before {
    background: radial-gradient(circle at 15% 0%, rgba(239,68,68,0.14), transparent 65%);
  }
  .compact { padding: 12px; }
  .hidden { display: none !important; }
  .section { margin-top: 14px; position: relative; }
  .compact .section { margin-top: 10px; }
  .no-anim * { animation: none !important; transition: none !important; }

  @media (prefers-reduced-motion: reduce) {
    * { animation: none !important; transition: none !important; }
  }

  .section-title {
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: var(--eg-muted);
    margin-bottom: 8px;
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  .inline-toast {
    margin-top: 8px;
    padding: 6px 11px;
    border-radius: 10px;
    font-size: 11.5px;
    font-weight: 600;
    background: rgba(14,165,233,0.14);
    border: 1px solid rgba(14,165,233,0.35);
    color: var(--eg-text);
    animation: egToastIn 0.22s cubic-bezier(0.22, 1, 0.36, 1);
  }

  /* Header */
  .hdr {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    flex-wrap: wrap;
  }
  .hdr-left { display: flex; align-items: center; gap: 10px; min-width: 0; }
  .router-badge { width: 40px; height: 40px; flex-shrink: 0; }
  .hdr-title { font-size: 16px; font-weight: 800; letter-spacing: -0.01em; line-height: 1.2; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .hdr-sub { font-size: 11px; color: var(--eg-muted); margin-top: 4px; display: flex; align-items: center; gap: 5px; flex-wrap: wrap; }
  .hdr-chip {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    padding: 2px 7px;
    border-radius: 7px;
    font-size: 10.5px;
    font-weight: 600;
    background: var(--eg-surface);
    border: 1px solid var(--eg-border);
    color: var(--eg-text);
  }
  .hdr-actions { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
  .pill {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 4px 10px;
    border-radius: 999px;
    font-size: 11.5px;
    font-weight: 700;
    background: var(--eg-surface);
    border: 1px solid var(--eg-border);
  }
  .pill.online { color: var(--eg-ok); background: rgba(16,185,129,0.12); border-color: rgba(16,185,129,0.35); animation: egAura 2.8s ease-in-out infinite; }
  .pill.offline { color: var(--eg-bad); background: rgba(239,68,68,0.12); border-color: rgba(239,68,68,0.35); }
  .dot { width: 7px; height: 7px; border-radius: 50%; background: currentColor; }
  .pill.online .dot { animation: egPulse 2.4s ease-in-out infinite; }

  .pill-btn {
    cursor: pointer;
    border: 1px solid var(--eg-border);
    background: var(--eg-surface);
    color: var(--eg-text);
    border-radius: 999px;
    padding: 5px 10px;
    font-size: 11.5px;
    font-weight: 600;
    display: inline-flex;
    align-items: center;
    gap: 4px;
    transition: transform 0.16s cubic-bezier(0.22, 1, 0.36, 1), background-color 0.16s ease, border-color 0.16s ease;
  }
  .pill-btn:hover { background: rgba(14,165,233,0.14); border-color: rgba(14,165,233,0.42); transform: translateY(-1px); }
  .pill-btn:active { transform: scale(0.97); }
  .pill-btn.spinning .spin-ico { display: inline-block; animation: egSpin 0.7s linear infinite; }
  .pill-btn.danger-btn { background: rgba(239,68,68,0.14); border-color: rgba(239,68,68,0.42); color: var(--eg-bad); }
  .pill-btn.danger-btn:hover { background: rgba(239,68,68,0.22); border-color: var(--eg-bad); }

  /* Traffic */
  .flow-bridge {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-bottom: 8px;
    padding: 6px 10px;
    border-radius: 10px;
    background: var(--eg-surface);
    border: 1px solid var(--eg-border);
    font-size: 11px;
    font-weight: 600;
    color: var(--eg-muted);
  }
  .bridge-line { flex: 1; height: 14px; min-width: 40px; }
  .bridge-dash { stroke-dasharray: 5 5; animation: egFlowDash var(--flow-speed, 1.5s) linear infinite; }
  .bridge-photon { animation: egPhoton var(--flow-speed, 1.5s) linear infinite; will-change: transform, opacity; }
  .bridge-photon-up { animation: egPhotonUp var(--flow-up-speed, 2.2s) linear infinite; will-change: transform, opacity; }
  .spark-dot-halo { transform-box: fill-box; transform-origin: center; animation: egDotPing 2s ease-in-out infinite; }

  .traffic-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
  .flow-card {
    background: var(--eg-surface);
    border: 1px solid var(--eg-border);
    border-radius: 13px;
    padding: 10px 12px;
    display: flex;
    flex-direction: column;
    gap: 4px;
    position: relative;
    overflow: hidden;
    transition: border-color 0.2s ease, transform 0.18s ease;
  }
  .flow-card:hover { transform: translateY(-1px); }
  .flow-card.down { background: radial-gradient(circle at 0% 0%, rgba(6,182,212,0.12), transparent 62%), var(--eg-surface); border-color: rgba(6,182,212,0.28); }
  .flow-card.up { background: radial-gradient(circle at 100% 0%, rgba(99,102,241,0.12), transparent 62%), var(--eg-surface); border-color: rgba(99,102,241,0.28); }
  .flow-head { display: flex; align-items: baseline; justify-content: space-between; gap: 6px; }
  .flow-lbl { font-size: 11px; font-weight: 700; color: var(--eg-muted); }
  .flow-peak { font-size: 10px; color: var(--eg-muted); }
  .flow-val { font-size: 20px; font-weight: 800; line-height: 1.1; }
  .flow-unit { font-size: 11px; font-weight: 600; color: var(--eg-muted); margin-left: 3px; }
  .spark { width: 100%; height: 38px; display: block; margin-top: 2px; }

  /* Tabs */
  .tab-bar {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 5px;
    margin-top: 14px;
    padding: 4px;
    border-radius: 13px;
    background: var(--eg-surface);
    border: 1px solid var(--eg-border);
  }
  .tab-btn {
    border: 1px solid transparent;
    background: transparent;
    color: var(--eg-muted);
    padding: 7px 6px;
    border-radius: 10px;
    font-size: 11.5px;
    font-weight: 700;
    cursor: pointer;
    transition: background-color 0.18s ease, color 0.18s ease, border-color 0.18s ease, box-shadow 0.18s ease;
    white-space: nowrap;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .tab-btn-inner { display: inline-flex; align-items: center; justify-content: center; gap: 5px; }
  .tab-ico { width: 14px; height: 14px; flex-shrink: 0; opacity: 0.85; }
  .tab-btn:hover { color: var(--eg-text); }
  .tab-btn.active {
    background: var(--eg-bg);
    color: var(--eg-accent);
    border-color: rgba(14,165,233,0.3);
    box-shadow: 0 3px 10px rgba(15, 23, 42, 0.16);
  }
  .tab-btn.active .tab-ico { opacity: 1; }
  .tab-panel.tab-enter { animation: egTabFade 0.18s ease-out; }

  /* 5-Port Faceplate (Strict Single-Row Metallic Chassis) */
  .faceplate-shell {
    border-radius: 14px;
    overflow: hidden;
    border: 1px solid var(--eg-border);
    background: linear-gradient(180deg, rgba(15,23,42,0.12), rgba(15,23,42,0.22));
    box-shadow: inset 0 1px 0 rgba(255,255,255,0.06);
  }
  .faceplate-bar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 5px 10px;
    font-size: 10.5px;
    font-weight: 700;
    color: var(--eg-muted);
    background: rgba(15,23,42,0.16);
    border-bottom: 1px solid var(--eg-border);
  }
  .faceplate-badge {
    padding: 1px 7px;
    border-radius: 999px;
    font-size: 10px;
    background: rgba(16,185,129,0.14);
    color: var(--eg-ok);
    border: 1px solid rgba(16,185,129,0.3);
  }
  .faceplate {
    display: grid;
    grid-template-columns: repeat(var(--port-count, 5), minmax(0, 1fr));
    gap: 5px;
    padding: 8px 6px;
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
    gap: 3px;
    padding: 6px 2px 7px;
    min-width: 0;
    overflow: hidden;
    border-radius: 10px;
    cursor: pointer;
    border: 1px solid transparent;
    transition: transform 0.18s cubic-bezier(0.22, 1, 0.36, 1), background-color 0.16s ease, border-color 0.16s ease;
  }
  .port-tile.is-up { background: rgba(16,185,129,0.06); border-color: rgba(16,185,129,0.2); }
  .port-tile.is-up::after {
    content: "";
    position: absolute;
    left: 20%;
    right: 20%;
    bottom: 2px;
    height: 2px;
    border-radius: 999px;
    background: currentColor;
    opacity: 0.7;
  }
  .port-tile:hover { background: rgba(14,165,233,0.1); transform: translateY(-2px); }
  .port-tile:active { transform: scale(0.97); }
  .port-tile.selected { background: rgba(14,165,233,0.16); border-color: var(--eg-accent); }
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
    width: 13px;
    height: 13px;
    border-radius: 50%;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    background: rgba(14,165,233,0.18);
    color: #38bdf8;
    border: 1px solid rgba(56,189,248,0.45);
    flex-shrink: 0;
  }
  .port-role { font-size: 9px; color: var(--eg-muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 100%; padding: 0 2px; }
  .port-kv-box {
    display: flex;
    flex-direction: column;
    gap: 4px;
    padding: 8px 10px;
    border-radius: 10px;
    background: var(--eg-surface-2);
    border: 1px solid var(--eg-border);
  }
  .port-kv-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    font-size: 11.5px;
    padding: 2px 0;
    border-bottom: 1px dashed var(--eg-border);
  }
  .port-kv-row:last-child { border-bottom: none; }
  .port-kv-lbl { color: var(--eg-muted); font-weight: 500; }
  .port-kv-val { color: var(--eg-text); font-weight: 700; text-align: right; }
  .port-inspector {
    margin-top: 8px;
    padding: 11px 12px;
    border-radius: 12px;
    background: var(--eg-surface);
    border: 1px solid rgba(14,165,233,0.35);
    display: flex;
    flex-direction: column;
    gap: 8px;
    animation: egDrawerIn 0.2s cubic-bezier(0.22, 1, 0.36, 1);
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
    font-size: 12.5px;
    font-weight: 700;
    flex-wrap: wrap;
  }
  .port-insp-status {
    padding: 1px 7px;
    border-radius: 999px;
    font-size: 9.5px;
    font-weight: 800;
    letter-spacing: 0.04em;
  }
  .port-insp-status.up { background: rgba(16,185,129,0.16); color: var(--eg-ok); border: 1px solid rgba(16,185,129,0.35); }
  .port-insp-status.down { background: rgba(148,163,184,0.16); color: var(--eg-muted); border: 1px solid var(--eg-border); }
  .port-insp-mode {
    padding: 1px 7px;
    border-radius: 999px;
    font-size: 10px;
    font-weight: 700;
    background: rgba(14,165,233,0.14);
    color: var(--eg-accent);
    border: 1px solid rgba(14,165,233,0.3);
  }
  .port-insp-specs {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }
  .port-spec-pill {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    padding: 4px 8px;
    border-radius: 8px;
    background: var(--eg-surface-2);
    border: 1px solid var(--eg-border);
    font-family: inherit;
    font-size: 11px;
    color: var(--eg-text);
    white-space: nowrap;
  }
  .port-spec-pill.clickable {
    cursor: pointer;
    transition: border-color 0.16s ease, background-color 0.16s ease, transform 0.15s ease;
  }
  .port-spec-pill.clickable:hover {
    border-color: var(--eg-accent);
    background: rgba(14,165,233,0.12);
    transform: translateY(-1px);
  }
  .port-insp-vlans {
    border-top: 1px solid var(--eg-border);
    padding-top: 8px;
    display: flex;
    flex-direction: column;
    gap: 6px;
  }
  .port-insp-vhead {
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 10.5px;
    color: var(--eg-muted);
    font-weight: 600;
    gap: 8px;
    flex-wrap: wrap;
  }
  .port-vlan-list {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }
  .port-vlan-chip {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    padding: 4px 8px;
    border-radius: 8px;
    border: 1px solid var(--eg-border);
    background: var(--eg-surface-2);
    color: var(--eg-text);
    font-family: inherit;
    font-size: 10.5px;
    font-weight: 600;
    cursor: pointer;
    transition: transform 0.16s ease, border-color 0.16s ease, box-shadow 0.16s ease;
  }
  .port-vlan-chip:hover {
    border-color: var(--eg-accent);
    transform: translateY(-1px);
    box-shadow: 0 3px 8px rgba(15,23,42,0.12);
  }
  .port-vlan-chip .vlan-ico { width: 17px; height: 17px; border-radius: 5px; }
  .port-vlan-chip .vlan-ico svg { width: 11px; height: 11px; }
  .port-vlan-ip { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 10px; color: var(--eg-muted); }
  .port-vlan-cnt { padding: 0 5px; border-radius: 999px; font-size: 9.5px; font-weight: 800; background: rgba(14,165,233,0.14); color: var(--eg-accent); }

  /* Gauges & Stats */
  .res-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; margin-bottom: 10px; }
  .gauge-card {
    background: var(--eg-surface);
    border: 1px solid var(--eg-border);
    border-radius: 12px;
    padding: 8px 10px;
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
  .gauge-wrap { display: flex; align-items: center; gap: 10px; }
  .gauge-svg { width: 50px; height: 50px; filter: drop-shadow(0 2px 6px rgba(14,165,233,0.22)); }
  .gauge-arc { transition: stroke-dashoffset 0.65s cubic-bezier(0.22, 1, 0.36, 1); }
  .gauge-val { font-size: 15px; font-weight: 800; line-height: 1.1; }
  .gauge-lbl { font-size: 11px; color: var(--eg-muted); font-weight: 600; }

  .stat-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px; }
  .stat-tile {
    background: var(--eg-surface);
    border: 1px solid var(--eg-border);
    border-radius: 12px;
    padding: 9px 6px;
    text-align: center;
    cursor: pointer;
    transition: transform 0.18s cubic-bezier(0.22, 1, 0.36, 1), border-color 0.15s ease, background-color 0.15s ease;
  }
  .stat-tile:hover { border-color: var(--eg-accent); background: rgba(14,165,233,0.08); transform: translateY(-2px); }
  .stat-tile:active { transform: scale(0.98); }
  .stat-num { font-size: 17px; font-weight: 800; line-height: 1.2; }
  .stat-lbl { font-size: 10.5px; color: var(--eg-muted); margin-top: 2px; }

  /* Modern 2x2 Control Tiles & Toggle Switches */
  .ctrl-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 8px;
  }
  .ctrl-tile {
    display: flex;
    flex-direction: column;
    align-items: stretch;
    justify-content: space-between;
    gap: 10px;
    padding: 11px 12px;
    min-width: 0;
    border-radius: 14px;
    border: 1px solid var(--eg-border);
    background: var(--eg-surface);
    color: var(--eg-text);
    cursor: pointer;
    text-align: left;
    transition: transform 0.18s cubic-bezier(0.22, 1, 0.36, 1), border-color 0.16s ease, background-color 0.16s ease;
  }
  .ctrl-tile:hover { border-color: rgba(14,165,233,0.45); transform: translateY(-2px); }
  .ctrl-tile:active { transform: scale(0.98); }
  .ctrl-tile.on {
    background: rgba(16,185,129,0.11);
    border-color: rgba(16,185,129,0.42);
  }
  .ctrl-tile-top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    width: 100%;
  }
  .ctrl-tile-body {
    display: flex;
    flex-direction: column;
    gap: 2px;
    min-width: 0;
    width: 100%;
  }
  .ctrl-tile-left { display: flex; align-items: center; gap: 9px; min-width: 0; flex: 1; }
  .ctrl-ico {
    width: 30px;
    height: 30px;
    border-radius: 10px;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    background: rgba(148,163,184,0.14);
    color: var(--eg-muted);
    transition: background-color 0.16s ease, color 0.16s ease;
  }
  .ctrl-ico svg { width: 17px; height: 17px; }
  .ctrl-tile.on .ctrl-ico, .ssid-row.on .ctrl-ico {
    background: rgba(16,185,129,0.2);
    color: var(--eg-ok);
  }
  .ctrl-txt { min-width: 0; flex: 1; }
  .ctrl-name { font-size: 12.5px; font-weight: 700; line-height: 1.25; }
  .ctrl-tile .ctrl-name { white-space: normal; overflow-wrap: anywhere; }
  .ssid-row .ctrl-name { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .ctrl-state { font-size: 10.5px; color: var(--eg-muted); margin-top: 1px; }
  .ctrl-tile.on .ctrl-state, .ssid-row.on .ctrl-state { color: var(--eg-ok); font-weight: 600; }

  .tg-track {
    width: 34px;
    height: 19px;
    border-radius: 999px;
    background: rgba(148,163,184,0.34);
    padding: 2px;
    box-sizing: border-box;
    flex-shrink: 0;
    display: flex;
    align-items: center;
    transition: background-color 0.2s cubic-bezier(0.4, 0, 0.2, 1);
  }
  .tg-thumb {
    width: 15px;
    height: 15px;
    border-radius: 50%;
    background: #ffffff;
    box-shadow: 0 1px 3px rgba(0,0,0,0.28);
    transform: translateX(0);
    transition: transform 0.2s cubic-bezier(0.4, 0, 0.2, 1);
  }
  .on .tg-track { background: var(--eg-ok); }
  .on .tg-thumb { transform: translateX(15px); }

  /* Dedicated Clean WiFi SSID Rows */
  .ssid-list { display: flex; flex-direction: column; gap: 7px; margin-top: 8px; }
  .ssid-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    padding: 9px 11px;
    border-radius: 13px;
    border: 1px solid var(--eg-border);
    background: var(--eg-surface);
    color: var(--eg-text);
    cursor: pointer;
    text-align: left;
    transition: border-color 0.16s ease, background-color 0.16s ease;
  }
  .ssid-row:hover { border-color: rgba(14,165,233,0.45); }
  .ssid-row.on { background: rgba(16,185,129,0.09); border-color: rgba(16,185,129,0.38); }
  .vlan-pill {
    display: inline-block;
    margin-left: 6px;
    padding: 1px 6px;
    border-radius: 6px;
    font-size: 10px;
    font-weight: 600;
    background: rgba(148,163,184,0.16);
    color: var(--eg-muted);
  }

  .ctrl-group {
    background: var(--eg-surface);
    border: 1px solid var(--eg-border);
    border-radius: 13px;
    padding: 11px 12px;
    margin-bottom: 10px;
  }
  .seg-row { display: flex; gap: 6px; flex-wrap: wrap; }
  .seg-btn {
    flex: 1;
    min-width: 72px;
    padding: 7px 10px;
    border-radius: 10px;
    border: 1px solid var(--eg-border);
    background: var(--eg-bg);
    color: var(--eg-text);
    font-size: 12px;
    font-weight: 700;
    cursor: pointer;
    text-align: center;
  }
  .seg-btn.active { background: rgba(14,165,233,0.16); border-color: var(--eg-accent); color: var(--eg-accent); }

  .limit-row { display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap; margin-top: 10px; }
  .preset-row { display: flex; gap: 5px; flex-wrap: wrap; }
  .preset-btn {
    padding: 4px 8px;
    border-radius: 8px;
    border: 1px solid var(--eg-border);
    background: var(--eg-bg);
    color: var(--eg-text);
    font-size: 11px;
    font-weight: 600;
    cursor: pointer;
  }
  .preset-btn.active { border-color: var(--eg-accent); color: var(--eg-accent); background: rgba(14,165,233,0.14); }

  /* Clients */
  .client-toolbar { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; margin-bottom: 8px; }
  .filter-pills { display: flex; gap: 5px; flex-wrap: wrap; }
  .filter-pill {
    padding: 4px 9px;
    border-radius: 999px;
    border: 1px solid var(--eg-border);
    background: var(--eg-surface);
    color: var(--eg-muted);
    font-size: 11px;
    font-weight: 600;
    cursor: pointer;
  }
  .filter-pill.active { background: rgba(14,165,233,0.16); border-color: var(--eg-accent); color: var(--eg-text); }
  .search-input {
    flex: 1;
    min-width: 140px;
    padding: 6px 10px;
    border-radius: 9px;
    border: 1px solid var(--eg-border);
    background: var(--eg-surface);
    color: var(--eg-text);
    font-size: 12px;
    outline: none;
    box-sizing: border-box;
  }
  .search-input:focus { border-color: var(--eg-accent); }
  .client-list { display: flex; flex-direction: column; gap: 6px; max-height: 380px; overflow-y: auto; }
  .client-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    padding: 8px 10px;
    border-radius: 11px;
    background: var(--eg-surface);
    border: 1px solid var(--eg-border);
  }
  .client-row.blocked { border-color: rgba(239,68,68,0.45); background: rgba(239,68,68,0.08); }
  .client-main { min-width: 0; flex: 1; cursor: pointer; }
  .client-detail { margin-top: 6px; padding-top: 6px; border-top: 1px dashed var(--eg-border); font-size: 11px; color: var(--eg-muted); display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap; animation: egDrawerIn 0.2s cubic-bezier(0.22, 1, 0.36, 1); }

  /* Resource banner & VLAN segment cards */
  .res-banner { display: flex; align-items: stretch; justify-content: space-between; gap: 10px; margin-bottom: 10px; flex-wrap: wrap; }
  .res-banner .gauge-card { flex: 1.15; min-width: 175px; flex-direction: column; align-items: stretch; gap: 7px; }
  .mem-bar { width: 100%; height: 4px; border-radius: 999px; background: rgba(148,163,184,0.18); overflow: hidden; }
  .mem-fill { height: 100%; border-radius: 999px; transition: width 0.6s cubic-bezier(0.22, 1, 0.36, 1); }
  .uptime-card {
    flex: 1;
    min-width: 145px;
    background: linear-gradient(135deg, rgba(14,165,233,0.08), var(--eg-surface));
    border: 1px solid rgba(14,165,233,0.24);
    border-radius: 12px;
    padding: 10px 12px;
    display: flex;
    flex-direction: column;
    justify-content: center;
    gap: 3px;
  }
  .uptime-val { font-size: 16.5px; font-weight: 800; line-height: 1.2; }
  .uptime-sub { font-size: 11px; color: var(--eg-muted); }

  .vlan-card-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }
  .vlan-card {
    background: var(--eg-surface);
    border: 1px solid var(--eg-border);
    border-radius: 13px;
    padding: 10px 11px;
    cursor: pointer;
    text-align: left;
    color: var(--eg-text);
    transition: transform 0.18s cubic-bezier(0.22, 1, 0.36, 1), border-color 0.16s ease, background-color 0.16s ease, box-shadow 0.18s ease;
    display: flex;
    flex-direction: column;
    gap: 6px;
    min-width: 0;
  }
  .vlan-card:hover { border-color: var(--eg-accent); background: rgba(14,165,233,0.08); transform: translateY(-2px); box-shadow: 0 4px 12px rgba(15,23,42,0.12); }
  .vlan-card:active { transform: scale(0.98); }
  .vlan-ico {
    width: 24px;
    height: 24px;
    border-radius: 8px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    background: rgba(148,163,184,0.14);
    color: var(--eg-accent);
  }
  .vlan-ico svg { width: 14px; height: 14px; }
  .vlan-tone-main { border-color: rgba(14,165,233,0.28); background: linear-gradient(135deg, rgba(14,165,233,0.07), var(--eg-surface)); }
  .vlan-tone-main .vlan-ico { background: rgba(14,165,233,0.16); color: #0ea5e9; }
  .vlan-tone-iot { border-color: rgba(16,185,129,0.3); background: linear-gradient(135deg, rgba(16,185,129,0.08), var(--eg-surface)); }
  .vlan-tone-iot .vlan-ico { background: rgba(16,185,129,0.18); color: #10b981; }
  .vlan-tone-cctv { border-color: rgba(99,102,241,0.3); background: linear-gradient(135deg, rgba(99,102,241,0.08), var(--eg-surface)); }
  .vlan-tone-cctv .vlan-ico { background: rgba(99,102,241,0.18); color: #6366f1; }
  .vlan-tone-guest { border-color: rgba(245,158,11,0.3); background: linear-gradient(135deg, rgba(245,158,11,0.08), var(--eg-surface)); }
  .vlan-tone-guest .vlan-ico { background: rgba(245,158,11,0.18); color: #f59e0b; }
  .vlan-wifi-dot { display: inline-block; width: 6px; height: 6px; border-radius: 50%; background: var(--eg-ok); animation: egPulse 2.4s ease-in-out infinite; vertical-align: middle; margin-right: 2px; }
  .vlan-card-top { display: flex; align-items: center; justify-content: space-between; gap: 6px; }
  .vlan-card-name { font-size: 12.5px; font-weight: 700; display: flex; align-items: center; gap: 7px; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .vlan-card-cnt { font-size: 11px; font-weight: 800; padding: 2px 7px; border-radius: 999px; background: rgba(14,165,233,0.14); color: var(--eg-accent); flex-shrink: 0; }
  .vlan-card-meta { font-size: 10.5px; color: var(--eg-muted); display: flex; align-items: center; gap: 5px; flex-wrap: wrap; }
  .iso-badge { padding: 1px 6px; border-radius: 6px; font-size: 9.5px; font-weight: 700; background: rgba(245,158,11,0.14); color: var(--eg-warn); border: 1px solid rgba(245,158,11,0.3); }
  .fw-group { border-color: rgba(245,158,11,0.28); background: linear-gradient(135deg, rgba(245,158,11,0.05), var(--eg-surface)); }
  .client-name { font-size: 12.5px; font-weight: 700; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .client-meta { font-size: 11px; color: var(--eg-muted); margin-top: 2px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .bw-mini { margin-top: 4px; height: 3px; border-radius: 999px; background: rgba(148,163,184,0.18); overflow: hidden; }
  .bw-mini-fill { height: 100%; background: linear-gradient(90deg, var(--eg-down), var(--eg-up)); border-radius: 999px; }
  .client-right { display: flex; align-items: center; gap: 8px; flex-shrink: 0; }
  .rate-badge { font-size: 10.5px; color: var(--eg-muted); text-align: right; line-height: 1.25; }
  .act-btn {
    padding: 5px 10px;
    border-radius: 8px;
    border: 1px solid rgba(239,68,68,0.38);
    font-size: 11px;
    font-weight: 700;
    cursor: pointer;
    background: rgba(239,68,68,0.12);
    color: var(--eg-bad);
  }
  .act-btn.unblock {
    background: rgba(16,185,129,0.14);
    color: var(--eg-ok);
    border-color: rgba(16,185,129,0.38);
  }

  /* Network tab */
  .net-grid { display: flex; flex-direction: column; gap: 10px; }
  .kv-row { display: flex; justify-content: space-between; gap: 8px; font-size: 12px; padding: 4px 0; border-bottom: 1px dashed var(--eg-border); }
  .kv-row:last-child { border-bottom: none; }
  .vlan-row { margin-bottom: 7px; }
  .vlan-top { display: flex; justify-content: space-between; font-size: 11.5px; font-weight: 600; margin-bottom: 3px; }
  .vlan-bar { height: 6px; border-radius: 999px; background: rgba(148,163,184,0.2); overflow: hidden; }
  .vlan-fill { height: 100%; border-radius: 999px; background: linear-gradient(90deg, var(--eg-accent), var(--eg-ok)); }
  .hint-pill { font-size: 11px; color: var(--eg-muted); padding: 8px 10px; border-radius: 10px; border: 1px dashed var(--eg-border); }
  .empty-msg { font-size: 12px; color: var(--eg-muted); padding: 10px; text-align: center; }
  .danger-zone { border-color: rgba(239,68,68,0.34); background: linear-gradient(135deg, rgba(239,68,68,0.06), var(--eg-surface)); }

  /* Confirmation Modal */
  .confirm-backdrop {
    position: fixed;
    inset: 0;
    z-index: 9999;
    background: rgba(2, 6, 23, 0.64);
    backdrop-filter: blur(5px);
    -webkit-backdrop-filter: blur(5px);
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 16px;
    animation: egFadeIn 0.16s ease;
  }
  .confirm-card {
    width: min(380px, 100%);
    background: var(--eg-bg);
    color: var(--eg-text);
    border: 1px solid rgba(14,165,233,0.42);
    border-radius: 18px;
    padding: 18px;
    box-shadow: 0 24px 54px -12px rgba(2,6,23,0.68);
    display: flex;
    flex-direction: column;
    gap: 12px;
    animation: egModalIn 0.2s cubic-bezier(0.22, 1, 0.36, 1);
    font-family: var(--paper-font-body1_-_font-family, system-ui, -apple-system, sans-serif);
    box-sizing: border-box;
  }
  .confirm-card.danger {
    border-color: rgba(239,68,68,0.48);
    background: radial-gradient(circle at 12% 0%, rgba(239,68,68,0.14), transparent 58%), var(--eg-bg);
  }
  .confirm-head { display: flex; align-items: flex-start; gap: 11px; }
  .confirm-ico {
    width: 36px;
    height: 36px;
    border-radius: 11px;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    background: rgba(14,165,233,0.15);
    color: var(--eg-accent);
  }
  .confirm-card.danger .confirm-ico { background: rgba(239,68,68,0.16); color: var(--eg-bad); }
  .confirm-ico svg { width: 18px; height: 18px; }
  .confirm-title { font-size: 14.5px; font-weight: 700; line-height: 1.3; margin-bottom: 3px; }
  .confirm-desc { font-size: 12.5px; color: var(--eg-muted); line-height: 1.45; }
  .confirm-actions { display: flex; justify-content: flex-end; gap: 8px; margin-top: 2px; }
  .confirm-btn {
    cursor: pointer;
    font-family: inherit;
    font-size: 12px;
    font-weight: 700;
    padding: 8px 14px;
    border-radius: 10px;
    border: 1px solid var(--eg-border);
    transition: transform 0.14s ease, background-color 0.14s ease, border-color 0.14s ease;
  }
  .confirm-btn:active { transform: scale(0.97); }
  .confirm-btn.cancel { background: var(--eg-surface); color: var(--eg-text); }
  .confirm-btn.cancel:hover { background: rgba(148,163,184,0.18); }
  .confirm-btn.primary { background: rgba(14,165,233,0.18); border-color: var(--eg-accent); color: var(--eg-accent); }
  .confirm-btn.primary:hover { background: rgba(14,165,233,0.28); }
  .confirm-btn.danger { background: rgba(239,68,68,0.18); border-color: var(--eg-bad); color: var(--eg-bad); }
  .confirm-btn.danger:hover { background: rgba(239,68,68,0.28); }

  @media (max-width: 480px) {
    .traffic-grid, .res-grid { grid-template-columns: 1fr; }
    .stat-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .tab-btn { font-size: 11px; padding: 6px 4px; }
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
            <button class="filter-pill" id="client-sort-btn" data-action="toggle-sort">Urut: Traffic</button>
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
    const online = data.internet ? data.internet.state === "on" : true;
    const classes = [];
    if (this._config.compact) classes.push("compact");
    if (!online) classes.push("is-offline");
    if (this._config.animations === false) classes.push("no-anim");
    const nextClass = classes.join(" ");
    if (card.className !== nextClass) card.className = nextClass;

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
            <button type="button" class="confirm-btn cancel" data-action="cancel-confirm">Batal</button>
            <button type="button" class="confirm-btn ${p.danger ? "danger" : "primary"}" data-action="confirm-action">${_esc(p.confirmLabel || "Ya, Lanjutkan")}</button>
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
          ${_routerSvg(online)}
          <div style="min-width:0">
            <div class="hdr-title">${_esc(title)}</div>
            <div class="hdr-sub">
              <span class="hdr-chip">${_esc(shortFw)}</span>
              ${cleanWan ? `<span class="hdr-chip">${_esc(cleanWan.toUpperCase())}</span>` : ""}
              ${uptimeStr ? `<span class="hdr-chip">⏱ ${_esc(uptimeStr)}</span>` : ""}
              ${pubIp && pubIp !== "unknown" ? `<button class="pill-btn" data-action="copy-ip" data-ip="${_esc(pubIp)}" title="Salin IP Publik">${_esc(pubIp)}</button>` : ""}
            </div>
          </div>
        </div>
        <div class="hdr-actions">
          <span class="pill ${online ? "online" : "offline"}"><span class="dot"></span>${online ? "Online" : "Offline"}</span>
          ${refId || data._isPreview ? `<button class="pill-btn ${this._spinning ? "spinning" : ""}" data-action="press" data-entity="${_esc(refId)}" title="Refresh Sekarang"><span class="spin-ico">↻</span> Refresh</button>` : ""}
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

    const fp = [downVal, upVal, online, activeWan, speedSec, upSpeedSec, this._downHistory.length, this._peakDown, this._peakUp].join("|");
    this._setSectionHtml("sec-traffic", "traffic", fp, () => `
      <div class="flow-bridge" style="--flow-speed:${speedSec};--flow-up-speed:${upSpeedSec}">
        <span>🌐 ${_esc(activeWan.toUpperCase())}</span>
        <svg class="bridge-line" viewBox="0 0 120 14" preserveAspectRatio="none" aria-hidden="true">
          <line x1="2" y1="7" x2="118" y2="7" stroke="${online ? "rgba(14,165,233,0.28)" : "rgba(239,68,68,0.28)"}" stroke-width="2" />
          ${online ? `
            <line class="bridge-dash" x1="2" y1="7" x2="118" y2="7" stroke="#14b8a6" stroke-width="1.8" stroke-linecap="round" />
            <circle class="bridge-photon" cx="4" cy="4.5" r="2.2" fill="#38bdf8" />
            <circle class="bridge-photon-up" cx="116" cy="9.5" r="1.9" fill="#818cf8" />
          ` : ""}
        </svg>
        <span>🛡 EG105G</span>
      </div>
      <div class="traffic-grid">
        <div class="flow-card down">
          <div class="flow-head">
            <span class="flow-lbl">↓ DOWNLOAD</span>
            <span class="flow-peak">Peak ${this._peakDown.toFixed(1)} Mbps</span>
          </div>
          <div class="flow-val" style="color:var(--eg-down)">${downVal !== null ? downVal.toFixed(2) : "--"}<span class="flow-unit">Mbps</span></div>
          ${_smoothSparkSvg(this._downHistory, "#06b6d4", "egDownArea")}
        </div>
        <div class="flow-card up">
          <div class="flow-head">
            <span class="flow-lbl">↑ UPLOAD</span>
            <span class="flow-peak">Peak ${this._peakUp.toFixed(1)} Mbps</span>
          </div>
          <div class="flow-val" style="color:var(--eg-up)">${upVal !== null ? upVal.toFixed(2) : "--"}<span class="flow-unit">Mbps</span></div>
          ${_smoothSparkSvg(this._upHistory, "#6366f1", "egUpArea")}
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
        <button class="tab-btn ${this._activeTab === id ? "active" : ""}" data-action="switch-tab" data-tab="${id}">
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
        const color = !isUp ? "#64748b" : speed >= 1000 ? "#10b981" : "#f59e0b";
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
          <div class="port-tile ${isUp ? "is-up" : ""} ${selected ? "selected" : ""}" style="color:${color}" data-action="inspect-port" data-port-id="${_esc(pid)}" title="${_esc(tip)}">
            <div class="port-top" style="color:var(--eg-text)">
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
            specPills.push(`<button type="button" class="port-spec-pill clickable" data-action="copy-text" data-value="${_esc(info.ip)}" data-label="${_esc(`IP Port ${panel}`)}" title="Klik untuk salin IP">🌐 IP: ${_esc(info.ip)} 📋</button>`);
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
                <button type="button" class="port-vlan-chip vlan-tone-${meta.tone}" data-action="jump-vlan" data-vlan="${_esc(v.name)}" title="Filter client pada VLAN ${_esc(v.name)}">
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
                  <button class="pill-btn" data-action="more-info" data-entity="${_esc(selPort.entity_id)}">Detail HA</button>
                  <button class="pill-btn" data-action="close-port">✕</button>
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
      const gaugeColor = (v, base) => (v === null ? base : v > 80 ? "#ef4444" : v > 60 ? "#f59e0b" : base);
      const memClr = gaugeColor(mem, "#6366f1");
      const memPct = mem !== null ? Math.max(0, Math.min(100, mem)) : 0;
      let metricsHtml = "";
      if (cpu !== null && mem !== null) {
        metricsHtml = `
          <div class="res-grid">
            <div class="gauge-card">${_radialGaugeSvg(cpu, "CPU Load", gaugeColor(cpu, "#0ea5e9"))}</div>
            <div class="gauge-card">${_radialGaugeSvg(mem, memSub || "Memory RAM", memClr)}</div>
          </div>`;
      } else if (mem !== null || cpu !== null) {
        const gHtml = mem !== null
          ? `${_radialGaugeSvg(mem, memSub || "Memory RAM", memClr)}<div class="mem-bar"><div class="mem-fill" style="width:${memPct}%;background:${memClr}"></div></div>`
          : _radialGaugeSvg(cpu, "CPU Load", gaugeColor(cpu, "#0ea5e9"));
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
          <div class="stat-tile" data-action="jump-clients" data-filter="all"><div class="stat-num">${totalClients}</div><div class="stat-lbl">● Total Client</div></div>
          <div class="stat-tile" data-action="jump-clients" data-filter="wired"><div class="stat-num">${wired}</div><div class="stat-lbl" style="color:#0ea5e9">● Kabel (LAN)</div></div>
          <div class="stat-tile" data-action="jump-clients" data-filter="wireless"><div class="stat-num">${wireless}</div><div class="stat-lbl" style="color:#10b981">● WiFi</div></div>
          <div class="stat-tile" data-action="jump-clients" data-filter="blocked"><div class="stat-num" style="color:${blocked > 0 ? "var(--eg-bad)" : "inherit"}">${blocked}</div><div class="stat-lbl">● Diblokir</div></div>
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
            <button class="vlan-card vlan-tone-${_esc(meta.tone)}" data-action="jump-vlan" data-vlan="${_esc(v.name)}">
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
      <button class="ctrl-tile ${on ? "on" : ""}" data-action="toggle-switch" data-entity="${_esc(st.entity_id)}">
        <div class="ctrl-tile-top">
          <div class="ctrl-ico">${_ctrlIconSvg(iconKind)}</div>
          <span class="tg-track"><span class="tg-thumb"></span></span>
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
      <button class="ssid-row ${on ? "on" : ""}" data-action="toggle-switch" data-entity="${_esc(st.entity_id)}">
        <div class="ctrl-tile-left">
          <div class="ctrl-ico">${_ctrlIconSvg("wifi")}</div>
          <div class="ctrl-txt">
            <div class="ctrl-name">${_esc(label)}${vlanTag}</div>
            <div class="ctrl-state">${on ? "Menyala" : "Dimatikan"}</div>
          </div>
        </div>
        <span class="tg-track"><span class="tg-thumb"></span></span>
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
        ? `<div class="seg-row" style="margin-bottom:8px">${wanOptions.map((opt) => `
            <button class="seg-btn ${sel.state === opt ? "active" : ""}" data-action="select-wan" data-entity="${_esc(sel.entity_id)}" data-option="${_esc(opt)}">
              WAN: ${_esc(String(opt).toUpperCase())}
            </button>`).join("")}</div>`
        : "";
      const tilesHtml = sysControls.length > 0
        ? `<div class="ctrl-grid">${sysControls.map((c) => this._tileHtml(c.st, c.label, c.icon)).join("")}</div>`
        : "";
      const ssidsHtml = data.ssids.length > 0
        ? `<div class="section-title" style="margin-top:12px"><span>Jaringan WiFi (${data.ssids.length})</span></div>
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
                <button class="preset-btn ${cur === val ? "active" : ""}" data-action="set-number" data-entity="${_esc(entity.entity_id)}" data-value="${val}">${lbl}</button>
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
                <button class="seg-btn ${sel.state === opt ? "active" : ""}" data-action="select-wan" data-entity="${_esc(sel.entity_id)}" data-option="${_esc(opt)}">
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
                  <strong style="color:${d.online ? "var(--eg-ok)" : "var(--eg-bad)"}">${d.online ? "Online" : "Offline"}</strong>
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
              <div style="font-size:12.5px;font-weight:700">Diagnostik API eWeb Router</div>
              <div style="font-size:11px;color:var(--eg-muted)">Periksa modul JSON yang aktif & kirim hasilnya ke Notifications HA.</div>
            </div>
            <button class="pill-btn" data-action="deep-probe">🔍 Deep API Probe</button>
          </div>

          ${rebId || data._isPreview ? `
            <div class="ctrl-group danger-zone" style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap">
              <div>
                <div style="font-size:12.5px;font-weight:700">Pemeliharaan Router</div>
                <div style="font-size:11px;color:var(--eg-muted)">Restart EG105G-V3 akan memutus koneksi jaringan sementara (±60 detik).</div>
              </div>
              <button class="pill-btn danger-btn" data-action="reboot" data-entity="${_esc(rebId)}">⏻ Reboot Router</button>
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
        <button class="filter-pill ${this._filter === k ? "active" : ""}" data-action="filter-clients" data-filter="${k}">${lbl}</button>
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
          `<button class="filter-pill ${this._vlanFilter === "all" ? "active" : ""}" data-action="filter-vlan" data-vlan="all">Semua VLAN</button>`,
          ...vlansList.map((v) => `
            <button class="filter-pill ${this._vlanFilter === v.name ? "active" : ""}" data-action="filter-vlan" data-vlan="${_esc(v.name)}">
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
                <button class="pill-btn" data-action="copy-mac" data-mac="${_esc(c.mac)}">Salin MAC</button>
              </div>
            ` : ""}
          </div>
          <div class="client-right">
            <div class="rate-badge">
              <div>↓ ${_esc(_fmtRate(c.down_kbps))}</div>
              <div>↑ ${_esc(_fmtRate(c.up_kbps))}</div>
            </div>
            <button
              class="act-btn ${isBlocked ? "unblock" : ""}"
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
        .ed { display: flex; flex-direction: column; gap: 12px; font-family: system-ui, sans-serif; padding: 6px 0; }
        .row { display: flex; flex-direction: column; gap: 4px; }
        .grid-2 { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
        label { font-size: 12px; font-weight: 600; color: var(--primary-text-color, #1f2937); }
        input[type="text"], input[type="number"], select {
          padding: 8px 10px; border-radius: 8px; border: 1px solid var(--divider-color, #cbd5e1);
          background: var(--card-background-color, #fff); color: var(--primary-text-color, #1f2937); font-size: 13px;
        }
        .checks { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }
        .chk { display: flex; align-items: center; gap: 7px; font-size: 13px; cursor: pointer; }
      </style>
      <div class="ed">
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
        <div class="row">
          <label for="ed-max">Maksimal Client Ditampilkan</label>
          <input id="ed-max" type="number" min="1" max="80" value="${Number(c.max_clients || 12)}" />
        </div>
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
              <input type="checkbox" data-key="${k}" ${c[k] !== false ? (k === "compact" ? (c[k] ? "checked" : "") : "checked") : ""} />
              <span>${lbl}</span>
            </label>
          `).join("")}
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
      description: "Network Command Center interaktif & bebas glitch untuk Ruijie Reyee EG105G-V3.",
      preview: true,
    });
  }
  console.info(`%c RUIJIE-REYEE-EG105G-CARD %c v${CARD_VERSION} `, "color:#fff;background:#0ea5e9;font-weight:700", "color:#0ea5e9;background:#0f172a;font-weight:700");
}
