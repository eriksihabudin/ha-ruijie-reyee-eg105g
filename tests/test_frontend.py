"""Unit tests for HA 2026 LOVELACE_DATA frontend registration and enriched sensor attributes."""
from __future__ import annotations

import struct
import unittest
from pathlib import Path
from typing import Any

from tests.ha_stubs import install_ha_stubs

install_ha_stubs()

from homeassistant.components import frontend as ha_frontend  # noqa: E402
from homeassistant.components.lovelace.const import LOVELACE_DATA  # noqa: E402
from homeassistant.components.lovelace.resources import ResourceStorageCollection  # noqa: E402
from homeassistant.config_entries import ConfigEntry  # noqa: E402
from homeassistant.core import HomeAssistant  # noqa: E402

from custom_components.ruijie_reyee_eg import async_setup, sensor  # noqa: E402
from custom_components.ruijie_reyee_eg.const import DOMAIN  # noqa: E402
from custom_components.ruijie_reyee_eg.coordinator import ReyeeEGCoordinator  # noqa: E402
from custom_components.ruijie_reyee_eg.frontend import (  # noqa: E402
    CARD_URL,
    CARD_VERSIONED_URL,
    async_register_frontend,
    async_unregister_extra_js,
)
from tests.test_coordinator import _StubClient  # noqa: E402


class TestFrontendAndEnrichedSensors(unittest.IsolatedAsyncioTestCase):
    async def test_hasskey_lovelace_data_and_dual_registration(self) -> None:
        ha_frontend.extra_js_urls.clear()
        hass = HomeAssistant()
        res = ResourceStorageCollection()
        # Use HA 2025/2026 non-str LOVELACE_DATA HassKey
        hass.data[LOVELACE_DATA] = type("LovelaceData", (), {"mode": "storage", "resources": res})()

        ok = await async_setup(hass, {})
        self.assertTrue(ok)
        self.assertEqual(len(hass.http.static_paths), 1)
        self.assertEqual(hass.http.static_paths[0].url_path, "/ruijie_reyee_eg")
        self.assertTrue(Path(hass.http.static_paths[0].path, "ruijie-reyee-eg105g-card.js").exists())

        out = await async_register_frontend(hass)
        self.assertEqual(out["outcome"], "created")
        self.assertTrue(res.loaded)
        self.assertEqual(res.created, [{"res_type": "module", "url": CARD_VERSIONED_URL}])
        self.assertEqual(ha_frontend.extra_js_urls, [CARD_VERSIONED_URL])

        # Idempotent second call
        out2 = await async_register_frontend(hass)
        self.assertEqual(out2["outcome"], "created")
        self.assertEqual(len(res.created), 1)
        self.assertEqual(len(ha_frontend.extra_js_urls), 1)

        # Clean unload removes extra JS URL
        async_unregister_extra_js(hass)
        self.assertEqual(ha_frontend.extra_js_urls, [])

    async def test_storage_resource_upgrades_old_version_and_deduplicates(self) -> None:
        ha_frontend.extra_js_urls.clear()
        hass = HomeAssistant()
        res = ResourceStorageCollection(
            [
                {"id": "res_old", "type": "module", "url": f"{CARD_URL}?v=1.0.0"},
                {"id": "res_dup", "type": "module", "url": f"{CARD_URL}?v=0.9.0"},
            ]
        )
        hass.data[LOVELACE_DATA] = type("LL", (), {"mode": "storage", "resources": res})()

        out = await async_register_frontend(hass)
        self.assertEqual(out["outcome"], "updated")
        self.assertEqual(res.deleted, ["res_dup"])
        self.assertEqual(res.updated, [("res_old", {"res_type": "module", "url": CARD_VERSIONED_URL})])
        self.assertEqual(res.created, [])

    async def test_yaml_mode_falls_back_to_extra_js_url(self) -> None:
        ha_frontend.extra_js_urls.clear()
        hass = HomeAssistant()
        hass.data[LOVELACE_DATA] = type("LL", (), {"mode": "yaml", "resources": None})()

        out = await async_register_frontend(hass)
        self.assertEqual(out["outcome"], "yaml_mode")
        self.assertEqual(ha_frontend.extra_js_urls, [CARD_VERSIONED_URL])

    async def test_enriched_sensor_attributes_for_card(self) -> None:
        hass = HomeAssistant()
        entry = ConfigEntry(entry_id="eg_card_attr", domain=DOMAIN, data={"host": "192.168.110.1"})
        coord = ReyeeEGCoordinator(hass, entry, _StubClient())
        coord.data = await coord._async_update_data()
        entry.runtime_data = coord

        entities: list[Any] = []
        await sensor.async_setup_entry(hass, entry, lambda new: entities.extend(new))
        by_uid = {e._attr_unique_id: e for e in entities}

        gw_attrs = by_uid["eg_card_attr_gateway_model"].extra_state_attributes
        self.assertEqual(gw_attrs["entry_id"], "eg_card_attr")
        self.assertEqual(gw_attrs["recommended_clients"], 100)

        client_attrs = by_uid["eg_card_attr_clients_all"].extra_state_attributes
        self.assertEqual(client_attrs["client_capacity"], 100)
        self.assertEqual(len(client_attrs["clients"]), 2)
        self.assertEqual(client_attrs["clients"][0]["mac"], "aa:bb:cc:dd:ee:01")
        self.assertIn("blocked", client_attrs["clients"][1])

        # Verify EG105G-V3 firmware limits & model-aware capacity (200 max_sta_num -> 100 recommended, EG210G-P -> 200)
        coord.data["sysinfo"] = {"model": "EG105G-V3", "max_sta_num": "200", "max_ap_num": "32"}
        gw_attrs_eg105 = by_uid["eg_card_attr_gateway_model"].extra_state_attributes
        self.assertEqual(gw_attrs_eg105["recommended_clients"], 100)
        self.assertEqual(gw_attrs_eg105["max_sta_num"], 200)
        self.assertEqual(gw_attrs_eg105["max_ap_num"], 32)
        self.assertEqual(by_uid["eg_card_attr_clients_all"].extra_state_attributes["client_capacity"], 100)
        ds_attrs_eg105 = by_uid["eg_card_attr_downstream_devices"].extra_state_attributes
        self.assertEqual(ds_attrs_eg105["total_reyee_devices"], 2)
        self.assertEqual(ds_attrs_eg105["online_reyee_devices"], 2)
        self.assertEqual(ds_attrs_eg105["downstream_count"], 1)
        self.assertEqual(ds_attrs_eg105["device_capacity"], 32)
        self.assertEqual(ds_attrs_eg105["devices"][0]["sn"], "APSN999")
        self.assertEqual(ds_attrs_eg105["devices"][0]["mac"], "00:74:9c:44:55:66")

        coord.data["sysinfo"] = {"model": "EG210G-P", "max_sta_num": "400", "max_ap_num": "64"}
        self.assertEqual(by_uid["eg_card_attr_gateway_model"].extra_state_attributes["recommended_clients"], 200)
        self.assertEqual(by_uid["eg_card_attr_clients_all"].extra_state_attributes["client_capacity"], 200)
        self.assertEqual(by_uid["eg_card_attr_downstream_devices"].extra_state_attributes["device_capacity"], 64)

        blocked_attrs = by_uid["eg_card_attr_blocked_clients"].extra_state_attributes
        self.assertEqual(blocked_attrs["rules"][0]["uuid"], "rule1")

        port_attrs = by_uid["eg_card_attr_port_status_1"].extra_state_attributes
        self.assertEqual(port_attrs["port_id"], "1")
        self.assertEqual(port_attrs["ip"], "203.0.113.10")
        self.assertEqual(port_attrs["gateway"], "203.0.113.1")
        self.assertEqual(port_attrs["interface_type"], "WAN")
        self.assertEqual(port_attrs["vlans"], [])
        self.assertIsNone(port_attrs["vlan_mode"])

        lan_attrs = by_uid["eg_card_attr_port_status_2"].extra_state_attributes
        self.assertEqual(lan_attrs["ip"], "192.168.110.1")
        self.assertEqual(lan_attrs["vlan_mode"], "access")
        self.assertEqual(lan_attrs["interface_type"], "Access")
        self.assertEqual(lan_attrs["vlan_label"], "Default VLAN")
        self.assertEqual(len(lan_attrs["vlans"]), 1)
        self.assertEqual(lan_attrs["vlans"][0]["name"], "Main LAN")

    async def test_port_sensor_real_access_trunk_alias_and_no_guess(self) -> None:
        hass = HomeAssistant()
        entry = ConfigEntry(entry_id="eg_port_vlan", domain=DOMAIN, data={"host": "192.168.110.1"})
        coord = ReyeeEGCoordinator(hass, entry, _StubClient())
        coord.data = {
            "wan_ip": "203.0.113.10",
            "active_wan": "wan",
            "ipinfo": {"wan": {"ip": "203.0.113.10", "gateway": "203.0.113.1", "proto": "static"}},
            "vlan_summaries": [
                {"name": "Main", "vlan_id": "10", "gateway": "192.168.0.1", "cidr": "192.168.0.0/24", "count": 5, "isolated": False},
                {"name": "IoT", "vlan_id": "20", "gateway": "192.168.20.1", "cidr": "192.168.20.0/24", "count": 2, "isolated": True},
                {"name": "CCTV", "vlan_id": "30", "gateway": "192.168.30.1", "cidr": "192.168.30.0/24", "count": 1, "isolated": True},
                {"name": "Guest", "vlan_id": "40", "gateway": "192.168.40.1", "cidr": "192.168.40.0/24", "count": 0, "isolated": True},
            ],
            "ports": [
                {"portId": "1", "panel_name": "LAN0", "name": "LAN", "status": "off", "speed": "0", "ipaddr": "192.168.0.1"},
                {"portId": "2", "panel_name": "LAN1", "name": "LAN", "status": "on", "speed": "1000", "duplex": "full", "ipaddr": "192.168.0.1"},
                {"portId": "3", "panel_name": "LAN2", "name": "LAN", "status": "on", "speed": "1000", "duplex": "full", "ipaddr": "192.168.0.1"},
                {"portId": "4", "panel_name": "LAN3", "name": "LAN", "status": "on", "speed": "1000", "duplex": "full", "ipaddr": "192.168.30.1"},
                {"portId": "5", "panel_name": "WAN", "name": "WAN", "status": "on", "speed": "1000", "duplex": "full", "ipaddr": "203.0.113.10"},
            ],
            "port_configs": {
                "2": {"interface_type": "access", "pvid": "1", "alias": "Home Server"},
                "3": {"interface_type": "trunk", "pvid": "1", "allowed_vlans": ["1", "20", "30"], "alias": "AP Uplink"},
            },
            "wan_lines": [],
            "pppoe": {},
            "blocks": [],
            "port_forwards": [],
            "flowctrl": {},
            "topology": [],
            "ssids": [],
            "sysinfo": {},
            "clients": [],
            "vlan_counts": {},
            "total_wan_flow": {},
            "wan_flow": {},
        }
        entry.runtime_data = coord

        entities: list[Any] = []
        await sensor.async_setup_entry(hass, entry, lambda new: entities.extend(new))
        by_uid = {e._attr_unique_id: e for e in entities}

        # Multi-VLAN router with NO per-port config never fabricates Trunk / 4 VLAN
        bare_attrs = by_uid["eg_port_vlan_port_status_1"].extra_state_attributes
        self.assertIsNone(bare_attrs["vlan_mode"])
        self.assertIsNone(bare_attrs["interface_type"])
        self.assertEqual(bare_attrs["vlans"], [])
        self.assertEqual(bare_attrs["ip"], "192.168.0.1")

        # LAN1 Access + Default VLAN + Alias
        access_attrs = by_uid["eg_port_vlan_port_status_2"].extra_state_attributes
        self.assertEqual(access_attrs["interface_type"], "Access")
        self.assertEqual(access_attrs["vlan_mode"], "access")
        self.assertEqual(access_attrs["vlan_label"], "Default VLAN")
        self.assertEqual(access_attrs["alias"], "Home Server")
        self.assertEqual(len(access_attrs["vlans"]), 1)
        self.assertEqual(access_attrs["vlans"][0]["name"], "Main")
        self.assertEqual(access_attrs["cidr"], "192.168.0.0/24")

        # LAN2 Trunk with explicit permitted VLANs (1, 20, 30)
        trunk_attrs = by_uid["eg_port_vlan_port_status_3"].extra_state_attributes
        self.assertEqual(trunk_attrs["interface_type"], "Trunk")
        self.assertEqual(trunk_attrs["vlan_mode"], "trunk")
        self.assertEqual(trunk_attrs["vlan_label"], "Trunk (3 VLAN)")
        self.assertEqual(trunk_attrs["alias"], "AP Uplink")
        self.assertEqual([v["name"] for v in trunk_attrs["vlans"]], ["Main", "IoT", "CCTV"])

        # Non-Main gateway IP match -> Access for that VLAN
        gw_access_attrs = by_uid["eg_port_vlan_port_status_4"].extra_state_attributes
        self.assertEqual(gw_access_attrs["interface_type"], "Access")
        self.assertEqual(gw_access_attrs["vlan_mode"], "access")
        self.assertEqual(gw_access_attrs["vlans"][0]["name"], "CCTV")
        self.assertEqual(gw_access_attrs["vlan_label"], "CCTV (VLAN 30)")

        # WAN Static IP mode badge & label
        wan_attrs = by_uid["eg_port_vlan_port_status_5"].extra_state_attributes
        self.assertEqual(wan_attrs["interface_type"], "WAN")
        self.assertIsNone(wan_attrs["vlan_mode"])
        self.assertEqual(wan_attrs["vlans"], [])
        self.assertEqual(wan_attrs["gateway"], "203.0.113.1")
        self.assertEqual(wan_attrs["protocol"], "static")
        self.assertEqual(wan_attrs["wan_ip_mode"], "Static IP")
        self.assertEqual(wan_attrs["wan_mode_code"], "S")

    async def test_eg105g_positional_matrix_populates_port_sensors(self) -> None:
        from custom_components.ruijie_reyee_eg.coordinator import parse_port_configs

        hass = HomeAssistant()
        entry = ConfigEntry(
            entry_id="eg_matrix",
            domain=DOMAIN,
            data={"host": "192.168.110.1"},
            options={},
        )
        coord = ReyeeEGCoordinator(hass, entry, _StubClient())
        parsed_cfgs = parse_port_configs(
            {
                "list": [
                    {"pvid": "233", "port": ["-1", "-1", "-1", "-1", "0"]},
                    {"pvid": "20", "port": ["1", "0", "1", "1", "0"]},
                    {"pvid": "30", "port": ["1", "0", "1", "1", "0"]},
                    {"pvid": "40", "port": ["1", "0", "0", "1", "0"]},
                ]
            }
        )
        coord.data = {
            "ports": [
                {"portId": "1", "panel_name": "LAN0", "name": "LAN", "status": "on", "speed": "1000", "duplex": "full", "ipaddr": "192.168.0.1"},
                {"portId": "2", "panel_name": "LAN1", "name": "LAN", "status": "on", "speed": "1000", "duplex": "full", "ipaddr": "192.168.0.1"},
                {"portId": "3", "panel_name": "LAN2", "name": "LAN", "status": "on", "speed": "1000", "duplex": "full", "ipaddr": "192.168.0.1"},
                {"portId": "4", "panel_name": "LAN3/WAN1", "name": "LAN", "status": "off", "speed": "0", "ipaddr": "192.168.0.1"},
                {"portId": "5", "panel_name": "WAN", "name": "WAN", "status": "on", "speed": "1000", "duplex": "full", "ipaddr": "203.0.113.10"},
            ],
            "vlan_summaries": [
                {"name": "Main", "vlan_id": "233", "gateway": "192.168.0.1", "cidr": "192.168.0.0/24", "count": 5, "isolated": False},
                {"name": "IoT", "vlan_id": "20", "gateway": "192.168.20.1", "cidr": "192.168.20.0/24", "count": 12, "isolated": True},
                {"name": "CCTV", "vlan_id": "30", "gateway": "192.168.30.1", "cidr": "192.168.30.0/24", "count": 4, "isolated": True},
                {"name": "Guest", "vlan_id": "40", "gateway": "192.168.40.1", "cidr": "192.168.40.0/24", "count": 1, "isolated": True},
            ],
            "ipinfo": {"wan": {"proto": "static", "ip": "203.0.113.10", "gateway": "203.0.113.1"}},
            "active_wan": "wan",
            "port_configs": parsed_cfgs,
            "wan_lines": [],
            "pppoe": {},
            "blocks": [],
            "port_forwards": [],
            "flowctrl": {},
            "topology": [],
            "ssids": [],
            "sysinfo": {},
            "clients": [],
            "vlan_counts": {},
            "total_wan_flow": {},
            "wan_flow": {},
        }
        entry.runtime_data = coord

        entities: list[Any] = []
        await sensor.async_setup_entry(hass, entry, lambda new: entities.extend(new))
        by_uid = {e._attr_unique_id: e for e in entities}

        p1 = by_uid["eg_matrix_port_status_1"].extra_state_attributes
        self.assertEqual(p1["interface_type"], "Trunk")
        self.assertEqual(p1["vlan_mode"], "trunk")
        self.assertEqual(p1["vlan_label"], "Trunk (4 VLAN)")
        self.assertEqual(p1["native_vlan"], "Main")
        self.assertEqual([v["name"] for v in p1["vlans"]], ["Main", "IoT", "CCTV", "Guest"])

        p2 = by_uid["eg_matrix_port_status_2"].extra_state_attributes
        self.assertEqual(p2["interface_type"], "Access")
        self.assertEqual(p2["vlan_mode"], "access")
        self.assertEqual(p2["vlan_label"], "Default VLAN")
        self.assertEqual(p2["native_vlan"], "Main")
        self.assertEqual([v["name"] for v in p2["vlans"]], ["Main"])

        p3 = by_uid["eg_matrix_port_status_3"].extra_state_attributes
        self.assertEqual(p3["interface_type"], "Trunk")
        self.assertEqual(p3["vlan_label"], "Trunk (3 VLAN)")
        self.assertEqual([v["name"] for v in p3["vlans"]], ["Main", "IoT", "CCTV"])

        p5 = by_uid["eg_matrix_port_status_5"].extra_state_attributes
        self.assertEqual(p5["interface_type"], "WAN")
        self.assertEqual(p5["wan_mode_code"], "S")

    def test_local_brand_assets_exist_and_match_ha_dimensions(self) -> None:
        brand_dir = Path(__file__).resolve().parents[1] / "custom_components" / "ruijie_reyee_eg" / "brand"
        expected = {
            "icon.png": (256, 256),
            "icon@2x.png": (512, 512),
            "dark_icon.png": (256, 256),
            "dark_icon@2x.png": (512, 512),
            "logo.png": (600, 160),
            "logo@2x.png": (1200, 320),
            "dark_logo.png": (600, 160),
            "dark_logo@2x.png": (1200, 320),
        }
        for name, (exp_w, exp_h) in expected.items():
            path = brand_dir / name
            self.assertTrue(path.is_file(), f"Missing brand asset: {path}")
            data = path.read_bytes()
            self.assertTrue(data.startswith(b"\x89PNG\r\n\x1a\n"), f"Invalid PNG header: {name}")
            w, h = struct.unpack(">II", data[16:24])
            self.assertEqual((w, h), (exp_w, exp_h), f"Unexpected PNG dimensions for {name}")


if __name__ == "__main__":
    unittest.main()
