"""Shared entity base class and DeviceInfo helpers."""
from __future__ import annotations

from homeassistant.config_entries import ConfigEntry
from homeassistant.helpers.device_registry import CONNECTION_NETWORK_MAC, DeviceInfo
from homeassistant.helpers.update_coordinator import CoordinatorEntity

from .const import CONF_HOST, DEFAULT_MODEL, DOMAIN, MANUFACTURER
from .coordinator import ReyeeEGCoordinator, normalize_mac


def build_gateway_device_info(coordinator: ReyeeEGCoordinator, entry: ConfigEntry) -> DeviceInfo:
    """Build Home Assistant DeviceInfo for the EG105G-V3 router."""
    sysinfo = (coordinator.data or {}).get("sysinfo", {}) if coordinator.data else {}
    host = entry.data.get(CONF_HOST, coordinator.client.host)
    model = sysinfo.get("model") or sysinfo.get("product_class") or DEFAULT_MODEL
    mac = normalize_mac(sysinfo.get("sys_mac"))

    kwargs: dict[str, object] = {
        "identifiers": {(DOMAIN, entry.entry_id)},
        "manufacturer": MANUFACTURER,
        "name": entry.title or f"Ruijie {model}",
        "model": model,
        "sw_version": sysinfo.get("software_version"),
        "hw_version": sysinfo.get("hardware_version"),
        "serial_number": sysinfo.get("serial_num"),
        "configuration_url": coordinator.client.base_url or f"http://{host}",
    }
    if mac:
        kwargs["connections"] = {(CONNECTION_NETWORK_MAC, mac)}
    return DeviceInfo(**kwargs)


class ReyeeGatewayEntity(CoordinatorEntity[ReyeeEGCoordinator]):
    """Base entity attached to the primary EG105G-V3 router device."""

    _attr_has_entity_name = True

    def __init__(self, coordinator: ReyeeEGCoordinator, entry: ConfigEntry, suffix: str) -> None:
        super().__init__(coordinator)
        self.entry = entry
        self._attr_unique_id = f"{entry.entry_id}_{suffix}"

    @property
    def device_info(self) -> DeviceInfo:
        """Return dynamic gateway DeviceInfo so firmware updates reflect automatically."""
        return build_gateway_device_info(self.coordinator, self.entry)
