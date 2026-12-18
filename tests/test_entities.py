"""Unit tests for all HA entity platforms, config_flow, diagnostics, and services."""
from __future__ import annotations

import unittest
from typing import Any
from unittest.mock import AsyncMock, patch

from tests.ha_stubs import install_ha_stubs

install_ha_stubs()

from homeassistant.config_entries import ConfigEntry  # noqa: E402
from homeassistant.core import HomeAssistant  # noqa: E402

from custom_components.ruijie_reyee_eg import (  # noqa: E402
    async_setup_entry,
    async_unload_entry,
    binary_sensor,
    button,
    config_flow,
    device_tracker,
    diagnostics,
    number,
    select,
    sensor,
    switch,
)
from custom_components.ruijie_reyee_eg.const import (  # noqa: E402
    CONF_HOST,
    CONF_PASSWORD,
    CONF_USERNAME,
    DOMAIN,
    SERVICE_BLOCK_CLIENT,
    SERVICE_REBOOT,
)
from custom_components.ruijie_reyee_eg.coordinator import ReyeeEGCoordinator  # noqa: E402
from tests.test_coordinator import _StubClient  # noqa: E402


class TestEntitiesAndFlows(unittest.IsolatedAsyncioTestCase):
    async def test_all_platforms_instantiate_and_expose_states(self) -> None:
        hass = HomeAssistant()
        entry = ConfigEntry(
            entry_id="eg_test",
            domain=DOMAIN,
            data={CONF_HOST: "192.168.110.1", CONF_USERNAME: "admin", CONF_PASSWORD: "secret"},
            options={},
        )
        client = _StubClient()
        coord = ReyeeEGCoordinator(hass, entry, client)
        coord.data = await coord._async_update_data()
        entry.runtime_data = coord

        collected: dict[str, list[Any]] = {}

        for mod_name, mod in (
            ("sensor", sensor),
            ("binary_sensor", binary_sensor),
            ("device_tracker", device_tracker),
            ("switch", switch),
            ("select", select),
            ("number", number),
            ("button", button),
        ):
            items: list[Any] = []
            await mod.async_setup_entry(hass, entry, lambda new: items.extend(new))
            collected[mod_name] = items

        self.assertGreaterEqual(len(collected["sensor"]), 20)
        self.assertGreaterEqual(len(collected["binary_sensor"]), 5)
        self.assertEqual(len(collected["device_tracker"]), 2)
        self.assertGreaterEqual(len(collected["switch"]), 7)
        self.assertEqual(len(collected["select"]), 1)
        self.assertEqual(len(collected["number"]), 2)
        self.assertEqual(len(collected["button"]), 3)

        # Ensure no entity property raises AttributeError across all platforms
        for plat_entities in collected.values():
            for ent in plat_entities:
                if getattr(type(ent), "extra_state_attributes", None) is not None:
                    _ = ent.extra_state_attributes
                if getattr(type(ent), "is_on", None) is not None:
                    _ = ent.is_on
                if getattr(type(ent), "native_value", None) is not None:
                    _ = ent.native_value

        from homeassistant.components.sensor import SensorStateClass

        # Verify key sensor values (router reports devSta.get flow directly in bps)
        by_uid = {e._attr_unique_id: e for e in collected["sensor"]}
        wan_down = by_uid["eg_test_total_wan_down"]
        wan_up = by_uid["eg_test_total_wan_up"]
        line_down = by_uid["eg_test_wan_flow_wan_down"]
        line_up = by_uid["eg_test_wan_flow_wan_up"]
        for flow_ent in (wan_down, wan_up, line_down, line_up):
            self.assertEqual(flow_ent._attr_native_unit_of_measurement, "Mb/s")
            self.assertIsNone(getattr(flow_ent, "_attr_device_class", None))
            self.assertEqual(flow_ent._attr_state_class, SensorStateClass.MEASUREMENT)
        self.assertEqual(wan_down.native_value, 1.25)
        self.assertEqual(wan_down.extra_state_attributes["raw_bps"], 1_250_000)
        self.assertEqual(wan_down.extra_state_attributes["source"], "eweb_flow")
        coord.data["total_wan_flow"]["down"] = 216_300_000
        self.assertEqual(wan_down.native_value, 216.3)

        num_by_uid = {e._attr_unique_id: e for e in collected["number"]}
        for lim_uid in ("eg_test_wifi_ratelimit_dl", "eg_test_wifi_ratelimit_ul"):
            lim_ent = num_by_uid[lim_uid]
            self.assertEqual(lim_ent._attr_native_unit_of_measurement, "Kb/s")
            self.assertIsNone(getattr(lim_ent, "_attr_device_class", None))
        self.assertEqual(by_uid["eg_test_public_ip"].native_value, "203.0.113.10")
        self.assertEqual(by_uid["eg_test_clients_all"].native_value, 2)
        self.assertEqual(by_uid["eg_test_clients_all"].extra_state_attributes["top_clients"][0]["down_kbps"], 50.0)
        self.assertEqual(by_uid["eg_test_metric_cpu_usage"].native_value, 18.0)

        # Verify select options and tracker properties
        wan_select = collected["select"][0]
        self.assertEqual(wan_select.options, ["wan", "wan1"])
        self.assertEqual(wan_select.current_option, "wan")

        trackers = {t.mac_address: t for t in collected["device_tracker"]}
        self.assertEqual(trackers["aa:bb:cc:dd:ee:02"].hostname, "User Phone")
        self.assertTrue(trackers["aa:bb:cc:dd:ee:02"].is_connected)
        self.assertTrue(trackers["aa:bb:cc:dd:ee:02"].extra_state_attributes["blocked"])

        # Verify diagnostics redacts secrets
        diag_out = await diagnostics.async_get_config_entry_diagnostics(hass, entry)
        self.assertEqual(diag_out["entry"][CONF_PASSWORD], "**REDACTED**")
        self.assertEqual(diag_out["entry"][CONF_USERNAME], "**REDACTED**")
        self.assertEqual(diag_out["router_data"]["sysinfo"]["serial_num"], "**REDACTED**")

    async def test_setup_unload_and_services(self) -> None:
        hass = HomeAssistant()
        entry = ConfigEntry(
            entry_id="eg_svc",
            domain=DOMAIN,
            data={CONF_HOST: "192.168.110.1", CONF_USERNAME: "admin", CONF_PASSWORD: "secret"},
        )
        hass.config_entries.entries.append(entry)

        with patch("custom_components.ruijie_reyee_eg.ReyeeEGClient", return_value=_StubClient()):
            ok = await async_setup_entry(hass, entry)
        self.assertTrue(ok)
        self.assertTrue(hass.services.has_service(DOMAIN, SERVICE_BLOCK_CLIENT))
        self.assertTrue(hass.services.has_service(DOMAIN, SERVICE_REBOOT))

        unloaded = await async_unload_entry(hass, entry)
        self.assertTrue(unloaded)
        self.assertFalse(hass.services.has_service(DOMAIN, SERVICE_BLOCK_CLIENT))

    async def test_config_flow_and_options_flow(self) -> None:
        flow = config_flow.ReyeeEGConfigFlow()
        flow.hass = HomeAssistant()

        with patch(
            "custom_components.ruijie_reyee_eg.config_flow._validate_connection",
            new=AsyncMock(return_value={"model": "RG-EG105G-V3", "serial_num": "G1SN1", "sys_mac": "00:11:22:33:44:55"}),
        ):
            res = await flow.async_step_user(
                {CONF_HOST: "192.168.110.1", CONF_USERNAME: "admin", CONF_PASSWORD: "secret"}
            )
        self.assertEqual(res["type"], "create_entry")
        self.assertIn("RG-EG105G-V3", res["title"])

        opt_flow = config_flow.ReyeeEGOptionsFlowHandler()
        opt_flow.config_entry = ConfigEntry(entry_id="eg_opt", options={})
        opt_res = await opt_flow.async_step_init(
            {"scan_interval": 20, "enable_device_trackers": True, "consider_home": 180, "enable_port_sensors": False}
        )
        self.assertEqual(opt_res["type"], "create_entry")
        self.assertEqual(opt_res["data"]["scan_interval"], 20)

    async def test_firewall_rule_and_mac_block_switch_separation(self) -> None:
        hass = HomeAssistant()
        entry = ConfigEntry(entry_id="eg_fw", domain=DOMAIN, data={CONF_HOST: "192.168.110.1"})
        coord = ReyeeEGCoordinator(hass, entry, _StubClient())
        coord.data = {
            "blocks": [
                {
                    "uuid": "mac_1",
                    "mac": "aa:bb:cc:dd:ee:99",
                    "name": "HP Anak",
                    "enabled": True,
                }
            ],
            "firewall_rules": [
                {
                    "uuid": "fw_1",
                    "name": "Isolate IoT Guest",
                    "enabled": True,
                    "target": "REJECT",
                    "by": "ip",
                    "src": "vlan20,vlan30,vlan40",
                    "dest": "wan",
                }
            ],
            "led_devices": [],
            "ssids": [],
            "features": {},
            "vpn": {},
            "flowctrl": {},
            "mllb": {},
        }
        entry.runtime_data = coord

        switches: list[Any] = []
        await switch.async_setup_entry(hass, entry, lambda new: switches.extend(new))
        by_uid = {s._attr_unique_id: s for s in switches}

        self.assertIn("eg_fw_block_rule_mac_1", by_uid)
        self.assertIn("eg_fw_block_rule_fw_1", by_uid)

        mac_sw = by_uid["eg_fw_block_rule_mac_1"]
        self.assertEqual(mac_sw.name, "Block: HP Anak")
        self.assertEqual(mac_sw.icon, "mdi:account-cancel")
        self.assertEqual(mac_sw.extra_state_attributes["rule_type"], "block")

        fw_sw = by_uid["eg_fw_block_rule_fw_1"]
        self.assertEqual(fw_sw.name, "Firewall: Isolate IoT Guest")
        self.assertEqual(fw_sw.icon, "mdi:shield-lock")
        self.assertEqual(fw_sw.extra_state_attributes["rule_type"], "firewall")
        self.assertEqual(fw_sw.extra_state_attributes["src"], "vlan20,vlan30,vlan40")

        blocked_sensor = sensor.ReyeeBlockedClientsSensor(coord, entry)
        self.assertEqual(blocked_sensor.native_value, 1)

    async def test_vlan_segments_and_memory_uptime_attributes(self) -> None:
        hass = HomeAssistant()
        entry = ConfigEntry(entry_id="eg_segs", domain=DOMAIN, data={CONF_HOST: "192.168.110.1"})
        coord = ReyeeEGCoordinator(hass, entry, _StubClient())
        coord.data = {
            "system_metrics": {
                "cpu_usage": None,
                "memory_usage": 48.0,
                "mem_used_mb": 61.4,
                "mem_total_mb": 128.0,
                "mem_free_mb": 66.6,
                "uptime_seconds": 3600,
                "local_time": "2026/12/15 00:35:00",
            },
            "vlans": [
                {"name": "IoT", "vlan_id": "20", "cidr": "192.168.20.0/24"},
                {"name": "CCTV", "vlan_id": "30", "cidr": "192.168.30.0/24"},
                {"name": "Guest", "vlan_id": "40", "cidr": "192.168.40.0/24"},
            ],
            "vlan_counts": {"IoT": 1, "CCTV": 1, "Guest": 0},
            "vlan_summaries": [
                {
                    "name": "IoT",
                    "vlan_id": "20",
                    "cidr": "192.168.20.0/24",
                    "gateway": "192.168.20.1",
                    "isolated": True,
                    "ssids": [{"name": "MyHome IoT", "enabled": True}],
                },
                {
                    "name": "CCTV",
                    "vlan_id": "30",
                    "cidr": "192.168.30.0/24",
                    "gateway": "192.168.30.1",
                    "isolated": True,
                    "ssids": [{"name": "MyHome CCTV", "enabled": True}],
                },
                {
                    "name": "Guest",
                    "vlan_id": "40",
                    "cidr": "192.168.40.0/24",
                    "gateway": "192.168.40.1",
                    "isolated": True,
                    "ssids": [],
                },
            ],
            "clients": [
                {"name": "SmartPlug", "ip": "192.168.20.105", "mac": "aa:bb:cc:dd:ee:20", "vlan": "IoT"},
                {"name": "Cam1", "ip": "192.168.30.101", "mac": "aa:bb:cc:dd:ee:30", "vlan": "CCTV"},
            ],
            "wan_lines": [],
            "pppoe": {},
            "ports": [],
            "blocks": [],
            "port_forwards": [],
            "flowctrl": {},
            "topology": [],
            "ssids": [],
            "sysinfo": {},
            "ipinfo": {},
            "total_wan_flow": {},
            "wan_flow": {},
        }
        entry.runtime_data = coord

        sensors: list[Any] = []
        await sensor.async_setup_entry(hass, entry, lambda new: sensors.extend(new))
        by_uid = {s._attr_unique_id: s for s in sensors}

        mem_sensor = by_uid["eg_segs_metric_memory_usage"]
        self.assertEqual(mem_sensor.native_value, 48.0)
        self.assertEqual(mem_sensor.extra_state_attributes["used_mb"], 61.4)
        self.assertEqual(mem_sensor.extra_state_attributes["total_mb"], 128.0)

        up_sensor = by_uid["eg_segs_metric_uptime_seconds"]
        self.assertEqual(up_sensor.extra_state_attributes["local_time"], "2026/12/15 00:35:00")

        iot_s = by_uid["eg_segs_vlan_iot"]
        self.assertEqual(iot_s.icon, "mdi:home-automation")
        self.assertTrue(iot_s.extra_state_attributes["isolated"])
        self.assertEqual(iot_s.extra_state_attributes["subnet"], "192.168.20.0/24")
        self.assertEqual(iot_s.extra_state_attributes["devices"][0]["name"], "SmartPlug")

        cctv_s = by_uid["eg_segs_vlan_cctv"]
        self.assertEqual(cctv_s.icon, "mdi:cctv")
        guest_s = by_uid["eg_segs_vlan_guest"]
        self.assertEqual(guest_s.icon, "mdi:account-multiple-outline")

    async def test_entity_categories_names_and_defaults(self) -> None:
        from homeassistant.const import EntityCategory

        hass = HomeAssistant()
        single_entry = ConfigEntry(
            entry_id="eg_org1",
            domain=DOMAIN,
            data={CONF_HOST: "192.168.110.1"},
            options={"enable_snmp": False},
        )
        coord = ReyeeEGCoordinator(hass, single_entry, _StubClient())
        coord.data = await coord._async_update_data()
        # Simulate single-WAN setup like live EG105G-V3
        coord.data["wan_lines"] = [{"ifname": "wan", "m": "1"}]
        coord.data["wan_flow"] = {"wan": {"down": 125000, "up": 25000}}
        coord.data["ports"] = [
            {"portId": "1", "panel_name": "LAN0", "name": "LAN", "status": "off", "speed": "0"},
            {"portId": "5", "panel_name": "WAN", "name": "WAN", "status": "on", "speed": "100"},
        ]
        single_entry.runtime_data = coord

        sensors_1: list[Any] = []
        binaries_1: list[Any] = []
        switches_1: list[Any] = []
        buttons_1: list[Any] = []
        selects_1: list[Any] = []
        numbers_1: list[Any] = []

        for mod, bucket in (
            (sensor, sensors_1),
            (binary_sensor, binaries_1),
            (switch, switches_1),
            (button, buttons_1),
            (select, selects_1),
            (number, numbers_1),
        ):
            await mod.async_setup_entry(hass, single_entry, lambda new, b=bucket: b.extend(new))

        s_by_uid = {e._attr_unique_id: e for e in sensors_1}
        b_by_uid = {e._attr_unique_id: e for e in binaries_1}
        sw_by_uid = {e._attr_unique_id: e for e in switches_1}
        btn_by_uid = {e._attr_unique_id: e for e in buttons_1}
        sel_by_uid = {e._attr_unique_id: e for e in selects_1}
        num_by_uid = {e._attr_unique_id: e for e in numbers_1}

        # Check clean category assignments & non-truncated names
        def _ename(ent: Any) -> Any:
            return getattr(ent, "name", None) or getattr(ent, "_attr_name", None)

        self.assertEqual(_ename(s_by_uid["eg_org1_metric_memory_usage"]), "Memory: Usage")
        self.assertIsNone(getattr(s_by_uid["eg_org1_metric_memory_usage"], "_attr_entity_category", None))
        self.assertEqual(s_by_uid["eg_org1_metric_memory_usage"].extra_state_attributes["entity_role"], "memory_usage")

        cpu_s = s_by_uid["eg_org1_metric_cpu_usage"]
        self.assertEqual(_ename(cpu_s), "System: CPU Usage")
        self.assertEqual(cpu_s._attr_entity_category, EntityCategory.DIAGNOSTIC)
        self.assertFalse(cpu_s._attr_entity_registry_enabled_default)

        up_s = s_by_uid["eg_org1_metric_uptime_seconds"]
        self.assertEqual(_ename(up_s), "System: Uptime")
        self.assertEqual(up_s._attr_entity_category, EntityCategory.DIAGNOSTIC)
        self.assertEqual(up_s._attr_suggested_display_precision, 0)

        # No "WAN WAN" duplication & disabled by default on single-WAN
        wan_role = s_by_uid["eg_org1_wan_role_wan"]
        wan_down = s_by_uid["eg_org1_wan_flow_wan_down"]
        wan_up = s_by_uid["eg_org1_wan_flow_wan_up"]
        self.assertEqual(_ename(wan_role), "WAN Line: Role")
        self.assertEqual(_ename(wan_down), "WAN Line: Download")
        self.assertEqual(_ename(wan_up), "WAN Line: Upload")
        self.assertEqual(wan_role._attr_entity_category, EntityCategory.DIAGNOSTIC)
        self.assertFalse(wan_role._attr_entity_registry_enabled_default)
        self.assertFalse(wan_down._attr_entity_registry_enabled_default)
        self.assertFalse(wan_up._attr_entity_registry_enabled_default)

        # Ports keep numeric sort naming and port_link binary sensors move to DIAGNOSTIC disabled
        self.assertEqual(_ename(s_by_uid["eg_org1_port_status_1"]), "Port 1: LAN0")
        self.assertEqual(_ename(s_by_uid["eg_org1_port_status_5"]), "Port 5: WAN")
        self.assertEqual(_ename(b_by_uid["eg_org1_internet_online"]), "Internet: Status")
        self.assertEqual(_ename(b_by_uid["eg_org1_port_link_1"]), "Port 1 Link: LAN0")
        self.assertEqual(b_by_uid["eg_org1_port_link_1"]._attr_entity_category, EntityCategory.DIAGNOSTIC)
        self.assertFalse(b_by_uid["eg_org1_port_link_1"]._attr_entity_registry_enabled_default)

        # Controls vs Config vs Diagnostic switches, buttons, selects, numbers
        self.assertEqual(_ename(sw_by_uid["eg_org1_flow_control_switch"]), "Traffic: Flow Control")
        self.assertIsNone(getattr(sw_by_uid["eg_org1_flow_control_switch"], "_attr_entity_category", None))
        self.assertEqual(_ename(sw_by_uid["eg_org1_p2p_control_switch"]), "Traffic: P2P Speed Limit")
        self.assertIsNone(getattr(sw_by_uid["eg_org1_p2p_control_switch"], "_attr_entity_category", None))
        self.assertEqual(_ename(sw_by_uid["eg_org1_all_leds_switch"]), "LED: All Devices")
        self.assertIsNone(getattr(sw_by_uid["eg_org1_all_leds_switch"], "_attr_entity_category", None))
        self.assertEqual(_ename(sw_by_uid["eg_org1_forced_wan_switch"]), "WAN: Forced Failover")
        self.assertEqual(sw_by_uid["eg_org1_forced_wan_switch"]._attr_entity_category, EntityCategory.CONFIG)
        self.assertEqual(_ename(sw_by_uid["eg_org1_feature_hwnat"]), "Network: Hardware NAT")
        self.assertEqual(sw_by_uid["eg_org1_feature_hwnat"].extra_state_attributes["feature_name"], "Hardware NAT")

        self.assertEqual(_ename(btn_by_uid["eg_org1_refresh_button"]), "Debug: Refresh Data")
        self.assertEqual(btn_by_uid["eg_org1_refresh_button"]._attr_entity_category, EntityCategory.DIAGNOSTIC)
        self.assertEqual(_ename(btn_by_uid["eg_org1_reboot_button"]), "Router: Reboot")
        self.assertEqual(btn_by_uid["eg_org1_reboot_button"]._attr_entity_category, EntityCategory.CONFIG)
        self.assertEqual(_ename(btn_by_uid["eg_org1_deep_probe_button"]), "Debug: Deep API Probe")
        self.assertEqual(btn_by_uid["eg_org1_deep_probe_button"]._attr_entity_category, EntityCategory.DIAGNOSTIC)
        self.assertEqual(_ename(sel_by_uid["eg_org1_primary_wan_select"]), "WAN: Primary")
        self.assertEqual(_ename(num_by_uid["eg_org1_wifi_ratelimit_dl"]), "WiFi: Download Limit")
        self.assertEqual(_ename(num_by_uid["eg_org1_wifi_ratelimit_ul"]), "WiFi: Upload Limit")

        # Multi-WAN + SNMP enabled enables CPU & per-WAN line sensors by default
        multi_entry = ConfigEntry(
            entry_id="eg_org2",
            domain=DOMAIN,
            data={CONF_HOST: "192.168.110.1"},
            options={"enable_snmp": True},
        )
        coord2 = ReyeeEGCoordinator(hass, multi_entry, _StubClient())
        coord2.data = await coord2._async_update_data()
        multi_entry.runtime_data = coord2
        sensors_2: list[Any] = []
        await sensor.async_setup_entry(hass, multi_entry, lambda new: sensors_2.extend(new))
        s2_by_uid = {e._attr_unique_id: e for e in sensors_2}
        self.assertTrue(s2_by_uid["eg_org2_metric_cpu_usage"]._attr_entity_registry_enabled_default)
        self.assertTrue(s2_by_uid["eg_org2_wan_role_wan"]._attr_entity_registry_enabled_default)
        self.assertEqual(_ename(s2_by_uid["eg_org2_wan_role_wan1"]), "WAN1 Line: Role")

    async def test_snmp_cpu_auto_enable_source_and_options_redaction(self) -> None:
        import sys
        import types

        hass = HomeAssistant()
        entry = ConfigEntry(
            entry_id="eg_snmp",
            domain=DOMAIN,
            data={CONF_HOST: "192.168.110.1", CONF_USERNAME: "admin", CONF_PASSWORD: "secret"},
            options={
                "enable_snmp": True,
                "snmp_community": "priv_comm",
                "snmp_port": 161,
            },
        )
        coord = ReyeeEGCoordinator(hass, entry, _StubClient())
        coord.data = await coord._async_update_data()
        coord.data["system_metrics"]["cpu_usage"] = 28.4
        coord.data["system_metrics"]["cpu_source"] = "snmp"
        entry.runtime_data = coord

        sensors_list: list[Any] = []
        await sensor.async_setup_entry(hass, entry, lambda new: sensors_list.extend(new))
        s_by_uid = {e._attr_unique_id: e for e in sensors_list}
        cpu_sensor = s_by_uid["eg_snmp_metric_cpu_usage"]
        self.assertTrue(cpu_sensor._attr_entity_registry_enabled_default)
        self.assertEqual(cpu_sensor.native_value, 28.4)
        self.assertEqual(cpu_sensor.extra_state_attributes["source"], "snmp")

        # Diagnostics redacts snmp_community inside options
        diag_out = await diagnostics.async_get_config_entry_diagnostics(hass, entry)
        self.assertEqual(diag_out["options"]["snmp_community"], "**REDACTED**")
        self.assertTrue(diag_out["options"]["enable_snmp"])

        # Options flow strips whitespace on snmp_community
        opt_flow = config_flow.ReyeeEGOptionsFlowHandler()
        opt_flow.config_entry = ConfigEntry(entry_id="eg_snmp_opt", options={})
        ok_res = await opt_flow.async_step_init(
            {"enable_snmp": True, "snmp_community": "  custom_ro  ", "snmp_port": 161}
        )
        self.assertEqual(ok_res["type"], "create_entry")
        self.assertEqual(ok_res["data"]["snmp_community"], "custom_ro")

        # Auto-enable uses f"{entry.entry_id}_metric_cpu_usage"
        class _FakeRegEntry:
            def __init__(self, disabled_by: Any) -> None:
                self.disabled_by = disabled_by

        class _FakeEntityReg:
            def __init__(self) -> None:
                self.looked_up: list[tuple[str, str, str]] = []
                self.updated: list[tuple[str, Any]] = []

            def async_get_entity_id(self, platform: str, domain: str, unique_id: str) -> str | None:
                self.looked_up.append((platform, domain, unique_id))
                if unique_id == "eg_auto_metric_cpu_usage":
                    return "sensor.rg_eg105g_v3_system_cpu_usage"
                return None

            def async_get(self, entity_id: str) -> _FakeRegEntry:
                return _FakeRegEntry("integration")

            def async_update_entity(self, entity_id: str, **kwargs: Any) -> None:
                self.updated.append((entity_id, kwargs.get("disabled_by")))

        fake_reg = _FakeEntityReg()
        fake_er = types.ModuleType("homeassistant.helpers.entity_registry")
        fake_er.async_get = lambda h: fake_reg
        fake_er.RegistryEntryDisabler = type("RegistryEntryDisabler", (), {"INTEGRATION": "integration"})

        auto_entry = ConfigEntry(
            entry_id="eg_auto",
            domain=DOMAIN,
            data={CONF_HOST: "192.168.110.1", CONF_USERNAME: "admin", CONF_PASSWORD: "secret"},
            options={"enable_snmp": True, "snmp_community": "custom_ro"},
        )
        helpers_mod = sys.modules["homeassistant.helpers"]
        with (
            patch.dict(sys.modules, {"homeassistant.helpers.entity_registry": fake_er}),
            patch.object(helpers_mod, "entity_registry", fake_er, create=True),
            patch("custom_components.ruijie_reyee_eg.ReyeeEGClient", return_value=_StubClient()),
        ):
            ok = await async_setup_entry(hass, auto_entry)
        self.assertTrue(ok)
        self.assertIn(("sensor", DOMAIN, "eg_auto_metric_cpu_usage"), fake_reg.looked_up)
        self.assertEqual(fake_reg.updated, [("sensor.rg_eg105g_v3_system_cpu_usage", None)])


if __name__ == "__main__":
    unittest.main()
