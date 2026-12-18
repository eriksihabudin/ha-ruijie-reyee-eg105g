import assert from "node:assert/strict";
import path from "node:path";
import { pathToFileURL } from "node:url";

class FakeElement {
  constructor(tagName = "div") {
    this.tagName = tagName.toUpperCase();
    this.id = "";
    this._classSet = new Set();
    this.value = "";
    this.checked = false;
    this.textContent = "";
    this.dataset = {};
    this.children = [];
    this.parentElement = null;
    this._listeners = {};
    this._innerHTML = "";
    this._props = {};
    this.style = {
      setProperty: (k, v) => {
        this._props[k] = v;
      },
      getPropertyValue: (k) => this._props[k] || "",
    };
    this.classList = {
      _set: this._classSet,
      add: (...c) => c.forEach((x) => x && this._classSet.add(x)),
      remove: (...c) => c.forEach((x) => this._classSet.delete(x)),
      toggle: (c, force) => {
        if (force === undefined) {
          if (this._classSet.has(c)) this._classSet.delete(c);
          else this._classSet.add(c);
        } else if (force) {
          this._classSet.add(c);
        } else {
          this._classSet.delete(c);
        }
      },
      contains: (c) => this._classSet.has(c),
    };
  }
  get className() {
    return [...this._classSet].join(" ");
  }
  set className(val) {
    this._classSet.clear();
    for (const c of String(val || "").trim().split(/\s+/)) {
      if (c) this._classSet.add(c);
    }
  }
  attachShadow() {
    this.shadowRoot = new FakeShadowRoot(this);
    return this.shadowRoot;
  }
  addEventListener(type, fn) {
    (this._listeners[type] ||= []).push(fn);
  }
  dispatchEvent(ev) {
    for (const fn of this._listeners[ev.type] || []) fn(ev);
    return true;
  }
  set innerHTML(html) {
    this._innerHTML = String(html);
  }
  get innerHTML() {
    return this._innerHTML;
  }
  querySelector(sel) {
    if (sel === ".bridge-wan-lbl") {
      if (!this._wanLblEl) this._wanLblEl = new FakeElement("span");
      return this._wanLblEl;
    }
    if (sel === ".mid-pill-val") {
      if (!this._midPillValEl) this._midPillValEl = new FakeElement("span");
      return this._midPillValEl;
    }
    return null;
  }
  querySelectorAll() {
    return [];
  }
  closest() {
    return null;
  }
}

class FakeShadowRoot extends FakeElement {
  constructor(host) {
    super("shadow-root");
    this.host = host;
    this._byId = new Map();
  }
  set innerHTML(html) {
    this._innerHTML = String(html);
    this._byId.clear();
    const idRe = /id="([^"]+)"/g;
    let m;
    while ((m = idRe.exec(this._innerHTML)) !== null) {
      if (!this._byId.has(m[1])) {
        const child = new FakeElement("div");
        child.id = m[1];
        this._byId.set(m[1], child);
      }
    }
  }
  get innerHTML() {
    return this._innerHTML;
  }
  getElementById(id) {
    return this._byId.get(id) || null;
  }
  querySelectorAll(selector) {
    if (selector === "input[type='checkbox']") {
      return [...this._innerHTML.matchAll(/data-key="([^"]+)"/g)].map((m) => {
        const el = new FakeElement("input");
        el.dataset.key = m[1];
        return el;
      });
    }
    return [];
  }
}

const registry = new Map();
globalThis.HTMLElement = FakeElement;
globalThis.CustomEvent = class CustomEvent {
  constructor(type, init = {}) {
    this.type = type;
    this.detail = init.detail;
  }
};
globalThis.customElements = {
  define(tag, cls) {
    registry.set(tag, cls);
  },
  get(tag) {
    return registry.get(tag);
  },
};
globalThis.document = {
  createElement(tag) {
    const Cls = registry.get(tag);
    return Cls ? new Cls() : new FakeElement(tag);
  },
};
globalThis.window = { customCards: [] };

const cardPath = path.resolve("custom_components/ruijie_reyee_eg/frontend/ruijie-reyee-eg105g-card.js");
await import(pathToFileURL(cardPath).href);
const RuijieReyeeEG105GCard = registry.get("ruijie-reyee-eg105g-card");
const RuijieReyeeEG105GCardEditor = registry.get("ruijie-reyee-eg105g-card-editor");

// 1. Custom elements & customCards registration
assert.ok(RuijieReyeeEG105GCard);
assert.ok(RuijieReyeeEG105GCardEditor);
assert.equal(globalThis.window.customCards.length, 1);
assert.equal(globalThis.window.customCards[0].type, "ruijie-reyee-eg105g-card");

// 2. Stub config & Filled M3 Visual Editor
const stubCfg = RuijieReyeeEG105GCard.getStubConfig({
  devices: {
    dev1: { id: "dev1", identifiers: [["ruijie_reyee_eg", "entry1"]], name: "RG-EG105G-V3" },
  },
});
assert.equal(stubCfg.device_id, "dev1");
assert.equal(stubCfg.layout, "tabbed");
assert.equal(stubCfg.color_theme, "auto");
assert.equal(stubCfg.theme_mode, "auto");
assert.equal(stubCfg.network_style, "fiber");
assert.equal(stubCfg.network_speed_mode, "realtime");

const editor = RuijieReyeeEG105GCard.getConfigElement();
assert.ok(editor instanceof RuijieReyeeEG105GCardEditor);
editor.setConfig(stubCfg);
const edHtml = editor.shadowRoot.innerHTML;
assert.ok(edHtml.includes("Mode Tampilan"));
assert.ok(edHtml.includes("Tema Warna"));
assert.ok(edHtml.includes("Mode Tema"));
assert.ok(edHtml.includes("Gaya Jaringan"));
assert.ok(edHtml.includes("Animasi Trafik"));
assert.ok(edHtml.includes("Visual 5 Port RJ45"));
assert.ok(edHtml.includes("Konfirmasi Semua Tombol"));
assert.ok(edHtml.includes('id="ed-color-theme"'));
assert.ok(edHtml.includes('id="ed-theme-mode"'));
assert.ok(edHtml.includes('id="ed-net-style"'));
assert.ok(edHtml.includes('id="ed-net-speed"'));
assert.ok(edHtml.includes('class="ed-sw-track"'));
assert.ok(edHtml.includes('value="blue"'));
assert.ok(edHtml.includes('value="sage"'));
assert.ok(edHtml.includes('value="monochrome"'));
assert.ok(edHtml.includes('value="ethernet"'));
assert.ok(edHtml.includes('value="spectrum"'));

// 2b. Visual editor focus & keystroke propagation safety
const editorConfigEvents = [];
editor.addEventListener("config-changed", (ev) => editorConfigEvents.push(ev.detail.config));
const titleEl = editor.shadowRoot.getElementById("ed-title");
const maxEl = editor.shadowRoot.getElementById("ed-max");
assert.ok(titleEl && maxEl);
editor.hass = {
  devices: {
    dev1: { id: "dev1", identifiers: [["ruijie_reyee_eg", "entry1"]], name: "RG-EG105G-V3" },
  },
};
assert.equal(editor.shadowRoot.getElementById("ed-title"), titleEl);

editor.shadowRoot.activeElement = titleEl;
titleEl.value = "Router Kantor";
titleEl.dispatchEvent({ type: "input", target: titleEl });
assert.equal(editorConfigEvents.at(-1).title, "Router Kantor");

// Simulated HA feedback loop: setConfig + hass update while input stays focused
editor.setConfig({ ...editorConfigEvents.at(-1), title: "Should Not Clobber Focused" });
editor.hass = {
  devices: {
    dev1: { id: "dev1", identifiers: [["ruijie_reyee_eg", "entry1"]], name: "RG-EG105G-V3" },
    dev2: { id: "dev2", identifiers: [["ruijie_reyee_eg", "entry2"]], name: "RG-EG105G-Backup" },
  },
};
assert.equal(editor.shadowRoot.getElementById("ed-title"), titleEl);
assert.equal(titleEl.value, "Router Kantor");

let stoppedKeyC = 0;
titleEl.dispatchEvent({ type: "keydown", key: "c", stopPropagation: () => { stoppedKeyC += 1; } });
assert.equal(stoppedKeyC, 1);

let stoppedEsc = 0;
titleEl.dispatchEvent({ type: "keydown", key: "Escape", stopPropagation: () => { stoppedEsc += 1; } });
assert.equal(stoppedEsc, 0);

// Editor picker emits network_style, network_speed_mode, color_theme, theme_mode
const netStyleEl = editor.shadowRoot.getElementById("ed-net-style");
netStyleEl.dispatchEvent({ type: "change", target: { value: "spectrum" } });
assert.equal(editorConfigEvents.at(-1).network_style, "spectrum");
const netSpeedEl = editor.shadowRoot.getElementById("ed-net-speed");
netSpeedEl.dispatchEvent({ type: "change", target: { value: "constant" } });
assert.equal(editorConfigEvents.at(-1).network_speed_mode, "constant");
const colorThemeEl = editor.shadowRoot.getElementById("ed-color-theme");
colorThemeEl.dispatchEvent({ type: "change", target: { value: "teal" } });
assert.equal(editorConfigEvents.at(-1).color_theme, "teal");
const themeModeEl = editor.shadowRoot.getElementById("ed-theme-mode");
themeModeEl.dispatchEvent({ type: "change", target: { value: "light" } });
assert.equal(editorConfigEvents.at(-1).theme_mode, "light");

// 2c. Visual editor Hero Header chip picker ("Chip Info Header")
assert.ok(edHtml.includes("Chip Info Header"));
assert.ok(edHtml.includes("Badge Online/Offline Header"));
assert.ok(edHtml.includes("Emblem Ikon Router Header"));
const upChipBtn = editor.shadowRoot.getElementById("hdr-chip-uptime");
const wanChipBtn = editor.shadowRoot.getElementById("hdr-chip-wan_ip");
const modeChipBtn = editor.shadowRoot.getElementById("hdr-chip-mode");
assert.ok(upChipBtn && wanChipBtn && modeChipBtn);
upChipBtn.dispatchEvent({ type: "click" });
assert.deepEqual(editorConfigEvents.at(-1).header_items, ["mode", "firmware", "uptime"]);
wanChipBtn.dispatchEvent({ type: "click" });
assert.deepEqual(editorConfigEvents.at(-1).header_items, ["mode", "firmware", "uptime", "wan_ip"]);
modeChipBtn.dispatchEvent({ type: "click" });
assert.deepEqual(editorConfigEvents.at(-1).header_items, ["firmware", "uptime", "wan_ip"]);

// 3. Auto-discovery, unified Bento, 6 network bridges, 4 tabs, port inspector, XSS, actions
const card = new RuijieReyeeEG105GCard();
card.setConfig({ type: "custom:ruijie-reyee-eg105g-card" });

const serviceCalls = [];
const mockHass = {
  themes: { darkMode: true },
  devices: {
    dev1: { id: "dev1", identifiers: [["ruijie_reyee_eg", "entry1"]], name: "RG-EG105G-V3" },
  },
  entities: {
    "sensor.eg_gateway": { entity_id: "sensor.eg_gateway", platform: "ruijie_reyee_eg", device_id: "dev1" },
    "binary_sensor.eg_internet": { entity_id: "binary_sensor.eg_internet", platform: "ruijie_reyee_eg", device_id: "dev1" },
    "sensor.eg_active_wan": { entity_id: "sensor.eg_active_wan", platform: "ruijie_reyee_eg", device_id: "dev1" },
    "sensor.eg_wan_download": { entity_id: "sensor.eg_wan_download", platform: "ruijie_reyee_eg", device_id: "dev1" },
    "sensor.eg_wan_upload": { entity_id: "sensor.eg_wan_upload", platform: "ruijie_reyee_eg", device_id: "dev1" },
    "sensor.eg_cpu_usage": { entity_id: "sensor.eg_cpu_usage", platform: "ruijie_reyee_eg", device_id: "dev1" },
    "sensor.eg_memory_usage": { entity_id: "sensor.eg_memory_usage", platform: "ruijie_reyee_eg", device_id: "dev1" },
    "sensor.eg_uptime": { entity_id: "sensor.eg_uptime", platform: "ruijie_reyee_eg", device_id: "dev1" },
    "sensor.eg_clients": { entity_id: "sensor.eg_clients", platform: "ruijie_reyee_eg", device_id: "dev1" },
    "sensor.eg_blocked_clients": { entity_id: "sensor.eg_blocked_clients", platform: "ruijie_reyee_eg", device_id: "dev1" },
    "sensor.eg_port_forwards": { entity_id: "sensor.eg_port_forwards", platform: "ruijie_reyee_eg", device_id: "dev1" },
    "sensor.eg_downstream_reyee_devices": { entity_id: "sensor.eg_downstream_reyee_devices", platform: "ruijie_reyee_eg", device_id: "dev1" },
    "sensor.eg_port_1": { entity_id: "sensor.eg_port_1", platform: "ruijie_reyee_eg", device_id: "dev1" },
    "sensor.eg_port_2": { entity_id: "sensor.eg_port_2", platform: "ruijie_reyee_eg", device_id: "dev1" },
    "sensor.eg_port_3": { entity_id: "sensor.eg_port_3", platform: "ruijie_reyee_eg", device_id: "dev1" },
    "sensor.eg_port_4": { entity_id: "sensor.eg_port_4", platform: "ruijie_reyee_eg", device_id: "dev1" },
    "select.eg_primary_wan": { entity_id: "select.eg_primary_wan", platform: "ruijie_reyee_eg", device_id: "dev1" },
    "number.eg_wifi_client_download_limit": { entity_id: "number.eg_wifi_client_download_limit", platform: "ruijie_reyee_eg", device_id: "dev1" },
    "switch.eg_flow_control": { entity_id: "switch.eg_flow_control", platform: "ruijie_reyee_eg", device_id: "dev1" },
    "switch.eg_wifi_myhome": { entity_id: "switch.eg_wifi_myhome", platform: "ruijie_reyee_eg", device_id: "dev1" },
    "switch.eg_firewall_isolate": { entity_id: "switch.eg_firewall_isolate", platform: "ruijie_reyee_eg", device_id: "dev1" },
    "button.eg_reboot_router": { entity_id: "button.eg_reboot_router", platform: "ruijie_reyee_eg", device_id: "dev1" },
  },
  states: {
    "sensor.eg_gateway": { entity_id: "sensor.eg_gateway", state: "RG-EG105G-V3", attributes: { entry_id: "entry1", firmware: "ReyeeOS 2.340", serial_number: "SN1", forward_mode: "ROUTER" } },
    "binary_sensor.eg_internet": { entity_id: "binary_sensor.eg_internet", state: "on", attributes: { active_wan: "wan", public_ip: "203.0.113.10" } },
    "sensor.eg_active_wan": { entity_id: "sensor.eg_active_wan", state: "wan", attributes: { uplinks: ["wan", "wan1"], public_ip: "203.0.113.10", gateway: "203.0.113.1", dns: "192.0.2.53,192.0.2.53" } },
    "sensor.eg_wan_download": { entity_id: "sensor.eg_wan_download", state: "10.00", attributes: { raw_bytes_per_sec: 1250000 } },
    "sensor.eg_wan_upload": { entity_id: "sensor.eg_wan_upload", state: "2.50", attributes: { raw_bytes_per_sec: 312500 } },
    "sensor.eg_cpu_usage": { entity_id: "sensor.eg_cpu_usage", state: "22", attributes: {} },
    "sensor.eg_memory_usage": { entity_id: "sensor.eg_memory_usage", state: "48", attributes: { used_mb: 61.4, total_mb: 128 } },
    "sensor.eg_uptime": { entity_id: "sensor.eg_uptime", state: "7200", attributes: { local_time: "2026/12/15 00:35:00" } },
    "sensor.eg_clients": {
      entity_id: "sensor.eg_clients",
      state: "2",
      attributes: {
        wired: 1,
        wireless: 1,
        by_vlan: { "Main LAN": 1, IoT: 1, CCTV: 0, Guest: 0 },
        vlans: [
          { name: "Main LAN", vlan_id: "10", cidr: "192.168.0.0/24", gateway: "192.168.0.1", count: 1, isolated: false, ssids: [{ name: "MyHome WiFi", enabled: true }] },
          { name: "IoT", vlan_id: "20", cidr: "192.168.20.0/24", gateway: "192.168.20.1", count: 1, isolated: true, ssids: [{ name: "MyHome IoT", enabled: true }] },
          { name: "CCTV", vlan_id: "30", cidr: "192.168.30.0/24", gateway: "192.168.30.1", count: 0, isolated: true, ssids: [] },
          { name: "Guest", vlan_id: "40", cidr: "192.168.40.0/24", gateway: "192.168.40.1", count: 0, isolated: true, ssids: [] },
        ],
        clients: [
          { name: "<script>xss</script> & User Phone", ip: "192.168.110.50", mac: "aa:bb:cc:dd:ee:01", vlan: "Main LAN", connection: "wireless", down_kbps: 1500, up_kbps: 200, blocked: false },
          { name: "Smart Plug", ip: "192.168.20.105", mac: "aa:bb:cc:dd:ee:20", vlan: "IoT", connection: null, down_kbps: 0, up_kbps: 0, blocked: false },
        ],
      },
    },
    "sensor.eg_blocked_clients": {
      entity_id: "sensor.eg_blocked_clients",
      state: "1",
      attributes: { rules: [{ uuid: "u1", name: "Tablet Anak", mac: "aa:bb:cc:dd:ee:09", enabled: true }] },
    },
    "sensor.eg_port_forwards": {
      entity_id: "sensor.eg_port_forwards",
      state: "1",
      attributes: { rules: [{ name: "HA", protocol: "TCP", wan_port: "8123", lan_ip: "192.168.110.10", lan_port: "8123" }] },
    },
    "sensor.eg_downstream_reyee_devices": {
      entity_id: "sensor.eg_downstream_reyee_devices",
      state: "1",
      attributes: {
        total_reyee_devices: 2,
        online_reyee_devices: 2,
        downstream_count: 1,
        device_capacity: 32,
        devices: [
          {
            name: "AP Ruang Tamu",
            sn: "AP001",
            type: "EAP",
            role: "AP",
            model: "RAP2260(G)",
            ip: "192.168.110.2",
            mac: "02:00:00:00:aa:99",
            online: true,
            clients: 25,
            parent_port: "LAN0",
            uplink_port: "WAN",
            wireless_link: false,
            firmware: "ReyeeOS 2.380.0.2318",
            hardware: "1.10",
          },
        ],
      },
    },
    "sensor.eg_port_1": { entity_id: "sensor.eg_port_1", state: "up", attributes: { port_id: "1", panel: "WAN0", role: "WAN", interface_type: "WAN", speed_mbps: 1000, duplex: "full", protocol: "static", wan_ip_mode: "Static IP", wan_mode_code: "S", vlans: [] } },
    "sensor.eg_port_2": { entity_id: "sensor.eg_port_2", state: "up", attributes: { port_id: "2", panel: "LAN1", role: "LAN", interface_type: "Access", vlan_mode: "access", vlan_label: "Default VLAN", alias: "Home Server", speed_mbps: 1000, duplex: "full", ip: "192.168.0.1", cidr: "192.168.0.0/24", vlans: [{ name: "Main LAN", vlan_id: "10", gateway: "192.168.0.1", cidr: "192.168.0.0/24", count: 1, isolated: false }] } },
    "sensor.eg_port_3": { entity_id: "sensor.eg_port_3", state: "up", attributes: { port_id: "3", panel: "LAN2", role: "LAN", interface_type: "Trunk", vlan_mode: "trunk", vlan_label: "Trunk (4 VLAN)", speed_mbps: 1000, duplex: "full", ip: "192.168.0.1", cidr: "192.168.0.0/24", vlans: [{ name: "Main LAN", vlan_id: "10", gateway: "192.168.0.1", cidr: "192.168.0.0/24", count: 1, isolated: false }, { name: "IoT", vlan_id: "20", gateway: "192.168.20.1", cidr: "192.168.20.0/24", count: 1, isolated: true }, { name: "CCTV", vlan_id: "30", gateway: "192.168.30.1", cidr: "192.168.30.0/24", count: 0, isolated: true }, { name: "Guest", vlan_id: "40", gateway: "192.168.40.1", cidr: "192.168.40.0/24", count: 0, isolated: true }] } },
    "sensor.eg_port_4": { entity_id: "sensor.eg_port_4", state: "down", attributes: { port_id: "4", panel: "LAN3/WAN1", role: "LAN", speed_mbps: 0, ip: "192.168.0.1", vlans: [] } },
    "select.eg_primary_wan": { entity_id: "select.eg_primary_wan", state: "wan", attributes: { options: ["wan", "wan1"], active_uplink: "wan" } },
    "number.eg_wifi_client_download_limit": { entity_id: "number.eg_wifi_client_download_limit", state: "0", attributes: { friendly_name: "WiFi Client Download Limit" } },
    "switch.eg_flow_control": { entity_id: "switch.eg_flow_control", state: "on", attributes: { friendly_name: "EG105G-V3 (https://192.168.110.1) Flow Control" } },
    "switch.eg_wifi_myhome": { entity_id: "switch.eg_wifi_myhome", state: "on", attributes: { wlan_id: "1", friendly_name: "EG105G-V3 (https://192.168.110.1) WiFi MyHome WiFi", vlan: "1" } },
    "switch.eg_firewall_isolate": { entity_id: "switch.eg_firewall_isolate", state: "on", attributes: { uuid: "fw1", rule_type: "firewall", rule_name: "Isolate IoT Guest", mac: "" } },
    "button.eg_reboot_router": { entity_id: "button.eg_reboot_router", state: "unknown", attributes: {} },
  },
  callService(domain, service, data) {
    serviceCalls.push({ domain, service, data });
  },
};

card.hass = mockHass;
const sr = card.shadowRoot;
const hdrHtml = sr.getElementById("sec-header").innerHTML;
assert.ok(hdrHtml.includes("RG-EG105G-V3"));
assert.ok(hdrHtml.includes("hero-card"));
assert.ok(hdrHtml.includes("nas-cookie-bg"));
assert.ok(!hdrHtml.includes("Reboot"));
assert.ok(!hdrHtml.includes("203.0.113.10"));
assert.ok(!hdrHtml.includes("WAN •"));
assert.ok(!hdrHtml.includes("2j 0m"));

// Tab bar & Navigation Pill
const tabHtml = sr.getElementById("tab-bar").innerHTML;
assert.ok(tabHtml.includes("m3-nav-pill"));
assert.ok(tabHtml.includes("Ringkasan"));
assert.ok(tabHtml.includes("Client"));
assert.ok(tabHtml.includes("Kontrol"));
assert.ok(tabHtml.includes("Jaringan"));

// Compute Bento with CPU present + Uptime in Resources header
const resHtml = sr.getElementById("sec-resources").innerHTML;
assert.ok(resHtml.includes("bento-compute"));
assert.ok(resHtml.includes("wavy-ring-wrap"));
assert.ok(resHtml.includes("22%"));
assert.ok(resHtml.includes("CPU"));
assert.ok(resHtml.includes("Uptime 2j 0m"));
assert.ok(resHtml.includes("m3-wavy-bar"));
assert.ok(!resHtml.includes("Isolasi VLAN"));
assert.ok(resHtml.includes("bento-metric-info"));
assert.ok(resHtml.includes("Reyee: 2/32"));
assert.ok(!resHtml.includes("Reyee Hilir:"));

// Default fiber bridge, live traffic & clickable WAN meta badge
assert.ok(sr.getElementById("sec-traffic").innerHTML.includes("10.00"));
assert.ok(sr.getElementById("sec-traffic").innerHTML.includes("Peak "));
assert.ok(!sr.getElementById("sec-traffic").innerHTML.includes("Max "));
assert.ok(sr.getElementById("net-bridge-slot").innerHTML.includes("fiber-comet"));
const netMetaEl = sr.getElementById("net-iface-meta");
assert.equal(netMetaEl.textContent, "WAN • 203.0.113.10");
assert.equal(netMetaEl.dataset.action, "copy-ip");
assert.equal(netMetaEl.dataset.ip, "203.0.113.10");

// Ports faceplate + Stat grid
assert.ok(sr.getElementById("sec-ports").innerHTML.includes("WAN0"));
assert.ok(sr.getElementById("sec-ports").innerHTML.includes('class="port-label">LAN3/WAN1<'));
assert.ok(sr.getElementById("sec-ports").innerHTML.includes("--port-count:4"));
assert.ok(sr.getElementById("sec-ports").innerHTML.includes('<div class="port-role">WAN • S</div>'));
assert.ok(sr.getElementById("sec-ports").innerHTML.includes('<div class="port-role">Home Server</div>'));
assert.ok(sr.getElementById("sec-ports").innerHTML.includes('<div class="port-role">Trunk • 4V</div>'));
assert.ok(sr.getElementById("sec-ports").innerHTML.includes('<div class="port-role">LAN</div>'));
assert.ok(!sr.getElementById("sec-ports").innerHTML.includes("port-inspector"));
const devHtml = sr.getElementById("sec-devices").innerHTML;
assert.ok(devHtml.includes("Access Point &amp; Reyee"));
assert.ok(devHtml.includes("LAN0 ↔ WAN"));
assert.ok(devHtml.includes("RAP2260(G)"));
assert.ok(devHtml.includes("25 Client"));
assert.ok(devHtml.includes("ReyeeOS 2.380.0.2318"));
assert.ok(!sr.getElementById("sec-devices").classList.contains("hidden"));
assert.ok(sr.getElementById("sec-stats").innerHTML.includes("stat-tile"));
assert.ok(sr.getElementById("sec-stats").innerHTML.includes("Total Client"));

// CSS M3 Expressive tokens check
assert.ok(sr.innerHTML.includes("--md-sys-color-primary"));
assert.ok(sr.innerHTML.includes("--ha-card-background"));
assert.ok(sr.innerHTML.includes("--md-sys-motion-spring-fast-spatial"));
assert.ok(sr.innerHTML.includes("m3-seg-list"));
assert.ok(sr.innerHTML.includes("container-type: inline-size"));
assert.ok(sr.innerHTML.includes("@container egcard"));

// VLAN Cards
assert.ok(sr.getElementById("sec-vlans").innerHTML.includes("m3-shape-badge"));
assert.ok(sr.getElementById("sec-vlans").innerHTML.includes("IoT"));
assert.ok(sr.getElementById("sec-vlans").innerHTML.includes("CCTV"));
assert.ok(sr.getElementById("sec-vlans").innerHTML.includes("Guest"));
assert.ok(sr.getElementById("sec-vlans").innerHTML.includes("Terisolasi"));

// Controls tab switches use M3 <md-switch> + Segmented List
const ctrlHtml = sr.getElementById("sec-controls-full").innerHTML;
assert.ok(ctrlHtml.includes("Flow Control"));
assert.ok(ctrlHtml.includes("MyHome WiFi"));
assert.ok(!ctrlHtml.includes("https://192.168.110.1"));
assert.ok(ctrlHtml.includes("tg-track"));
assert.ok(ctrlHtml.includes("tg-thumb"));
assert.ok(ctrlHtml.includes("Limit Download WiFi"));
assert.ok(ctrlHtml.includes("Isolate IoT Guest"));
assert.ok(ctrlHtml.includes("Firewall &amp; Keamanan"));

// Network tab uses Segmented List, Wavy Linear bars, and Action Box
const netHtml = sr.getElementById("sec-network").innerHTML;
assert.ok(netHtml.includes("m3-seg-list"));
assert.ok(netHtml.includes("m3-wavy-bar"));
assert.ok(netHtml.includes("AP Ruang Tamu"));
assert.ok(netHtml.includes("Main LAN"));
assert.ok(netHtml.includes("192.0.2.53"));
assert.ok(!netHtml.includes("192.0.2.53, 192.0.2.53"));
assert.ok(netHtml.includes('data-action="reboot"'));
assert.ok(netHtml.includes("Reboot Router"));
assert.ok(netHtml.includes('data-action="deep-probe"'));

const renderedHtmlAll = [
  "sec-header", "sec-traffic", "sec-ports", "sec-devices", "sec-resources",
  "sec-vlans", "sec-stats", "sec-controls-full", "sec-network", "client-list",
].map((id) => sr.getElementById(id).innerHTML).join("\n");
for (const emoji of ["🌐", "🛡", "⚡", "🔌", "🔒", "💡", "📹", "👥", "⏱", "🔍", "📶", "⏸"]) {
  assert.ok(!renderedHtmlAll.includes(emoji), `Unexpected raw emoji left in DOM: ${emoji}`);
}

// Verify per-section fingerprint diffing skips unchanged DOM writes on repeated hass polls
const prevHeaderHtml = sr.getElementById("sec-header").innerHTML;
let headerSetterCalls = 0;
const hdrEl = sr.getElementById("sec-header");
Object.defineProperty(hdrEl, "innerHTML", {
  get: () => prevHeaderHtml,
  set: () => { headerSetterCalls += 1; },
});
card.hass = mockHass;
assert.equal(headerSetterCalls, 0);

// 4. All 6 network_style options + Stutter-Free realtime playbackRate/CSS variables without DOM rebuild
const stylesToTest = [
  ["fiber", "fiber-comet"],
  ["ethernet", "eth-svg"],
  ["spectrum", "sp-bar"],
  ["rail", "mid-pill"],
  ["wavy", "bridge-wave"],
];
for (const [stName, marker] of stylesToTest) {
  card.setConfig({ type: "custom:ruijie-reyee-eg105g-card", network_style: stName, network_speed_mode: "realtime" });
  card.hass = mockHass;
  const bridgeSlot = sr.getElementById("net-bridge-slot");
  assert.equal(bridgeSlot.classList.contains("hidden"), false);
  assert.ok(bridgeSlot.innerHTML.includes(marker), `${stName} should include ${marker}`);
  assert.equal(bridgeSlot.dataset.netStyle, stName);
  assert.equal(bridgeSlot.dataset.speedMode, "realtime");
}

// Speed transition 0 -> 250 Mbit/s updates rates in-place without rebuilding #net-bridge-slot innerHTML
card.setConfig({ type: "custom:ruijie-reyee-eg105g-card", network_style: "fiber", network_speed_mode: "realtime" });
card.hass = {
  ...mockHass,
  states: {
    ...mockHass.states,
    "sensor.eg_wan_download": { entity_id: "sensor.eg_wan_download", state: "0.01", last_updated: "t_idle" },
    "sensor.eg_wan_upload": { entity_id: "sensor.eg_wan_upload", state: "0.00", last_updated: "t_idle" },
  },
};
const bridgeSlot = sr.getElementById("net-bridge-slot");
assert.equal(bridgeSlot.classList.contains("is-idle"), true);
assert.equal(bridgeSlot.dataset.downRate, "0.22");

let bridgeSetterCalls = 0;
const prevBridgeHtml = bridgeSlot.innerHTML;
Object.defineProperty(bridgeSlot, "innerHTML", {
  get: () => prevBridgeHtml,
  set: () => { bridgeSetterCalls += 1; },
  configurable: true,
});
card.hass = {
  ...mockHass,
  states: {
    ...mockHass.states,
    "sensor.eg_wan_download": { entity_id: "sensor.eg_wan_download", state: "250.00", last_updated: "t_fast" },
    "sensor.eg_wan_upload": { entity_id: "sensor.eg_wan_upload", state: "60.00", last_updated: "t_fast" },
  },
};
assert.equal(bridgeSetterCalls, 0);
assert.equal(bridgeSlot.classList.contains("is-idle"), false);
assert.ok(Number(bridgeSlot.dataset.downRate) > 2.5);
assert.ok(Number(bridgeSlot.dataset.upRate) > 1.5);

// Constant & off modes + none style
card.setConfig({ type: "custom:ruijie-reyee-eg105g-card", network_style: "fiber", network_speed_mode: "constant" });
card.hass = mockHass;
assert.equal(bridgeSlot.dataset.downRate, "1.00");

card.setConfig({ type: "custom:ruijie-reyee-eg105g-card", network_style: "fiber", network_speed_mode: "off" });
card.hass = mockHass;
assert.equal(bridgeSlot.classList.contains("bridge-static"), true);
assert.equal(bridgeSlot.dataset.downRate, "0.00");

card.setConfig({ type: "custom:ruijie-reyee-eg105g-card", network_style: "none" });
card.hass = mockHass;
assert.equal(bridgeSlot.classList.contains("hidden"), true);
card.setConfig({ type: "custom:ruijie-reyee-eg105g-card" });
card.hass = mockHass;

// 5. Confirmation dialog gating & toggle/reboot/block/preset actions
card._handleClick({ target: { closest: () => ({ dataset: { action: "toggle-switch", entity: "switch.eg_flow_control" } }) } });
assert.equal(serviceCalls.length, 0);
assert.ok(sr.getElementById("sec-confirm").innerHTML.includes("confirm-card"));
assert.equal(card._isSwitchOn(mockHass.states["switch.eg_flow_control"]), true);

card._handleClick({ target: { closest: () => ({ dataset: { action: "noop" } }) } });
assert.ok(sr.getElementById("sec-confirm").innerHTML.includes("confirm-card"));

card._handleClick({ target: { closest: () => ({ dataset: { action: "cancel-confirm" } }) } });
assert.equal(sr.getElementById("sec-confirm").innerHTML, "");
assert.equal(serviceCalls.length, 0);

card._handleClick({ target: { closest: () => ({ dataset: { action: "toggle-switch", entity: "switch.eg_flow_control" } }) } });
card._handleClick({ target: { closest: () => ({ dataset: { action: "confirm-action" } }) } });
assert.equal(sr.getElementById("sec-confirm").innerHTML, "");
assert.equal(serviceCalls.pop().service, "toggle");
assert.equal(card._isSwitchOn(mockHass.states["switch.eg_flow_control"]), false);

// Initial tab visibility: overview visible, others hidden
assert.equal(sr.getElementById("tab-overview").classList.contains("hidden"), false);
assert.equal(sr.getElementById("tab-clients").classList.contains("hidden"), true);

// Interactive Port Inspector: WAN (Static IP), Access (Default VLAN + Alias), Trunk (4 VLAN) & Bare LAN
card._handleClick({ target: { closest: () => ({ dataset: { action: "inspect-port", portId: "1" } }) } });
const wanInspHtml = sr.getElementById("sec-ports").innerHTML;
assert.ok(wanInspHtml.includes("Kecepatan: 1000 Mb/s"));
assert.ok(wanInspHtml.includes("Static IP"));
assert.ok(wanInspHtml.includes("203.0.113.10"));
assert.ok(!wanInspHtml.includes("port-vlan-chip"));

card._handleClick({ target: { closest: () => ({ dataset: { action: "inspect-port", portId: "2" } }) } });
const accessInspHtml = sr.getElementById("sec-ports").innerHTML;
assert.ok(accessInspHtml.includes("Interface Type"));
assert.ok(accessInspHtml.includes("Access"));
assert.ok(accessInspHtml.includes("Default VLAN"));
assert.ok(accessInspHtml.includes("Interface Alias"));
assert.ok(accessInspHtml.includes("Home Server"));
assert.ok(!accessInspHtml.includes("VLAN 20"));

card._handleClick({ target: { closest: () => ({ dataset: { action: "inspect-port", portId: "3" } }) } });
const lanInspHtml = sr.getElementById("sec-ports").innerHTML;
assert.ok(lanInspHtml.includes("Trunk"));
assert.ok(lanInspHtml.includes("Trunk (4 VLAN)"));
assert.ok(lanInspHtml.includes('data-action="copy-text"'));
assert.ok(lanInspHtml.includes("port-vlan-chip"));
assert.ok(lanInspHtml.includes("VLAN 20"));

card._handleClick({ target: { closest: () => ({ dataset: { action: "inspect-port", portId: "4" } }) } });
const bareInspHtml = sr.getElementById("sec-ports").innerHTML;
assert.ok(bareInspHtml.includes("Terhubung ke Switch LAN"));
assert.ok(!bareInspHtml.includes("port-vlan-chip"));

card._handleClick({ target: { closest: () => ({ dataset: { action: "copy-text", value: "192.168.0.1", label: "IP Port LAN3/WAN1" } }) } });
assert.ok(sr.getElementById("sec-toast").innerHTML.includes("192.168.0.1"));

// Clicking a VLAN chip in Port Inspector jumps to Client tab filtered by that VLAN
card._handleClick({ target: { closest: () => ({ dataset: { action: "jump-vlan", vlan: "IoT" } }) } });
assert.equal(card._vlanFilter, "IoT");
assert.equal(sr.getElementById("tab-clients").classList.contains("hidden"), false);

// Jump-to-clients stat tile switches tab & sets filter
card._handleClick({ target: { closest: () => ({ dataset: { action: "jump-clients", filter: "blocked" } }) } });
assert.equal(sr.getElementById("tab-clients").classList.contains("hidden"), false);
assert.equal(sr.getElementById("tab-overview").classList.contains("hidden"), true);
assert.ok(sr.getElementById("client-list").innerHTML.includes("Tablet Anak"));

// Switch back to all clients & verify XSS escaping
card._handleClick({ target: { closest: () => ({ dataset: { action: "filter-clients", filter: "all" } }) } });
const clientHtml = sr.getElementById("client-list").innerHTML;
assert.ok(clientHtml.includes("&lt;script&gt;xss&lt;/script&gt; &amp; User Phone"));
assert.ok(!clientHtml.includes("<script>xss</script>"));

// Block client requires confirmation
card._handleClick({
  target: { closest: () => ({ dataset: { action: "block-client", mac: "aa:bb:cc:dd:ee:01", name: "User Phone" } }) },
});
assert.equal(serviceCalls.length, 0);
assert.ok(sr.getElementById("sec-confirm").innerHTML.includes("Blokir Akses Internet?"));
card._handleClick({ target: { closest: () => ({ dataset: { action: "confirm-action" } }) } });
assert.equal(serviceCalls.length, 1);
assert.equal(serviceCalls[0].service, "block_client");
assert.equal(serviceCalls[0].data.entry_id, "entry1");

// WiFi rate limit preset requires confirmation
card._handleClick({
  target: { closest: () => ({ dataset: { action: "set-number", entity: "number.eg_wifi_client_download_limit", value: "10000" } }) },
});
assert.equal(serviceCalls.length, 1);
card._handleClick({ target: { closest: () => ({ dataset: { action: "confirm-action" } }) } });
assert.equal(serviceCalls[1].domain, "number");
assert.equal(serviceCalls[1].service, "set_value");
assert.equal(serviceCalls[1].data.value, 10000);

// Reboot button requires confirmation modal
card._handleClick({ target: { closest: () => ({ dataset: { action: "reboot", entity: "button.eg_reboot_router" } }) } });
assert.equal(serviceCalls.length, 2);
assert.ok(sr.getElementById("sec-confirm").innerHTML.includes("confirm-card danger"));
card._handleClick({ target: { closest: () => ({ dataset: { action: "confirm-action" } }) } });
assert.equal(serviceCalls.length, 3);
assert.equal(serviceCalls[2].domain, "button");
assert.equal(serviceCalls[2].data.entity_id, "button.eg_reboot_router");

// Deep API Probe requires confirmation
card._handleClick({ target: { closest: () => ({ dataset: { action: "deep-probe" } }) } });
assert.equal(serviceCalls.length, 3);
card._handleClick({ target: { closest: () => ({ dataset: { action: "confirm-action" } }) } });
assert.equal(serviceCalls.length, 4);
assert.equal(serviceCalls[3].service, "deep_probe");

// Clicking Managed AP expands detail drawer with Copy IP/MAC & Lihat Client WiFi
card._handleClick({ target: { closest: () => ({ dataset: { action: "expand-device", devKey: "AP001" } }) } });
const apOpenHtml = sr.getElementById("sec-devices").innerHTML;
assert.ok(apOpenHtml.includes("02:00:00:00:AA:99"));
assert.ok(apOpenHtml.includes("Salin IP"));
assert.ok(apOpenHtml.includes("Salin MAC"));
assert.ok(apOpenHtml.includes("Lihat Client WiFi"));

// Clicking Lihat Client WiFi jumps to Client tab with wireless filter active
card._handleClick({ target: { closest: () => ({ dataset: { action: "jump-clients", filter: "wireless" } }) } });
assert.equal(card._filter, "wireless");
assert.equal(sr.getElementById("tab-clients").classList.contains("hidden"), false);

// Toggle back to Overview and verify show_devices: false hides sec-devices
card._handleClick({ target: { closest: () => ({ dataset: { action: "switch-tab", tab: "overview" } }) } });
card.setConfig({ type: "custom:ruijie-reyee-eg105g-card", show_devices: false });
assert.equal(sr.getElementById("sec-devices").classList.contains("hidden"), true);
card.setConfig({ type: "custom:ruijie-reyee-eg105g-card" });
card._handleClick({ target: { closest: () => ({ dataset: { action: "filter-clients", filter: "all" } }) } });

// Expand client reveals Copy MAC
card._handleClick({ target: { closest: () => ({ dataset: { action: "expand-client", mac: "aa:bb:cc:dd:ee:20" } }) } });
assert.ok(sr.getElementById("client-list").innerHTML.includes('data-action="copy-mac"'));

// 6. When CPU is unknown, Compute Bento promotes RAM into the wavy circular hero gauge (zero Unknown)
// and computes client load percentage against real EG105G spec capacity (100, so 29 clients = 29% not 58%)
mockHass.states["sensor.eg_cpu_usage"] = { entity_id: "sensor.eg_cpu_usage", state: "unknown", attributes: {} };
mockHass.states["sensor.eg_clients"] = {
  ...mockHass.states["sensor.eg_clients"],
  state: "29",
  attributes: { ...mockHass.states["sensor.eg_clients"].attributes, wired: 2, wireless: 26 },
};
card.hass = { ...mockHass };
const noCpuRes = sr.getElementById("sec-resources").innerHTML;
assert.ok(noCpuRes.includes("wavy-ring-wrap"));
assert.ok(noCpuRes.includes("RAM"));
assert.ok(noCpuRes.includes("61.4 / 128 MB"));
assert.ok(noCpuRes.includes("Beban Client"));
assert.ok(noCpuRes.includes('29<span class="bento-metric-cap">/100</span>'));
assert.ok(noCpuRes.includes("calc(29.0% - 3px)"));
assert.ok(!noCpuRes.includes("calc(58.0% - 3px)"));
assert.ok(noCpuRes.includes("Beban Perangkat"));
assert.ok(noCpuRes.includes("Router + 1 Hilir"));
assert.ok(noCpuRes.includes('2<span class="bento-metric-cap">/32</span>'));
assert.ok(noCpuRes.includes("calc(6.3% - 3px);min-width:14px"));
assert.ok(noCpuRes.includes("Reyee: 2/32"));
assert.ok(!noCpuRes.includes("Port &amp; WiFi"));
assert.ok(!noCpuRes.includes("Isolasi VLAN"));
assert.ok(!noCpuRes.includes("Unknown"));

// 7. Entity role discovery, color_theme presets, theme_mode, and legacy color_scheme aliases
const roleCard = document.createElement("ruijie-reyee-eg105g-card");
roleCard.setConfig({ device_id: "dev2" });
roleCard.hass = {
  themes: { darkMode: false },
  devices: {
    dev2: { id: "dev2", identifiers: [["ruijie_reyee_eg", "entry2"]] },
  },
  entities: {
    "sensor.gw_info": { entity_id: "sensor.gw_info", platform: "ruijie_reyee_eg", device_id: "dev2" },
    "sensor.mem_use": { entity_id: "sensor.mem_use", platform: "ruijie_reyee_eg", device_id: "dev2" },
    "switch.eg_traffic_flow_control": { entity_id: "switch.eg_traffic_flow_control", platform: "ruijie_reyee_eg", device_id: "dev2" },
    "button.eg_router_reboot": { entity_id: "button.eg_router_reboot", platform: "ruijie_reyee_eg", device_id: "dev2" },
  },
  states: {
    "sensor.gw_info": { entity_id: "sensor.gw_info", state: "EG105G-V3", attributes: { entry_id: "entry2", serial_number: "SN2", forward_mode: "ROUTER", firmware: "ReyeeOS 2.360" } },
    "sensor.mem_use": { entity_id: "sensor.mem_use", state: "39.7", attributes: { entity_role: "memory_usage", used_mb: 60.8, total_mb: 152.8 } },
    "switch.eg_traffic_flow_control": { entity_id: "switch.eg_traffic_flow_control", state: "off", attributes: { entity_role: "flow_control", friendly_name: "Traffic: Flow Control" } },
    "button.eg_router_reboot": { entity_id: "button.eg_router_reboot", state: "unknown", attributes: { entity_role: "reboot" } },
  },
  callService() {},
};
assert.ok(roleCard.shadowRoot.getElementById("sec-resources").innerHTML.includes("40%"));
assert.ok(roleCard.shadowRoot.getElementById("sec-controls-full").innerHTML.includes("Flow Control"));
assert.ok(!roleCard.shadowRoot.getElementById("sec-header").innerHTML.includes("Reboot"));
assert.ok(roleCard.shadowRoot.getElementById("sec-network").innerHTML.includes("Reboot Router"));

const roleRoot = roleCard.shadowRoot.getElementById("card-root");
const roleConfirm = roleCard.shadowRoot.getElementById("sec-confirm");
assert.equal(roleRoot.dataset.themeMode, "light");
assert.equal(roleConfirm.dataset.themeMode, "light");
assert.equal(roleRoot.dataset.colorTheme, "auto");

roleCard.hass = { ...roleCard.hass, themes: { darkMode: true } };
assert.equal(roleRoot.dataset.themeMode, "dark");
assert.equal(roleConfirm.dataset.themeMode, "dark");

// Explicit color_theme + theme_mode
roleCard.setConfig({ device_id: "dev2", color_theme: "blue", theme_mode: "dark" });
assert.equal(roleRoot.dataset.colorTheme, "blue");
assert.equal(roleRoot.dataset.explicitMode, "true");
assert.ok(roleRoot.className.includes("mode-explicit"));
assert.ok(roleConfirm.className.includes("theme-blue"));

// Legacy color_scheme aliases still map seamlessly
roleCard.setConfig({ device_id: "dev2", color_scheme: "olive_sage" });
assert.equal(roleRoot.dataset.colorTheme, "sage");
roleCard.setConfig({ device_id: "dev2", color_scheme: "material_light" });
assert.equal(roleRoot.dataset.colorTheme, "auto");
assert.equal(roleRoot.dataset.themeMode, "light");

// Setting require_confirm: false allows direct toggle without modal
const roleCalls = [];
roleCard.hass = { ...roleCard.hass, callService: (d, s, dt) => roleCalls.push({ d, s, dt }) };
roleCard.setConfig({ device_id: "dev2", require_confirm: false });
roleCard._handleClick({ target: { closest: () => ({ dataset: { action: "toggle-switch", entity: "switch.eg_traffic_flow_control" } }) } });
assert.equal(roleCard.shadowRoot.getElementById("sec-confirm").innerHTML, "");
assert.equal(roleCalls.length, 1);
assert.equal(roleCalls[0].s, "toggle");

// 8. CPU source badge renders "CPU • SNMP" when cpu.attributes.source === "snmp"
card.hass = {
  ...mockHass,
  states: {
    ...mockHass.states,
    "sensor.eg_cpu_usage": {
      entity_id: "sensor.eg_cpu_usage",
      state: "27.4",
      attributes: { source: "snmp" },
    },
  },
};
assert.ok(sr.getElementById("sec-resources").innerHTML.includes("CPU • SNMP"));

// 9. Customizable Hero Header items & element toggles
const hdrCard = document.createElement("ruijie-reyee-eg105g-card");
const customHeaderItems = [
  "wan_ip", "lan_ip", "uptime", "clients", "cpu", "memory",
  "traffic", "ports", "devices", "serial", "mac", "hardware",
];
hdrCard.setConfig({ type: "custom:ruijie-reyee-eg105g-card", header_items: customHeaderItems });
hdrCard.hass = {
  ...mockHass,
  states: {
    ...mockHass.states,
    "sensor.eg_gateway": {
      entity_id: "sensor.eg_gateway",
      state: "RG-EG105G-V3",
      attributes: {
        entry_id: "entry1",
        firmware: "ReyeeOS 2.340",
        serial_number: "SN1",
        forward_mode: "ROUTER",
        mac: "00:11:22:33:44:55",
        hardware_version: "1.22",
      },
    },
    "sensor.eg_clients": {
      ...mockHass.states["sensor.eg_clients"],
      state: "2",
    },
    "sensor.eg_cpu_usage": { entity_id: "sensor.eg_cpu_usage", state: "22", attributes: { source: "snmp" } },
  },
};
const customHdr = hdrCard.shadowRoot.getElementById("sec-header").innerHTML;
assert.ok(customHdr.includes("WAN • 203.0.113.10"));
assert.ok(customHdr.includes("LAN • 192.168.0.1"));
assert.ok(customHdr.includes("2j 0m"));
assert.ok(customHdr.includes("2 Client"));
assert.ok(customHdr.includes("CPU 22%"));
assert.ok(customHdr.includes("RAM 48%"));
assert.ok(customHdr.includes("10.0"));
assert.ok(customHdr.includes("2.5 Mb/s"));
assert.ok(customHdr.includes("3/4 Port"));
assert.ok(customHdr.includes("Reyee 2/32"));
assert.ok(customHdr.includes("SN: SN1"));
assert.ok(customHdr.includes("00:11:22:33:44:55"));
assert.ok(customHdr.includes("HW 1.22"));
assert.ok(customHdr.includes('data-action="copy-text"'));
assert.ok(customHdr.includes('data-action="jump-clients"'));

// Empty header_items + hidden status pill + hidden router icon omits those blocks cleanly
hdrCard.setConfig({
  type: "custom:ruijie-reyee-eg105g-card",
  header_items: [],
  show_header_status: false,
  show_header_icon: false,
});
const bareHdr = hdrCard.shadowRoot.getElementById("sec-header").innerHTML;
assert.ok(!bareHdr.includes("hdr-sub"));
assert.ok(!bareHdr.includes("hero-eyebrow"));
assert.ok(!bareHdr.includes("nas-cookie-bg"));
assert.ok(bareHdr.includes("RG-EG105G-V3"));
hdrCard.disconnectedCallback();

// 10. v2.6.0 Modular Mode, Section Ordering (Drag & Drop / Arrows), Click-for-History & Compact Ports
const edModeEl = editor.shadowRoot.getElementById("ed-card-mode");
assert.ok(edModeEl);
edModeEl.dispatchEvent({ type: "change", target: { value: "ports" } });
assert.equal(editorConfigEvents.at(-1).card_mode, "ports");
assert.equal(editor.shadowRoot.getElementById("ed-mod-hint").classList.contains("hidden"), false);
edModeEl.dispatchEvent({ type: "change", target: { value: "full" } });
assert.equal(editor.shadowRoot.getElementById("ed-mod-hint").classList.contains("hidden"), true);

const upPortsBtn = editor.shadowRoot.getElementById("sec-up-ports");
assert.ok(upPortsBtn);
upPortsBtn.dispatchEvent({ type: "click" });
assert.deepEqual(
  editorConfigEvents.at(-1).section_order,
  ["resources", "ports", "traffic", "devices", "vlans", "stats"],
);

// Drag & Drop section reorder: move resources onto stats
const resRow = editor.shadowRoot.getElementById("sec-row-resources");
const statsRow = editor.shadowRoot.getElementById("sec-row-stats");
resRow.dispatchEvent({ type: "dragstart", dataTransfer: { setData() {} } });
statsRow.dispatchEvent({ type: "drop", preventDefault() {} });
assert.deepEqual(
  editorConfigEvents.at(-1).section_order,
  ["ports", "traffic", "devices", "vlans", "stats", "resources"],
);

// Drag & Drop header chip reorder
const hdrWan = editor.shadowRoot.getElementById("hdr-chip-wan_ip");
const hdrMode = editor.shadowRoot.getElementById("hdr-chip-mode");
// In 2c above, editorConfigEvents still has mode excluded after toggle; re-enable mode & firmware first
editor.setConfig({ ...editorConfigEvents.at(-1), header_items: ["mode", "firmware", "wan_ip"] });
hdrWan.dispatchEvent({ type: "dragstart", dataTransfer: { setData() {} } });
hdrMode.dispatchEvent({ type: "drop", preventDefault() {} });
assert.deepEqual(editorConfigEvents.at(-1).header_items, ["wan_ip", "mode", "firmware"]);

// Modular card tests + Click more-info + Compact RJ45 assertions
const modHass = {
  ...mockHass,
  states: {
    ...mockHass.states,
    "sensor.eg_cpu_usage": { entity_id: "sensor.eg_cpu_usage", state: "22", attributes: { source: "snmp" } },
  },
};
const modCard = document.createElement("ruijie-reyee-eg105g-card");
modCard.setConfig({
  type: "custom:ruijie-reyee-eg105g-card",
  section_order: ["ports", "traffic", "resources", "devices", "vlans", "stats"],
  show_header: false,
  show_vlans: false,
  show_stats: false,
});
modCard.hass = modHass;
const modSr = modCard.shadowRoot;
assert.equal(modSr.getElementById("sec-header").classList.contains("hidden"), true);
assert.equal(modSr.getElementById("sec-vlans").classList.contains("hidden"), true);
assert.equal(modSr.getElementById("sec-stats").classList.contains("hidden"), true);
assert.equal(modSr.getElementById("sec-ports").style.getPropertyValue("order"), "0");
assert.equal(modSr.getElementById("sec-traffic-wrap").style.getPropertyValue("order"), "1");
assert.equal(modSr.getElementById("sec-resources").style.getPropertyValue("order"), "2");

// Compact Port Fisik RJ45 row assertions (single-row header badge + 28px icon CSS, no Chassis Switch sub-bar)
const modPortHtml = modSr.getElementById("sec-ports").innerHTML;
assert.ok(modPortHtml.includes("3/4 Aktif"));
assert.ok(!modPortHtml.includes("Chassis Switch"));
assert.ok(modSr.innerHTML.includes(".port-tile .m3-shape-badge { width: 28px; height: 28px; }"));

// Metric click -> hass-more-info entity check on CPU, Memory, Clients, Uptime, Download, Upload
const resHtmlMod = modSr.getElementById("sec-resources").innerHTML;
assert.ok(resHtmlMod.includes('data-action="more-info" data-entity="sensor.eg_cpu_usage"'));
assert.ok(resHtmlMod.includes('data-action="more-info" data-entity="sensor.eg_memory_usage"'));
assert.ok(resHtmlMod.includes('data-action="more-info" data-entity="sensor.eg_clients"'));
assert.ok(resHtmlMod.includes('data-action="more-info" data-entity="sensor.eg_uptime"'));
const trafHtmlMod = modSr.getElementById("sec-traffic").innerHTML;
assert.ok(trafHtmlMod.includes('data-action="more-info" data-entity="sensor.eg_wan_download"'));
assert.ok(trafHtmlMod.includes('data-action="more-info" data-entity="sensor.eg_wan_upload"'));

let lastMoreInfo = null;
modCard.addEventListener("hass-more-info", (ev) => {
  lastMoreInfo = ev.detail.entityId;
});
modCard._handleClick({ target: { closest: () => ({ dataset: { action: "more-info", entity: "sensor.eg_wan_download" } }) } });
assert.equal(lastMoreInfo, "sensor.eg_wan_download");

// Modular standalone traffic card isolates only traffic and adapts grid size
modCard.setConfig({ type: "custom:ruijie-reyee-eg105g-card", card_mode: "traffic" });
modCard.hass = modHass;
assert.equal(modSr.getElementById("card-root").classList.contains("is-modular"), true);
assert.equal(modSr.getElementById("sec-header").classList.contains("hidden"), true);
assert.equal(modSr.getElementById("tab-bar").classList.contains("hidden"), true);
assert.equal(modSr.getElementById("sec-traffic-wrap").classList.contains("hidden"), false);
assert.equal(modSr.getElementById("sec-ports").classList.contains("hidden"), true);
assert.equal(modSr.getElementById("sec-resources").classList.contains("hidden"), true);
assert.equal(modCard.getCardSize(), 4);
assert.deepEqual(modCard.getGridOptions(), { columns: 6, min_columns: 4, rows: 4, min_rows: 3 });

// Modular stats card uses more-info on tiles & modular header uses more-info on clients chip
modCard.setConfig({ type: "custom:ruijie-reyee-eg105g-card", card_mode: "stats" });
modCard.hass = modHass;
assert.equal(modSr.getElementById("sec-stats").classList.contains("hidden"), false);
assert.ok(modSr.getElementById("sec-stats").innerHTML.includes('data-action="more-info" data-entity="sensor.eg_clients"'));
assert.equal(modCard.getCardSize(), 2);

modCard.setConfig({
  type: "custom:ruijie-reyee-eg105g-card",
  card_mode: "header",
  header_items: ["clients", "cpu"],
});
modCard.hass = modHass;
const modHdrHtml = modSr.getElementById("sec-header").innerHTML;
assert.equal(modSr.getElementById("sec-header").classList.contains("hidden"), false);
assert.ok(modHdrHtml.includes('data-action="more-info" data-entity="sensor.eg_clients"'));
assert.ok(modHdrHtml.includes('data-action="more-info" data-entity="sensor.eg_cpu_usage"'));
assert.ok(modHdrHtml.includes('data-action="more-info" data-entity="binary_sensor.eg_internet"'));

// 11. v2.6.1 Editor scroll-jump & differential setConfig regression checks
assert.ok(edHtml.includes("overflow-anchor: none"));
assert.ok(edHtml.includes("position: relative; overflow: hidden;"));
assert.ok(edHtml.includes("inset: 0; width: 100%; height: 100%; margin: 0; opacity: 0;"));
assert.ok(modSr.innerHTML.includes("overflow-anchor: none"));

const scrollEditor = RuijieReyeeEG105GCard.getConfigElement();
const scrollHost = { scrollHeight: 1600, clientHeight: 600, scrollTop: 320, parentElement: null };
scrollEditor.getRootNode = () => ({ host: scrollHost });
scrollEditor.setConfig({ ...stubCfg, header_items: ["mode", "firmware"] });
scrollEditor.addEventListener("config-changed", () => {
  scrollHost.scrollTop = 1000;
});
scrollEditor.shadowRoot.getElementById("hdr-chip-uptime").dispatchEvent({ type: "click" });
assert.equal(scrollHost.scrollTop, 320);

scrollEditor.setConfig({
  ...stubCfg,
  section_order: ["resources", "traffic", "ports", "devices", "vlans", "stats"],
});
const upTrafficBtn = scrollEditor.shadowRoot.getElementById("sec-up-traffic");
const dnTrafficBtn = scrollEditor.shadowRoot.getElementById("sec-down-traffic");
scrollEditor.shadowRoot.activeElement = upTrafficBtn;
let focusedTrafficOpts = null;
dnTrafficBtn.focus = (opts) => {
  focusedTrafficOpts = opts;
};
upTrafficBtn.dispatchEvent({ type: "click" });
assert.equal(upTrafficBtn.disabled, true);
assert.deepEqual(focusedTrafficOpts, { preventScroll: true });
scrollEditor.disconnectedCallback();

const diffCard = document.createElement("ruijie-reyee-eg105g-card");
diffCard.setConfig({ type: "custom:ruijie-reyee-eg105g-card", device_id: "dev1", show_clients: true });
diffCard.hass = modHass;
const diffSr = diffCard.shadowRoot;
const diffPortsEl = diffSr.getElementById("sec-ports");
const origDiffPortsHtml = diffPortsEl.innerHTML;
let diffPortWrites = 0;
Object.defineProperty(diffPortsEl, "innerHTML", {
  get: () => origDiffPortsHtml,
  set: () => {
    diffPortWrites += 1;
  },
});
diffCard.setConfig({
  type: "custom:ruijie-reyee-eg105g-card",
  device_id: "dev1",
  header_items: ["mode", "uptime"],
  show_clients: false,
});
assert.equal(diffPortWrites, 0);
assert.ok(diffSr.getElementById("sec-header").innerHTML.includes("2j 0m"));
assert.ok(diffSr.getElementById("client-list").innerHTML.includes("disembunyikan"));
diffCard.setConfig({
  type: "custom:ruijie-reyee-eg105g-card",
  device_id: "dev1",
  header_items: ["mode", "uptime"],
  show_clients: true,
});
assert.ok(diffSr.getElementById("client-list").innerHTML.includes("Smart Plug"));
diffCard.disconnectedCallback();

// 12. v2.7.0 Individual Resource Chips & Section Title Badges customization
const chipEditor = RuijieReyeeEG105GCard.getConfigElement();
const chipEvents = [];
chipEditor.addEventListener("config-changed", (ev) => chipEvents.push(ev.detail.config));
chipEditor.setConfig({ type: "custom:ruijie-reyee-eg105g-card" });

assert.ok(chipEditor.shadowRoot.innerHTML.includes("Chip Info Sumber Daya"));
assert.ok(chipEditor.shadowRoot.innerHTML.includes("Badge Judul Bagian"));

chipEditor.shadowRoot.getElementById("res-chip-wifi").dispatchEvent({ type: "click" });
assert.deepEqual(chipEvents.at(-1).resource_chips, ["wan", "reyee"]);

chipEditor.shadowRoot.getElementById("res-chip-wan_ip").dispatchEvent({ type: "click" });
assert.deepEqual(chipEvents.at(-1).resource_chips, ["wan", "reyee", "wan_ip"]);

const resChipWanIp = chipEditor.shadowRoot.getElementById("res-chip-wan_ip");
const resChipWan = chipEditor.shadowRoot.getElementById("res-chip-wan");
resChipWanIp.dispatchEvent({ type: "dragstart", dataTransfer: { setData() {} } });
resChipWan.dispatchEvent({ type: "drop", preventDefault() {} });
assert.deepEqual(chipEvents.at(-1).resource_chips, ["wan_ip", "wan", "reyee"]);

chipEditor.shadowRoot.getElementById("sec-badge-traffic_wan").dispatchEvent({ type: "click" });
assert.equal(chipEvents.at(-1).section_badges.includes("traffic_wan"), false);
chipEditor.shadowRoot.getElementById("sec-badge-devices_count").dispatchEvent({ type: "click" });
assert.equal(chipEvents.at(-1).section_badges.includes("devices_count"), false);
chipEditor.disconnectedCallback();

const chipCard = document.createElement("ruijie-reyee-eg105g-card");
chipCard.setConfig({
  type: "custom:ruijie-reyee-eg105g-card",
  resource_chips: ["wan_ip", "lan_ip", "uptime", "ports", "clients", "vlans", "reyee"],
  section_badges: ["uptime", "ports_active", "vlans_count"],
});
chipCard.hass = modHass;
const chipSr = chipCard.shadowRoot;
const resCustomHtml = chipSr.getElementById("sec-resources").innerHTML;
assert.ok(resCustomHtml.includes("IP: 203.0.113.10"));
assert.ok(resCustomHtml.includes("LAN: 192.168.0.1"));
assert.ok(resCustomHtml.includes("Uptime: 2j 0m"));
assert.ok(resCustomHtml.includes("Port: 3/4"));
assert.ok(resCustomHtml.includes("Client: 2"));
assert.ok(resCustomHtml.includes("VLAN: 4"));
assert.ok(resCustomHtml.includes("Reyee: 2/32"));
assert.ok(!resCustomHtml.includes("WiFi:"));
assert.ok(resCustomHtml.indexOf("IP: 203.0.113.10") < resCustomHtml.indexOf("Reyee: 2/32"));
assert.ok(resCustomHtml.includes("Uptime 2j 0m"));
assert.equal(chipSr.getElementById("net-iface-meta").classList.contains("hidden"), true);
assert.ok(chipSr.getElementById("sec-ports").innerHTML.includes("3/4 Aktif"));
assert.ok(!chipSr.getElementById("sec-ports").innerHTML.includes("Ketuk port"));
assert.ok(!chipSr.getElementById("sec-devices").innerHTML.includes("2/32 Perangkat"));
assert.ok(chipSr.getElementById("sec-vlans").innerHTML.includes("4 Segmen"));

// Clearing resource_chips & section_badges hides them cleanly and restores via differential setConfig
chipCard.setConfig({
  type: "custom:ruijie-reyee-eg105g-card",
  resource_chips: [],
  section_badges: [],
});
assert.ok(!chipSr.getElementById("sec-resources").innerHTML.includes("hw-chips"));
assert.ok(!chipSr.getElementById("sec-resources").innerHTML.includes("Uptime 2j 0m"));
assert.ok(!chipSr.getElementById("sec-ports").innerHTML.includes("faceplate-badge"));
assert.ok(!chipSr.getElementById("sec-vlans").innerHTML.includes("4 Segmen"));

chipCard.setConfig({
  type: "custom:ruijie-reyee-eg105g-card",
  resource_chips: ["wan", "reyee"],
  section_badges: ["traffic_wan", "devices_count"],
});
assert.ok(chipSr.getElementById("sec-resources").innerHTML.includes("hw-chips"));
assert.equal(chipSr.getElementById("net-iface-meta").classList.contains("hidden"), false);
assert.ok(chipSr.getElementById("sec-devices").innerHTML.includes("2/32 Perangkat"));
chipCard.disconnectedCallback();

// 13. v2.7.1 Speed unit default ("Mb/s"), editor selector (#ed-speed-unit), MB/s, Mbit/s, Auto & preview peak reset
const unitEditor = RuijieReyeeEG105GCard.getConfigElement();
const unitEvents = [];
unitEditor.addEventListener("config-changed", (ev) => unitEvents.push(ev.detail.config));
unitEditor.setConfig({ type: "custom:ruijie-reyee-eg105g-card" });
const unitSelEl = unitEditor.shadowRoot.getElementById("ed-speed-unit");
assert.ok(unitSelEl);
unitSelEl.dispatchEvent({ type: "change", target: { value: "MBps" } });
assert.equal(unitEvents.at(-1).speed_unit, "MBps");
unitEditor.disconnectedCallback();

const speedCard = document.createElement("ruijie-reyee-eg105g-card");
speedCard.setConfig({
  type: "custom:ruijie-reyee-eg105g-card",
  network_style: "rail",
  header_items: ["traffic"],
});
// First render in preview mode (sets _hadPreviewTraffic & dummy 84.6 peak)
speedCard.hass = null;
assert.ok(speedCard.shadowRoot.getElementById("sec-traffic").innerHTML.includes("84.62"));
assert.ok(speedCard.shadowRoot.getElementById("sec-traffic").innerHTML.includes("Mb/s"));

// Transition to real hass resets preview peaks cleanly and renders default Mb/s across Traffic, Header & Rail pill
speedCard.hass = modHass;
const spSr = speedCard.shadowRoot;
const spTrafDefault = spSr.getElementById("sec-traffic").innerHTML;
assert.ok(spTrafDefault.includes("10.00"));
assert.ok(spTrafDefault.includes("2.50"));
assert.ok(spTrafDefault.includes("Mb/s"));
assert.ok(spTrafDefault.includes("Peak 10.0"));
assert.ok(!spTrafDefault.includes("Peak 84.6"));
assert.ok(spSr.getElementById("sec-header").innerHTML.includes("2.5 Mb/s"));
assert.ok(spSr.getElementById("net-bridge-slot").querySelector(".mid-pill-val").textContent.includes("Mb/s"));

// Switch to MBps (10.00 Mbit/s -> 1.25 MB/s, 2.50 -> 0.31 MB/s)
speedCard.setConfig({
  type: "custom:ruijie-reyee-eg105g-card",
  network_style: "rail",
  speed_unit: "MBps",
  header_items: ["traffic"],
});
const spTrafMB = spSr.getElementById("sec-traffic").innerHTML;
assert.ok(spTrafMB.includes("1.25"));
assert.ok(spTrafMB.includes("0.31"));
assert.ok(spTrafMB.includes("MB/s"));
assert.ok(spSr.getElementById("sec-header").innerHTML.includes("MB/s"));
assert.ok(spSr.getElementById("client-list").innerHTML.includes("KB/s"));

// Switch to mbit
speedCard.setConfig({
  type: "custom:ruijie-reyee-eg105g-card",
  speed_unit: "mbit",
  header_items: ["traffic"],
});
assert.ok(spSr.getElementById("sec-traffic").innerHTML.includes("Mbit/s"));
assert.ok(spSr.getElementById("sec-header").innerHTML.includes("Mbit/s"));

// Switch to auto with sub-1 Mbps rate + non-Mbit unit_of_measurement check
speedCard.setConfig({
  type: "custom:ruijie-reyee-eg105g-card",
  speed_unit: "auto",
  header_items: ["traffic"],
});
speedCard.hass = {
  ...modHass,
  states: {
    ...modHass.states,
    "sensor.eg_wan_download": { entity_id: "sensor.eg_wan_download", state: "0.45", attributes: { unit_of_measurement: "Mbit/s" }, last_updated: "t_auto" },
    "sensor.eg_wan_upload": { entity_id: "sensor.eg_wan_upload", state: "125", attributes: { unit_of_measurement: "kB/s" }, last_updated: "t_auto" },
  },
};
const spTrafAuto = spSr.getElementById("sec-traffic").innerHTML;
assert.ok(spTrafAuto.includes("450"));
assert.ok(spTrafAuto.includes("Kb/s"));
// 125 kB/s = 1.00 Mb/s
assert.ok(spTrafAuto.includes("1.00"));
assert.ok(spTrafAuto.includes("Mb/s"));
const histBefore = speedCard._downHistory.length;
speedCard.hass = {
  ...modHass,
  states: {
    ...modHass.states,
    "sensor.eg_wan_download": { entity_id: "sensor.eg_wan_download", state: "0.45", attributes: { unit_of_measurement: "Mbit/s" }, last_reported: "t_reported_2", last_updated: "t_auto" },
    "sensor.eg_wan_upload": { entity_id: "sensor.eg_wan_upload", state: "125", attributes: { unit_of_measurement: "kB/s" }, last_reported: "t_reported_2", last_updated: "t_auto" },
  },
};
assert.equal(speedCard._downHistory.length, histBefore + 1);

// Native backend Mb/s unit does not trigger MB/s *8 scaling and renders Mb/s cleanly
speedCard.setConfig({
  type: "custom:ruijie-reyee-eg105g-card",
  speed_unit: "mbps",
  header_items: ["traffic"],
});
speedCard.hass = {
  ...modHass,
  states: {
    ...modHass.states,
    "sensor.eg_wan_download": { entity_id: "sensor.eg_wan_download", state: "44.40", attributes: { unit_of_measurement: "Mb/s" }, last_updated: "t_mbps_1" },
    "sensor.eg_wan_upload": { entity_id: "sensor.eg_wan_upload", state: "12.50", attributes: { unit_of_measurement: "Mb/s" }, last_updated: "t_mbps_1" },
  },
};
const spTrafMb = spSr.getElementById("sec-traffic").innerHTML;
assert.ok(spTrafMb.includes("44.40") && spTrafMb.includes("12.50"));
assert.ok(spTrafMb.includes("Mb/s"));
const spHdrMb = spSr.getElementById("sec-header").innerHTML;
assert.ok(spHdrMb.includes("44.4") && spHdrMb.includes("12.5") && spHdrMb.includes("Mb/s"));
speedCard.disconnectedCallback();

modCard.disconnectedCallback();
roleCard.disconnectedCallback();
card.disconnectedCallback();
console.log("ALL CARD JS TESTS PASSED");
