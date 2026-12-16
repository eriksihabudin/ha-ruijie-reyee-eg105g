"""Ruijie Reyee EG105G integration entry point and services."""
from __future__ import annotations

import logging
from typing import Any

import voluptuous as vol

from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant, ServiceCall
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers import config_validation as cv
from homeassistant.helpers.aiohttp_client import async_get_clientsession

from .api import ReyeeEGClient
from .const import (
    CONF_ENABLE_CLOUD_CPU,
    CONF_ENABLE_SNMP,
    CONF_HOST,
    CONF_PASSWORD,
    CONF_USERNAME,
    CONF_VERIFY_SSL,
    DEFAULT_ENABLE_CLOUD_CPU,
    DEFAULT_ENABLE_SNMP,
    DEFAULT_USERNAME,
    DEFAULT_VERIFY_SSL,
    DOMAIN,
    PLATFORMS,
    SERVICE_ADD_PORT_FORWARD,
    SERVICE_BLOCK_CLIENT,
    SERVICE_DEEP_PROBE,
    SERVICE_REBOOT,
    SERVICE_REMOVE_PORT_FORWARD,
    SERVICE_SET_PRIMARY_WAN,
    SERVICE_SET_SSID_STATE,
    SERVICE_SET_WIFI_RATE_LIMIT,
    SERVICE_UNBLOCK_CLIENT,
)
from .coordinator import ReyeeEGCoordinator
from .frontend import (
    async_register_frontend,
    async_register_static_path,
    async_unregister_extra_js,
)

_LOGGER = logging.getLogger(__name__)

_SERVICE_NAMES = (
    SERVICE_BLOCK_CLIENT,
    SERVICE_UNBLOCK_CLIENT,
    SERVICE_SET_PRIMARY_WAN,
    SERVICE_ADD_PORT_FORWARD,
    SERVICE_REMOVE_PORT_FORWARD,
    SERVICE_SET_SSID_STATE,
    SERVICE_SET_WIFI_RATE_LIMIT,
    SERVICE_REBOOT,
    SERVICE_DEEP_PROBE,
)


def _pick_coordinator(hass: HomeAssistant, entry_id: str | None = None) -> ReyeeEGCoordinator:
    entries = hass.config_entries.async_entries(DOMAIN)
    loaded = [e for e in entries if getattr(e, "runtime_data", None) is not None]
    if not loaded:
        raise HomeAssistantError("No active Ruijie Reyee EG105G integration entry found")
    if entry_id:
        for entry in loaded:
            if entry.entry_id == entry_id:
                return entry.runtime_data
        raise HomeAssistantError(f"Ruijie Reyee EG105G entry {entry_id} not loaded")
    return loaded[0].runtime_data


async def _async_register_services(hass: HomeAssistant) -> None:
    if hass.services.has_service(DOMAIN, SERVICE_BLOCK_CLIENT):
        return

    async def handle_block_client(call: ServiceCall) -> None:
        coord = _pick_coordinator(hass, call.data.get("entry_id"))
        await coord.async_block_client(call.data["mac"], call.data.get("name"))

    async def handle_unblock_client(call: ServiceCall) -> None:
        coord = _pick_coordinator(hass, call.data.get("entry_id"))
        await coord.async_unblock_client(call.data["mac"])

    async def handle_set_primary_wan(call: ServiceCall) -> None:
        coord = _pick_coordinator(hass, call.data.get("entry_id"))
        await coord.async_set_primary_wan(call.data["ifname"])

    async def handle_add_port_forward(call: ServiceCall) -> None:
        coord = _pick_coordinator(hass, call.data.get("entry_id"))
        proto = str(call.data.get("protocol", "tcp")).lower()
        proto_val = "TCP/UDP" if proto == "tcp+udp" else proto.upper()
        rule: dict[str, Any] = {
            "ruleName": call.data["name"].strip(),
            "proto": proto_val,
            "srcPort": str(call.data["wan_port"]),
            "destIp": call.data["lan_ip"].strip(),
            "destPort": str(call.data["lan_port"]),
            "interface": call.data.get("wan_interface", "wan"),
            "enable": "1",
        }
        await coord.async_add_port_forward(rule)

    async def handle_remove_port_forward(call: ServiceCall) -> None:
        coord = _pick_coordinator(hass, call.data.get("entry_id"))
        await coord.async_remove_port_forward(call.data["name"])

    async def handle_set_ssid_state(call: ServiceCall) -> None:
        coord = _pick_coordinator(hass, call.data.get("entry_id"))
        await coord.async_set_ssid_enabled(call.data["wlan_id"], call.data["enabled"])

    async def handle_set_wifi_rate_limit(call: ServiceCall) -> None:
        coord = _pick_coordinator(hass, call.data.get("entry_id"))
        rl = (coord.data or {}).get("rate_limit", {"ul": "0", "dl": "0"})
        up = call.data.get("upload_kbps")
        down = call.data.get("download_kbps")
        up_val = int(up) if up is not None else int(float(rl.get("ul", 0) or 0))
        down_val = int(down) if down is not None else int(float(rl.get("dl", 0) or 0))
        await coord.async_set_rate_limit(up_val, down_val)

    async def handle_reboot(call: ServiceCall) -> None:
        coord = _pick_coordinator(hass, call.data.get("entry_id"))
        await coord.async_reboot()

    async def handle_deep_probe(call: ServiceCall) -> None:
        coord = _pick_coordinator(hass, call.data.get("entry_id"))
        await coord.async_deep_probe(hass)

    hass.services.async_register(
        DOMAIN,
        SERVICE_BLOCK_CLIENT,
        handle_block_client,
        schema=vol.Schema(
            {
                vol.Optional("entry_id"): cv.string,
                vol.Required("mac"): cv.string,
                vol.Optional("name"): cv.string,
            }
        ),
    )
    hass.services.async_register(
        DOMAIN,
        SERVICE_UNBLOCK_CLIENT,
        handle_unblock_client,
        schema=vol.Schema({vol.Optional("entry_id"): cv.string, vol.Required("mac"): cv.string}),
    )
    hass.services.async_register(
        DOMAIN,
        SERVICE_SET_PRIMARY_WAN,
        handle_set_primary_wan,
        schema=vol.Schema({vol.Optional("entry_id"): cv.string, vol.Required("ifname"): cv.string}),
    )
    hass.services.async_register(
        DOMAIN,
        SERVICE_ADD_PORT_FORWARD,
        handle_add_port_forward,
        schema=vol.Schema(
            {
                vol.Optional("entry_id"): cv.string,
                vol.Required("name"): cv.string,
                vol.Required("wan_port"): vol.All(vol.Coerce(int), vol.Range(min=1, max=65535)),
                vol.Required("lan_ip"): cv.string,
                vol.Required("lan_port"): vol.All(vol.Coerce(int), vol.Range(min=1, max=65535)),
                vol.Optional("protocol", default="tcp"): vol.In(["tcp", "udp", "tcp+udp"]),
                vol.Optional("wan_interface", default="wan"): cv.string,
            }
        ),
    )
    hass.services.async_register(
        DOMAIN,
        SERVICE_REMOVE_PORT_FORWARD,
        handle_remove_port_forward,
        schema=vol.Schema({vol.Optional("entry_id"): cv.string, vol.Required("name"): cv.string}),
    )
    hass.services.async_register(
        DOMAIN,
        SERVICE_SET_SSID_STATE,
        handle_set_ssid_state,
        schema=vol.Schema(
            {
                vol.Optional("entry_id"): cv.string,
                vol.Required("wlan_id"): cv.string,
                vol.Required("enabled"): cv.boolean,
            }
        ),
    )
    hass.services.async_register(
        DOMAIN,
        SERVICE_SET_WIFI_RATE_LIMIT,
        handle_set_wifi_rate_limit,
        schema=vol.Schema(
            {
                vol.Optional("entry_id"): cv.string,
                vol.Optional("upload_kbps"): vol.All(vol.Coerce(int), vol.Range(min=0, max=1_000_000)),
                vol.Optional("download_kbps"): vol.All(
                    vol.Coerce(int), vol.Range(min=0, max=1_000_000)
                ),
            }
        ),
    )
    hass.services.async_register(
        DOMAIN,
        SERVICE_REBOOT,
        handle_reboot,
        schema=vol.Schema({vol.Optional("entry_id"): cv.string}),
    )
    hass.services.async_register(
        DOMAIN,
        SERVICE_DEEP_PROBE,
        handle_deep_probe,
        schema=vol.Schema({vol.Optional("entry_id"): cv.string}),
    )


async def async_setup(hass: HomeAssistant, config: dict[str, Any]) -> bool:
    """Set up the Ruijie Reyee EG105G component and serve its bundled card static path."""
    await async_register_static_path(hass)
    return True


async def _async_options_updated(hass: HomeAssistant, entry: ConfigEntry) -> None:
    await hass.config_entries.async_reload(entry.entry_id)


async def async_setup_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    """Set up Ruijie Reyee EG105G from a config entry."""
    await async_register_frontend(hass)
    verify_ssl = bool(entry.data.get(CONF_VERIFY_SSL, DEFAULT_VERIFY_SSL))
    session = async_get_clientsession(hass, verify_ssl=verify_ssl)
    client = ReyeeEGClient(
        host=entry.data[CONF_HOST],
        password=entry.data[CONF_PASSWORD],
        session=session,
        username=entry.data.get(CONF_USERNAME, DEFAULT_USERNAME),
        verify_ssl=verify_ssl,
    )
    coordinator = ReyeeEGCoordinator(hass, entry, client)
    await coordinator.async_config_entry_first_refresh()

    entry.runtime_data = coordinator
    entry.async_on_unload(entry.add_update_listener(_async_options_updated))

    if entry.options.get(CONF_ENABLE_SNMP, DEFAULT_ENABLE_SNMP) or entry.options.get(
        CONF_ENABLE_CLOUD_CPU, DEFAULT_ENABLE_CLOUD_CPU
    ):
        try:
            from homeassistant.helpers import entity_registry as er

            ent_reg = er.async_get(hass)
            cpu_eid = ent_reg.async_get_entity_id(
                "sensor", DOMAIN, f"{entry.entry_id}_metric_cpu_usage"
            )
            if cpu_eid:
                reg_entry = ent_reg.async_get(cpu_eid)
                disabler = getattr(er, "RegistryEntryDisabler", None)
                int_disabler = (
                    getattr(disabler, "INTEGRATION", "integration") if disabler else "integration"
                )
                if reg_entry and reg_entry.disabled_by in (int_disabler, "integration"):
                    ent_reg.async_update_entity(cpu_eid, disabled_by=None)
        except Exception:  # noqa: BLE001
            pass

    await hass.config_entries.async_forward_entry_setups(entry, PLATFORMS)
    await _async_register_services(hass)
    return True


async def async_unload_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    """Unload a Ruijie Reyee EG105G config entry."""
    unload_ok = await hass.config_entries.async_unload_platforms(entry, PLATFORMS)
    if unload_ok:
        remaining = [
            e
            for e in hass.config_entries.async_entries(DOMAIN)
            if e.entry_id != entry.entry_id and getattr(e, "runtime_data", None) is not None
        ]
        if not remaining:
            async_unregister_extra_js(hass)
            for name in _SERVICE_NAMES:
                if hass.services.has_service(DOMAIN, name):
                    hass.services.async_remove(DOMAIN, name)
    return unload_ok
