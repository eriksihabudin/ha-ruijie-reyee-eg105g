"""Device tracker platform for Ruijie Reyee EG105G clients."""
from __future__ import annotations

import logging
from typing import Any

from homeassistant.components.device_tracker import ScannerEntity, SourceType
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers import device_registry as dr
from homeassistant.helpers.update_coordinator import CoordinatorEntity

from .const import CONF_ENABLE_TRACKERS, DEFAULT_ENABLE_TRACKERS
from .coordinator import ReyeeEGCoordinator, normalize_mac

_LOGGER = logging.getLogger(__name__)


async def async_setup_entry(
    hass: HomeAssistant,
    entry: ConfigEntry,
    async_add_entities: Any,
) -> None:
    """Set up device trackers for network clients."""
    if not entry.options.get(CONF_ENABLE_TRACKERS, DEFAULT_ENABLE_TRACKERS):
        return

    coordinator: ReyeeEGCoordinator = entry.runtime_data
    seen_macs: set[str] = set()

    def _infra_macs() -> set[str]:
        d = coordinator.data or {}
        macs = set()
        gw_mac = normalize_mac((d.get("sysinfo") or {}).get("sys_mac"))
        if gw_mac:
            macs.add(gw_mac)
        for node in d.get("topology", []):
            m = normalize_mac(node.get("mac"))
            if m:
                macs.add(m)
        return macs

    @callback
    def _add_clients() -> None:
        skip = _infra_macs()
        new_trackers: list[ReyeeClientTracker] = []
        for client in (coordinator.data or {}).get("clients", []):
            mac = normalize_mac(client.get("mac"))
            if not mac or mac in skip or mac in seen_macs:
                continue
            seen_macs.add(mac)
            new_trackers.append(ReyeeClientTracker(coordinator, entry, mac))
        if new_trackers:
            async_add_entities(new_trackers)

    _add_clients()
    entry.async_on_unload(coordinator.async_add_listener(_add_clients))


class ReyeeClientTracker(CoordinatorEntity[ReyeeEGCoordinator], ScannerEntity):
    """Presence tracker for a single client behind EG105G-V3.

    Note: Home Assistant marks `ScannerEntity.device_info` as @final returning None
    and names the device from `hostname` or `mac_address`.
    """

    _attr_has_entity_name = True
    _attr_name = None

    def __init__(self, coordinator: ReyeeEGCoordinator, entry: ConfigEntry, mac: str) -> None:
        super().__init__(coordinator)
        self._entry = entry
        self._mac = mac
        self._last_name: str | None = None
        self._attr_unique_id = f"{entry.entry_id}_tracker_{mac.replace(':', '')}"

    def _client_data(self) -> dict[str, Any]:
        for c in (self.coordinator.data or {}).get("clients", []):
            if normalize_mac(c.get("mac")) == self._mac:
                return c
        cache = (self.coordinator.data or {}).get("client_cache", {})
        return cache.get(self._mac, {})

    def _resolved_name(self) -> str | None:
        name = self._client_data().get("name")
        if not name or str(name).upper() == self._mac.upper():
            return None
        return str(name)

    @property
    def source_type(self) -> SourceType:
        return SourceType.ROUTER

    @property
    def mac_address(self) -> str:
        return self._mac

    @property
    def hostname(self) -> str | None:
        return self._resolved_name()

    @property
    def ip_address(self) -> str | None:
        return self._client_data().get("ip")

    @property
    def is_connected(self) -> bool:
        return self.coordinator.is_mac_home(self._mac)

    @property
    def icon(self) -> str:
        if not self.is_connected:
            return "mdi:lan-disconnect"
        return "mdi:wifi" if self._client_data().get("connection") == "wireless" else "mdi:lan-connect"

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        c = self._client_data()
        down_bps = int(c.get("rate_down", 0) or 0)
        up_bps = int(c.get("rate_up", 0) or 0)
        return {
            "ip": c.get("ip"),
            "mac": self._mac,
            "vlan": c.get("vlan"),
            "vlan_id": c.get("vlan_id"),
            "connection": c.get("connection"),
            "ssid": c.get("ssid"),
            "band": c.get("band"),
            "rssi": c.get("rssi"),
            "access_point": c.get("access_point"),
            "switch_port": c.get("switch_port"),
            "online_since": c.get("online_since"),
            "rate_down_kbps": round(down_bps * 8 / 1000, 1),
            "rate_up_kbps": round(up_bps * 8 / 1000, 1),
            "connections": c.get("conns", 0),
            "blocked": bool(c.get("blocked")),
        }

    @callback
    def _handle_coordinator_update(self) -> None:
        self._sync_device_name()
        super()._handle_coordinator_update()

    def _sync_device_name(self) -> None:
        if not self.hass:
            return
        resolved = self._resolved_name()
        if not resolved or resolved == self._last_name:
            return
        self._last_name = resolved
        try:
            dev_reg = dr.async_get(self.hass)
            device = dev_reg.async_get_device(connections={(dr.CONNECTION_NETWORK_MAC, self._mac)})
            if device and not device.name_by_user:
                if device.name in (None, self._mac, self._mac.upper()) or device.name != resolved:
                    dev_reg.async_update_device(device.id, name=resolved)
        except Exception:  # noqa: BLE001
            _LOGGER.debug("Could not sync device registry name for %s", self._mac)
