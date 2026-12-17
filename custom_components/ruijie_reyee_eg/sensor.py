"""Sensor platform for Ruijie Reyee EG105G."""
from __future__ import annotations

from typing import Any

from homeassistant.components.sensor import (
    SensorDeviceClass,
    SensorEntity,
    SensorStateClass,
)
from homeassistant.config_entries import ConfigEntry
from homeassistant.const import (
    PERCENTAGE,
    EntityCategory,
    UnitOfDataRate,
    UnitOfTemperature,
    UnitOfTime,
)
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers.entity_platform import AddEntitiesCallback

from .const import (
    CONF_ENABLE_PORT_SENSORS,
    CONF_ENABLE_SNMP,
    DEFAULT_ENABLE_PORT_SENSORS,
    DEFAULT_ENABLE_SNMP,
)
from .coordinator import ReyeeEGCoordinator, parse_port_configs
from .entity import ReyeeGatewayEntity


def _slug(value: Any) -> str:
    return "".join(c if c.isalnum() else "_" for c in str(value)).strip("_").lower()


_RECOMMENDED_CLIENT_BY_MODEL: tuple[tuple[str, int], ...] = (
    ("EG105", 100),
    ("EG209", 200),
    ("EG210", 200),
    ("EG305", 300),
    ("EG310", 300),
    ("EG3230", 600),
)

_RECOMMENDED_DEVICE_BY_MODEL: tuple[tuple[str, int], ...] = (
    ("EG105", 32),
    ("EG209", 150),
    ("EG210", 150),
    ("EG305", 300),
    ("EG310", 300),
    ("EG3230", 500),
)


def _positive_int(value: Any) -> int | None:
    s = str(value or "").strip()
    if s.isdigit():
        n = int(s)
        return n if n > 0 else None
    return None


def _recommended_client_capacity(sysinfo: dict[str, Any]) -> int:
    """Return recommended concurrent client capacity for the router model."""
    model = str(sysinfo.get("model") or sysinfo.get("product_class") or "").upper()
    for prefix, cap in _RECOMMENDED_CLIENT_BY_MODEL:
        if prefix in model:
            return cap
    max_sta = _positive_int(sysinfo.get("max_sta_num"))
    if max_sta is not None:
        return max_sta // 2 if max_sta >= 200 else max_sta
    return 100


def _recommended_device_capacity(sysinfo: dict[str, Any]) -> int:
    """Return managed Reyee device capacity (max_ap_num or model default)."""
    max_ap = _positive_int(sysinfo.get("max_ap_num"))
    if max_ap is not None:
        return max_ap
    model = str(sysinfo.get("model") or sysinfo.get("product_class") or "").upper()
    for prefix, cap in _RECOMMENDED_DEVICE_BY_MODEL:
        if prefix in model:
            return cap
    return 32


def _wan_line_label(ifname: str) -> str:
    """Return non-duplicated WAN interface label such as 'WAN' or 'WAN1'."""
    s = str(ifname or "").strip().upper()
    return s if s.startswith("WAN") else f"WAN {s}"


def _format_wan_mode(proto: Any) -> tuple[str | None, str | None]:
    """Return human WAN IP mode and compact badge code ('S'/'D'/'P')."""
    low = str(proto or "").strip().lower()
    if "static" in low:
        return "Static IP", "S"
    if "pppoe" in low:
        return "PPPoE", "P"
    if "dhcp" in low or "dynamic" in low:
        return "Dynamic IP", "D"
    return None, None


def _normalize_dns(raw: Any) -> list[str] | None:
    """Parse comma-separated or list DNS entries and deduplicate preserving order."""
    if raw is None:
        return None
    items = raw if isinstance(raw, list) else str(raw).split(",")
    seen: list[str] = []
    for item in items:
        s = str(item).strip()
        if s and s not in seen:
            seen.append(s)
    return seen or None


async def async_setup_entry(
    hass: HomeAssistant,
    entry: ConfigEntry,
    async_add_entities: AddEntitiesCallback,
) -> None:
    """Set up sensors for Ruijie Reyee EG105G."""
    coordinator: ReyeeEGCoordinator = entry.runtime_data
    enable_ports = entry.options.get(CONF_ENABLE_PORT_SENSORS, DEFAULT_ENABLE_PORT_SENSORS)
    enable_snmp = bool(entry.options.get(CONF_ENABLE_SNMP, DEFAULT_ENABLE_SNMP))

    static_entities: list[SensorEntity] = [
        ReyeeGatewayInfoSensor(coordinator, entry),
        ReyeeFirmwareSensor(coordinator, entry),
        ReyeeSystemMetricSensor(
            coordinator,
            entry,
            key="cpu_usage",
            name="System: CPU Usage",
            icon="mdi:cpu-64-bit",
            unit=PERCENTAGE,
            category=EntityCategory.DIAGNOSTIC,
            enabled_default=enable_snmp,
            precision=1,
        ),
        ReyeeSystemMetricSensor(
            coordinator,
            entry,
            key="memory_usage",
            name="Memory: Usage",
            icon="mdi:memory",
            unit=PERCENTAGE,
            category=None,
            enabled_default=True,
            precision=1,
        ),
        ReyeeSystemMetricSensor(
            coordinator,
            entry,
            key="uptime_seconds",
            name="System: Uptime",
            icon="mdi:timer-outline",
            unit=UnitOfTime.SECONDS,
            device_class=SensorDeviceClass.DURATION,
            state_class=SensorStateClass.TOTAL_INCREASING,
            category=EntityCategory.DIAGNOSTIC,
            precision=0,
        ),
        ReyeeSystemMetricSensor(
            coordinator,
            entry,
            key="temperature",
            name="System: Temperature",
            icon="mdi:thermometer",
            unit=UnitOfTemperature.CELSIUS,
            device_class=SensorDeviceClass.TEMPERATURE,
            category=EntityCategory.DIAGNOSTIC,
            enabled_default=False,
            precision=1,
        ),
        ReyeeActiveWanSensor(coordinator, entry),
        ReyeePublicIpSensor(coordinator, entry),
        ReyeeTotalFlowSensor(coordinator, entry, "down"),
        ReyeeTotalFlowSensor(coordinator, entry, "up"),
        ReyeeClientCountSensor(coordinator, entry, "all"),
        ReyeeClientCountSensor(coordinator, entry, "wired"),
        ReyeeClientCountSensor(coordinator, entry, "wireless"),
        ReyeeBlockedClientsSensor(coordinator, entry),
        ReyeePortForwardCountSensor(coordinator, entry),
        ReyeeFlowControlSensor(coordinator, entry),
        ReyeeTopologyCountSensor(coordinator, entry),
        ReyeeSsidCountSensor(coordinator, entry),
    ]
    async_add_entities(static_entities)

    seen_vlans: set[str] = set()
    seen_wans: set[str] = set()
    seen_pppoe: set[str] = set()
    seen_ports: set[str] = set()

    @callback
    def _add_dynamic() -> None:
        data = coordinator.data or {}
        new_entities: list[SensorEntity] = []
        multi_wan = len(data.get("wan_lines", [])) > 1

        for vlan in data.get("vlans", []):
            vname = vlan.get("name")
            if vname and vname not in seen_vlans:
                seen_vlans.add(vname)
                new_entities.append(ReyeeVlanClientsSensor(coordinator, entry, vname))

        for line in data.get("wan_lines", []):
            ifname = line.get("ifname")
            if ifname and ifname not in seen_wans:
                seen_wans.add(ifname)
                new_entities.append(
                    ReyeeWanRoleSensor(coordinator, entry, ifname, enabled_default=multi_wan)
                )
                new_entities.append(
                    ReyeeWanThroughputSensor(
                        coordinator, entry, ifname, "down", enabled_default=multi_wan
                    )
                )
                new_entities.append(
                    ReyeeWanThroughputSensor(
                        coordinator, entry, ifname, "up", enabled_default=multi_wan
                    )
                )

        for ifname in data.get("pppoe", {}):
            if ifname and ifname not in seen_pppoe:
                seen_pppoe.add(ifname)
                new_entities.append(ReyeePppoeSensor(coordinator, entry, ifname))

        if enable_ports:
            for port in data.get("ports", []):
                pid = port.get("portId")
                if pid and str(pid) not in seen_ports:
                    seen_ports.add(str(pid))
                    new_entities.append(ReyeePortSensor(coordinator, entry, str(pid)))

        if new_entities:
            async_add_entities(new_entities)

    _add_dynamic()
    entry.async_on_unload(coordinator.async_add_listener(_add_dynamic))


class ReyeeGatewayInfoSensor(ReyeeGatewayEntity, SensorEntity):
    """Gateway model and metadata summary."""

    _attr_name = "Info: Gateway Model"
    _attr_icon = "mdi:router-network"
    _attr_entity_category = EntityCategory.DIAGNOSTIC

    def __init__(self, coordinator: ReyeeEGCoordinator, entry: ConfigEntry) -> None:
        super().__init__(coordinator, entry, "gateway_model")

    @property
    def native_value(self) -> str | None:
        sysinfo = (self.coordinator.data or {}).get("sysinfo", {})
        return sysinfo.get("model") or sysinfo.get("product_class") or "RG-EG105G-V3"

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        d = self.coordinator.data or {}
        s = d.get("sysinfo", {})
        metrics = d.get("system_metrics", {})
        return {
            "entry_id": self.entry.entry_id,
            "firmware": s.get("software_version"),
            "hardware_version": s.get("hardware_version"),
            "serial_number": s.get("serial_num"),
            "mac": s.get("sys_mac"),
            "forward_mode": s.get("forwardMode"),
            "recommended_clients": _recommended_client_capacity(s),
            "max_sta_num": _positive_int(s.get("max_sta_num")),
            "max_ap_num": _positive_int(s.get("max_ap_num")),
            "vlan_count": len(d.get("vlans", [])),
            "conntrack_count": metrics.get("conntrack_count"),
            "conntrack_max": metrics.get("conntrack_max"),
        }


class ReyeeFirmwareSensor(ReyeeGatewayEntity, SensorEntity):
    """Current ReyeeOS firmware version."""

    _attr_name = "Info: Firmware Version"
    _attr_icon = "mdi:chip"
    _attr_entity_category = EntityCategory.DIAGNOSTIC

    def __init__(self, coordinator: ReyeeEGCoordinator, entry: ConfigEntry) -> None:
        super().__init__(coordinator, entry, "firmware_version")

    @property
    def native_value(self) -> str | None:
        full = (self.coordinator.data or {}).get("sysinfo", {}).get("software_version")
        if not isinstance(full, str):
            return full
        return full.split(";", 1)[0].strip()

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        full = (self.coordinator.data or {}).get("sysinfo", {}).get("software_version")
        return {"full_version": full} if full else {}


class ReyeeSystemMetricSensor(ReyeeGatewayEntity, SensorEntity):
    """Numeric diagnostic metric (CPU, RAM, Uptime, Temperature)."""

    def __init__(
        self,
        coordinator: ReyeeEGCoordinator,
        entry: ConfigEntry,
        *,
        key: str,
        name: str,
        icon: str,
        unit: str | None = None,
        device_class: SensorDeviceClass | None = None,
        state_class: SensorStateClass = SensorStateClass.MEASUREMENT,
        category: EntityCategory | None = None,
        enabled_default: bool = True,
        precision: int | None = None,
    ) -> None:
        super().__init__(coordinator, entry, f"metric_{key}")
        self._key = key
        self._attr_name = name
        self._attr_icon = icon
        self._attr_native_unit_of_measurement = unit
        self._attr_device_class = device_class
        self._attr_state_class = state_class
        self._attr_entity_category = category
        self._attr_entity_registry_enabled_default = enabled_default
        if precision is not None:
            self._attr_suggested_display_precision = precision

    @property
    def native_value(self) -> float | int | None:
        return (self.coordinator.data or {}).get("system_metrics", {}).get(self._key)

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        metrics = (self.coordinator.data or {}).get("system_metrics", {})
        attrs: dict[str, Any] = {"entity_role": self._key}
        if self._key == "memory_usage":
            for attr_key, metric_key in (
                ("used_mb", "mem_used_mb"),
                ("total_mb", "mem_total_mb"),
                ("free_mb", "mem_free_mb"),
            ):
                if metrics.get(metric_key) is not None:
                    attrs[attr_key] = metrics[metric_key]
        elif self._key == "uptime_seconds" and metrics.get("local_time"):
            attrs["local_time"] = metrics["local_time"]
        elif self._key == "cpu_usage" and metrics.get("cpu_source"):
            attrs["source"] = metrics["cpu_source"]
        return attrs


class ReyeeActiveWanSensor(ReyeeGatewayEntity, SensorEntity):
    """Currently active WAN interface name."""

    _attr_name = "WAN: Active"
    _attr_icon = "mdi:transit-connection-variant"

    def __init__(self, coordinator: ReyeeEGCoordinator, entry: ConfigEntry) -> None:
        super().__init__(coordinator, entry, "active_wan")

    @property
    def native_value(self) -> str | None:
        return (self.coordinator.data or {}).get("active_wan") or "unknown"

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        d = self.coordinator.data or {}
        active = d.get("active_wan")
        ipinfo = d.get("ipinfo", {})
        detail = ipinfo.get(active, {}) if isinstance(ipinfo, dict) and active else {}
        mllb = d.get("mllb", {})
        return {
            "mode": mllb.get("mode"),
            "policy": mllb.get("policy"),
            "public_ip": detail.get("ip") or d.get("wan_ip"),
            "gateway": detail.get("gateway"),
            "dns": _normalize_dns(detail.get("dnsList")),
            "protocol": detail.get("proto"),
            "uplinks": [
                l.get("ifname")
                for l in d.get("wan_lines", [])
                if isinstance(l, dict) and l.get("ifname")
            ],
        }


class ReyeePublicIpSensor(ReyeeGatewayEntity, SensorEntity):
    """Active WAN public IP address."""

    _attr_name = "WAN: IP Address"
    _attr_icon = "mdi:ip-network"

    def __init__(self, coordinator: ReyeeEGCoordinator, entry: ConfigEntry) -> None:
        super().__init__(coordinator, entry, "public_ip")

    @property
    def native_value(self) -> str | None:
        return (self.coordinator.data or {}).get("wan_ip") or "unknown"

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        ipinfo = (self.coordinator.data or {}).get("ipinfo", {})
        if not isinstance(ipinfo, dict):
            return {"entity_role": "wan_ip"}
        return {
            "entity_role": "wan_ip",
            "wan_ips": {
                k: v.get("ip") for k, v in ipinfo.items() if isinstance(v, dict) and v.get("ip")
            },
        }


class ReyeeTotalFlowSensor(ReyeeGatewayEntity, SensorEntity):
    """Combined WAN download or upload throughput in Mbit/s."""

    _attr_state_class = SensorStateClass.MEASUREMENT
    _attr_device_class = SensorDeviceClass.DATA_RATE
    _attr_native_unit_of_measurement = UnitOfDataRate.MEGABITS_PER_SECOND
    _attr_suggested_display_precision = 2

    def __init__(self, coordinator: ReyeeEGCoordinator, entry: ConfigEntry, direction: str) -> None:
        super().__init__(coordinator, entry, f"total_wan_{direction}")
        self._dir = direction
        self._attr_name = "WAN: Download" if direction == "down" else "WAN: Upload"
        self._attr_icon = "mdi:download" if direction == "down" else "mdi:upload"

    @property
    def native_value(self) -> float | None:
        raw = (self.coordinator.data or {}).get("total_wan_flow", {}).get(self._dir)
        if raw is None:
            return None
        return round(float(raw) / 1_000_000, 2)

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        raw = (self.coordinator.data or {}).get("total_wan_flow", {}).get(self._dir)
        return {
            "entity_role": f"wan_{self._dir}",
            "raw_bps": raw,
            "raw_bytes_per_sec": round(float(raw) / 8) if raw is not None else None,
            "source": (self.coordinator.data or {}).get("flow_source"),
        }


class ReyeeClientCountSensor(ReyeeGatewayEntity, SensorEntity):
    """Total / wired / wireless client count sensor."""

    _attr_state_class = SensorStateClass.MEASUREMENT

    def __init__(self, coordinator: ReyeeEGCoordinator, entry: ConfigEntry, kind: str) -> None:
        super().__init__(coordinator, entry, f"clients_{kind}")
        self._kind = kind
        if kind == "all":
            self._attr_name = "Clients: Total"
            self._attr_icon = "mdi:devices"
        elif kind == "wired":
            self._attr_name = "Clients: Wired"
            self._attr_icon = "mdi:lan-connect"
        else:
            self._attr_name = "Clients: Wireless"
            self._attr_icon = "mdi:wifi"

    @property
    def native_value(self) -> int:
        clients = (self.coordinator.data or {}).get("clients", [])
        if self._kind == "all":
            return len(clients)
        return sum(1 for c in clients if c.get("connection") == self._kind)

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        d = self.coordinator.data or {}
        clients = d.get("clients", [])
        if self._kind != "all":
            filtered = [c for c in clients if c.get("connection") == self._kind]
            return {
                "entity_role": f"clients_{self._kind}",
                "devices": [
                    {"name": c["name"], "ip": c["ip"], "mac": c["mac"]} for c in filtered[:40]
                ],
            }
        top_clients = sorted(
            clients,
            key=lambda c: (c.get("rate_down", 0) + c.get("rate_up", 0)),
            reverse=True,
        )[:10]
        ordered_clients = sorted(
            clients,
            key=lambda c: (-(c.get("rate_down", 0) + c.get("rate_up", 0)), str(c.get("name", "")).lower()),
        )[:80]
        return {
            "entity_role": "clients_all",
            "client_capacity": _recommended_client_capacity(d.get("sysinfo", {})),
            "wired": sum(1 for c in clients if c.get("connection") == "wired"),
            "wireless": sum(1 for c in clients if c.get("connection") == "wireless"),
            "by_vlan": d.get("vlan_counts", {}),
            "vlans": d.get("vlan_summaries", []),
            "top_clients": [
                {
                    "name": c["name"],
                    "ip": c["ip"],
                    "down_kbps": round(c.get("rate_down", 0) / 1000, 1),
                    "up_kbps": round(c.get("rate_up", 0) / 1000, 1),
                }
                for c in top_clients
            ],
            "clients": [
                {
                    "name": c["name"],
                    "ip": c["ip"],
                    "mac": c["mac"],
                    "vlan": c["vlan"],
                    "connection": c["connection"],
                    "ssid": c.get("ssid"),
                    "rssi": c.get("rssi"),
                    "down_kbps": round(c.get("rate_down", 0) / 1000, 1),
                    "up_kbps": round(c.get("rate_up", 0) / 1000, 1),
                    "blocked": bool(c.get("blocked")),
                }
                for c in ordered_clients
            ],
        }


class ReyeeBlockedClientsSensor(ReyeeGatewayEntity, SensorEntity):
    """Number of active MAC block rules."""

    _attr_name = "Clients: Blocked"
    _attr_icon = "mdi:account-cancel"
    _attr_state_class = SensorStateClass.MEASUREMENT

    def __init__(self, coordinator: ReyeeEGCoordinator, entry: ConfigEntry) -> None:
        super().__init__(coordinator, entry, "blocked_clients")

    @property
    def native_value(self) -> int:
        blocks = (self.coordinator.data or {}).get("blocks", [])
        return sum(1 for b in blocks if b.get("enabled"))

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        blocks = (self.coordinator.data or {}).get("blocks", [])
        return {
            "entity_role": "blocked_clients",
            "rules": [
                {
                    "uuid": b.get("uuid"),
                    "name": b.get("name"),
                    "mac": b.get("mac"),
                    "enabled": b.get("enabled"),
                }
                for b in blocks
            ],
        }


class ReyeePortForwardCountSensor(ReyeeGatewayEntity, SensorEntity):
    """Count and list of configured port forwarding rules."""

    _attr_name = "Info: Port Forwards"
    _attr_icon = "mdi:arrow-decision"
    _attr_state_class = SensorStateClass.MEASUREMENT
    _attr_entity_category = EntityCategory.DIAGNOSTIC

    def __init__(self, coordinator: ReyeeEGCoordinator, entry: ConfigEntry) -> None:
        super().__init__(coordinator, entry, "port_forwards")

    @property
    def native_value(self) -> int:
        return len((self.coordinator.data or {}).get("port_forwards", []))

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        rules = (self.coordinator.data or {}).get("port_forwards", [])
        return {
            "entity_role": "port_forwards",
            "rules": [
                {
                    "name": str(r.get("ruleName", "")).strip(),
                    "protocol": r.get("proto"),
                    "wan_port": r.get("srcPort"),
                    "lan_ip": r.get("destIp"),
                    "lan_port": r.get("destPort"),
                }
                for r in rules
            ],
        }


class ReyeeFlowControlSensor(ReyeeGatewayEntity, SensorEntity):
    """Traffic control state summary."""

    _attr_name = "Info: Flow Control Status"
    _attr_icon = "mdi:speedometer"
    _attr_entity_category = EntityCategory.DIAGNOSTIC
    _attr_entity_registry_enabled_default = False

    def __init__(self, coordinator: ReyeeEGCoordinator, entry: ConfigEntry) -> None:
        super().__init__(coordinator, entry, "flow_control_status")

    @property
    def native_value(self) -> str:
        fc = (self.coordinator.data or {}).get("flowctrl", {})
        return "on" if fc.get("tcSwitch") == "on" else "off"

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        fc = (self.coordinator.data or {}).get("flowctrl", {})
        return {
            "traffic_control": fc.get("tcSwitch"),
            "p2p_control": fc.get("p2pSwtich", fc.get("p2pSwitch")),
            "wan_bandwidth": [
                {
                    "interface": l.get("ifname"),
                    "up_mbps": l.get("uploadBand"),
                    "down_mbps": l.get("downloadBand"),
                }
                for l in fc.get("list", [])
                if isinstance(l, dict)
            ],
        }


class ReyeeTopologyCountSensor(ReyeeGatewayEntity, SensorEntity):
    """Count of downstream Reyee APs and switches."""

    _attr_name = "Info: Downstream Devices"
    _attr_icon = "mdi:lan"
    _attr_state_class = SensorStateClass.MEASUREMENT
    _attr_entity_category = EntityCategory.DIAGNOSTIC

    def __init__(self, coordinator: ReyeeEGCoordinator, entry: ConfigEntry) -> None:
        super().__init__(coordinator, entry, "downstream_devices")

    @property
    def native_value(self) -> int:
        return sum(
            1 for n in (self.coordinator.data or {}).get("topology", []) if n.get("depth", 0) > 0
        )

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        data = self.coordinator.data or {}
        all_topo = [n for n in data.get("topology", []) if isinstance(n, dict)]
        topo = [n for n in all_topo if n.get("depth", 0) > 0]
        total_reyee = len(all_topo) if all_topo else 1
        online_reyee = sum(1 for n in all_topo if n.get("online", True)) if all_topo else 1
        return {
            "entity_role": "downstream_devices",
            "total_reyee_devices": total_reyee,
            "online_reyee_devices": online_reyee,
            "downstream_count": len(topo),
            "device_capacity": _recommended_device_capacity(data.get("sysinfo", {})),
            "devices": [
                {
                    "name": n.get("name"),
                    "sn": n.get("sn"),
                    "type": n.get("type"),
                    "role": n.get("role"),
                    "model": n.get("model"),
                    "ip": n.get("ip"),
                    "mac": n.get("mac"),
                    "online": n.get("online"),
                    "clients": n.get("clients"),
                    "parent_port": n.get("parent_port"),
                    "uplink_port": n.get("uplink_port"),
                    "wireless_link": n.get("wireless_link"),
                    "firmware": n.get("firmware"),
                    "hardware": n.get("hardware"),
                }
                for n in topo
            ],
        }


class ReyeeSsidCountSensor(ReyeeGatewayEntity, SensorEntity):
    """Number of enabled WiFi SSIDs managed via AC controller."""

    _attr_name = "Info: Active WiFi SSIDs"
    _attr_icon = "mdi:wifi-settings"
    _attr_state_class = SensorStateClass.MEASUREMENT
    _attr_entity_category = EntityCategory.DIAGNOSTIC

    def __init__(self, coordinator: ReyeeEGCoordinator, entry: ConfigEntry) -> None:
        super().__init__(coordinator, entry, "active_ssids")

    @property
    def native_value(self) -> int:
        return sum(1 for s in (self.coordinator.data or {}).get("ssids", []) if s.get("enabled"))

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        ssids = (self.coordinator.data or {}).get("ssids", [])
        return {
            "ssids": [
                {
                    "wlan_id": s.get("wlan_id"),
                    "name": s.get("name"),
                    "enabled": s.get("enabled"),
                    "vlan": s.get("vlan"),
                    "guest": s.get("guest"),
                    "hidden": s.get("hidden"),
                }
                for s in ssids
            ]
        }


class ReyeeVlanClientsSensor(ReyeeGatewayEntity, SensorEntity):
    """Client count and segment details for a specific VLAN (Main, IoT, CCTV, Guest)."""

    _attr_state_class = SensorStateClass.MEASUREMENT

    def __init__(self, coordinator: ReyeeEGCoordinator, entry: ConfigEntry, vlan_name: str) -> None:
        super().__init__(coordinator, entry, f"vlan_{_slug(vlan_name)}")
        self._vname = vlan_name
        self._attr_name = f"VLAN: {vlan_name}"

    def _summary(self) -> dict[str, Any]:
        for vs in (self.coordinator.data or {}).get("vlan_summaries", []):
            if vs.get("name") == self._vname:
                return vs
        return {}

    @property
    def icon(self) -> str:
        low = self._vname.lower()
        if "iot" in low:
            return "mdi:home-automation"
        if "cctv" in low or "cam" in low:
            return "mdi:cctv"
        if "guest" in low or "tamu" in low:
            return "mdi:account-multiple-outline"
        return "mdi:lan"

    @property
    def native_value(self) -> int:
        return (self.coordinator.data or {}).get("vlan_counts", {}).get(self._vname, 0)

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        d = self.coordinator.data or {}
        summary = self._summary()
        devices = [
            {
                "name": c["name"],
                "ip": c["ip"],
                "mac": c["mac"],
                "connection": c.get("connection"),
                "ssid": c.get("ssid"),
                "rssi": c.get("rssi"),
                "down_kbps": round(c.get("rate_down", 0) / 1000, 1),
                "up_kbps": round(c.get("rate_up", 0) / 1000, 1),
                "blocked": bool(c.get("blocked")),
            }
            for c in d.get("clients", [])
            if c.get("vlan") == self._vname
        ]
        return {
            "vlan_id": summary.get("vlan_id"),
            "subnet": summary.get("cidr"),
            "gateway": summary.get("gateway"),
            "dhcp_from": summary.get("dhcp_from"),
            "max_hosts": summary.get("max_hosts"),
            "isolated": bool(summary.get("isolated", False)),
            "ssids": summary.get("ssids", []),
            "devices": devices,
        }


class ReyeeWanRoleSensor(ReyeeGatewayEntity, SensorEntity):
    """Role (primary/backup) of a WAN interface."""

    _attr_icon = "mdi:wan"
    _attr_entity_category = EntityCategory.DIAGNOSTIC

    def __init__(
        self,
        coordinator: ReyeeEGCoordinator,
        entry: ConfigEntry,
        ifname: str,
        enabled_default: bool = True,
    ) -> None:
        super().__init__(coordinator, entry, f"wan_role_{ifname}")
        self._ifname = ifname
        self._attr_name = f"{_wan_line_label(ifname)} Line: Role"
        self._attr_entity_registry_enabled_default = enabled_default

    def _line(self) -> dict[str, Any]:
        for line in (self.coordinator.data or {}).get("wan_lines", []):
            if line.get("ifname") == self._ifname:
                return line
        return {}

    @property
    def native_value(self) -> str:
        line = self._line()
        if not line:
            return "unknown"
        return "primary" if str(line.get("m")) == "1" else "backup"

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        d = self.coordinator.data or {}
        line = self._line()
        return {
            "ifname": self._ifname,
            "is_active": d.get("active_wan") == self._ifname,
            "weight": line.get("w"),
        }


class ReyeeWanThroughputSensor(ReyeeGatewayEntity, SensorEntity):
    """Live per-WAN interface download/upload throughput in Mbit/s."""

    _attr_state_class = SensorStateClass.MEASUREMENT
    _attr_device_class = SensorDeviceClass.DATA_RATE
    _attr_native_unit_of_measurement = UnitOfDataRate.MEGABITS_PER_SECOND
    _attr_suggested_display_precision = 2
    _attr_entity_category = EntityCategory.DIAGNOSTIC

    def __init__(
        self,
        coordinator: ReyeeEGCoordinator,
        entry: ConfigEntry,
        ifname: str,
        direction: str,
        enabled_default: bool = True,
    ) -> None:
        super().__init__(coordinator, entry, f"wan_flow_{ifname}_{direction}")
        self._ifname = ifname
        self._dir = direction
        arrow = "Download" if direction == "down" else "Upload"
        self._attr_name = f"{_wan_line_label(ifname)} Line: {arrow}"
        self._attr_icon = "mdi:download" if direction == "down" else "mdi:upload"
        self._attr_entity_registry_enabled_default = enabled_default

    @property
    def native_value(self) -> float | None:
        raw = (self.coordinator.data or {}).get("wan_flow", {}).get(self._ifname, {}).get(self._dir)
        if raw is None:
            return None
        return round(float(raw) / 1_000_000, 2)

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        raw = (self.coordinator.data or {}).get("wan_flow", {}).get(self._ifname, {}).get(self._dir)
        return {
            "raw_bps": raw,
            "raw_bytes_per_sec": round(float(raw) / 8) if raw is not None else None,
            "source": (self.coordinator.data or {}).get("flow_source"),
        }


class ReyeePppoeSensor(ReyeeGatewayEntity, SensorEntity):
    """PPPoE session status and drop count per WAN line."""

    _attr_icon = "mdi:transit-connection-variant"
    _attr_entity_category = EntityCategory.DIAGNOSTIC

    def __init__(self, coordinator: ReyeeEGCoordinator, entry: ConfigEntry, ifname: str) -> None:
        super().__init__(coordinator, entry, f"pppoe_{ifname}")
        self._ifname = ifname
        self._attr_name = f"{_wan_line_label(ifname)} Line: PPPoE"

    def _pppoe(self) -> dict[str, Any]:
        return (self.coordinator.data or {}).get("pppoe", {}).get(self._ifname, {})

    @property
    def native_value(self) -> str:
        return self._pppoe().get("status", "unknown")

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        p = self._pppoe()
        return {
            "drop_count": p.get("drop_count"),
            "last_disconnect": p.get("last_disconnect"),
            "last_connect": p.get("last_connect"),
            "recent_events": p.get("recent", []),
        }


class ReyeePortSensor(ReyeeGatewayEntity, SensorEntity):
    """Physical RJ45 port status (up/down) and speed attributes."""

    def __init__(self, coordinator: ReyeeEGCoordinator, entry: ConfigEntry, port_id: str) -> None:
        super().__init__(coordinator, entry, f"port_status_{port_id}")
        self._port_id = port_id

    def _port(self) -> dict[str, Any]:
        for port in (self.coordinator.data or {}).get("ports", []):
            if str(port.get("portId")) == self._port_id:
                return port
        return {}

    @property
    def name(self) -> str:
        p = self._port()
        return f"Port {self._port_id}: {p.get('panel_name') or self._port_id}"

    @property
    def native_value(self) -> str:
        p = self._port()
        if not p:
            return "unknown"
        return "up" if p.get("status") == "on" else "down"

    @property
    def icon(self) -> str:
        return "mdi:ethernet" if self._port().get("status") == "on" else "mdi:ethernet-off"

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        d = self.coordinator.data or {}
        p = self._port()
        duplex = p.get("duplex")
        role = str(p.get("name") or "")
        p_ip = p.get("ipaddr") or None

        all_cfgs = d.get("port_configs") if isinstance(d.get("port_configs"), dict) else {}
        panel_key = (
            f"panel:{str(p.get('panel_name') or '').strip().lower()}"
            if p.get("panel_name")
            else ""
        )
        port_cfg: dict[str, Any] = {}
        inline_cfg = parse_port_configs([p]).get(self._port_id) if p else None
        for src_cfg in (
            all_cfgs.get(self._port_id),
            all_cfgs.get(panel_key) if panel_key else None,
            inline_cfg,
        ):
            if isinstance(src_cfg, dict):
                for fk, fv in src_cfg.items():
                    if fk == "allowed_vlans":
                        if fv and not port_cfg.get("allowed_vlans"):
                            port_cfg["allowed_vlans"] = list(fv)
                    elif fv not in (None, "") and port_cfg.get(fk) in (None, ""):
                        port_cfg[fk] = fv

        is_wan = role.upper().startswith("WAN") or port_cfg.get("interface_type") == "wan"

        attrs: dict[str, Any] = {
            "port_id": self._port_id,
            "panel": p.get("panel_name"),
            "role": p.get("name"),
            "speed_mbps": int(p.get("speed", 0) or 0),
            "duplex": None if duplex in (None, "NULL", "") else duplex,
            "poe_enabled": p.get("poe_enable") == "1",
        }

        if is_wan:
            ipinfo = d.get("ipinfo") if isinstance(d.get("ipinfo"), dict) else {}
            wan_detail = ipinfo.get(role.lower()) if isinstance(ipinfo.get(role.lower()), dict) else None
            if not wan_detail:
                active_wan = d.get("active_wan")
                if active_wan and isinstance(ipinfo.get(active_wan), dict):
                    wan_detail = ipinfo[active_wan]
            wan_detail = wan_detail or {}
            proto = port_cfg.get("wan_proto") or wan_detail.get("proto")
            wan_ip_mode, wan_mode_code = _format_wan_mode(proto)
            attrs.update(
                {
                    "ip": p_ip or wan_detail.get("ip") or d.get("wan_ip"),
                    "gateway": wan_detail.get("gateway"),
                    "protocol": proto,
                    "wan_ip_mode": wan_ip_mode,
                    "wan_mode_code": wan_mode_code,
                    "alias": port_cfg.get("alias"),
                    "interface_type": "WAN",
                    "vlan_mode": None,
                    "vlan_label": None,
                    "vlans": [],
                }
            )
            return attrs

        raw_vlans = d.get("vlan_summaries") or d.get("vlans") or []
        vlan_counts = d.get("vlan_counts") if isinstance(d.get("vlan_counts"), dict) else {}
        all_vlans = [
            {
                "name": v.get("name"),
                "vlan_id": str(v.get("vlan_id")) if v.get("vlan_id") is not None else None,
                "gateway": v.get("gateway"),
                "cidr": v.get("cidr"),
                "count": v.get("count", vlan_counts.get(v.get("name"), 0)),
                "isolated": bool(v.get("isolated", False)),
            }
            for v in raw_vlans
            if isinstance(v, dict)
        ]
        all_vlan_ids = {str(v.get("vlan_id")) for v in all_vlans if v.get("vlan_id")}

        def _is_default_vlan_obj(v: dict[str, Any]) -> bool:
            nm = str(v.get("name") or "").strip().lower()
            vid = str(v.get("vlan_id") or "")
            return vid == "1" or nm in ("main", "main lan", "default", "default vlan", "lan")

        def _match_vlan_id(vid: str | None) -> dict[str, Any] | None:
            if not vid:
                return None
            s = str(vid).strip()
            exact = next((v for v in all_vlans if str(v.get("vlan_id") or "") == s), None)
            if exact is not None:
                return exact
            if s.lower() == "default" or (s == "1" and "1" not in all_vlan_ids):
                main_v = next((v for v in all_vlans if _is_default_vlan_obj(v)), None)
                if main_v is not None:
                    return main_v
                if all_vlans:
                    return all_vlans[0]
            if s.lower() == "default":
                return None
            return {
                "name": f"VLAN {s}",
                "vlan_id": s,
                "gateway": p_ip,
                "cidr": None,
                "count": 0,
                "isolated": False,
            }

        alias = port_cfg.get("alias")
        explicit_type = port_cfg.get("interface_type")
        explicit_pvid = port_cfg.get("pvid")
        allowed_ids: list[str] = list(port_cfg.get("allowed_vlans") or [])

        port_vlans: list[dict[str, Any]] = []
        vlan_mode: str | None = None
        interface_type: str | None = None
        vlan_label: str | None = None
        native_v: dict[str, Any] | None = None

        if explicit_type in ("trunk", "hybrid") or len(allowed_ids) > 1 or "all" in allowed_ids:
            vlan_mode = "trunk"
            interface_type = "Hybrid" if explicit_type == "hybrid" else "Trunk"
            if "all" in allowed_ids or not allowed_ids:
                port_vlans = list(all_vlans)
            else:
                matched_list: list[dict[str, Any]] = []
                seen_vids: set[str] = set()
                for vid in allowed_ids:
                    mv = _match_vlan_id(vid)
                    if mv is not None:
                        key = str(mv.get("vlan_id") or mv.get("name") or vid)
                        if key not in seen_vids:
                            seen_vids.add(key)
                            matched_list.append(mv)
                port_vlans = matched_list
            native_v = (
                _match_vlan_id(explicit_pvid)
                if explicit_pvid
                else (port_vlans[0] if port_vlans else None)
            )
            vlan_label = f"{interface_type} ({len(port_vlans)} VLAN)" if port_vlans else interface_type
        elif explicit_type == "access" or explicit_pvid:
            vlan_mode = "access"
            interface_type = "Access"
            pvid_to_use = explicit_pvid or (allowed_ids[0] if len(allowed_ids) == 1 else None)
            matched = (
                _match_vlan_id(pvid_to_use)
                if pvid_to_use
                else next((v for v in all_vlans if _is_default_vlan_obj(v)), all_vlans[0] if all_vlans else None)
            )
            if matched is not None:
                port_vlans = [matched]
                native_v = matched
            if pvid_to_use and (
                str(pvid_to_use).lower() == "default"
                or str(pvid_to_use) == "1"
                or (matched and _is_default_vlan_obj(matched))
            ):
                vlan_label = "Default VLAN"
            elif matched is not None:
                vlan_label = (
                    f"{matched.get('name')} (VLAN {matched.get('vlan_id')})"
                    if matched.get("vlan_id")
                    else str(matched.get("name") or "Default VLAN")
                )
            else:
                vlan_label = "Default VLAN"
        else:
            non_main_gw = [
                v
                for v in all_vlans
                if p_ip
                and v.get("gateway") == p_ip
                and not _is_default_vlan_obj(v)
            ]
            if len(non_main_gw) == 1:
                matched = non_main_gw[0]
                vlan_mode = "access"
                interface_type = "Access"
                port_vlans = [matched]
                native_v = matched
                vlan_label = (
                    f"{matched.get('name')} (VLAN {matched.get('vlan_id')})"
                    if matched.get("vlan_id")
                    else str(matched.get("name") or "")
                )
            elif len(all_vlans) == 1:
                vlan_mode = "access"
                interface_type = "Access"
                port_vlans = all_vlans
                native_v = all_vlans[0]
                vlan_label = "Default VLAN"
            else:
                vlan_mode = None
                interface_type = None
                port_vlans = []
                native_v = next((v for v in all_vlans if p_ip and v.get("gateway") == p_ip), None)
                vlan_label = None

        attrs.update(
            {
                "ip": p_ip or (native_v.get("gateway") if native_v else None),
                "cidr": native_v.get("cidr") if native_v else None,
                "alias": alias,
                "interface_type": interface_type,
                "vlan_mode": vlan_mode,
                "vlan_label": vlan_label,
                "native_vlan": native_v.get("name") if native_v else None,
                "primary_vlan": native_v.get("name") if native_v else None,
                "vlans": port_vlans,
            }
        )
        return attrs
