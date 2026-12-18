"""DataUpdateCoordinator and EG105G-V3 eWeb module parsers."""
from __future__ import annotations

import ipaddress
import json
import logging
import re
import time
from datetime import timedelta
from typing import Any

from homeassistant.components.persistent_notification import async_create
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import ConfigEntryAuthFailed, HomeAssistantError
from homeassistant.helpers.update_coordinator import DataUpdateCoordinator, UpdateFailed

from .api import (
    ReyeeAuthError,
    ReyeeConnectionError,
    ReyeeEGClient,
    _is_safe_readonly_luci,
    build_access_rule_toggle_payload,
    build_block_mac_payload,
    build_feature_toggle_payload,
    build_flow_control_payload,
    build_forced_switch_payload,
    build_led_all_payload,
    build_led_device_payload,
    build_p2p_control_payload,
    build_port_forward_add_payload,
    build_port_forward_remove_payload,
    build_primary_wan_payload,
    build_rate_limit_payload,
    build_ssid_toggle_payload,
    build_vpn_toggle_payload,
)
from .const import (
    CONF_CONSIDER_HOME,
    CONF_ENABLE_SNMP,
    CONF_SCAN_INTERVAL,
    CONF_SNMP_COMMUNITY,
    CONF_SNMP_PORT,
    DEFAULT_CONSIDER_HOME,
    DEFAULT_ENABLE_SNMP,
    DEFAULT_SCAN_INTERVAL,
    DEFAULT_SNMP_COMMUNITY,
    DEFAULT_SNMP_PORT,
    DOMAIN,
    ROUTER_FEATURES,
    SLOW_POLL_CYCLES,
    VPN_SERVERS,
)
from .snmp_client import (
    async_fetch_ruijie_snmp_metrics,
    async_probe_ruijie_snmp,
    async_probe_snmp_interfaces,
)

_LOGGER = logging.getLogger(__name__)

_JUNK_NAMES = {"", "*", "wlan0", "unknown", "null", "none"}

_SYSTEM_METRIC_CANDIDATES: tuple[tuple[str, str, Any, bool], ...] = (
    ("devSta.get", "overview", None, False),
    ("devSta.get", "overview", None, True),
    ("devSta.get", "sysResource", None, False),
    ("devSta.get", "sys_info", None, False),
    ("devSta.get", "device_info", None, False),
    ("devSta.get", "cpu_usage", None, False),
    ("devSta.get", "mem_usage", None, False),
    ("devSta.get", "cpuInfo", None, False),
    ("devSta.get", "memInfo", None, False),
    ("devSta.get", "uptime", None, False),
    ("devSta.get", "sys_time", None, False),
    ("devSta.get", "home", None, False),
    ("devSta.get", "sys_status", None, False),
    ("devSta.get", "system_status", None, False),
    ("devSta.get", "cpu_mem", None, False),
    ("devSta.get", "device_status", None, False),
    ("devSta.get", "monitor", None, False),
)

_SENSITIVE_KEY_TOKENS: tuple[str, ...] = (
    "password",
    "passwd",
    "psk",
    "secret",
    "token",
    "private_key",
    "authkey",
    "community",
)

_PROBE_SPECS: tuple[tuple[str, str, Any, bool], ...] = (
    ("devSta.get", "sysinfo", None, False),
    ("devSta.get", "overview", None, False),
    ("devSta.get", "overview", None, True),
    ("devSta.get", "sysResource", None, False),
    ("devSta.get", "sys_info", None, False),
    ("devSta.get", "device_info", None, False),
    ("devSta.get", "cpu_usage", None, False),
    ("devSta.get", "mem_usage", None, False),
    ("devSta.get", "cpuInfo", None, False),
    ("devSta.get", "memInfo", None, False),
    ("devSta.get", "uptime", None, False),
    ("devSta.get", "sys_time", None, False),
    ("devSta.get", "home", None, False),
    ("devSta.get", "sys_status", None, False),
    ("devSta.get", "system_status", None, False),
    ("devSta.get", "cpu_mem", None, False),
    ("devSta.get", "device_status", None, False),
    ("devSta.get", "monitor", None, False),
    ("devSta.get", "port_status", None, False),
    ("devSta.get", "arp", None, False),
    ("devSta.get", "user_list", {"devType": "all", "dataType": "timely"}, True),
    ("devSta.get", "user_list", {"devType": "all", "dataType": "total"}, True),
    ("devSta.get", "sta_list", None, True),
    ("devSta.get", "dhcp_lease", None, False),
    ("devSta.get", "dhcpClient", None, False),
    ("devSta.get", "dhcp_list", None, False),
    ("devSta.get", "dhcp", None, False),
    ("devSta.get", "flow", {"func": "interface_info"}, True),
    ("devSta.get", "flow", {"func": "user_info"}, True),
    ("devSta.get", "flow", {"func": "rate_info"}, True),
    ("devSta.get", "ipinfo", None, True),
    ("devSta.get", "networkConnect", None, False),
    ("devSta.get", "local_topology", {"fromcache": "true", "caller": "eweb"}, True),
    ("devSta.get", "ap_list_lite", None, False),
    ("devSta.get", "dev_diag", None, False),
    ("devSta.get", "vlanRef", None, False),
    ("devSta.get", "mllb", {"getype": "0"}, False),
    ("devSta.get", "pppoeLog", {"intf_name": ["wan"]}, False),
    ("devSta.get", "pppoeLog", {"intf_name": ["wan1"]}, False),
    ("devConfig.get", "network", None, False),
    ("devConfig.get", "devRemark", None, False),
    ("devConfig.get", "net_tml", None, False),
    ("devConfig.get", "mllb", None, False),
    ("devConfig.get", "flowctrl", None, False),
    ("devConfig.get", "port_mapping", None, False),
    ("devConfig.get", "access_ctrl", None, False),
    ("devConfig.get", "hwnat", None, False),
    ("devConfig.get", "firewall_extern", None, False),
    ("devConfig.get", "igmpproxy", None, False),
    ("devConfig.get", "line_detection", None, False),
    ("devConfig.get", "snmp", None, False),
    ("devConfig.get", "snmp_cfg", None, False),
    ("acConfig.get", "wireless", None, False),
    ("acConfig.get", "wqos", {"groupId": "0"}, False),
    ("acConfig.get", "devLed", {"groupId": "0"}, False),
    ("acConfig.get", "radioLb", {"groupId": "0"}, False),
)

_LUCI_PROBE_SPECS: tuple[tuple[str, str, Any], ...] = (
    ("overview", "getDeviceInfo", None),
    ("overview", "getUptime", None),
    ("overview", "getSysinfo", None),
    ("overview", "getHostName", None),
    ("diagnose", "getMemAndIfaces", None),
    ("system", "getOverlayFreeSpace", None),
    ("system", "getVersion", {"deviceType": "self"}),
    ("common", "getAuthority", None),
)

_DHCP_MODULE_CANDIDATES: tuple[str, ...] = ("dhcp_lease", "dhcpClient", "dhcp_list", "dhcp")

_PORT_CONFIG_CMD_CANDIDATES: tuple[tuple[str, str, Any, bool], ...] = (
    *[
        ("devConfig.get", mod, None, False)
        for mod in (
            "port_vlan",
            "vlan_port",
            "portVlan",
            "vlanPort",
            "port_info",
            "portInfo",
            "port_alias",
            "portAlias",
            "port_desc",
            "portDesc",
            "port_cfg",
            "portCfg",
            "port_config",
            "portConfig",
            "port_manage",
            "portManage",
            "port_base",
            "portBase",
            "phy_port",
            "phyPort",
            "switch_vlan",
            "switchVlan",
            "lan_port",
            "lanPort",
            "switch_port",
            "switchPort",
            "rg_switch",
            "l3_interface_info",
            "port_remark",
            "portRemark",
            "interface",
            "port",
            "vlan",
            "vlan_cfg",
            "vlanCfg",
            "vlan_config",
            "vlanConfig",
            "network_group",
            "port_group",
            "portGroup",
        )
    ],
    *[
        ("devSta.get", mod, None, use_np)
        for mod, use_np in (
            ("vlan_port", True),
            ("vlan_port", False),
            ("port_base", True),
            ("port_base", False),
            ("port_vlan", True),
            ("port_vlan", False),
            ("vlanPort", True),
            ("portVlan", True),
            ("port_info", False),
            ("portInfo", False),
            ("port_alias", False),
            ("portAlias", False),
            ("port_remark", False),
            ("portRemark", False),
            ("rg_switch", True),
            ("rg_switch", False),
            ("l3_interface_info", True),
            ("l3_interface_info", False),
            ("phy_port", False),
            ("phyPort", False),
            ("switch_vlan", True),
            ("switch_port", False),
            ("lan_port", False),
            ("vlan", False),
        )
    ],
    *[
        ("acConfig.get", mod, {"groupId": "0"}, False)
        for mod in ("port_vlan", "vlan_port", "vlanPort", "portVlan", "lan_port", "switch_port")
    ],
)

_LUCI_PORT_CANDIDATES: tuple[tuple[str, str, Any], ...] = (
    ("overview", "getPortStatus", None),
    ("overview", "getPortInfo", None),
    ("common", "getPortInfo", None),
    ("diagnose", "getPortInfo", None),
    ("eweb", "getPortInfo", None),
    ("switch", "getPort", None),
    ("switch", "getPortInfo", None),
    ("switch", "getPortList", None),
    ("switch", "getPortAlias", None),
    ("switch", "getPortDesc", None),
    ("switch", "getPortBase", None),
    ("switch", "getPortVlan", None),
    ("switch", "getVlanPort", None),
    ("switch", "getLanPort", None),
    ("switch", "getSwitchPort", None),
    ("network", "getPort", None),
    ("network", "getPortInfo", None),
    ("network", "getPortList", None),
    ("network", "getPortAlias", None),
    ("network", "getPortDesc", None),
    ("network", "getPortBase", None),
    ("network", "getPortVlan", None),
    ("network", "getVlanPort", None),
    ("network", "getLanPort", None),
    ("network", "getPortConfig", None),
    ("network", "getInterface", None),
    ("port", "getPort", None),
    ("port", "getPortInfo", None),
    ("port", "getPortVlan", None),
    ("vlan", "getPortVlan", None),
    ("vlan", "getVlanPort", None),
)

_CPU_CMD_CANDIDATES: tuple[tuple[str, str, Any, bool], ...] = (
    ("devSta.get", "cpu", None, False),
    ("devSta.get", "cpu_stat", None, False),
    ("devSta.get", "sys_stat", None, False),
    ("devSta.get", "sys_perf", None, False),
    ("devSta.get", "perf", None, False),
    ("devSta.get", "cpu_load", None, False),
    ("devSta.get", "sysLoad", None, False),
    ("devSta.get", "cpuLoad", None, False),
    ("devSta.get", "cpuRate", None, False),
    ("devSta.get", "sys_cpu", None, False),
    ("devSta.get", "dev_cpu", None, False),
    ("devSta.get", "dev_stat", None, False),
    ("devSta.get", "dev_perf", None, False),
    ("devSta.get", "res_status", None, False),
    ("devSta.get", "resource", None, False),
    ("devSta.get", "realtime", None, False),
    ("devSta.get", "dashboard", None, False),
    ("devSta.get", "ap_list", None, False),
    ("devSta.get", "dev_list", None, False),
    ("devSta.get", "device_list", None, False),
    ("devSta.get", "sys_monitor", None, False),
    ("devSta.get", "eg_overview", None, False),
    ("devSta.get", "conntrack", None, False),
    ("devSta.get", "enetCap", None, False),
    ("devSta.get", "port_base", None, False),
    ("devSta.get", "alarm_map", None, False),
    ("devSta.get", "conflict_status", None, False),
    ("devSta.get", "cpu_mem_info", None, False),
    ("devSta.get", "cpu_memory", None, False),
    ("devSta.get", "sys_resource", None, False),
    ("devSta.get", "system_resource", None, False),
    ("devSta.get", "dev_monitor", None, False),
    ("devSta.get", "perf_info", None, False),
    ("devSta.get", "sys_load", None, False),
    ("devSta.get", "loadavg", None, False),
    ("devSta.get", "hardware", None, False),
    ("devSta.get", "runtime", None, False),
    ("devSta.get", "nat_session", None, False),
    ("devSta.get", "session_num", None, False),
    ("devSta.get", "flow", {"func": "cpu_info"}, True),
    ("devSta.get", "flow", {"func": "sys_info"}, True),
    ("devSta.get", "flow", {"func": "dev_info"}, True),
    ("devSta.get", "flow", {"func": "stat_info"}, True),
)

_LUCI_CPU_CANDIDATES: tuple[tuple[str, str, Any], ...] = (
    ("common", "getCpu", None),
    ("common", "getCpuInfo", None),
    ("common", "getCpuUsage", None),
    ("common", "getCpuRate", None),
    ("common", "getSysResource", None),
    ("diagnose", "getCpu", None),
    ("diagnose", "getCpuInfo", None),
    ("diagnose", "getCpuUsage", None),
    ("diagnose", "getCpuRate", None),
    ("monitor", "getCpu", None),
    ("monitor", "getCpuInfo", None),
    ("monitor", "getCpuUsage", None),
    ("monitor", "getCpuRate", None),
    ("monitor", "getMonitorInfo", None),
    ("home", "getCpu", None),
    ("home", "getCpuInfo", None),
    ("home", "getDeviceInfo", None),
    ("home", "getDeviceStatus", None),
    ("status", "getCpu", None),
    ("status", "getCpuInfo", None),
    ("status", "getSysResource", None),
    ("dashboard", "getCpu", None),
    ("dashboard", "getDeviceStatus", None),
    ("device", "getCpu", None),
    ("device", "getDeviceStatus", None),
    ("flow", "getCpu", None),
    ("stat", "getCpu", None),
    ("perf", "getCpu", None),
    ("network", "getCpuMem", None),
)

_PROBE_EXTRA_CPU_SPECS: tuple[tuple[str, str, Any, bool], ...] = (
    ("devSta.get", "cpu", None, False),
    ("devSta.get", "cpu_stat", None, False),
    ("devSta.get", "sys_perf", None, False),
    ("devSta.get", "perf", None, False),
    ("devSta.get", "ap_list", None, False),
    ("devSta.get", "dev_list", None, False),
    ("devSta.get", "conntrack", None, False),
    ("devSta.get", "enetCap", None, False),
    ("devSta.get", "port_base", None, False),
    ("devSta.get", "alarm_map", None, False),
    ("devSta.get", "conflict_status", None, False),
    ("devSta.get", "cpu_mem_info", None, False),
    ("devSta.get", "cpu_memory", None, False),
    ("devSta.get", "sys_resource", None, False),
    ("devSta.get", "system_resource", None, False),
    ("devSta.get", "dev_monitor", None, False),
    ("devSta.get", "perf_info", None, False),
    ("devSta.get", "sys_load", None, False),
    ("devSta.get", "loadavg", None, False),
    ("devSta.get", "hardware", None, False),
    ("devSta.get", "runtime", None, False),
    ("devSta.get", "nat_session", None, False),
    ("devSta.get", "session_num", None, False),
    ("devSta.get", "flow", {"func": "cpu_info"}, True),
    ("devSta.get", "flow", {"func": "sys_info"}, True),
    ("devSta.get", "flow", {"func": "dev_info"}, True),
    ("devSta.get", "flow", {"func": "stat_info"}, True),
)


def normalize_mac(mac: str | None) -> str:
    """Normalize MAC address to colon-separated lowercase aa:bb:cc:dd:ee:ff."""
    if not mac:
        return ""
    cleaned = mac.strip().lower().replace(".", "").replace(":", "").replace("-", "")
    if len(cleaned) == 12:
        return ":".join(cleaned[i : i + 2] for i in range(0, 12, 2))
    return mac.strip().lower()


def clean_name(value: Any) -> str | None:
    """Return stripped device name or None if placeholder/empty."""
    if not isinstance(value, str):
        return None
    stripped = value.strip()
    if stripped.lower() in _JUNK_NAMES:
        return None
    return stripped


def _redact_sensitive(obj: Any) -> Any:
    """Recursively redact secrets such as WiFi passwords before diagnostics output."""
    if isinstance(obj, dict):
        redacted: dict[Any, Any] = {}
        for k, v in obj.items():
            kl = str(k).lower()
            if any(tok in kl for tok in _SENSITIVE_KEY_TOKENS) and v not in (None, "", [], {}):
                redacted[k] = "***REDACTED***"
            else:
                redacted[k] = _redact_sensitive(v)
        return redacted
    if isinstance(obj, list):
        return [_redact_sensitive(item) for item in obj]
    return obj


def peel_wrapper(reply: Any) -> Any:
    """Unwrap nested JSON-RPC {code, id, data, error} envelopes."""
    cur = reply
    for _ in range(4):
        if (
            isinstance(cur, dict)
            and "data" in cur
            and set(cur.keys()) <= {"code", "id", "data", "error", "rcode", "msg", "rmsg"}
        ):
            cur = cur["data"]
        else:
            break
    return cur


def extract_list(reply: Any) -> list[Any]:
    """Pull list entries from direct list, dict.list, or JSON-string payloads."""
    cur = reply
    for _ in range(4):
        if isinstance(cur, str):
            try:
                cur = json.loads(cur)
            except ValueError:
                return []
        if isinstance(cur, list):
            return cur
        if not isinstance(cur, dict):
            return []
        if isinstance(cur.get("list"), list):
            return cur["list"]
        if isinstance(cur.get("List"), list):
            return cur["List"]
        if isinstance(cur.get("data"), list):
            return cur["data"]
        cur = cur.get("data")
    return []


_EMPTY_STUB_KEYS: set[str] = {
    "version",
    "configId",
    "configTime",
    "currentTime",
    "subConfigId",
    "groupId",
    "networkId",
}


def _is_empty_config_stub(payload: Any) -> bool:
    """Return True if a reply only contains firmware config version/timestamp boilerplate."""
    return isinstance(payload, dict) and bool(payload) and set(payload.keys()) <= _EMPTY_STUB_KEYS


def is_error_reply(reply: Any) -> bool:
    """Return True if an eWeb RPC reply represents an error or empty response."""
    if reply is None:
        return True
    if isinstance(reply, str):
        return reply.strip() == ""
    if isinstance(reply, dict):
        if "_error" in reply or reply.get("error"):
            return True
        rcode = reply.get("rcode")
        if rcode and str(rcode) != "00000000":
            return True
        if reply.get("rmsg") and not reply.get("data"):
            return True
        data = reply.get("data")
        if isinstance(data, str) and data.strip() == "":
            return True
        if set(reply.keys()) <= {"code", "id", "error", "data"} and data in (None, "", [], {}):
            return True
        inner = peel_wrapper(reply)
        if isinstance(inner, dict) and inner is not reply:
            if "_error" in inner or inner.get("error"):
                return True
            ircode = inner.get("rcode")
            if ircode and str(ircode) != "00000000":
                return True
            if (
                inner.get("rmsg")
                and not inner.get("data")
                and set(inner.keys()) <= {"rcode", "rmsg", "msg", "modelNam", "moduleName"}
            ):
                return True
    return False


def parse_number(value: Any) -> float | None:
    """Parse float or numeric string like '42%' into a float."""
    if value is None or isinstance(value, bool):
        return None
    if isinstance(value, (int, float)):
        return float(value)
    if isinstance(value, str):
        s = value.strip().rstrip("%").strip()
        if not s:
            return None
        try:
            return float(s)
        except ValueError:
            return None
    return None


def parse_uptime_seconds(value: Any) -> int | None:
    """Parse integer seconds or duration strings like '2d 04h 15m 10s' / '1:02:03'."""
    if value is None or isinstance(value, bool):
        return None
    if isinstance(value, (int, float)):
        return max(0, int(value))
    if not isinstance(value, str):
        return None
    s = value.strip()
    if not s:
        return None
    if s.isdigit():
        return int(s)

    # Try pattern with d/h/m/s units
    total = 0
    matched = False
    for num, unit in re.findall(r"(\d+)\s*([dhms])", s.lower()):
        matched = True
        n = int(num)
        if unit == "d":
            total += n * 86400
        elif unit == "h":
            total += n * 3600
        elif unit == "m":
            total += n * 60
        elif unit == "s":
            total += n
    if matched:
        return total

    # Try HH:MM:SS or DD:HH:MM:SS
    parts = s.split(":")
    if all(p.isdigit() for p in parts) and 2 <= len(parts) <= 4:
        ints = [int(p) for p in parts]
        if len(ints) == 2:
            return ints[0] * 60 + ints[1]
        if len(ints) == 3:
            return ints[0] * 3600 + ints[1] * 60 + ints[2]
        return ints[0] * 86400 + ints[1] * 3600 + ints[2] * 60 + ints[3]

    return None


def parse_system_metrics(
    sysinfo: dict[str, Any],
    overview: dict[str, Any] | None,
    luci_info: dict[str, Any] | None = None,
) -> dict[str, Any]:
    """Extract CPU%, RAM%, uptime_seconds, memory MB, local_time, and temperature."""
    combined: dict[str, Any] = {}
    if isinstance(sysinfo, dict):
        combined.update(sysinfo)
    if isinstance(overview, dict):
        inner = peel_wrapper(overview)
        if isinstance(inner, dict):
            combined.update(inner)
    if isinstance(luci_info, dict):
        l_inner = peel_wrapper(luci_info)
        if isinstance(l_inner, dict):
            combined.update(l_inner)

    cpu: float | None = None
    for key in (
        "cpuutil",
        "cpu_util",
        "cpu",
        "cpu_usage",
        "cpuUsage",
        "cpuRate",
        "cpu_rate",
        "cpuPercent",
        "cpu_use",
        "cpu_load",
        "cpuLoad",
        "cpu_percent",
        "cpuPct",
        "cpu_ratio",
        "cpuUsageRate",
        "cpu_use_rate",
        "cpuUseRate",
        "cpu_utilization",
        "cpuUtilization",
        "cpu_avg",
        "cpuAvg",
        "use_rate",
        "used_rate",
    ):
        val = parse_number(combined.get(key))
        if val is not None:
            cpu = round(val, 1)
            break
    if cpu is None:
        raw_cpu = combined.get("cpu")
        if isinstance(raw_cpu, dict):
            used_v = parse_number(raw_cpu.get("used"))
            total_v = parse_number(raw_cpu.get("total"))
            if (
                used_v is not None
                and total_v is not None
                and total_v > 0
                and 0 <= used_v <= total_v
            ):
                pct = (used_v / total_v) * 100.0 if total_v > 100 else used_v
                cpu = round(max(0.0, min(100.0, pct)), 1)
            else:
                for sub_key in (
                    "usage",
                    "rate",
                    "percent",
                    "pct",
                    "util",
                    "use",
                    "used",
                    "value",
                    "total",
                ):
                    sub_val = parse_number(raw_cpu.get(sub_key))
                    if sub_val is not None and 0.0 <= sub_val <= 100.0:
                        cpu = round(sub_val, 1)
                        break
        elif isinstance(raw_cpu, list):
            nums = [
                n
                for item in raw_cpu
                for n in (parse_number(item),)
                if n is not None and 0.0 <= n <= 100.0
            ]
            if nums:
                cpu = round(sum(nums) / len(nums), 1)
    if cpu is None:
        loads = combined.get("loads") or combined.get("load")
        if isinstance(loads, (list, tuple)) and loads:
            l1 = parse_number(loads[0])
            if l1 is not None and l1 >= 0:
                if l1 > 64:
                    l1 = l1 / 65536.0
                cpu = round(min(100.0, (l1 / 2.0) * 100.0), 1)

    mem: float | None = None
    for key in (
        "memutil",
        "mem_util",
        "mem",
        "mem_usage",
        "memUsage",
        "memory",
        "memRate",
        "mem_rate",
        "memPercent",
        "mem_use",
        "ram",
        "ram_usage",
    ):
        val = parse_number(combined.get(key))
        if val is not None:
            mem = round(max(0.0, min(100.0, val)), 1)
            break

    mem_used = parse_number(combined.get("mem_used") or combined.get("memUsed"))
    mem_total = parse_number(combined.get("mem_total") or combined.get("memTotal"))
    mem_free_raw = parse_number(
        combined.get("mem_free_total")
        if combined.get("mem_free_total") is not None
        else combined.get("mem_free")
    )
    if mem_used is None and mem_total and mem_free_raw is not None:
        mem_used = max(0.0, mem_total - mem_free_raw)
    if mem is None and mem_used is not None and mem_total and mem_total > 0:
        mem = round(max(0.0, min(100.0, (mem_used / mem_total) * 100.0)), 1)

    mem_total_mb: float | None = None
    mem_used_mb: float | None = None
    mem_free_mb: float | None = None
    if mem_total and mem_total > 0:
        divisor = 1024.0 if mem_total > 4096 else 1.0
        mem_total_mb = round(mem_total / divisor, 1)
        if mem_used is not None:
            mem_used_mb = round(mem_used / divisor, 1)
        if mem_free_raw is not None:
            mem_free_mb = round(mem_free_raw / divisor, 1)
        elif mem_used is not None:
            mem_free_mb = round(max(0.0, mem_total - mem_used) / divisor, 1)

    uptime: int | None = None
    for key in (
        "runtime",
        "uptime",
        "run_time",
        "runTime",
        "sys_uptime",
        "sysUptime",
        "up_time",
        "upTime",
        "online_time",
        "onlineTime",
    ):
        uptime = parse_uptime_seconds(combined.get(key))
        if uptime is not None:
            break

    temperature: float | None = None
    for key in ("temp", "temperature", "cpu_temp", "cpuTemp"):
        val = parse_number(combined.get(key))
        if val is not None:
            temperature = round(val, 1)
            break

    conntrack_count = parse_number(combined.get("conntrack_count"))
    conntrack_max = parse_number(combined.get("conntrack_max"))
    raw_local_time = combined.get("local_time")
    local_time = (
        raw_local_time.strip()
        if isinstance(raw_local_time, str) and raw_local_time.strip()
        else None
    )

    return {
        "cpu_usage": cpu,
        "memory_usage": mem,
        "mem_used_mb": mem_used_mb,
        "mem_total_mb": mem_total_mb,
        "mem_free_mb": mem_free_mb,
        "uptime_seconds": uptime,
        "local_time": local_time,
        "temperature": temperature,
        "conntrack_count": int(conntrack_count) if conntrack_count is not None else None,
        "conntrack_max": int(conntrack_max) if conntrack_max is not None else None,
    }


def _extract_cpu_from_reply(reply: Any, gateway_sn: str | None = None) -> dict[str, Any] | None:
    """Normalize scalar, dict, nested dict, or list replies into extracted CPU/system metrics."""
    if reply is None or isinstance(reply, bool):
        return None
    inner = peel_wrapper(reply)
    if isinstance(inner, (int, float, str)) and not isinstance(inner, bool):
        val = parse_number(inner)
        if val is not None and 0.0 <= val <= 100.0:
            return {"cpu_usage": round(val, 1)}
        return None
    if isinstance(inner, dict):
        parsed = parse_system_metrics({}, inner)
        if parsed.get("cpu_usage") is not None:
            return parsed
        for val in inner.values():
            if isinstance(val, dict):
                sub = parse_system_metrics({}, val)
                if sub.get("cpu_usage") is not None:
                    return sub
    entries = extract_list(inner)
    if entries:
        ordered = list(entries)
        if gateway_sn:
            ordered.sort(
                key=lambda e: (
                    0
                    if isinstance(e, dict)
                    and str(e.get("sn") or e.get("deviceSn") or "") == str(gateway_sn)
                    else 1,
                    0
                    if isinstance(e, dict)
                    and str(e.get("dt") or e.get("deviceType") or e.get("tp") or "").upper()
                    in ("EG", "EGW")
                    else 1,
                )
            )
        for entry in ordered:
            if isinstance(entry, dict):
                sub = parse_system_metrics({}, entry)
                if sub.get("cpu_usage") is not None:
                    return sub
    return None


def parse_vlans(net_cfg: Any) -> list[dict[str, Any]]:
    """Parse network config into VLAN definitions with IPv4 networks."""
    vlans: list[dict[str, Any]] = []
    if not isinstance(net_cfg, dict):
        return vlans
    payload = net_cfg.get("data") if isinstance(net_cfg.get("data"), dict) else net_cfg
    for lan in payload.get("lan") or []:
        if not isinstance(lan, dict):
            continue
        ip = lan.get("ipaddr")
        mask = lan.get("netmask") or "255.255.255.0"
        if not ip:
            continue
        try:
            net = ipaddress.ip_network(f"{ip}/{mask}", strict=False)
        except ValueError:
            continue
        vid = lan.get("vlanid") or lan.get("ovlanid")
        vlans.append(
            {
                "vlan_id": vid,
                "name": (lan.get("desc") or "").strip() or f"VLAN {vid}",
                "gateway": ip,
                "netmask": mask,
                "cidr": str(net),
                "network": net,
                "dhcp_from": lan.get("ipstart"),
                "lease_min": lan.get("leasetime"),
                "max_hosts": lan.get("limit"),
            }
        )
    return vlans


def match_vlan(
    ip_str: str | None,
    vlans: list[dict[str, Any]],
    intf: str | None = None,
) -> dict[str, Any] | None:
    """Match an IP address or interface name (e.g. br-lan20) to its VLAN."""
    if ip_str:
        try:
            addr = ipaddress.ip_address(ip_str)
            for vlan in vlans:
                if addr in vlan["network"]:
                    return vlan
        except ValueError:
            pass
    if intf:
        m = re.search(r"(?:vlan|br-lan[_.-]?|eth\d+\.)(\d+)", str(intf).lower())
        if m:
            vid = m.group(1)
            for vlan in vlans:
                if str(vlan.get("vlan_id")) == vid:
                    return vlan
    return None


def _expand_vlan_ids(raw_val: Any) -> list[str]:
    """Expand VLAN ID lists/ranges (e.g. '1,20,30-32', 'all') into deduplicated strings."""
    if raw_val is None or raw_val is False:
        return []
    out: list[str] = []
    seen: set[str] = set()

    def _add(tok: str) -> None:
        if tok and tok not in seen:
            seen.add(tok)
            out.append(tok)

    tokens: list[Any]
    if isinstance(raw_val, (list, tuple, set)):
        tokens = list(raw_val)
    elif isinstance(raw_val, (int, float)):
        tokens = [str(int(raw_val))]
    elif isinstance(raw_val, str):
        tokens = [t.strip() for t in re.split(r"[\s,;]+", raw_val) if t.strip()]
    else:
        return []

    for tok in tokens:
        if isinstance(tok, dict):
            tok = tok.get("vlan_id") or tok.get("vlanId") or tok.get("vlanid") or tok.get("id")
        if tok is None:
            continue
        s = str(tok).strip()
        if not s:
            continue
        low = s.lower()
        if low in ("all", "any", "*"):
            return ["all"]
        if low in ("default", "default vlan", "default_vlan"):
            _add("default")
            continue
        rm = re.fullmatch(r"(\d+)\s*-\s*(\d+)", s)
        if rm:
            a, b = int(rm.group(1)), int(rm.group(2))
            if a <= b:
                if (b - a) >= 3900 or (a <= 1 and b >= 4094):
                    return ["all"]
                if (b - a) <= 64:
                    for x in range(a, b + 1):
                        _add(str(x))
            continue
        if low in ("none", "null"):
            continue
        _add(s)
    return out


_GENERIC_PORT_LABELS = {
    "lan",
    "wan",
    "wan0",
    "wan1",
    "lan0",
    "lan1",
    "lan2",
    "lan3",
    "lan3/wan1",
    "null",
    "none",
    "-",
    "n/a",
}


def _split_port_tokens(val: Any, force_tagged: bool | None = None) -> list[tuple[str, bool]]:
    """Parse OpenWrt/Reyee VLAN port member tokens such as '1 2 3t' or ['LAN1', 'LAN2']."""
    out_tokens: list[tuple[str, bool]] = []
    if val in (None, "", False):
        return out_tokens
    raw_items = (
        list(val)
        if isinstance(val, (list, tuple, set))
        else [t for t in re.split(r"[\s,;]+", str(val).strip()) if t]
    )
    for item in raw_items:
        if isinstance(item, dict):
            p_val = (
                item.get("portId")
                if item.get("portId") is not None
                else item.get("port_id")
                if item.get("port_id") is not None
                else item.get("port")
                if item.get("port") is not None
                else item.get("panel_name") or item.get("panel") or item.get("id")
            )
            if p_val is None:
                continue
            s_tok = str(p_val).strip()
            t_flag = (
                force_tagged
                if force_tagged is not None
                else str(item.get("tagged") or item.get("tag") or "").lower()
                in ("1", "true", "t", "yes")
            )
        else:
            s_tok = str(item).strip()
            t_flag = bool(force_tagged)
        m_tok = re.fullmatch(r"(.+?)([tTuU*])$", s_tok)
        if m_tok and re.search(r"\d", m_tok.group(1)):
            base_tok = m_tok.group(1).strip()
            suf = m_tok.group(2).lower()
            if force_tagged is None:
                t_flag = suf == "t"
            s_tok = base_tok
        low = s_tok.lower()
        if low in ("", "cpu", "none", "null"):
            continue
        out_tokens.append((s_tok, t_flag))
    return out_tokens


_MATRIX_TOKENS = {"-1", "0", "1", "u", "t", "untag", "untagged", "tag", "tagged", ""}


def _is_scalar_port_ref(val: Any) -> bool:
    """Return True if val is a scalar port ID or panel label rather than a list/dict."""
    return val not in (None, "") and not isinstance(val, (list, tuple, dict, bool))


def _is_positional_port_matrix(val: Any) -> bool:
    """Return True for Reyee positional port vectors like ['-1', '1', '0', ...]."""
    if not isinstance(val, (list, tuple)) or len(val) < 2:
        return False
    tokens: list[str] = []
    for item in val:
        if isinstance(item, (bool, dict, list, tuple)):
            return False
        tok = str(item).strip().lower()
        if tok not in _MATRIX_TOKENS:
            return False
        tokens.append(tok)
    return len(val) >= 4 or any(
        t in {"-1", "0", "u", "untag", "untagged", "t", "tag", "tagged"} for t in tokens
    )


def parse_port_configs(raw: Any) -> dict[str, dict[str, Any]]:
    """Parse per-port Interface Type, VLAN, Alias, and WAN IP mode from firmware payloads."""
    unwrapped = peel_wrapper(raw) if isinstance(raw, dict) else raw
    items: list[tuple[str | None, dict[str, Any]]] = []

    if isinstance(unwrapped, list):
        items = [(None, x) for x in unwrapped if isinstance(x, dict)]
    elif isinstance(unwrapped, dict):
        container = None
        for key in (
            "List",
            "list",
            "ports",
            "portList",
            "port_list",
            "vlanPort",
            "vlan_port",
            "port_vlan",
            "portVlan",
            "vlanPortList",
            "vlan_port_list",
            "switchVlan",
            "switch_vlan",
            "switchPort",
            "switch_port",
            "lanPort",
            "lan_port",
            "portBase",
            "port_base",
            "portAlias",
            "port_alias",
            "portDesc",
            "port_desc",
            "rg_switch",
            "l3_interface_info",
            "vlanList",
            "vlan_list",
            "interfaces",
            "portInfo",
            "port_info",
            "portCfg",
            "port_cfg",
            "data",
        ):
            if key in unwrapped and isinstance(unwrapped[key], (list, dict)):
                container = unwrapped[key]
                break
        if isinstance(container, list):
            items = [(None, x) for x in container if isinstance(x, dict)]
        elif isinstance(container, dict):
            items = [(str(k), v) for k, v in container.items() if isinstance(v, dict)]
        elif any(
            k in unwrapped
            for k in ("portId", "port_id", "lport", "panel_name", "pvid", "portAlias", "untagPort", "tagPort")
        ):
            items = [(None, unwrapped)]
        else:
            items = [(str(k), v) for k, v in unwrapped.items() if isinstance(v, dict)]

    out: dict[str, dict[str, Any]] = {}

    def _merge(key: str, cfg: dict[str, Any]) -> None:
        existing = out.setdefault(key, {})
        for fk, fv in cfg.items():
            if fk == "allowed_vlans":
                if fv and not existing.get("allowed_vlans"):
                    existing["allowed_vlans"] = list(fv)
            elif fv not in (None, "") and existing.get(fk) in (None, ""):
                existing[fk] = fv

    if isinstance(unwrapped, dict):
        for ak in ("portAlias", "port_alias", "aliasList", "portDesc", "port_desc", "descList"):
            arr = unwrapped.get(ak)
            if not isinstance(arr, list) or not (2 <= len(arr) <= 32):
                continue
            if any(isinstance(x, (bool, dict, list, tuple)) for x in arr):
                continue
            for idx, item in enumerate(arr):
                if item in (None, ""):
                    continue
                s = str(item).strip()
                if not s:
                    continue
                low_s = s.lower()
                if (
                    low_s in _GENERIC_PORT_LABELS
                    or re.fullmatch(r"(?:lan|wan|vlan|br-lan|eth|port)[-_./ ]?\d*(?:/wan\d+)?", low_s)
                ):
                    continue
                pid_s = str(idx + 1)
                _merge(
                    pid_s,
                    {
                        "port_id": pid_s,
                        "panel": None,
                        "interface_type": None,
                        "alias": s,
                        "pvid": None,
                        "allowed_vlans": [],
                        "wan_proto": None,
                    },
                )

    untag_fields = ("untagPort", "untag_port", "untagged", "untag", "untagPorts", "untag_ports", "accessPorts", "access_ports")
    tag_fields = ("tagPort", "tag_port", "tagged", "tag", "tagPorts", "tag_ports", "trunkPorts", "trunk_ports")
    mixed_fields = ("ports", "portList", "port_list", "member", "members", "portMembers")
    vlan_port_acc: dict[str, dict[str, list[str]]] = {}

    for fb_key, d in items:
        has_single_port = any(
            _is_scalar_port_ref(d.get(k))
            for k in ("portId", "port_id", "lport", "port", "panel_name", "panel", "portName")
        ) or bool(fb_key and re.fullmatch(r"(?:port[_-]?)?\d+", fb_key.strip(), re.IGNORECASE))
        raw_vid = (
            d.get("vlanid")
            if d.get("vlanid") is not None
            else d.get("vlanId")
            if d.get("vlanId") is not None
            else d.get("vlan_id")
            if d.get("vlan_id") is not None
            else d.get("vid")
            if d.get("vid") is not None
            else (
                d.get("vlan")
                if d.get("vlan") is not None and str(d.get("vlan")).strip().isdigit()
                else None
            )
        )
        raw_vid_or_pvid = raw_vid if raw_vid is not None else d.get("pvid")
        matrix_val = next(
            (
                d.get(mk)
                for mk in (
                    "port",
                    "ports",
                    "portList",
                    "port_list",
                    "member",
                    "members",
                    "portMembers",
                    "portStatus",
                    "port_status",
                )
                if _is_positional_port_matrix(d.get(mk))
            ),
            None,
        )
        if (
            not has_single_port
            and matrix_val is not None
            and raw_vid_or_pvid is not None
            and str(raw_vid_or_pvid).strip().lower() not in ("", "0", "none", "null")
        ):
            vid_s = str(raw_vid_or_pvid).strip()
            for idx, state_val in enumerate(matrix_val):
                ptok = str(idx + 1)
                sv = str(state_val).strip().lower()
                if sv in ("-1", "u", "untag", "untagged"):
                    slot = vlan_port_acc.setdefault(ptok, {"untagged": [], "tagged": []})
                    if vid_s not in slot["untagged"]:
                        slot["untagged"].append(vid_s)
                elif sv in ("1", "t", "tag", "tagged"):
                    slot = vlan_port_acc.setdefault(ptok, {"untagged": [], "tagged": []})
                    if vid_s not in slot["tagged"]:
                        slot["tagged"].append(vid_s)
            continue

        has_member_lists = any(d.get(k) not in (None, "", [], {}) for k in (*untag_fields, *tag_fields, *mixed_fields))
        if not has_single_port and raw_vid is not None and str(raw_vid).strip() and has_member_lists:
            vid_s = str(raw_vid).strip()
            for uf in untag_fields:
                for ptok, _ in _split_port_tokens(d.get(uf), force_tagged=False):
                    slot = vlan_port_acc.setdefault(ptok, {"untagged": [], "tagged": []})
                    if vid_s not in slot["untagged"]:
                        slot["untagged"].append(vid_s)
            for tf in tag_fields:
                for ptok, _ in _split_port_tokens(d.get(tf), force_tagged=True):
                    slot = vlan_port_acc.setdefault(ptok, {"untagged": [], "tagged": []})
                    if vid_s not in slot["tagged"]:
                        slot["tagged"].append(vid_s)
            for mf in mixed_fields:
                for ptok, is_tagged in _split_port_tokens(d.get(mf), force_tagged=None):
                    slot = vlan_port_acc.setdefault(ptok, {"untagged": [], "tagged": []})
                    bucket = "tagged" if is_tagged else "untagged"
                    if vid_s not in slot[bucket]:
                        slot[bucket].append(vid_s)
            continue

        pid_raw = next(
            (
                d.get(pk)
                for pk in ("portId", "port_id", "lport", "port", "id")
                if _is_scalar_port_ref(d.get(pk))
            ),
            None,
        )
        panel_fallback: str | None = None
        if pid_raw is None and fb_key:
            pm = re.fullmatch(r"(?:port[_-]?)?(\d+)", fb_key.strip(), re.IGNORECASE)
            if pm:
                pid_raw = pm.group(1)
            else:
                panel_fallback = fb_key.strip()

        pid = str(pid_raw).strip() if pid_raw is not None and str(pid_raw).strip() else None
        panel_raw = (
            d.get("panel_name")
            or d.get("panel")
            or d.get("portName")
            or d.get("ifname")
            or d.get("intf")
            or panel_fallback
        )
        panel = str(panel_raw).strip() if panel_raw not in (None, "") else None

        itype: str | None = None
        for tk in (
            "interfaceType",
            "intfType",
            "portType",
            "port_type",
            "vlanMode",
            "vlan_mode",
            "linkType",
            "link_type",
            "switchport_mode",
            "mode",
            "type",
        ):
            tv = d.get(tk)
            if not isinstance(tv, str):
                continue
            s = tv.strip().lower()
            if not s or s.isdigit():
                continue
            if "access" in s or "untag" in s:
                itype = "access"
                break
            if "trunk" in s or "tag" in s:
                itype = "trunk"
                break
            if "hybrid" in s:
                itype = "hybrid"
                break
            if s == "wan" or ("wan" in s and "vlan" not in s):
                itype = "wan"
                break

        alias: str | None = None
        for ak in (
            "alias",
            "interfaceAlias",
            "intfAlias",
            "portAlias",
            "port_alias",
            "portDesc",
            "port_desc",
            "portRemark",
            "port_remark",
            "desc",
            "description",
            "remark",
            "comment",
            "label",
            "name",
        ):
            if ak == "name" and not (pid or panel):
                continue
            av = d.get(ak)
            if av in (None, ""):
                continue
            s = str(av).strip()
            if not s:
                continue
            low_s = s.lower()
            if (
                low_s in _GENERIC_PORT_LABELS
                or (panel and low_s == panel.lower())
                or re.fullmatch(r"(?:lan|wan|vlan|br-lan|eth|port)[-_./ ]?\d*(?:/wan\d+)?", low_s)
            ):
                continue
            alias = s
            break

        pvid: str | None = None
        for pk in (
            "pvid",
            "vlanid",
            "vlanId",
            "vlan",
            "nativeVlan",
            "native_vlan",
            "defaultVlan",
            "default_vlan",
            "untag",
            "untagVlan",
            "untagged",
        ):
            pv = d.get(pk)
            if pv in (None, "", False):
                continue
            s = str(pv).strip()
            low = s.lower()
            if low in ("null", "none", "true", "0"):
                continue
            pvid = "default" if low in ("default", "default vlan", "default_vlan") else s
            break

        allowed: list[str] = []
        for avk in (
            "permitVlan",
            "permit_vlan",
            "allowVlan",
            "allow_vlan",
            "allowed_vlans",
            "tag",
            "tagged",
            "tagVlan",
            "vlanList",
            "vlans",
        ):
            cand = _expand_vlan_ids(d.get(avk))
            if cand:
                allowed = cand
                break

        wan_proto: str | None = None
        for wpk in ("proto", "wanProto", "ipMode", "ip_mode", "connectType"):
            wv = d.get(wpk)
            if not isinstance(wv, str):
                continue
            low = wv.strip().lower()
            if "static" in low:
                wan_proto = "static"
                break
            if "pppoe" in low:
                wan_proto = "pppoe"
                break
            if "dhcp" in low or "dynamic" in low:
                wan_proto = "dhcp"
                break

        if not any((itype, alias, pvid, allowed, wan_proto)):
            continue

        cfg = {
            "port_id": pid,
            "panel": panel,
            "interface_type": itype,
            "alias": alias,
            "pvid": pvid,
            "allowed_vlans": allowed,
            "wan_proto": wan_proto,
        }
        if pid:
            _merge(pid, cfg)
        if panel:
            _merge(f"panel:{panel.lower()}", cfg)

    for ptok, slot in vlan_port_acc.items():
        all_vids: list[str] = []
        for v in (*slot["untagged"], *slot["tagged"]):
            if v not in all_vids:
                all_vids.append(v)
        if not all_vids:
            continue
        p_id: str | None = None
        p_panel: str | None = None
        pm = re.fullmatch(r"(?:port[_-]?)?(\d+)", ptok.strip(), re.IGNORECASE)
        if pm:
            p_id = pm.group(1)
        else:
            p_panel = ptok.strip()
        is_hybrid = len(slot["untagged"]) > 1
        if slot["tagged"] or len(all_vids) > 1:
            v_itype = "hybrid" if is_hybrid else "trunk"
            v_pvid = slot["untagged"][0] if slot["untagged"] else all_vids[0]
            v_allowed = all_vids
        else:
            v_itype = "access"
            v_pvid = slot["untagged"][0]
            v_allowed = list(slot["untagged"])
        cfg = {
            "port_id": p_id,
            "panel": p_panel,
            "interface_type": v_itype,
            "alias": None,
            "pvid": v_pvid,
            "allowed_vlans": v_allowed,
            "wan_proto": None,
        }
        if p_id:
            _merge(p_id, cfg)
        if p_panel:
            _merge(f"panel:{p_panel.lower()}", cfg)

    return out


def flatten_topology(node: Any, out: list[dict[str, Any]], depth: int = 0) -> None:
    """Flatten nested local_topology tree into a list of Reyee devices."""
    if not isinstance(node, dict):
        return
    fw_raw = str(node.get("software") or "").strip()
    fw_short = fw_raw.split(";")[0].strip() if fw_raw else None
    out.append(
        {
            "name": node.get("name"),
            "type": node.get("deviceType"),
            "model": node.get("productClass"),
            "ip": node.get("manageIp"),
            "mac": normalize_mac(node.get("mac")),
            "sn": node.get("deviceSn"),
            "online": str(node.get("onlineStatus")).upper() == "ON",
            "parent_port": node.get("parentPort") or None,
            "uplink_port": node.get("uplinkPort") or None,
            "wireless_link": str(node.get("isWirelessLink") or "").lower() == "true",
            "firmware": fw_short,
            "forward_mode": node.get("forwardmode") or node.get("forwardMode") or None,
            "depth": depth,
        }
    )
    for child in node.get("children") or []:
        flatten_topology(child, out, depth + 1)


def _merge_topology_and_ap_list(
    topo: list[dict[str, Any]],
    ap_list: list[Any],
    clients: list[dict[str, Any]],
    gw_sn: str | None = None,
) -> list[dict[str, Any]]:
    """Enrich flattened local_topology entries with live devSta.get ap_list data."""
    merged: list[dict[str, Any]] = [dict(n) for n in topo if isinstance(n, dict)]
    by_sn: dict[str, dict[str, Any]] = {
        str(n["sn"]): n for n in merged if n.get("sn")
    }
    by_mac: dict[str, dict[str, Any]] = {
        str(n["mac"]): n for n in merged if n.get("mac")
    }

    ap_clients_by_name: dict[str, int] = {}
    for c in clients:
        ap_nm = str(c.get("access_point") or "").strip()
        if ap_nm:
            ap_clients_by_name[ap_nm] = ap_clients_by_name.get(ap_nm, 0) + 1

    for ap in ap_list:
        if not isinstance(ap, dict):
            continue
        sn = str(ap.get("serialNumber") or ap.get("sn") or "").strip()
        mac = normalize_mac(ap.get("mac"))
        node = (by_sn.get(sn) if sn else None) or (by_mac.get(mac) if mac else None)

        name = clean_name(ap.get("hostName") or ap.get("name"))
        model = str(ap.get("devModel") or ap.get("deviceType") or "").strip() or None
        ip = str(ap.get("ip") or "").strip() or None
        fw_raw = str(ap.get("software") or "").strip()
        fw_short = fw_raw.split(";")[0].strip() if fw_raw else None
        hw_ver = str(ap.get("hardware") or "").strip() or None
        prod = str(ap.get("product") or "").strip() or None
        fmode = str(ap.get("forwardMode") or "").strip() or None
        status_raw = ap.get("status")
        online = (
            str(status_raw).upper() == "ON"
            if status_raw is not None
            else (node.get("online", True) if node else True)
        )
        sta_num_raw = ap.get("staNum")
        sta_count: int | None = None
        if sta_num_raw not in (None, ""):
            try:
                sta_count = int(float(sta_num_raw))
            except (TypeError, ValueError):
                sta_count = None

        if node is None:
            is_gateway = bool(
                (gw_sn and sn and sn == str(gw_sn))
                or (prod and prod.upper() in ("EGW", "EG") and not by_sn)
            )
            node = {
                "name": name or model or sn,
                "type": prod or ("EGW" if is_gateway else "EAP"),
                "model": model,
                "ip": ip,
                "mac": mac or None,
                "sn": sn or None,
                "online": online,
                "parent_port": None,
                "uplink_port": None,
                "wireless_link": False,
                "firmware": fw_short,
                "forward_mode": fmode,
                "depth": 0 if is_gateway else 1,
            }
            merged.append(node)
            if sn:
                by_sn[sn] = node
            if mac:
                by_mac[mac] = node
        else:
            if name:
                node["name"] = name
            if model and not node.get("model"):
                node["model"] = model
            if ip:
                node["ip"] = ip
            if mac and not node.get("mac"):
                node["mac"] = mac
            if fw_short and not node.get("firmware"):
                node["firmware"] = fw_short
            if fmode and not node.get("forward_mode"):
                node["forward_mode"] = fmode
            if status_raw is not None:
                node["online"] = online

        if hw_ver:
            node["hardware"] = hw_ver
        role_val = fmode or node.get("forward_mode") or prod or node.get("type")
        if role_val:
            node["role"] = role_val
        if sta_count is not None:
            node["clients"] = sta_count

    for node in merged:
        if node.get("clients") is None:
            nm = str(node.get("name") or "").strip()
            if nm and nm in ap_clients_by_name:
                node["clients"] = ap_clients_by_name[nm]
        if not node.get("role"):
            node["role"] = node.get("forward_mode") or node.get("type")

    return merged


def parse_pppoe_log(entries: list[dict[str, Any]]) -> dict[str, Any]:
    """Parse pppoeLog entries for a WAN interface."""
    if not entries:
        return {}
    ordered = sorted(entries, key=lambda e: int(e.get("order", 0) or 0))
    last = ordered[-1]
    code = str(last.get("code"))
    if code == "5":
        status = "connected"
    elif code in ("11", "9"):
        status = "disconnected"
    else:
        status = "connecting"

    last_disc = next(
        (e.get("time") for e in reversed(ordered) if str(e.get("code")) in ("11", "9")), None
    )
    last_conn = next(
        (e.get("time") for e in reversed(ordered) if str(e.get("code")) == "5"), None
    )
    drops = sum(1 for e in ordered if str(e.get("code")) == "11")
    recent = [f"{e.get('time')} - {e.get('msg')}" for e in ordered[-6:]]
    return {
        "status": status,
        "last_disconnect": last_disc,
        "last_connect": last_conn,
        "drop_count": drops,
        "recent": recent,
    }


def _extract_wan_flow(flow_raw: Any) -> dict[str, dict[str, int]]:
    """Unwrap double-nested `flow interface_info` payload into {ifname: {up, down}}."""
    cur = peel_wrapper(flow_raw)
    if isinstance(cur, dict) and isinstance(cur.get("data"), dict):
        cur = cur["data"]
    if not isinstance(cur, dict):
        return {}

    out: dict[str, dict[str, int]] = {}
    for ifname, stats in cur.items():
        if not isinstance(stats, dict):
            continue
        if "up" in stats or "down" in stats or "rx" in stats or "tx" in stats:
            up_val = stats.get("up", stats.get("tx", 0))
            down_val = stats.get("down", stats.get("rx", 0))
            try:
                out[ifname] = {
                    "up": int(float(up_val or 0)),
                    "down": int(float(down_val or 0)),
                }
            except (TypeError, ValueError):
                continue
    return out


class ReyeeEGCoordinator(DataUpdateCoordinator[dict[str, Any]]):
    """Coordinator managing local polling and control for Ruijie Reyee EG105G-V3."""

    def __init__(self, hass: HomeAssistant, entry: Any, client: ReyeeEGClient) -> None:
        interval = entry.options.get(CONF_SCAN_INTERVAL, DEFAULT_SCAN_INTERVAL)
        super().__init__(
            hass,
            logger=_LOGGER,
            name=DOMAIN,
            update_interval=timedelta(seconds=int(interval)),
        )
        self.client = client
        self.entry = entry
        self._poll_count = 0
        self._sys_metric_probe_done = False
        self._sys_metric_spec: tuple[str, str, Any, bool] | None = None
        self._cpu_probe_done = False
        self._cpu_metric_spec: tuple[Any, ...] | None = None
        self._dhcp_probe_done = False
        self._dhcp_module: str | None = None
        self._port_cfg_probe_done = False
        self._port_cfg_specs: list[tuple[Any, ...]] = []
        self._js_clues_cache: dict[str, Any] | None = None
        self._last_seen: dict[str, float] = {}
        self._client_cache: dict[str, dict[str, Any]] = {}
        self._slow_cache: dict[str, Any] = {
            "topology": [],
            "pppoe": {},
            "ssids": [],
            "rate_limit": {"ul": "0", "dl": "0"},
            "led_on": True,
            "led_off_serials": [],
            "led_default_close": False,
            "led_devices": [],
            "net_names": {},
            "features": {},
            "vpn": {},
        }

    def invalidate_slow_cache(self) -> None:
        """Force slow-poll modules to refresh on the next poll."""
        self._poll_count = 0

    @property
    def consider_home_seconds(self) -> int:
        """Return device_tracker grace period in seconds."""
        return int(self.entry.options.get(CONF_CONSIDER_HOME, DEFAULT_CONSIDER_HOME))

    def is_mac_home(self, mac: str, now_mono: float | None = None) -> bool:
        """Return True if MAC is currently active or within consider_home grace window."""
        norm = normalize_mac(mac)
        last = self._last_seen.get(norm)
        if last is None:
            return False
        now = time.monotonic() if now_mono is None else now_mono
        return (now - last) <= self.consider_home_seconds

    async def _safe_get(self, module: str, data: Any = None) -> Any:
        try:
            res = await self.client.get_state(module, data)
            return None if is_error_reply(res) else res
        except ReyeeAuthError:
            raise
        except Exception:  # noqa: BLE001
            return None

    async def _safe_cfg(self, module: str, data: Any = None) -> Any:
        try:
            res = await self.client.get_config(module, data)
            return None if is_error_reply(res) else res
        except ReyeeAuthError:
            raise
        except Exception:  # noqa: BLE001
            return None

    async def _safe_raw(
        self, method: str, module: str, data: Any = None, no_parse: bool = False
    ) -> Any:
        try:
            res = await self.client.raw_cmd(method, module, data=data, no_parse=no_parse)
            if is_error_reply(res):
                return None
            return peel_wrapper(res)
        except ReyeeAuthError:
            raise
        except Exception:  # noqa: BLE001
            return None

    async def _get_js_clues(self) -> dict[str, Any]:
        """Inspect router eWeb frontend bundles once and cache discovered clues."""
        if self._js_clues_cache is not None:
            return self._js_clues_cache
        scan_fn = getattr(self.client, "scan_eweb_frontend_api_clues", None)
        if not callable(scan_fn):
            self._js_clues_cache = {}
            return {}
        try:
            res = await scan_fn()
            self._js_clues_cache = res if isinstance(res, dict) else {}
        except Exception:  # noqa: BLE001
            self._js_clues_cache = {}
        return self._js_clues_cache

    async def _safe_luci(self, controller: str, method: str, params: Any = None) -> Any:
        call_fn = getattr(self.client, "call_luci_api", None)
        if not callable(call_fn):
            return None
        try:
            res = await call_fn(controller, method, params=params)
            if is_error_reply(res):
                return None
            return peel_wrapper(res)
        except ReyeeAuthError:
            raise
        except Exception:  # noqa: BLE001
            return None

    async def _read_slow_modules(self, sysinfo: dict[str, Any], wan_lines: list[dict[str, Any]]) -> None:
        topo_raw = await self._safe_raw(
            "devSta.get", "local_topology", {"fromcache": "true", "caller": "eweb"}, no_parse=True
        )
        topo: list[dict[str, Any]] = []
        if isinstance(topo_raw, dict) and isinstance(topo_raw.get("topo"), dict):
            flatten_topology(topo_raw["topo"], topo)
        if topo:
            self._slow_cache["topology"] = topo

        pppoe: dict[str, Any] = {}
        for line in wan_lines:
            ifn = line.get("ifname")
            if not ifn:
                continue
            raw_pppoe = await self._safe_raw(
                "devSta.get", "pppoeLog", data={"intf_name": [ifn]}, no_parse=False
            )
            entries = None
            if isinstance(raw_pppoe, dict) and isinstance(raw_pppoe.get(ifn), list):
                entries = raw_pppoe[ifn]
            if entries:
                pppoe[ifn] = parse_pppoe_log(entries)
        if pppoe:
            self._slow_cache["pppoe"] = pppoe

        wireless = await self._safe_raw("acConfig.get", "wireless")
        ssids: list[dict[str, Any]] = []
        if isinstance(wireless, dict) and isinstance(wireless.get("ssidList"), list):
            for s in wireless["ssidList"]:
                if not isinstance(s, dict):
                    continue
                ssids.append(
                    {
                        "name": s.get("ssidName"),
                        "enabled": str(s.get("enable")).lower() == "true",
                        "hidden": str(s.get("ishidden")).lower() == "true",
                        "vlan": s.get("vlanId"),
                        "guest": str(s.get("guest")).lower() == "true",
                        "band": s.get("relatedRadio"),
                        "wlan_id": s.get("wlanId"),
                    }
                )
        if ssids or isinstance(wireless, dict):
            self._slow_cache["ssids"] = ssids

        wqos = await self._safe_raw("acConfig.get", "wqos", data={"groupId": "0"})
        if isinstance(wqos, list) and wqos:
            wqos = wqos[0]
        if isinstance(wqos, dict) and isinstance(wqos.get("ap_persta"), dict):
            ap = wqos["ap_persta"]
            self._slow_cache["rate_limit"] = {
                "ul": str(ap.get("ul", "0")),
                "dl": str(ap.get("dl", "0")),
            }

        led_raw = await self._safe_raw("acConfig.get", "devLed", data={"groupId": "0"})
        if isinstance(led_raw, dict):
            default_close = led_raw.get("led_all") == "close"
            off_serials: list[str] = []
            for item in led_raw.get("list") or []:
                if isinstance(item, dict) and item.get("sn") and item.get("led_all") == "close":
                    off_serials.append(str(item["sn"]))
            self._slow_cache["led_default_close"] = default_close
            self._slow_cache["led_on"] = not default_close
            self._slow_cache["led_off_serials"] = sorted(off_serials)

        active_topo = self._slow_cache["topology"]
        name_by_sn = {n.get("sn"): n.get("name") for n in active_topo if n.get("sn")}
        type_by_sn = {n.get("sn"): n.get("type") for n in active_topo if n.get("sn")}
        led_devices: list[dict[str, Any]] = []
        gw_sn = sysinfo.get("serial_num") or self.client.sn
        if gw_sn:
            led_devices.append(
                {
                    "sn": gw_sn,
                    "name": name_by_sn.get(gw_sn) or "Gateway",
                    "type": "gateway",
                }
            )
        enet = await self._safe_raw(
            "devSta.get",
            "enetCap",
            data={"obj": {"rg_device": {"wireless": ["ap_sta_max"]}}, "sn": []},
        )
        rows = enet.get("data") if isinstance(enet, dict) else None
        for item in rows or []:
            if not isinstance(item, dict):
                continue
            sn = item.get("sn")
            if sn and sn != gw_sn:
                led_devices.append(
                    {
                        "sn": sn,
                        "name": name_by_sn.get(sn) or f"AP {sn[-4:]}",
                        "type": type_by_sn.get(sn) or "AP",
                    }
                )
        if led_devices:
            self._slow_cache["led_devices"] = led_devices

        nt = await self._safe_raw("devConfig.get", "net_tml")
        net_names: dict[str, str] = {}
        if isinstance(nt, dict):
            for entry in nt.get("nt_info") or []:
                if isinstance(entry, dict) and entry.get("mac"):
                    nm = clean_name(entry.get("name"))
                    if nm:
                        net_names[normalize_mac(entry["mac"])] = nm
        if net_names:
            self._slow_cache["net_names"] = net_names

        feats: dict[str, dict[str, Any]] = {}
        for key, kind, field, on_val, _off_val, _name, _icon in ROUTER_FEATURES:
            cfg = (
                await self._safe_raw("acConfig.get", key, {"groupId": "0"})
                if kind == "ac"
                else await self._safe_raw("devConfig.get", key)
            )
            if isinstance(cfg, dict) and field in cfg:
                feats[key] = {"on": str(cfg.get(field)).lower() == on_val.lower(), "cfg": cfg}
        if feats:
            self._slow_cache["features"] = feats

        vpn: dict[str, dict[str, Any]] = {}
        for key, _name in VPN_SERVERS:
            cfg = await self._safe_raw("devConfig.get", key)
            if isinstance(cfg, dict) and "enable" in cfg:
                vpn[key] = {"on": str(cfg.get("enable")) == "1", "cfg": cfg}
        if vpn:
            self._slow_cache["vpn"] = vpn

    async def _async_update_data(self) -> dict[str, Any]:
        try:
            sysinfo = await self.client.get_state("sysinfo")
        except ReyeeAuthError as err:
            raise ConfigEntryAuthFailed(f"Authentication failed: {err}") from err
        except ReyeeConnectionError as err:
            raise UpdateFailed(f"Cannot reach router {self.client.host}: {err}") from err

        if not isinstance(sysinfo, dict):
            sysinfo = {}
        if sysinfo.get("serial_num"):
            self.client.sn = sysinfo["serial_num"]

        overview: Any = None
        if not self._sys_metric_probe_done:
            self._sys_metric_probe_done = True
            for method, module, req_data, no_parse in _SYSTEM_METRIC_CANDIDATES:
                cand = await self._safe_raw(method, module, req_data, no_parse=no_parse)
                if isinstance(cand, dict):
                    parsed = parse_system_metrics(sysinfo, cand)
                    if (
                        parsed.get("cpu_usage") is not None
                        or parsed.get("memory_usage") is not None
                        or parsed.get("uptime_seconds") is not None
                    ):
                        self._sys_metric_spec = (method, module, req_data, no_parse)
                        overview = cand
                        break
                    if overview is None:
                        overview = cand
        elif self._sys_metric_spec is not None:
            m, mod, req_d, np = self._sys_metric_spec
            overview = await self._safe_raw(m, mod, req_d, no_parse=np)

        luci_metrics: dict[str, Any] = {}
        luci_overview = await self._safe_luci("overview", "getDeviceInfo", None)
        if isinstance(luci_overview, dict):
            luci_metrics.update(luci_overview)
        if luci_metrics.get("uptime") is None:
            up_val = await self._safe_luci("overview", "getUptime", None)
            if isinstance(up_val, (int, float, str)) and not isinstance(up_val, bool):
                luci_metrics["uptime"] = up_val
        if luci_metrics.get("mem_total") is None and luci_metrics.get("mem_used") is None:
            diag_mem = await self._safe_luci("diagnose", "getMemAndIfaces", None)
            if isinstance(diag_mem, dict):
                for k, v in diag_mem.items():
                    luci_metrics.setdefault(k, v)

        system_metrics = parse_system_metrics(sysinfo, overview, luci_metrics or None)
        gw_sn = sysinfo.get("serial_num") or self.client.sn
        if system_metrics.get("cpu_usage") is None:
            if not self._cpu_probe_done:
                self._cpu_probe_done = True
                found_cpu: dict[str, Any] | None = None
                tried_luci: set[tuple[str, str]] = set()
                tried_cmd: set[str] = set()

                for ctrl, meth, params in _LUCI_CPU_CANDIDATES:
                    tried_luci.add((ctrl, meth))
                    cand = await self._safe_luci(ctrl, meth, params)
                    ext = _extract_cpu_from_reply(cand, gw_sn)
                    if ext and ext.get("cpu_usage") is not None:
                        self._cpu_metric_spec = ("luci", ctrl, meth, params)
                        found_cpu = ext
                        break

                if found_cpu is None:
                    for m, mod, req_d, np in _CPU_CMD_CANDIDATES:
                        tried_cmd.add(mod)
                        cand = await self._safe_raw(m, mod, req_d, no_parse=np)
                        ext = _extract_cpu_from_reply(cand, gw_sn)
                        if ext and ext.get("cpu_usage") is not None:
                            self._cpu_metric_spec = ("cmd", m, mod, req_d, np)
                            found_cpu = ext
                            break

                if found_cpu is None and callable(getattr(self.client, "scan_eweb_frontend_api_clues", None)):
                    clues = await self._get_js_clues()
                    for pair in clues.get("luci_calls") or []:
                        if not isinstance(pair, (list, tuple)) or len(pair) != 2:
                            continue
                        ctrl, meth = str(pair[0]), str(pair[1])
                        if (ctrl, meth) in tried_luci or not _is_safe_readonly_luci(ctrl, meth):
                            continue
                        tried_luci.add((ctrl, meth))
                        cand = await self._safe_luci(ctrl, meth, None)
                        ext = _extract_cpu_from_reply(cand, gw_sn)
                        if ext and ext.get("cpu_usage") is not None:
                            self._cpu_metric_spec = ("luci", ctrl, meth, None)
                            found_cpu = ext
                            break
                    if found_cpu is None:
                        for mod in clues.get("cmd_modules") or []:
                            smod = str(mod)
                            if smod in tried_cmd:
                                continue
                            tried_cmd.add(smod)
                            used_np = False
                            cand = await self._safe_raw("devSta.get", smod, no_parse=False)
                            ext = _extract_cpu_from_reply(cand, gw_sn)
                            if (
                                (ext is None or ext.get("cpu_usage") is None)
                                and cand in (None, {}, [], "")
                                and re.search(
                                    r"cpu|load|perf|stat|sys|mem|flow|monitor", smod, re.I
                                )
                            ):
                                used_np = True
                                cand = await self._safe_raw("devSta.get", smod, no_parse=True)
                                ext = _extract_cpu_from_reply(cand, gw_sn)
                            if ext and ext.get("cpu_usage") is not None:
                                self._cpu_metric_spec = ("cmd", "devSta.get", smod, None, used_np)
                                found_cpu = ext
                                break

                if found_cpu is not None:
                    system_metrics["cpu_usage"] = found_cpu["cpu_usage"]
            elif self._cpu_metric_spec is not None:
                spec = self._cpu_metric_spec
                cand = (
                    await self._safe_luci(spec[1], spec[2], spec[3])
                    if spec[0] == "luci"
                    else await self._safe_raw(spec[1], spec[2], spec[3], no_parse=spec[4])
                )
                ext = _extract_cpu_from_reply(cand, gw_sn)
                if ext and ext.get("cpu_usage") is not None:
                    system_metrics["cpu_usage"] = ext["cpu_usage"]

        if system_metrics.get("cpu_usage") is not None:
            system_metrics["cpu_source"] = "eweb"

        if self.entry.options.get(CONF_ENABLE_SNMP, DEFAULT_ENABLE_SNMP) and any(
            system_metrics.get(k) is None for k in ("cpu_usage", "memory_usage", "uptime_seconds")
        ):
            snmp_metrics = await async_fetch_ruijie_snmp_metrics(
                self.client.host,
                community=str(self.entry.options.get(CONF_SNMP_COMMUNITY, DEFAULT_SNMP_COMMUNITY)),
                port=int(self.entry.options.get(CONF_SNMP_PORT, DEFAULT_SNMP_PORT)),
            )
            for k in ("cpu_usage", "memory_usage", "uptime_seconds"):
                if system_metrics.get(k) is None and snmp_metrics.get(k) is not None:
                    system_metrics[k] = snmp_metrics[k]
                    if k == "cpu_usage":
                        system_metrics["cpu_source"] = "snmp"

        raw_arp = await self._safe_get("arp")
        arp_list = raw_arp.get("arpList", []) if isinstance(raw_arp, dict) else []

        ul_raw = await self._safe_raw(
            "devSta.get", "user_list", {"devType": "all", "dataType": "timely"}, no_parse=True
        )
        user_list = extract_list(ul_raw)

        remark_raw = await self._safe_raw("devConfig.get", "devRemark")
        remarks: dict[str, str] = {}
        for entry in extract_list(remark_raw):
            if isinstance(entry, dict) and entry.get("mac"):
                nm = clean_name(entry.get("name"))
                if nm:
                    remarks[normalize_mac(entry["mac"])] = nm

        flow_user_raw = await self._safe_raw(
            "devSta.get", "flow", {"func": "user_info"}, no_parse=True
        )
        rate_by_ip: dict[str, dict[str, int]] = {}
        if isinstance(flow_user_raw, dict):
            raw_user_list = flow_user_raw.get("list")
            if isinstance(raw_user_list, dict):
                user_flow_entries = list(raw_user_list.values())
            elif isinstance(raw_user_list, list):
                user_flow_entries = raw_user_list
            else:
                user_flow_entries = []
            for entry in user_flow_entries:
                if isinstance(entry, dict) and entry.get("ip"):
                    rate_by_ip[entry["ip"]] = {
                        "up": int(float(entry.get("up", 0) or 0)),
                        "down": int(float(entry.get("down", 0) or 0)),
                        "conns": int(float(entry.get("flowNum", 0) or 0)),
                    }

        net_cfg = await self._safe_cfg("network")
        vlans = parse_vlans(net_cfg)

        port_raw = await self._safe_get("port_status")
        ports: list[dict[str, Any]] = []
        if isinstance(port_raw, dict):
            raw_ports = port_raw.get("List") or port_raw.get("list") or []
            if isinstance(raw_ports, list):
                ports = [p for p in raw_ports if isinstance(p, dict)]
        elif isinstance(port_raw, list):
            ports = [p for p in port_raw if isinstance(p, dict)]

        port_configs: dict[str, dict[str, Any]] = {}

        def _merge_port_configs(parsed: dict[str, dict[str, Any]]) -> None:
            for pk, pcfg in parsed.items():
                dst = port_configs.setdefault(pk, {})
                for fk, fv in pcfg.items():
                    if fk == "allowed_vlans":
                        if fv and not dst.get("allowed_vlans"):
                            dst["allowed_vlans"] = list(fv)
                    elif fv not in (None, "") and dst.get(fk) in (None, ""):
                        dst[fk] = fv

        _merge_port_configs(parse_port_configs(ports))

        if not self._port_cfg_probe_done:
            self._port_cfg_probe_done = True
            seen_port_specs: set[tuple[str, str]] = set()
            tried_port_raw: set[tuple[str, str, bool]] = set()
            tried_port_luci: set[tuple[str, str]] = set()
            for method, mod, params, use_np in _PORT_CONFIG_CMD_CANDIDATES:
                tried_port_raw.add((method, mod, bool(use_np)))
                reply = await self._safe_raw(method, mod, params, no_parse=use_np)
                parsed = parse_port_configs(reply)
                if parsed:
                    _merge_port_configs(parsed)
                    spec_key = (method, mod)
                    if spec_key not in seen_port_specs:
                        seen_port_specs.add(spec_key)
                        self._port_cfg_specs.append(("cmd", method, mod, params, use_np))
            if callable(getattr(self.client, "call_luci_api", None)):
                for ctrl, lmethod, params in _LUCI_PORT_CANDIDATES:
                    tried_port_luci.add((ctrl.lower(), lmethod.lower()))
                    reply = await self._safe_luci(ctrl, lmethod, params)
                    parsed = parse_port_configs(reply)
                    if parsed:
                        _merge_port_configs(parsed)
                        spec_key = (f"luci:{ctrl}", lmethod)
                        if spec_key not in seen_port_specs:
                            seen_port_specs.add(spec_key)
                            self._port_cfg_specs.append(("luci", ctrl, lmethod, params))
            if callable(getattr(self.client, "scan_eweb_frontend_api_clues", None)):
                port_clues = await self._get_js_clues()
                for mod in port_clues.get("cmd_modules") or []:
                    smod = str(mod)
                    if not re.search(r"port|vlan|switch|lan|iface|interface|group", smod, re.I):
                        continue
                    for method, params, use_np in (
                        ("devConfig.get", None, False),
                        ("devSta.get", None, False),
                        ("devSta.get", None, True),
                        ("acConfig.get", {"groupId": "0"}, False),
                    ):
                        if (method, smod, use_np) in tried_port_raw:
                            continue
                        tried_port_raw.add((method, smod, use_np))
                        reply = await self._safe_raw(method, smod, params, no_parse=use_np)
                        parsed = parse_port_configs(reply)
                        if parsed:
                            _merge_port_configs(parsed)
                            spec_key = (method, smod)
                            if spec_key not in seen_port_specs:
                                seen_port_specs.add(spec_key)
                                self._port_cfg_specs.append(("cmd", method, smod, params, use_np))
                            break
                if callable(getattr(self.client, "call_luci_api", None)):
                    for pair in port_clues.get("luci_calls") or []:
                        if not isinstance(pair, (list, tuple)) or len(pair) != 2:
                            continue
                        ctrl, lmethod = str(pair[0]), str(pair[1])
                        if not re.search(r"port|vlan|switch|lan|iface|interface", f"{ctrl} {lmethod}", re.I):
                            continue
                        lkey = (ctrl.lower(), lmethod.lower())
                        if lkey in tried_port_luci or not _is_safe_readonly_luci(ctrl, lmethod):
                            continue
                        tried_port_luci.add(lkey)
                        reply = await self._safe_luci(ctrl, lmethod, None)
                        parsed = parse_port_configs(reply)
                        if parsed:
                            _merge_port_configs(parsed)
                            spec_key = (f"luci:{ctrl}", lmethod)
                            if spec_key not in seen_port_specs:
                                seen_port_specs.add(spec_key)
                                self._port_cfg_specs.append(("luci", ctrl, lmethod, None))
        else:
            for spec in self._port_cfg_specs:
                reply = (
                    await self._safe_luci(spec[1], spec[2], spec[3])
                    if spec[0] == "luci"
                    else await self._safe_raw(spec[1], spec[2], spec[3], no_parse=spec[4])
                )
                parsed = parse_port_configs(reply)
                if parsed:
                    _merge_port_configs(parsed)

        flow_if_raw = await self._safe_raw(
            "devSta.get", "flow", {"func": "interface_info"}, no_parse=True
        )
        wan_flow = _extract_wan_flow(flow_if_raw)
        flow_source: str | None = "eweb_flow" if wan_flow else None

        ipinfo = await self._safe_raw("devSta.get", "ipinfo", no_parse=True)
        if not isinstance(ipinfo, dict):
            ipinfo = {}

        nc = await self._safe_raw("devSta.get", "networkConnect", no_parse=False)
        conn_val = None
        if isinstance(nc, dict):
            # Reyee firmware deliberately/historically spells this key with 3 n's ("connnected").
            conn_val = nc.get("connnected") if "connnected" in nc else nc.get("connected")
        internet_up = str(conn_val).lower() == "true" if conn_val is not None else False

        mllb_live = await self._safe_get("mllb", {"getype": "0"})
        mllb_cfg = await self._safe_cfg("mllb")
        mllb: dict[str, Any] = {}
        if isinstance(mllb_live, dict) and mllb_live:
            mllb = mllb_live
        elif isinstance(mllb_cfg, dict):
            mllb = peel_wrapper(mllb_cfg) if isinstance(peel_wrapper(mllb_cfg), dict) else mllb_cfg
        wan_lines = [w for w in (mllb.get("master_list") or []) if isinstance(w, dict)]
        active_wan = mllb.get("intf")
        if not active_wan and wan_lines:
            master_line = next((w for w in wan_lines if str(w.get("m")) == "1"), wan_lines[0])
            active_wan = master_line.get("ifname")

        # Single-WAN firmware (or unconfigured mllb) fallback chain
        if not active_wan and isinstance(ipinfo, dict):
            wan_keys = sorted(ipinfo.keys(), key=lambda k: (0 if str(k).lower().startswith("wan") else 1, str(k)))
            for k in wan_keys:
                if isinstance(ipinfo[k], dict) and ipinfo[k].get("ip"):
                    active_wan = str(k)
                    break
        if not active_wan and wan_flow:
            active_wan = next(iter(wan_flow.keys()))
        if not active_wan and ports:
            for port in ports:
                if port.get("status") == "on" and (
                    "wan" in str(port.get("name", "")).lower()
                    or "wan" in str(port.get("panel_name", "")).lower()
                ):
                    pname = str(port.get("name") or port.get("panel_name") or "wan").lower()
                    active_wan = "wan" if "wan" in pname and not pname.endswith(("1", "2")) else pname
                    break
        if not active_wan:
            active_wan = "wan" if internet_up else "disconnected"

        if not wan_lines and active_wan not in (None, "disconnected"):
            wan_lines = [{"ifname": active_wan, "m": "1"}]
            for extra_k in list(ipinfo.keys()) + list(wan_flow.keys()):
                if str(extra_k).lower().startswith("wan") and str(extra_k) != active_wan:
                    if not any(w.get("ifname") == extra_k for w in wan_lines):
                        wan_lines.append({"ifname": str(extra_k), "m": "0"})

        # Overview down_rate/up_rate fallback when flow module is absent
        if not wan_flow and isinstance(overview, dict) and active_wan not in (None, "disconnected"):
            ov_inner = peel_wrapper(overview) if isinstance(peel_wrapper(overview), dict) else overview
            if isinstance(ov_inner, dict) and ("down_rate" in ov_inner or "up_rate" in ov_inner):
                dr = parse_number(ov_inner.get("down_rate")) or 0.0
                ur = parse_number(ov_inner.get("up_rate")) or 0.0
                wan_flow[active_wan] = {"down": int(dr), "up": int(ur)}
                flow_source = "eweb_overview"

        if self._poll_count % SLOW_POLL_CYCLES == 0:
            await self._read_slow_modules(sysinfo, wan_lines)
        self._poll_count += 1

        ac_raw = await self._safe_raw("devConfig.get", "access_ctrl")
        blocks: list[dict[str, Any]] = []
        firewall_rules: list[dict[str, Any]] = []
        blocked_macs: set[str] = set()
        if isinstance(ac_raw, dict):
            for rule in ac_raw.get("list") or []:
                if not isinstance(rule, dict):
                    continue
                mac = normalize_mac(rule.get("mac"))
                enabled = str(rule.get("enable")) == "1"
                by = str(rule.get("by") or "").lower()
                if rule.get("target") == "REJECT" and mac and by != "ip":
                    if enabled:
                        blocked_macs.add(mac)
                    blocks.append(
                        {
                            "mac": mac,
                            "name": rule.get("ruleName") or mac.upper(),
                            "uuid": rule.get("uuid"),
                            "enabled": enabled,
                            "raw": rule,
                        }
                    )
                else:
                    firewall_rules.append(
                        {
                            "name": rule.get("ruleName") or rule.get("uuid") or "Rule",
                            "uuid": rule.get("uuid"),
                            "enabled": enabled,
                            "target": rule.get("target"),
                            "by": by or None,
                            "src": rule.get("src"),
                            "dest": rule.get("dest"),
                            "raw": rule,
                        }
                    )

        fc_raw = await self._safe_cfg("flowctrl")
        flowctrl = peel_wrapper(fc_raw) if isinstance(fc_raw, dict) else {}
        if not isinstance(flowctrl, dict):
            flowctrl = {}

        pm_raw = await self._safe_cfg("port_mapping")
        pm_data = peel_wrapper(pm_raw) if isinstance(pm_raw, dict) else {}
        port_forwards = (
            [r for r in (pm_data.get("portMapping") or []) if isinstance(r, dict)]
            if isinstance(pm_data, dict)
            else []
        )

        # Merge clients from ARP + user_list + sta_list + DHCP leases + remarks + net_tml + flow
        net_names = self._slow_cache["net_names"]

        dhcp_raw: Any = None
        if not self._dhcp_probe_done:
            self._dhcp_probe_done = True
            for mod in _DHCP_MODULE_CANDIDATES:
                cand = await self._safe_raw("devSta.get", mod, no_parse=False)
                if cand is not None and (
                    isinstance(cand, list)
                    or (isinstance(cand, dict) and any(k in cand for k in ("list", "List", "dhcpList", "data")))
                ):
                    self._dhcp_module = mod
                    dhcp_raw = cand
                    break
        elif self._dhcp_module is not None:
            dhcp_raw = await self._safe_raw("devSta.get", self._dhcp_module, no_parse=False)

        dhcp_entries = extract_list(dhcp_raw)
        if not dhcp_entries and isinstance(dhcp_raw, dict) and isinstance(dhcp_raw.get("dhcpList"), list):
            dhcp_entries = dhcp_raw["dhcpList"]
        dhcp_by_mac: dict[str, dict[str, Any]] = {}
        for d_entry in dhcp_entries:
            if not isinstance(d_entry, dict):
                continue
            dmac = normalize_mac(
                d_entry.get("mac") or d_entry.get("macaddr") or d_entry.get("hwaddr") or d_entry.get("hardware")
            )
            if not dmac:
                continue
            dhcp_by_mac[dmac] = {
                "hostname": clean_name(
                    d_entry.get("hostname")
                    or d_entry.get("hostName")
                    or d_entry.get("name")
                    or d_entry.get("host")
                ),
                "ip": d_entry.get("ip") or d_entry.get("ipaddr") or d_entry.get("address"),
            }

        sta_list: list[Any] = []
        if not user_list:
            sta_raw = await self._safe_raw("devSta.get", "sta_list", no_parse=True)
            sta_list = extract_list(sta_raw)

        ul_by_mac: dict[str, dict[str, Any]] = {
            normalize_mac(u.get("mac")): u
            for u in sta_list
            if isinstance(u, dict) and u.get("mac")
        }
        for u in user_list:
            if isinstance(u, dict) and u.get("mac"):
                ul_by_mac[normalize_mac(u.get("mac"))] = u

        clients: list[dict[str, Any]] = []
        vlan_counts: dict[str, int] = {}
        seen_macs: set[str] = set()
        now_mono = time.monotonic()

        def _build_client(mac: str, ip: str | None, intf: str | None, u: dict[str, Any] | None) -> dict[str, Any]:
            v = match_vlan(ip, vlans, intf)
            vname = v["name"] if v else (intf or "LAN")
            u = u or {}
            dhcp_info = dhcp_by_mac.get(mac, {})
            name = (
                remarks.get(mac)
                or net_names.get(mac)
                or clean_name(u.get("hostName"))
                or clean_name(u.get("hostname"))
                or dhcp_info.get("hostname")
                or mac.upper()
            )
            ctype = str(u.get("connectType") or "").lower()
            has_wifi_meta = bool(clean_name(u.get("ssid")) or u.get("rssi"))
            connection = (
                "wireless"
                if ctype == "wireless" or (not ctype and has_wifi_meta)
                else "wired"
                if ctype in ("wire", "wired")
                else None
            )
            rate = rate_by_ip.get(ip or "", {})
            client = {
                "mac": mac,
                "ip": ip,
                "name": name,
                "vlan": vname,
                "vlan_id": v["vlan_id"] if v else None,
                "connection": connection,
                "access_point": clean_name(u.get("deviceAliasName")),
                "ssid": clean_name(u.get("ssid")),
                "band": clean_name(u.get("band")),
                "rssi": u.get("rssi") or None,
                "switch_port": u.get("port") or None,
                "online_since": u.get("onlinetime") or u.get("onlineTime") or None,
                "rate_up": rate.get("up", 0),
                "rate_down": rate.get("down", 0),
                "conns": rate.get("conns", 0),
                "blocked": mac in blocked_macs,
                "online": True,
            }
            self._last_seen[mac] = now_mono
            self._client_cache[mac] = client
            return client

        for arp_entry in arp_list:
            if not isinstance(arp_entry, dict):
                continue
            intf_l = str(arp_entry.get("intf") or "").strip().lower()
            if intf_l.startswith("br-wan") or intf_l in ("wan", "wan1", "wan2", "pppoe-wan"):
                continue
            mac = normalize_mac(arp_entry.get("hardware") or arp_entry.get("mac"))
            if not mac or mac in seen_macs:
                continue
            seen_macs.add(mac)
            client = _build_client(
                mac,
                arp_entry.get("address") or arp_entry.get("ip"),
                arp_entry.get("intf"),
                ul_by_mac.get(mac),
            )
            clients.append(client)
            vlan_counts[client["vlan"]] = vlan_counts.get(client["vlan"], 0) + 1

        for mac, u in ul_by_mac.items():
            if not mac or mac in seen_macs:
                continue
            seen_macs.add(mac)
            client = _build_client(mac, u.get("userIp") or u.get("ip"), None, u)
            clients.append(client)
            vlan_counts[client["vlan"]] = vlan_counts.get(client["vlan"], 0) + 1

        ssids_list = self._slow_cache["ssids"]
        vlan_ids_str = {str(v.get("vlan_id")) for v in vlans if v.get("vlan_id") is not None}
        vlan_summaries: list[dict[str, Any]] = []
        for v in vlans:
            vid_str = str(v.get("vlan_id") or "")
            vname_l = str(v.get("name") or "").lower()
            linked_ssids = []
            for s in ssids_list:
                svid = str(s.get("vlan") or "")
                matches_vid = svid != "" and svid == vid_str
                matches_main_default = svid == "1" and "1" not in vlan_ids_str and vname_l == "main"
                if matches_vid or matches_main_default:
                    linked_ssids.append(
                        {
                            "name": s.get("name"),
                            "enabled": bool(s.get("enabled")),
                            "wlan_id": s.get("wlan_id"),
                        }
                    )

            isolated = False
            if vid_str:
                vlan_tok = f"vlan{vid_str}".lower()
                for fw in firewall_rules:
                    if not fw.get("enabled") or str(fw.get("target") or "").upper() != "REJECT":
                        continue
                    src_tokens = [t.strip().lower() for t in str(fw.get("src") or "").split(",")]
                    if vlan_tok in src_tokens:
                        isolated = True
                        break

            vlan_summaries.append(
                {
                    "name": v["name"],
                    "vlan_id": v.get("vlan_id"),
                    "cidr": v.get("cidr"),
                    "gateway": v.get("gateway"),
                    "dhcp_from": v.get("dhcp_from"),
                    "lease_min": v.get("lease_min"),
                    "max_hosts": v.get("max_hosts"),
                    "count": vlan_counts.get(v["name"], 0),
                    "isolated": isolated,
                    "ssids": linked_ssids,
                }
            )

        ap_list_raw = await self._safe_raw("devSta.get", "ap_list", no_parse=False)
        merged_topology = _merge_topology_and_ap_list(
            self._slow_cache["topology"],
            extract_list(ap_list_raw),
            clients,
            gw_sn=gw_sn,
        )

        # Determine public IP from ipinfo or sysinfo fallback
        wan_ip = sysinfo.get("wan_ip")
        if active_wan and isinstance(ipinfo.get(active_wan), dict):
            wan_ip = ipinfo[active_wan].get("ip") or wan_ip

        total_down = sum(v.get("down", 0) for v in wan_flow.values())
        total_up = sum(v.get("up", 0) for v in wan_flow.values())

        return {
            "sysinfo": sysinfo,
            "system_metrics": system_metrics,
            "clients": clients,
            "client_cache": self._client_cache,
            "vlans": vlans,
            "vlan_counts": vlan_counts,
            "vlan_summaries": vlan_summaries,
            "ports": ports,
            "port_configs": port_configs,
            "wan_flow": wan_flow,
            "total_wan_flow": {"down": total_down, "up": total_up},
            "flow_source": flow_source,
            "ipinfo": ipinfo,
            "internet_up": internet_up,
            "wan_lines": wan_lines,
            "active_wan": active_wan,
            "wan_ip": wan_ip,
            "mllb": mllb,
            "flowctrl": flowctrl,
            "port_forwards": port_forwards,
            "blocks": blocks,
            "firewall_rules": firewall_rules,
            "topology": merged_topology,
            "pppoe": self._slow_cache["pppoe"],
            "ssids": self._slow_cache["ssids"],
            "rate_limit": self._slow_cache["rate_limit"],
            "led_on": self._slow_cache["led_on"],
            "led_off_serials": self._slow_cache["led_off_serials"],
            "led_default_close": self._slow_cache["led_default_close"],
            "led_devices": self._slow_cache["led_devices"],
            "features": self._slow_cache["features"],
            "vpn": self._slow_cache["vpn"],
        }

    # ── Control methods ───────────────────────────────────────────────────
    async def async_set_primary_wan(self, ifname: str) -> None:
        """Switch primary WAN interface."""
        cfg = await self._safe_cfg("mllb")
        data = peel_wrapper(cfg) if isinstance(cfg, dict) else {}
        if not isinstance(data, dict) or not data.get("master_list"):
            raise HomeAssistantError("Could not read current WAN multi-WAN config")
        await self.client.set_config("mllb", build_primary_wan_payload(data, ifname))
        self.invalidate_slow_cache()
        await self.async_request_refresh()

    async def async_set_forced_switch(self, enabled: bool) -> None:
        """Toggle strict WAN failover (backup_discon)."""
        cfg = await self._safe_cfg("mllb")
        data = peel_wrapper(cfg) if isinstance(cfg, dict) else {}
        if not isinstance(data, dict) or not data:
            raise HomeAssistantError("Could not read current WAN multi-WAN config")
        await self.client.set_config("mllb", build_forced_switch_payload(data, enabled))
        await self.async_request_refresh()

    async def async_set_flow_control(self, enabled: bool) -> None:
        """Toggle router bandwidth flow control."""
        cfg = await self._safe_cfg("flowctrl")
        data = peel_wrapper(cfg) if isinstance(cfg, dict) else {}
        if not isinstance(data, dict) or not data:
            raise HomeAssistantError("Could not read current flowctrl config")
        await self.client.set_config("flowctrl", build_flow_control_payload(data, enabled))
        await self.async_request_refresh()

    async def async_set_p2p_control(self, enabled: bool) -> None:
        """Toggle P2P traffic control."""
        cfg = await self._safe_cfg("flowctrl")
        data = peel_wrapper(cfg) if isinstance(cfg, dict) else {}
        if not isinstance(data, dict) or not data:
            raise HomeAssistantError("Could not read current flowctrl config")
        await self.client.set_config("flowctrl", build_p2p_control_payload(data, enabled))
        await self.async_request_refresh()

    async def async_set_feature(self, feature_key: str, enabled: bool) -> None:
        """Toggle a router feature switch (Hardware NAT, SIP ALG, IGMP Proxy, etc.)."""
        spec = next((f for f in ROUTER_FEATURES if f[0] == feature_key), None)
        if not spec:
            raise HomeAssistantError(f"Unknown router feature: {feature_key}")
        key, kind, field, on_val, off_val, _name, _icon = spec
        cfg = (
            await self._safe_raw("acConfig.get", key, {"groupId": "0"})
            if kind == "ac"
            else await self._safe_raw("devConfig.get", key)
        )
        if not isinstance(cfg, dict):
            raise HomeAssistantError(f"Could not read config for {key}")
        payload = build_feature_toggle_payload(
            cfg, field, on_val, off_val, enabled, ac=(kind == "ac")
        )
        if kind == "ac":
            await self.client.set_ac_config(key, payload)
        else:
            await self.client.set_config(key, payload)
        self.invalidate_slow_cache()
        await self.async_request_refresh()

    async def async_set_vpn_server(self, vpn_key: str, enabled: bool) -> None:
        """Enable or disable a VPN server (OpenVPN/L2TP/PPTP)."""
        cfg = await self._safe_raw("devConfig.get", vpn_key)
        if not isinstance(cfg, dict):
            raise HomeAssistantError(f"Could not read config for {vpn_key}")
        await self.client.set_config(vpn_key, build_vpn_toggle_payload(cfg, enabled))
        self.invalidate_slow_cache()
        await self.async_request_refresh()

    async def async_set_ssid_enabled(self, wlan_id: str | int, enabled: bool) -> None:
        """Enable or disable a WiFi SSID via AC controller."""
        cfg = await self._safe_raw("acConfig.get", "wireless", {"groupId": "0"})
        if not isinstance(cfg, dict):
            cfg = await self._safe_raw("acConfig.get", "wireless")
        if not isinstance(cfg, dict) or not cfg.get("ssidList"):
            raise HomeAssistantError("Could not read current AC wireless config")
        await self.client.set_ac_config(
            "wireless", build_ssid_toggle_payload(cfg, wlan_id, enabled)
        )
        self.invalidate_slow_cache()
        await self.async_request_refresh()

    async def async_set_rate_limit(self, up_kbps: int, down_kbps: int) -> None:
        """Set global wireless per-station upload/download limit in kbps."""
        await self.client.update_ac_config("wqos", build_rate_limit_payload(up_kbps, down_kbps))
        self.invalidate_slow_cache()
        await self.async_request_refresh()

    async def async_set_all_leds(self, on: bool) -> None:
        """Turn all managed device LEDs on or off."""
        await self.client.set_ac_config("devLed", build_led_all_payload(on))
        self.invalidate_slow_cache()
        await self.async_request_refresh()

    async def async_set_device_led(self, serial: str, on: bool) -> None:
        """Turn a single device LED on or off."""
        off = set((self.data or {}).get("led_off_serials", []))
        if on:
            off.discard(serial)
        else:
            off.add(serial)
        await self.client.set_ac_config("devLed", build_led_device_payload(off))
        self.invalidate_slow_cache()
        await self.async_request_refresh()

    async def async_block_client(self, mac: str, name: str | None = None) -> None:
        """Block a client MAC address from accessing WAN."""
        norm = normalize_mac(mac)
        if not norm:
            raise HomeAssistantError(f"Invalid MAC address: {mac}")
        # If a disabled rule already exists for this MAC, enable it cleanly.
        for block in (self.data or {}).get("blocks", []):
            if block.get("mac") == norm and block.get("raw"):
                if not block.get("enabled"):
                    await self.client.set_config(
                        "access_ctrl", build_access_rule_toggle_payload(block["raw"], True)
                    )
                    await self.async_request_refresh()
                return
        rule_name = (name or norm).replace(":", "")[:32]
        await self.client.add_config("access_ctrl", build_block_mac_payload(norm, rule_name))
        await self.async_request_refresh()

    async def async_unblock_client(self, mac: str) -> None:
        """Delete access_ctrl block rules matching a MAC address."""
        norm = normalize_mac(mac)
        ac = await self._safe_raw("devConfig.get", "access_ctrl")
        rules = ac.get("list", []) if isinstance(ac, dict) else []
        uuids = [
            r.get("uuid")
            for r in rules
            if isinstance(r, dict) and normalize_mac(r.get("mac")) == norm and r.get("uuid")
        ]
        if not uuids:
            raise HomeAssistantError(f"No block rule found for MAC {norm}")
        await self.client.del_config("access_ctrl", {"uuid": uuids})
        await self.async_request_refresh()

    async def async_set_block_rule_enabled(self, uuid: str, enabled: bool) -> None:
        """Enable or disable an existing access_ctrl rule by UUID."""
        ac = await self._safe_raw("devConfig.get", "access_ctrl")
        rules = ac.get("list", []) if isinstance(ac, dict) else []
        target = next(
            (r for r in rules if isinstance(r, dict) and str(r.get("uuid")) == str(uuid)), None
        )
        if not target:
            raise HomeAssistantError(f"Block rule {uuid} not found")
        await self.client.set_config(
            "access_ctrl", build_access_rule_toggle_payload(target, enabled)
        )
        await self.async_request_refresh()

    async def async_add_port_forward(self, rule: dict[str, Any]) -> None:
        """Add or replace a port-forwarding rule by name."""
        cfg = await self._safe_cfg("port_mapping")
        data = peel_wrapper(cfg) if isinstance(cfg, dict) else {}
        if not isinstance(data, dict):
            data = {}
        await self.client.set_config("port_mapping", build_port_forward_add_payload(data, rule))
        await self.async_request_refresh()

    async def async_remove_port_forward(self, rule_name: str) -> None:
        """Remove a port-forwarding rule by name."""
        cfg = await self._safe_cfg("port_mapping")
        data = peel_wrapper(cfg) if isinstance(cfg, dict) else {}
        if not isinstance(data, dict):
            raise HomeAssistantError("Could not read current port_mapping config")
        await self.client.set_config(
            "port_mapping", build_port_forward_remove_payload(data, rule_name)
        )
        await self.async_request_refresh()

    async def async_reboot(self) -> None:
        """Reboot the EG105G router."""
        gw_sn = (self.data or {}).get("sysinfo", {}).get("serial_num") or self.client.sn
        await self.client.reboot(serial_num=gw_sn)

    async def async_deep_probe(self, hass: HomeAssistant) -> dict[str, Any]:
        """Sweep read-only eWeb API modules and publish a persistent notification."""
        hits: list[tuple[str, str]] = []
        empties: list[str] = []
        errors: list[str] = []
        probed_cmd_mods: set[str] = set()
        probed_cmd_pairs: set[tuple[str, str, bool]] = set()
        probed_luci_pairs: set[tuple[str, str]] = set()

        def _append_unique(target: list[str], label: str) -> None:
            if label not in target:
                target.append(label)

        async def _sample_eweb_flow() -> dict[str, dict[str, int]]:
            try:
                raw = await self._safe_raw(
                    "devSta.get", "flow", {"func": "interface_info"}, no_parse=True
                )
                return _extract_wan_flow(raw)
            except Exception:  # noqa: BLE001
                return {}

        eweb_flow_t0 = await _sample_eweb_flow()
        t0_mono = time.monotonic()

        for method, module, data, no_parse in (
            *_PROBE_SPECS,
            *_PROBE_EXTRA_CPU_SPECS,
            *_PORT_CONFIG_CMD_CANDIDATES,
        ):
            cmd_key = (method, module, bool(no_parse))
            if cmd_key in probed_cmd_pairs and data is None:
                continue
            probed_cmd_pairs.add(cmd_key)
            if method in ("devSta.get", "devConfig.get"):
                probed_cmd_mods.add(f"{method}:{module}")
            try:
                body = await self.client.raw_cmd(method, module, data=data, no_parse=no_parse)
            except Exception as err:  # noqa: BLE001
                body = {"_error": str(err)}

            label = f"{method} {module}"
            if data:
                label += f" {json.dumps(data, ensure_ascii=False)}"

            if is_error_reply(body):
                _append_unique(errors, label)
            else:
                payload = peel_wrapper(body)
                if payload in (None, {}, [], "") or _is_empty_config_stub(payload):
                    _append_unique(empties, label)
                else:
                    safe_payload = _redact_sensitive(payload)
                    hits.append((label, json.dumps(safe_payload, ensure_ascii=False)[:1500]))

        call_luci = getattr(self.client, "call_luci_api", None)
        if callable(call_luci):
            for ctrl, luci_method, params in (*_LUCI_PROBE_SPECS, *_LUCI_CPU_CANDIDATES, *_LUCI_PORT_CANDIDATES):
                if (ctrl.lower(), luci_method.lower()) in probed_luci_pairs and params is None:
                    continue
                probed_luci_pairs.add((ctrl.lower(), luci_method.lower()))
                try:
                    body = await call_luci(ctrl, luci_method, params=params)
                except Exception as err:  # noqa: BLE001
                    body = {"_error": str(err)}

                label = f"api/{ctrl} {luci_method}"
                if params:
                    label += f" {json.dumps(params, ensure_ascii=False)}"

                if is_error_reply(body):
                    _append_unique(errors, label)
                else:
                    payload = peel_wrapper(body)
                    if (payload in (None, {}, [], "") and payload != 0) or _is_empty_config_stub(payload):
                        _append_unique(empties, label)
                    else:
                        safe_payload = _redact_sensitive(payload)
                        hits.append((label, json.dumps(safe_payload, ensure_ascii=False)[:1500]))

        scan_section = ""
        clues: dict[str, Any] = {}
        scan_fn = getattr(self.client, "scan_eweb_frontend_api_clues", None)
        if callable(scan_fn):
            try:
                clues = await scan_fn()
                if isinstance(clues, dict):
                    self._js_clues_cache = clues
            except Exception:  # noqa: BLE001
                clues = {}

        if callable(call_luci) and clues.get("luci_calls"):
            luci_extra_count = 0
            for pair in clues["luci_calls"]:
                if luci_extra_count >= 20:
                    break
                if not isinstance(pair, (list, tuple)) or len(pair) != 2:
                    continue
                ctrl, luci_method = str(pair[0]), str(pair[1])
                key = (ctrl.lower(), luci_method.lower())
                if key in probed_luci_pairs or not _is_safe_readonly_luci(ctrl, luci_method):
                    continue
                probed_luci_pairs.add(key)
                luci_extra_count += 1
                try:
                    body = await call_luci(ctrl, luci_method, params=None)
                except Exception as err:  # noqa: BLE001
                    body = {"_error": str(err)}
                label = f"api/{ctrl} {luci_method} [JS]"
                if is_error_reply(body):
                    _append_unique(errors, label)
                else:
                    payload = peel_wrapper(body)
                    if (payload in (None, {}, [], "") and payload != 0) or _is_empty_config_stub(payload):
                        _append_unique(empties, label)
                    else:
                        safe_payload = _redact_sensitive(payload)
                        hits.append((label, json.dumps(safe_payload, ensure_ascii=False)[:1500]))

        if clues.get("cmd_modules"):
            cmd_extra_count = 0
            for mod in clues["cmd_modules"]:
                if cmd_extra_count >= 20:
                    break
                smod = str(mod)
                is_port_mod = bool(re.search(r"port|vlan|switch|lan|iface|interface|group", smod, re.I))
                methods_to_try = ("devConfig.get", "devSta.get") if is_port_mod else ("devSta.get",)
                for rpc_m in methods_to_try:
                    mkey = f"{rpc_m}:{smod}"
                    if mkey in probed_cmd_mods:
                        continue
                    probed_cmd_mods.add(mkey)
                    cmd_extra_count += 1
                    try:
                        body = await self.client.raw_cmd(rpc_m, smod, no_parse=False)
                    except Exception as err:  # noqa: BLE001
                        body = {"_error": str(err)}
                    if not is_error_reply(body) and peel_wrapper(body) in (None, {}, [], ""):
                        try:
                            body_np = await self.client.raw_cmd(rpc_m, smod, no_parse=True)
                            if not is_error_reply(body_np) and peel_wrapper(body_np) not in (
                                None,
                                {},
                                [],
                                "",
                            ):
                                body = body_np
                        except Exception:  # noqa: BLE001
                            pass
                    label = f"{rpc_m} {smod} [JS]"
                    if is_error_reply(body):
                        _append_unique(errors, label)
                    else:
                        payload = peel_wrapper(body)
                        if payload in (None, {}, [], "") or _is_empty_config_stub(payload):
                            _append_unique(empties, label)
                        else:
                            safe_payload = _redact_sensitive(payload)
                            hits.append((label, json.dumps(safe_payload, ensure_ascii=False)[:1500]))

        if clues:
            scan_section = (
                "\n### 🔎 eWeb Frontend JS API Clues\n```json\n"
                + json.dumps(_redact_sensitive(clues), ensure_ascii=False)[:4000]
                + "\n```\n"
            )

        lines = [
            f"## Ruijie Reyee EG105G Deep Probe ({self.client.host})\n",
            f"**{len(hits)} modules returned data**, {len(empties)} empty, {len(errors)} unavailable.\n",
        ]
        for label, preview in hits:
            lines.append(f"### ✅ `{label}`\n```json\n{preview}\n```\n")
        if empties:
            lines.append(f"\n**Empty:** {', '.join(empties)}\n")
        if errors:
            lines.append(f"\n**Unavailable/Error:** {', '.join(errors)}\n")
        if scan_section:
            lines.append(scan_section)
        if clues.get("flow_snippets"):
            lines.append(
                "\n### 🔬 eWeb JS Flow Formula Clues\n```json\n"
                + json.dumps(_redact_sensitive(clues["flow_snippets"]), ensure_ascii=False)[:3500]
                + "\n```\n"
            )
        port_diag = {
            "specs": [list(s) for s in self._port_cfg_specs],
            "port_configs": _redact_sensitive((self.data or {}).get("port_configs", {})),
        }
        lines.append(
            "\n### 🔌 Port Config Auto-Discovery\n```json\n"
            + json.dumps(port_diag, ensure_ascii=False)[:1200]
            + "\n```\n"
        )
        if self.entry.options.get(CONF_ENABLE_SNMP, DEFAULT_ENABLE_SNMP):
            snmp_comm = str(self.entry.options.get(CONF_SNMP_COMMUNITY, DEFAULT_SNMP_COMMUNITY))
            snmp_port = int(self.entry.options.get(CONF_SNMP_PORT, DEFAULT_SNMP_PORT))
            snmp_res = await async_probe_ruijie_snmp(
                self.client.host,
                community=snmp_comm,
                port=snmp_port,
            )
            lines.append(
                "\n### 📡 SNMPv2c Probe\n```json\n"
                + json.dumps(snmp_res, ensure_ascii=False)[:2400]
                + "\n```\n"
            )

            eweb_cal_t0 = await _sample_eweb_flow()
            snmp_if_res = await async_probe_snmp_interfaces(
                self.client.host,
                community=snmp_comm,
                port=snmp_port,
                sample_interval=2.0,
            )
            eweb_cal_t1 = await _sample_eweb_flow()

            def _sum_flow_dir(flow_map: dict[str, dict[str, int]], key: str) -> int:
                return sum(int(v.get(key, 0) or 0) for v in flow_map.values())

            cal_samples = [m for m in (eweb_cal_t0, eweb_cal_t1) if m]
            cal_cnt = max(1, len(cal_samples))
            eweb_down_avg = round(sum(_sum_flow_dir(m, "down") for m in cal_samples) / cal_cnt, 1)
            eweb_up_avg = round(sum(_sum_flow_dir(m, "up") for m in cal_samples) / cal_cnt, 1)

            if_list = [i for i in (snmp_if_res.get("interfaces") or []) if isinstance(i, dict)]
            snmp_wan = next(
                (i for i in if_list if str(i.get("name", "")).strip().lower() in ("br-wan", "wan", "pppoe-wan")),
                None,
            )
            if snmp_wan is None:
                snmp_wan = next(
                    (i for i in if_list if "wan" in str(i.get("name", "")).lower()),
                    None,
                )
            if snmp_wan is None and if_list:
                snmp_wan = max(
                    if_list,
                    key=lambda i: int(i.get("in_bps", 0) or 0) + int(i.get("out_bps", 0) or 0),
                )

            cal_diag: dict[str, Any] = {
                "snmp_enabled": True,
                "dt_seconds": snmp_if_res.get("dt_seconds"),
                "counter_bits": snmp_if_res.get("counter_bits"),
                "eweb_t0": eweb_cal_t0,
                "eweb_t1": eweb_cal_t1,
                "eweb_down_avg": eweb_down_avg,
                "eweb_up_avg": eweb_up_avg,
                "matched_wan_interface": snmp_wan,
            }
            if isinstance(snmp_wan, dict):
                if (snmp_wan.get("in_bps") or 0) > 0:
                    cal_diag["ratio_down_eweb_over_snmp_bps"] = round(
                        eweb_down_avg / float(snmp_wan["in_bps"]), 4
                    )
                if (snmp_wan.get("out_bps") or 0) > 0:
                    cal_diag["ratio_up_eweb_over_snmp_bps"] = round(
                        eweb_up_avg / float(snmp_wan["out_bps"]), 4
                    )
            cal_diag["snmp_if_mib"] = snmp_if_res
        else:
            eweb_flow_t1 = await _sample_eweb_flow()
            dt_eweb = round(max(0.0, time.monotonic() - t0_mono), 3)
            cal_diag = {
                "snmp_enabled": False,
                "dt_seconds": dt_eweb,
                "eweb_t0": eweb_flow_t0,
                "eweb_t1": eweb_flow_t1,
            }

        lines.append(
            "\n### ⚖️ Hardware Flow Calibration (eWeb vs SNMP IF-MIB)\n```json\n"
            + json.dumps(_redact_sensitive(cal_diag), ensure_ascii=False)[:3000]
            + "\n```\n"
        )

        async_create(
            hass,
            "\n".join(lines),
            title="Ruijie Reyee EG105G Deep API Probe",
            notification_id=f"{DOMAIN}_deep_probe",
        )
        return {"hits": len(hits), "empty": len(empties), "errors": len(errors)}
