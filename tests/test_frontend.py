"""Unit tests for HA 2026 LOVELACE_DATA frontend registration and enriched sensor attributes."""
from __future__ import annotations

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

        client_attrs = by_uid["eg_card_attr_clients_all"].extra_state_attributes
        self.assertEqual(len(client_attrs["clients"]), 2)
        self.assertEqual(client_attrs["clients"][0]["mac"], "aa:bb:cc:dd:ee:01")
        self.assertIn("blocked", client_attrs["clients"][1])

        blocked_attrs = by_uid["eg_card_attr_blocked_clients"].extra_state_attributes
        self.assertEqual(blocked_attrs["rules"][0]["uuid"], "rule1")

        port_attrs = by_uid["eg_card_attr_port_status_1"].extra_state_attributes
        self.assertEqual(port_attrs["port_id"], "1")


if __name__ == "__main__":
    unittest.main()
