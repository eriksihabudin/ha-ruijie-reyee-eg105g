"""Unit tests for ReyeeEGCoordinator and EG105G-V3 eWeb payload parsers."""
from __future__ import annotations

import time
import unittest
from typing import Any

from tests.ha_stubs import install_ha_stubs

install_ha_stubs()

from homeassistant.config_entries import ConfigEntry  # noqa: E402
from homeassistant.core import HomeAssistant  # noqa: E402
from homeassistant.exceptions import ConfigEntryAuthFailed  # noqa: E402

from custom_components.ruijie_reyee_eg.api import ReyeeAuthError  # noqa: E402
from custom_components.ruijie_reyee_eg.const import (  # noqa: E402
    CONF_CONSIDER_HOME,
    CONF_HOST,
    CONF_PASSWORD,
    CONF_USERNAME,
    DOMAIN,
)
from custom_components.ruijie_reyee_eg.coordinator import (  # noqa: E402
    ReyeeEGCoordinator,
    _is_empty_config_stub,
    is_error_reply,
    normalize_mac,
    parse_port_configs,
    parse_system_metrics,
    parse_uptime_seconds,
)


class _StubClient:
    def __init__(self) -> None:
        self.host = "192.168.110.1"
        self.base_url = "http://192.168.110.1"
        self.sn = "G1SN12345"
        self.writes: list[tuple[str, str, Any]] = []
        self.fail_auth = False

    async def get_state(self, module: str, data: Any = None) -> Any:
        if self.fail_auth:
            raise ReyeeAuthError("Bad creds")
        if module == "sysinfo":
            return {
                "model": "RG-EG105G-V3",
                "software_version": "ReyeeOS 2.340.1",
                "hardware_version": "V3.0",
                "serial_num": "G1SN12345",
                "sys_mac": "0074.9c11.2233",
                "wan_ip": "103.10.20.30",
            }
        if module == "arp":
            return {
                "arpList": [
                    {"hardware": "AA-BB-CC-DD-EE-01", "address": "192.168.110.50", "intf": "br-lan"}
                ]
            }
        if module == "port_status":
            return {
                "List": [
                    {"portId": "1", "panel_name": "WAN0", "name": "WAN", "status": "on", "speed": "1000", "duplex": "full"},
                    {"portId": "2", "panel_name": "LAN1", "name": "LAN", "status": "on", "speed": "1000", "duplex": "full"},
                ]
            }
        if module == "mllb":
            return {
                "intf": "wan",
                "backup_discon": "0",
                "mode": "failover",
                "master_list": [{"ifname": "wan", "m": "1", "w": "1"}, {"ifname": "wan1", "m": "0", "w": "1"}],
            }
        return {}

    async def get_config(self, module: str, data: Any = None) -> Any:
        if module == "network":
            return {"lan": [{"vlanid": "1", "desc": "Main LAN", "ipaddr": "192.168.110.1", "netmask": "255.255.255.0"}]}
        if module == "flowctrl":
            return {"tcSwitch": "on", "p2pSwtich": "off", "list": [{"ifname": "wan", "uploadBand": "50", "downloadBand": "100"}]}
        if module == "port_mapping":
            return {"portMapping": [{"ruleName": "HA", "proto": "TCP", "srcPort": "8123", "destIp": "192.168.110.10", "destPort": "8123"}]}
        if module == "mllb":
            return {
                "version": "1",
                "backup_discon": "0",
                "master_list": [{"ifname": "wan", "m": "1"}, {"ifname": "wan1", "m": "0"}],
            }
        return {}

    async def raw_cmd(self, method: str, module: str, data: Any = None, no_parse: bool = False) -> Any:
        if method == "devSta.get" and module == "overview":
            return {"code": 0, "data": {"cpu": "18%", "mem": "44%", "uptime": "2d 03h 10m 5s"}}
        if method == "devSta.get" and module == "user_list":
            return {
                "code": 0,
                "data": {
                    "list": [
                        {
                            "mac": "aa:bb:cc:dd:ee:01",
                            "userIp": "192.168.110.50",
                            "hostName": "MacBook",
                            "connectType": "wire",
                        },
                        {
                            "mac": "aa:bb:cc:dd:ee:02",
                            "userIp": "192.168.110.51",
                            "hostName": "iPhone",
                            "connectType": "wireless",
                            "ssid": "HomeWiFi",
                            "band": "5G",
                            "rssi": "-54",
                        },
                    ]
                },
            }
        if method == "devConfig.get" and module == "devRemark":
            return {"code": 0, "data": {"list": [{"mac": "aa:bb:cc:dd:ee:02", "name": "User Phone"}]}}
        if method == "devSta.get" and module == "flow":
            if data == {"func": "interface_info"}:
                return {
                    "code": 0,
                    "data": {
                        "count": 2,
                        "data": {
                            "wan": {"down": 1_250_000, "up": 250_000},
                            "wan1": {"down": 0, "up": 0},
                        },
                    },
                }
            if data == {"func": "user_info"}:
                return {
                    "code": 0,
                    "data": {"list": [{"ip": "192.168.110.50", "up": 1000, "down": 50000, "flowNum": 12}]},
                }
        if method == "devSta.get" and module == "ipinfo":
            return {"code": 0, "data": {"wan": {"ip": "203.0.113.10", "gateway": "203.0.113.1"}}}
        if method == "devSta.get" and module == "networkConnect":
            # Explicitly test Reyee firmware typo "connnected" (3 n's)
            return {"code": 0, "data": {"connnected": "true"}}
        if method == "devSta.get" and module == "local_topology":
            return {
                "code": 0,
                "data": {
                    "topo": {
                        "name": "EG105G-V3",
                        "deviceType": "EG",
                        "productClass": "RG-EG105G-V3",
                        "manageIp": "192.168.110.1",
                        "mac": "00:74:9c:11:22:33",
                        "deviceSn": "G1SN12345",
                        "onlineStatus": "ON",
                        "children": [
                            {
                                "name": "AP Ruang Tamu",
                                "deviceType": "EAP",
                                "productClass": "RG-RAP2260",
                                "manageIp": "192.168.110.2",
                                "mac": "00:74:9c:44:55:66",
                                "deviceSn": "APSN999",
                                "onlineStatus": "ON",
                                "children": [],
                            }
                        ],
                    }
                },
            }
        if method == "devSta.get" and module == "pppoeLog":
            return {
                "code": 0,
                "data": {"wan": [{"order": "1", "code": "5", "time": "2026-12-14 10:00:00", "msg": "Connected"}]},
            }
        if method == "acConfig.get" and module == "wireless":
            return {
                "code": 0,
                "data": {
                    "ssidList": [
                        {"wlanId": "1", "ssidName": "HomeWiFi", "enable": "true", "vlanId": "1", "guest": "false"}
                    ]
                },
            }
        if method == "acConfig.get" and module == "wqos":
            return {"code": 0, "data": {"ap_persta": {"ul": "5000", "dl": "25000"}}}
        if method == "acConfig.get" and module == "devLed":
            return {"code": 0, "data": {"led_all": "restore", "list": [{"sn": "APSN999", "led_all": "close"}]}}
        if method == "devSta.get" and module == "enetCap":
            return {"code": 0, "data": {"data": [{"sn": "APSN999"}]}}
        if method == "devConfig.get" and module == "access_ctrl":
            return {
                "code": 0,
                "data": {
                    "list": [
                        {
                            "uuid": "rule1",
                            "mac": "aa:bb:cc:dd:ee:02",
                            "ruleName": "User Phone",
                            "target": "REJECT",
                            "enable": "1",
                        }
                    ]
                },
            }
        if method == "devConfig.get" and module == "hwnat":
            return {"code": 0, "data": {"enabled": "true"}}
        if method == "devConfig.get" and module == "openvpn_server":
            return {"code": 0, "data": {"enable": "0"}}
        return {"code": 0, "data": {}}

    async def set_config(self, module: str, data: Any) -> dict[str, Any]:
        self.writes.append(("devConfig.set", module, data))
        return {"rcode": "00000000"}

    async def add_config(self, module: str, data: Any) -> dict[str, Any]:
        self.writes.append(("devConfig.add", module, data))
        return {"rcode": "00000000"}

    async def del_config(self, module: str, data: Any) -> dict[str, Any]:
        self.writes.append(("devConfig.del", module, data))
        return {"rcode": "00000000"}

    async def set_ac_config(self, module: str, data: Any) -> dict[str, Any]:
        self.writes.append(("acConfig.set", module, data))
        return {"code": 0}

    async def update_ac_config(self, module: str, data: Any) -> dict[str, Any]:
        self.writes.append(("acConfig.update", module, data))
        return {"code": 0}

    async def reboot(self, serial_num: str | None = None) -> dict[str, Any]:
        self.writes.append(("reboot", "devReboot", {"sn": serial_num}))
        return {"rcode": "00000000"}


class TestCoordinator(unittest.IsolatedAsyncioTestCase):
    async def test_full_update_parsing_and_controls(self) -> None:
        hass = HomeAssistant()
        entry = ConfigEntry(
            entry_id="eg1",
            domain=DOMAIN,
            data={CONF_HOST: "192.168.110.1", CONF_USERNAME: "admin", CONF_PASSWORD: "pw"},
            options={CONF_CONSIDER_HOME: 60},
        )
        client = _StubClient()
        coord = ReyeeEGCoordinator(hass, entry, client)

        data = await coord._async_update_data()

        self.assertEqual(data["sysinfo"]["model"], "RG-EG105G-V3")
        self.assertTrue(data["internet_up"])
        self.assertEqual(data["wan_ip"], "203.0.113.10")
        self.assertEqual(data["total_wan_flow"]["down"], 1_250_000)
        self.assertEqual(data["total_wan_flow"]["up"], 250_000)
        self.assertEqual(data["system_metrics"]["cpu_usage"], 18.0)
        self.assertEqual(data["system_metrics"]["memory_usage"], 44.0)
        self.assertEqual(data["system_metrics"]["uptime_seconds"], 2 * 86400 + 3 * 3600 + 10 * 60 + 5)

        clients = {c["mac"]: c for c in data["clients"]}
        self.assertEqual(len(clients), 2)
        self.assertEqual(clients["aa:bb:cc:dd:ee:02"]["name"], "User Phone")
        self.assertTrue(clients["aa:bb:cc:dd:ee:02"]["blocked"])
        self.assertEqual(clients["aa:bb:cc:dd:ee:01"]["rate_down"], 50000)
        self.assertEqual(data["vlan_counts"]["Main LAN"], 2)
        self.assertEqual(data["led_off_serials"], ["APSN999"])
        self.assertTrue(data["features"]["hwnat"]["on"])
        self.assertFalse(data["vpn"]["openvpn_server"]["on"])

        # Test consider_home grace period
        now = time.monotonic()
        self.assertTrue(coord.is_mac_home("aa:bb:cc:dd:ee:01", now_mono=now + 30))
        self.assertFalse(coord.is_mac_home("aa:bb:cc:dd:ee:01", now_mono=now + 120))

        # Test control calls
        coord.data = data
        await coord.async_set_primary_wan("wan1")
        await coord.async_set_flow_control(False)
        await coord.async_set_p2p_control(True)
        await coord.async_set_device_led("APSN999", True)
        await coord.async_set_rate_limit(1000, 2000)
        await coord.async_unblock_client("aa:bb:cc:dd:ee:02")
        await coord.async_reboot()

        methods = [(m, mod) for m, mod, _ in client.writes]
        self.assertIn(("devConfig.set", "mllb"), methods)
        self.assertIn(("devConfig.set", "flowctrl"), methods)
        self.assertIn(("acConfig.set", "devLed"), methods)
        self.assertIn(("acConfig.update", "wqos"), methods)
        self.assertIn(("devConfig.del", "access_ctrl"), methods)
        self.assertIn(("reboot", "devReboot"), methods)

    async def test_auth_error_triggers_reauth(self) -> None:
        hass = HomeAssistant()
        entry = ConfigEntry(entry_id="eg_auth", domain=DOMAIN)
        client = _StubClient()
        client.fail_auth = True
        coord = ReyeeEGCoordinator(hass, entry, client)

        with self.assertRaises(ConfigEntryAuthFailed):
            await coord._async_update_data()

    def test_helpers(self) -> None:
        self.assertEqual(normalize_mac("0074.9C11.2233"), "00:74:9c:11:22:33")
        self.assertEqual(parse_uptime_seconds("01:02:03"), 3723)
        metrics = parse_system_metrics({"mem_used": 128, "mem_total": 256}, {"cpuUsage": 12.5, "uptime": 3600})
        self.assertEqual(metrics["cpu_usage"], 12.5)
        self.assertEqual(metrics["memory_usage"], 50.0)
        self.assertEqual(metrics["uptime_seconds"], 3600)

        # Test Reyee cpuutil/memutil/runtime keys
        m2 = parse_system_metrics({}, {"cpuutil": "31%", "memutil": 62, "runtime": "900", "conntrack_count": "120", "conntrack_max": "15000"})
        self.assertEqual(m2["cpu_usage"], 31.0)
        self.assertEqual(m2["memory_usage"], 62.0)
        self.assertEqual(m2["uptime_seconds"], 900)
        self.assertEqual(m2["conntrack_count"], 120)

    async def test_single_wan_fallback_and_firmware_split(self) -> None:
        from unittest.mock import AsyncMock, patch
        from custom_components.ruijie_reyee_eg.sensor import ReyeeFirmwareSensor

        class _SingleWanClient(_StubClient):
            async def get_state(self, module: str, data: Any = None) -> Any:
                if module == "mllb":
                    return {}
                if module == "sysinfo":
                    return {
                        "model": "EG105G-V3",
                        "software_version": "ReyeeOS 2.360.0.2230;EG_3.0(1)B11P360,Release(12221600)",
                        "serial_num": "G1SN999",
                    }
                return await super().get_state(module, data)

            async def get_config(self, module: str, data: Any = None) -> Any:
                if module == "mllb":
                    return {}
                return await super().get_config(module, data)

            async def raw_cmd(self, method: str, module: str, data: Any = None, no_parse: bool = False) -> Any:
                if module == "overview":
                    return {"code": 0, "data": {}}
                if module == "flow" and data == {"func": "interface_info"}:
                    return {"code": 0, "data": {"data": {"wan": {"down": 1_250_000, "up": 250_000}}}}
                return await super().raw_cmd(method, module, data, no_parse)

        hass = HomeAssistant()
        entry = ConfigEntry(
            entry_id="eg_single",
            domain=DOMAIN,
            data={CONF_HOST: "192.168.110.1"},
            options={"enable_snmp": True, "snmp_community": "public", "snmp_port": 161},
        )
        coord = ReyeeEGCoordinator(hass, entry, _SingleWanClient())

        with patch(
            "custom_components.ruijie_reyee_eg.coordinator.async_fetch_ruijie_snmp_metrics",
            new=AsyncMock(return_value={"cpu_usage": 15.0, "memory_usage": 38.0, "uptime_seconds": 43200}),
        ):
            data = await coord._async_update_data()

        self.assertEqual(data["active_wan"], "wan")
        self.assertEqual(data["wan_lines"], [{"ifname": "wan", "m": "1"}])
        self.assertEqual(data["system_metrics"]["cpu_usage"], 15.0)
        self.assertEqual(data["system_metrics"]["memory_usage"], 38.0)
        self.assertEqual(data["system_metrics"]["uptime_seconds"], 43200)

        coord.data = data
        fw_sensor = ReyeeFirmwareSensor(coord, entry)
        self.assertEqual(fw_sensor.native_value, "ReyeeOS 2.360.0.2230")
        self.assertIn("EG_3.0", fw_sensor.extra_state_attributes["full_version"])

    async def test_live_eg105g_v3_quirks_and_probe_redaction(self) -> None:
        from homeassistant.components import persistent_notification as pn
        from custom_components.ruijie_reyee_eg.sensor import ReyeeActiveWanSensor

        class _LiveProbeClient(_StubClient):
            async def get_state(self, module: str, data: Any = None) -> Any:
                if module == "mllb":
                    return {
                        "enable": "0",
                        "policy": "load",
                        "backup_discon": "0",
                        "mode": "weight",
                        "weight_list": [
                            {"ifname": "wan", "band_up": "1000", "band_down": "1000"},
                            {"ifname": "wan1", "band_up": "1000", "band_down": "1000"},
                        ],
                    }
                if module == "sysinfo":
                    return {
                        "model": "EG105G-V3",
                        "software_version": "ReyeeOS 2.360.0.2230;EG_3.0(1)B11P360,Release(12223002)",
                        "wan_ip": "192.0.2.10",
                        "serial_num": "EG105G000001",
                    }
                return await super().get_state(module, data)

            async def get_config(self, module: str, data: Any = None) -> Any:
                if module == "mllb":
                    return {"mode": "weight", "enable": "0", "wan": "1", "wan1": "1"}
                return await super().get_config(module, data)

            async def raw_cmd(self, method: str, module: str, data: Any = None, no_parse: bool = False) -> Any:
                if module == "overview":
                    return {"code": 0, "data": {}}
                if module == "flow" and data == {"func": "user_info"}:
                    return {"code": 0, "data": {"count": 0, "list": {}}}
                if module == "flow" and data == {"func": "interface_info"}:
                    return {"code": 0, "data": {"count": 1, "data": {"wan": {"up": "59454", "down": "80155"}}}}
                if module == "ipinfo":
                    return {
                        "code": 0,
                        "data": {
                            "wan": {
                                "proto": "dhcp",
                                "ip": "192.0.2.10",
                                "gateway": "192.0.2.1",
                                "dnsList": "192.0.2.53,192.0.2.53",
                            }
                        },
                    }
                if module == "access_ctrl":
                    return {
                        "code": 0,
                        "data": {
                            "list": [
                                {
                                    "enable": "1",
                                    "src": "vlan20,vlan30,vlan40",
                                    "ruleName": "Isolate IoT Guest",
                                    "dest": "wan",
                                    "mac": "",
                                    "by": "ip",
                                    "target": "REJECT",
                                    "uuid": "RULEUUID000000000001",
                                }
                            ]
                        },
                    }
                if module == "wireless":
                    return {
                        "code": 0,
                        "data": {
                            "ssidList": [
                                {
                                    "wlanId": "1",
                                    "ssidName": "MyHome WiFi",
                                    "enable": "true",
                                    "password": "dummy_wifi_password_123",
                                }
                            ]
                        },
                    }
                return await super().raw_cmd(method, module, data, no_parse)

        hass = HomeAssistant()
        entry = ConfigEntry(entry_id="eg_live_quirks", domain=DOMAIN, data={CONF_HOST: "192.168.110.1"}, options={"enable_snmp": False})
        coord = ReyeeEGCoordinator(hass, entry, _LiveProbeClient())
        data = await coord._async_update_data()

        self.assertEqual(data["blocks"], [])
        self.assertEqual(len(data["firewall_rules"]), 1)
        self.assertEqual(data["firewall_rules"][0]["name"], "Isolate IoT Guest")

        coord.data = data
        wan_sensor = ReyeeActiveWanSensor(coord, entry)
        attrs = wan_sensor.extra_state_attributes
        self.assertEqual(attrs["dns"], ["192.0.2.53"])
        self.assertEqual(attrs["uplinks"], ["wan"])

        pn.notifications.clear()
        await coord.async_deep_probe(hass)
        self.assertTrue(pn.notifications)
        msg = pn.notifications[-1]["message"]
        self.assertNotIn("dummy_wifi_password_123", msg)
        self.assertIn("***REDACTED***", msg)

    async def test_no_snmp_overview_api_dhcp_and_vlan_summaries(self) -> None:
        class _NoSnmpClient(_StubClient):
            async def get_state(self, module: str, data: Any = None) -> Any:
                if module == "arp":
                    return {
                        "arpList": [
                            {"hardware": "AA-BB-CC-DD-EE-20", "address": "192.168.20.105", "intf": "br-lan20"},
                            {"hardware": "AA-BB-CC-DD-EE-30", "address": "192.168.30.101", "intf": "br-lan30"},
                        ]
                    }
                if module == "mllb":
                    return {"enable": "0", "mode": "weight"}
                return await super().get_state(module, data)

            async def get_config(self, module: str, data: Any = None) -> Any:
                if module == "network":
                    return {
                        "lan": [
                            {"vlanid": "10", "desc": "Main", "ipaddr": "192.168.0.1", "netmask": "255.255.255.0"},
                            {"vlanid": "20", "desc": "IoT", "ipaddr": "192.168.20.1", "netmask": "255.255.255.0"},
                            {"vlanid": "30", "desc": "CCTV", "ipaddr": "192.168.30.1", "netmask": "255.255.255.0"},
                            {"vlanid": "40", "desc": "Guest", "ipaddr": "192.168.40.1", "netmask": "255.255.255.0"},
                        ]
                    }
                return await super().get_config(module, data)

            async def raw_cmd(self, method: str, module: str, data: Any = None, no_parse: bool = False) -> Any:
                if module == "overview":
                    return {"code": 0, "data": {}}
                if module == "user_list":
                    return {"code": 0, "data": {"list": []}}
                if module == "dhcp_lease":
                    return {
                        "code": 0,
                        "data": {
                            "list": [
                                {"mac": "aa:bb:cc:dd:ee:20", "ip": "192.168.20.105", "hostname": "SmartPlug-01"},
                                {"mac": "aa:bb:cc:dd:ee:30", "ip": "192.168.30.101", "hostname": "Camera-01"},
                            ]
                        },
                    }
                if module == "access_ctrl":
                    return {
                        "code": 0,
                        "data": {
                            "list": [
                                {
                                    "enable": "1",
                                    "src": "vlan20,vlan30,vlan40",
                                    "ruleName": "Isolate IoT Guest",
                                    "dest": "wan",
                                    "mac": "",
                                    "by": "ip",
                                    "target": "REJECT",
                                    "uuid": "FW1",
                                }
                            ]
                        },
                    }
                if module == "wireless":
                    return {
                        "code": 0,
                        "data": {
                            "ssidList": [
                                {"wlanId": "1", "ssidName": "MyHome WiFi", "enable": "true", "vlanId": "1"},
                                {"wlanId": "2", "ssidName": "MyHome IoT", "enable": "true", "vlanId": "20"},
                                {"wlanId": "3", "ssidName": "MyHome CCTV", "enable": "true", "vlanId": "30"},
                            ]
                        },
                    }
                return await super().raw_cmd(method, module, data, no_parse)

            async def call_luci_api(self, controller: str, method: str, params: Any = None) -> Any:
                if controller == "overview" and method == "getDeviceInfo":
                    return {
                        "code": 0,
                        "data": {
                            "local_time": "2026/12/15 00:35:00",
                            "uptime": 86400,
                            "mem_total": 131072,
                            "mem_used": 65536,
                            "mem_free_total": 65536,
                        },
                    }
                return {"code": 0, "data": None}

        hass = HomeAssistant()
        entry = ConfigEntry(
            entry_id="eg_nosnmp",
            domain=DOMAIN,
            data={CONF_HOST: "192.168.110.1"},
            options={"enable_snmp": False},
        )
        coord = ReyeeEGCoordinator(hass, entry, _NoSnmpClient())
        data = await coord._async_update_data()

        sm = data["system_metrics"]
        self.assertIsNone(sm["cpu_usage"])
        self.assertEqual(sm["memory_usage"], 50.0)
        self.assertEqual(sm["uptime_seconds"], 86400)
        self.assertEqual(sm["mem_total_mb"], 128.0)
        self.assertEqual(sm["mem_used_mb"], 64.0)
        self.assertEqual(sm["local_time"], "2026/12/15 00:35:00")

        by_mac = {c["mac"]: c for c in data["clients"]}
        self.assertEqual(by_mac["aa:bb:cc:dd:ee:20"]["name"], "SmartPlug-01")
        self.assertEqual(by_mac["aa:bb:cc:dd:ee:20"]["vlan"], "IoT")
        self.assertEqual(by_mac["aa:bb:cc:dd:ee:30"]["name"], "Camera-01")
        self.assertEqual(by_mac["aa:bb:cc:dd:ee:30"]["vlan"], "CCTV")

        vs = {v["name"]: v for v in data["vlan_summaries"]}
        self.assertFalse(vs["Main"]["isolated"])
        self.assertEqual(vs["Main"]["ssids"][0]["name"], "MyHome WiFi")
        self.assertTrue(vs["IoT"]["isolated"])
        self.assertEqual(vs["IoT"]["ssids"][0]["name"], "MyHome IoT")
        self.assertEqual(vs["IoT"]["count"], 1)
        self.assertTrue(vs["CCTV"]["isolated"])
        self.assertTrue(vs["Guest"]["isolated"])
        self.assertEqual(vs["Guest"]["count"], 0)

    async def test_wan_arp_filtered_underscore_vlan_capital_dhcp_list_and_js_cpu_discovery(self) -> None:
        self.assertEqual(parse_system_metrics({}, {"loads": [0.4, 0.3, 0.2]})["cpu_usage"], 20.0)

        class _JsCpuClient(_StubClient):
            def __init__(self) -> None:
                super().__init__()
                self.eg_cpu_calls = 0

            async def get_state(self, module: str, data: Any = None) -> Any:
                if module == "arp":
                    return {
                        "arpList": [
                            {"hardware": "02:00:00:00:01:02", "address": "192.0.2.53", "intf": "br-wan"},
                            {"hardware": "02:00:00:00:01:01", "address": "192.0.2.1", "intf": "br-wan"},
                            {"hardware": "AA-BB-CC-DD-EE-20", "address": "", "intf": "br-lan_20"},
                        ]
                    }
                return await super().get_state(module, data)

            async def get_config(self, module: str, data: Any = None) -> Any:
                if module == "network":
                    return {
                        "lan": [
                            {"vlanid": "10", "desc": "Main", "ipaddr": "192.168.0.1", "netmask": "255.255.255.0"},
                            {"vlanid": "20", "desc": "IoT", "ipaddr": "192.168.20.1", "netmask": "255.255.255.0"},
                        ]
                    }
                return await super().get_config(module, data)

            async def raw_cmd(self, method: str, module: str, data: Any = None, no_parse: bool = False) -> Any:
                if module == "overview":
                    return {"code": 0, "data": {}}
                if module == "user_list":
                    return {"code": 0, "data": {"list": []}}
                if module == "dhcp_lease":
                    return {
                        "code": 0,
                        "data": {
                            "List": [
                                {"mac": "aa:bb:cc:dd:ee:20", "ip": "192.168.20.105", "hostname": "Lamp-IoT"}
                            ],
                            "total": "1",
                        },
                    }
                if module == "eg_cpu_stat":
                    self.eg_cpu_calls += 1
                    return {"code": 0, "data": {"cpuRate": "27%"}}
                return await super().raw_cmd(method, module, data, no_parse)

            async def scan_eweb_frontend_api_clues(self) -> dict[str, Any]:
                return {
                    "scanned_files": ["/app.js"],
                    "luci_calls": [],
                    "cmd_modules": ["eg_cpu_stat"],
                    "cpu_snippets": [],
                }

        hass = HomeAssistant()
        entry = ConfigEntry(
            entry_id="eg_js_cpu",
            domain=DOMAIN,
            data={CONF_HOST: "192.168.110.1"},
            options={"enable_snmp": False},
        )
        client = _JsCpuClient()
        coord = ReyeeEGCoordinator(hass, entry, client)

        data1 = await coord._async_update_data()
        self.assertEqual(data1["system_metrics"]["cpu_usage"], 27.0)
        self.assertEqual(client.eg_cpu_calls, 1)
        self.assertEqual(len(data1["clients"]), 1)
        self.assertEqual(data1["clients"][0]["mac"], "aa:bb:cc:dd:ee:20")
        self.assertEqual(data1["clients"][0]["name"], "Lamp-IoT")
        self.assertEqual(data1["clients"][0]["vlan"], "IoT")

        # Second poll hits cached _cpu_metric_spec directly
        data2 = await coord._async_update_data()
        self.assertEqual(data2["system_metrics"]["cpu_usage"], 27.0)
        self.assertEqual(client.eg_cpu_calls, 2)

    async def test_cpu_dict_list_safe_luci_filter_and_deep_probe_js_clues(self) -> None:
        from homeassistant.components import persistent_notification as pn
        from custom_components.ruijie_reyee_eg.api import _is_safe_readonly_luci

        self.assertEqual(
            parse_system_metrics({}, {"cpu": {"used": 45, "total": 1000}})["cpu_usage"], 4.5
        )
        self.assertEqual(parse_system_metrics({}, {"cpu": {"usage": "38%"}})["cpu_usage"], 38.0)
        self.assertEqual(parse_system_metrics({}, {"cpu": [12, 28]})["cpu_usage"], 20.0)

        self.assertTrue(_is_safe_readonly_luci("monitor", "getCpuRate"))
        self.assertTrue(_is_safe_readonly_luci("status", "queryCpu"))
        self.assertFalse(_is_safe_readonly_luci("auth", "login"))
        self.assertFalse(_is_safe_readonly_luci("system", "reboot"))
        self.assertFalse(_is_safe_readonly_luci("diagnose", "nslookup"))
        self.assertFalse(_is_safe_readonly_luci("diagnose", "runPackDiagnose"))
        self.assertFalse(_is_safe_readonly_luci("overview", "setDeviceInfo"))
        self.assertFalse(_is_safe_readonly_luci("common", "downloadLog"))

        class _ProbeClient(_StubClient):
            def __init__(self) -> None:
                super().__init__()
                self.probed_cmds: list[str] = []
                self.probed_luci: list[tuple[str, str]] = []

            async def raw_cmd(
                self, method: str, module: str, data: Any = None, no_parse: bool = False
            ) -> Any:
                self.probed_cmds.append(module)
                if module == "eg_sys_perf":
                    return {"code": 0, "data": {"cpuUseRate": 19}}
                return await super().raw_cmd(method, module, data, no_parse)

            async def call_luci_api(
                self, controller: str, method: str, params: Any = None
            ) -> Any:
                self.probed_luci.append((controller, method))
                if controller == "perf" and method == "getCpuLoad":
                    return {"code": 0, "data": {"cpuUsage": 16.5}}
                return {"code": -1, "data": {}}

            async def scan_eweb_frontend_api_clues(self) -> dict[str, Any]:
                return {
                    "entry_pages": [{"url": "/cgi-bin/luci/", "status": 200, "len": 120, "scripts": 1}],
                    "scanned_files": ["/static/js/app.js"],
                    "api_controllers": ["perf", "overview"],
                    "luci_calls": [["perf", "getCpuLoad"], ["system", "reboot"]],
                    "cmd_modules": ["eg_sys_perf"],
                    "cpu_snippets": ["getDeviceInfo mem_free_total"],
                    "flow_snippets": ['function transFlow(bps){return (bps/1000).toFixed(1)+" Kb/s";}'],
                }

        hass = HomeAssistant()
        entry = ConfigEntry(
            entry_id="eg_probe_js",
            domain=DOMAIN,
            data={CONF_HOST: "192.168.110.1"},
            options={"enable_snmp": False},
        )
        client = _ProbeClient()
        coord = ReyeeEGCoordinator(hass, entry, client)

        pn.notifications.clear()
        res = await coord.async_deep_probe(hass)
        self.assertGreater(res["hits"], 0)
        self.assertIn(("perf", "getCpuLoad"), client.probed_luci)
        self.assertNotIn(("system", "reboot"), client.probed_luci)
        self.assertIn("eg_sys_perf", client.probed_cmds)
        self.assertTrue(pn.notifications)
        notif = pn.notifications[-1]["message"]
        self.assertIn("api/perf getCpuLoad [JS]", notif)
        self.assertIn("devSta.get eg_sys_perf [JS]", notif)
        self.assertIn("eWeb Frontend JS API Clues", notif)
        self.assertIn("eWeb JS Flow Formula Clues", notif)
        self.assertIn("transFlow", notif)
        self.assertIn("Hardware Flow Calibration (eWeb vs SNMP IF-MIB)", notif)
        self.assertIn('"snmp_enabled": false', notif)

    async def test_port_config_parser_discovery_and_refresh(self) -> None:
        # Plain port_status without mode/alias/vlan keys produces {} cleanly
        self.assertEqual(
            parse_port_configs(
                {"List": [{"portId": "1", "panel_name": "LAN0", "name": "LAN", "status": "off", "speed": "0"}]}
            ),
            {},
        )
        parsed = parse_port_configs(
            {
                "List": [
                    {"portId": "2", "panel_name": "LAN1", "interfaceType": "Access", "defaultVlan": "default", "interfaceAlias": "Home Server"},
                    {"portId": "3", "panel_name": "LAN2", "mode": "trunk", "permitVlan": "1,20,30-31"},
                    {"portId": "4", "panel_name": "LAN3", "mode": "trunk", "permit_vlan": "all"},
                ]
            }
        )
        self.assertEqual(parsed["2"]["interface_type"], "access")
        self.assertEqual(parsed["2"]["pvid"], "default")
        self.assertEqual(parsed["2"]["alias"], "Home Server")
        self.assertEqual(parsed["3"]["allowed_vlans"], ["1", "20", "30", "31"])
        self.assertEqual(parsed["4"]["allowed_vlans"], ["all"])

        class _PortCfgClient(_StubClient):
            def __init__(self) -> None:
                super().__init__()
                self.alias_name = "Home Server"
                self.port_cfg_calls = 0

            async def raw_cmd(self, method: str, module: str, data: Any = None, no_parse: bool = False) -> Any:
                if method == "devConfig.get" and module == "port_vlan":
                    self.port_cfg_calls += 1
                    return {
                        "code": 0,
                        "data": {
                            "List": [
                                {
                                    "portId": "2",
                                    "panel_name": "LAN1",
                                    "interfaceType": "access",
                                    "pvid": "1",
                                    "interfaceAlias": self.alias_name,
                                }
                            ]
                        },
                    }
                return await super().raw_cmd(method, module, data, no_parse)

        hass = HomeAssistant()
        entry = ConfigEntry(entry_id="eg_pcfg", domain=DOMAIN, data={CONF_HOST: "192.168.110.1"})
        client = _PortCfgClient()
        coord = ReyeeEGCoordinator(hass, entry, client)

        d1 = await coord._async_update_data()
        self.assertEqual(d1["port_configs"]["2"]["interface_type"], "access")
        self.assertEqual(d1["port_configs"]["2"]["alias"], "Home Server")
        self.assertEqual(client.port_cfg_calls, 1)

        # Real-time updates on cached port_cfg spec reflect on next poll
        client.alias_name = "NAS Server"
        d2 = await coord._async_update_data()
        self.assertEqual(d2["port_configs"]["2"]["alias"], "NAS Server")
        self.assertEqual(client.port_cfg_calls, 2)

    async def test_nested_rcode_error_filtering_vlan_membership_and_js_port_discovery(self) -> None:
        from homeassistant.components import persistent_notification as pn

        self.assertTrue(
            is_error_reply(
                {"code": 0, "data": {"rcode": "03510001", "modelNam": "line_detection", "rmsg": "UF:get config fail"}}
            )
        )
        self.assertFalse(is_error_reply({"rcode": "00000000", "connnected": "true", "message": ""}))
        self.assertTrue(
            _is_empty_config_stub({"version": "1.0.0", "configId": "0", "configTime": "0", "currentTime": "0"})
        )
        self.assertFalse(_is_empty_config_stub({"list": [], "version": "1.0.0"}))

        vlan_tbl = parse_port_configs(
            {
                "list": [
                    {"vlanId": "1", "ports": "1 2 3t"},
                    {"vlanId": "20", "ports": "3t"},
                ]
            }
        )
        self.assertEqual(vlan_tbl["2"]["interface_type"], "access")
        self.assertEqual(vlan_tbl["2"]["pvid"], "1")
        self.assertEqual(vlan_tbl["2"]["allowed_vlans"], ["1"])
        self.assertEqual(vlan_tbl["3"]["interface_type"], "trunk")
        self.assertEqual(vlan_tbl["3"]["pvid"], "1")
        self.assertEqual(vlan_tbl["3"]["allowed_vlans"], ["1", "20"])

        eg_matrix = parse_port_configs(
            {
                "list": [
                    {"pvid": "233", "port": ["-1", "-1", "-1", "-1", "0"]},
                    {"pvid": "20", "port": ["1", "0", "1", "1", "0"]},
                    {"pvid": "30", "port": ["1", "0", "1", "1", "0"]},
                    {"pvid": "40", "port": ["1", "0", "0", "1", "0"]},
                ]
            }
        )
        self.assertEqual(eg_matrix["1"]["interface_type"], "trunk")
        self.assertEqual(eg_matrix["1"]["pvid"], "233")
        self.assertEqual(eg_matrix["1"]["allowed_vlans"], ["233", "20", "30", "40"])
        self.assertEqual(eg_matrix["2"]["interface_type"], "access")
        self.assertEqual(eg_matrix["2"]["pvid"], "233")
        self.assertEqual(eg_matrix["2"]["allowed_vlans"], ["233"])
        self.assertEqual(eg_matrix["3"]["interface_type"], "trunk")
        self.assertEqual(eg_matrix["3"]["allowed_vlans"], ["233", "20", "30"])
        self.assertEqual(eg_matrix["4"]["interface_type"], "trunk")
        self.assertEqual(eg_matrix["4"]["allowed_vlans"], ["233", "20", "30", "40"])
        self.assertNotIn("5", eg_matrix)
        self.assertFalse(any(k.startswith("[") for k in eg_matrix))

        alias_arr = parse_port_configs({"portAlias": ["AP", "Home Server", "", "", ""]})
        self.assertEqual(alias_arr["1"]["alias"], "AP")
        self.assertEqual(alias_arr["2"]["alias"], "Home Server")
        self.assertNotIn("3", alias_arr)

        class _JsPortClient(_StubClient):
            async def raw_cmd(self, method: str, module: str, data: Any = None, no_parse: bool = False) -> Any:
                if method == "devConfig.get" and module == "line_detection":
                    return {"code": 0, "data": {"rcode": "03510001", "modelNam": "line_detection", "rmsg": "UF:get config fail"}}
                if method == "devConfig.get" and module == "stub_empty_mod":
                    return {"code": 0, "data": {"version": "1.0.0", "configId": "0"}}
                if method == "devConfig.get" and module == "custom_port_cfg":
                    return {
                        "code": 0,
                        "data": {
                            "list": [
                                {"portId": "2", "panel_name": "LAN1", "interfaceType": "access", "pvid": "1", "interfaceAlias": "Home Server"}
                            ]
                        },
                    }
                return await super().raw_cmd(method, module, data, no_parse)

            async def scan_eweb_frontend_api_clues(self) -> dict[str, Any]:
                return {
                    "entry_pages": [{"url": "/cgi-bin/luci/", "status": 200, "len": 120, "scripts": 1}],
                    "scanned_files": ["/luci-static/eweb-egw/js/app.js"],
                    "api_controllers": ["auth"],
                    "luci_calls": [],
                    "cmd_modules": ["custom_port_cfg"],
                    "cpu_snippets": [],
                    "port_snippets": ['devConfig.get "custom_port_cfg"'],
                }

        hass = HomeAssistant()
        entry = ConfigEntry(entry_id="eg_js_port", domain=DOMAIN, data={CONF_HOST: "192.168.110.1"})
        coord = ReyeeEGCoordinator(hass, entry, _JsPortClient())

        data = await coord._async_update_data()
        self.assertEqual(data["port_configs"]["2"]["alias"], "Home Server")
        self.assertIn(("cmd", "devConfig.get", "custom_port_cfg", None, False), coord._port_cfg_specs)

        pn.notifications.clear()
        await coord.async_deep_probe(hass)
        notif = pn.notifications[-1]["message"]
        self.assertIn("Port Config Auto-Discovery", notif)
        self.assertIn("devConfig.get custom_port_cfg [JS]", notif)
        self.assertNotIn("✅ `devConfig.get line_detection`", notif)

    async def test_ap_list_merge_and_snmp_community_redaction(self) -> None:
        from homeassistant.components import persistent_notification as pn

        class _ApAndSnmpClient(_StubClient):
            async def raw_cmd(self, method: str, module: str, data: Any = None, no_parse: bool = False) -> Any:
                if method == "devSta.get" and module == "local_topology":
                    return {
                        "code": 0,
                        "data": {
                            "topo": {
                                "name": "Router",
                                "deviceType": "EGW",
                                "productClass": "EG105G-V3",
                                "manageIp": "192.168.110.1",
                                "mac": "00:74:9c:11:22:33",
                                "deviceSn": "G1SN12345",
                                "onlineStatus": "ON",
                                "children": [
                                    {
                                        "name": "Ruijie",
                                        "deviceType": "EAP",
                                        "productClass": "RAP2260(G)",
                                        "parentPort": "LAN0",
                                        "uplinkPort": "WAN",
                                        "isWirelessLink": "false",
                                        "manageIp": "192.168.110.4",
                                        "mac": "02:00:00:aa:bb:cc",
                                        "deviceSn": "APSN2260",
                                        "software": "ReyeeOS 2.380.0.2318;AP_3.0(1)",
                                        "onlineStatus": "ON",
                                        "children": [],
                                    }
                                ],
                            }
                        },
                    }
                if method == "devSta.get" and module == "ap_list":
                    return {
                        "code": 0,
                        "data": {
                            "list": [
                                {
                                    "serialNumber": "APSN2260",
                                    "hostName": "Living Room AP",
                                    "product": "EAP",
                                    "devModel": "RAP2260(G)",
                                    "ip": "192.168.110.4",
                                    "mac": "02:00:00:aa:bb:cc",
                                    "hardware": "1.10",
                                    "software": "ReyeeOS 2.380.0.2318;AP_3.0(1)",
                                    "forwardMode": "AP",
                                    "status": "ON",
                                    "staNum": "25",
                                }
                            ]
                        },
                    }
                if method == "devConfig.get" and module == "snmp":
                    return {"enable": "1", "community": "super_secret_ro"}
                return await super().raw_cmd(method, module, data, no_parse)

        hass = HomeAssistant()
        entry = ConfigEntry(entry_id="eg_ap_merge", domain=DOMAIN, data={CONF_HOST: "192.168.110.1"})
        coord = ReyeeEGCoordinator(hass, entry, _ApAndSnmpClient())
        data = await coord._async_update_data()

        self.assertEqual(len(data["topology"]), 2)
        ap_node = data["topology"][1]
        self.assertEqual(ap_node["name"], "Living Room AP")
        self.assertEqual(ap_node["model"], "RAP2260(G)")
        self.assertEqual(ap_node["clients"], 25)
        self.assertEqual(ap_node["parent_port"], "LAN0")
        self.assertEqual(ap_node["uplink_port"], "WAN")
        self.assertEqual(ap_node["firmware"], "ReyeeOS 2.380.0.2318")
        self.assertEqual(ap_node["hardware"], "1.10")
        self.assertEqual(ap_node["role"], "AP")

        pn.notifications.clear()
        await coord.async_deep_probe(hass)
        notif = pn.notifications[-1]["message"]
        self.assertIn("devConfig.get snmp", notif)
        self.assertIn("***REDACTED***", notif)
        self.assertNotIn("super_secret_ro", notif)

    async def test_snmp_cpu_source_tag_and_eweb_priority(self) -> None:
        from unittest.mock import AsyncMock, patch

        class _LocalNoCpuClient(_StubClient):
            async def raw_cmd(self, method: str, module: str, data: Any = None, no_parse: bool = False) -> Any:
                if method == "devSta.get" and module == "overview":
                    return {"code": 0, "data": {"mem": "42%", "uptime": 3600}}
                return await super().raw_cmd(method, module, data, no_parse)

        hass = HomeAssistant()

        # 1. Local eWeb CPU gets cpu_source == "eweb" and no _cloud_client exists
        entry_eweb = ConfigEntry(entry_id="eg_eweb", domain=DOMAIN, data={CONF_HOST: "192.168.110.1"}, options={})
        coord_eweb = ReyeeEGCoordinator(hass, entry_eweb, _StubClient())
        self.assertFalse(hasattr(coord_eweb, "_cloud_client"))
        data_eweb = await coord_eweb._async_update_data()
        self.assertEqual(data_eweb["system_metrics"]["cpu_usage"], 18.0)
        self.assertEqual(data_eweb["system_metrics"]["cpu_source"], "eweb")

        # 2. Local SNMPv2c fallback populates cpu_source == "snmp" while RAM remains local eWeb
        entry_snmp = ConfigEntry(
            entry_id="eg_snmp_cpu",
            domain=DOMAIN,
            data={CONF_HOST: "192.168.110.1"},
            options={"enable_snmp": True, "snmp_community": "test_ro", "snmp_port": 161},
        )
        coord_snmp = ReyeeEGCoordinator(hass, entry_snmp, _LocalNoCpuClient())
        with patch(
            "custom_components.ruijie_reyee_eg.coordinator.async_fetch_ruijie_snmp_metrics",
            new=AsyncMock(return_value={"cpu_usage": 23.5, "memory_usage": 99.0}),
        ):
            data_snmp = await coord_snmp._async_update_data()
        self.assertEqual(data_snmp["system_metrics"]["cpu_usage"], 23.5)
        self.assertEqual(data_snmp["system_metrics"]["cpu_source"], "snmp")
        self.assertEqual(data_snmp["system_metrics"]["memory_usage"], 42.0)

    async def test_deep_probe_snmp_hardware_calibration(self) -> None:
        from unittest.mock import AsyncMock, patch
        from homeassistant.components import persistent_notification as pn

        hass = HomeAssistant()
        entry = ConfigEntry(
            entry_id="eg_cal",
            domain=DOMAIN,
            data={CONF_HOST: "192.168.110.1"},
            options={"enable_snmp": True, "snmp_community": "cal_comm", "snmp_port": 161},
        )
        coord = ReyeeEGCoordinator(hass, entry, _StubClient())
        pn.notifications.clear()
        with (
            patch(
                "custom_components.ruijie_reyee_eg.coordinator.async_probe_ruijie_snmp",
                new=AsyncMock(
                    return_value={
                        "reachable": True,
                        "snmp_version": "v2c",
                        "error": None,
                        "cpu_source_hint": "ruijie_direct:1.3.6.1.4.1.4881.1.1.10.2.36.1.1.1.0",
                        "metrics": {"cpu_usage": 19.0},
                        "responded_oids": {},
                        "walked_cpu_oids": {},
                    }
                ),
            ),
            patch(
                "custom_components.ruijie_reyee_eg.coordinator.async_probe_snmp_interfaces",
                new=AsyncMock(
                    return_value={
                        "reachable": True,
                        "snmp_version": "v2c",
                        "dt_seconds": 2.0,
                        "counter_bits": 64,
                        "interfaces": [
                            {
                                "index": 2,
                                "name": "br-wan",
                                "speed_mbps": 1000.0,
                                "in_bps": 1_250_000,
                                "out_bps": 250_000,
                                "in_mbps": 1.25,
                                "out_mbps": 0.25,
                                "in_delta_bytes": 312_500,
                                "out_delta_bytes": 62_500,
                            }
                        ],
                    }
                ),
            ),
        ):
            await coord.async_deep_probe(hass)
        notif = pn.notifications[-1]["message"]
        self.assertIn("Hardware Flow Calibration (eWeb vs SNMP IF-MIB)", notif)
        self.assertIn('"ratio_down_eweb_over_snmp_bps": 1.0', notif)
        self.assertIn('"ratio_up_eweb_over_snmp_bps": 1.0', notif)
        self.assertIn("ruijie_direct:1.3.6.1.4.1.4881.1.1.10.2.36.1.1.1.0", notif)


if __name__ == "__main__":
    unittest.main()
