"""Button platform for Ruijie Reyee EG105G actions."""
from __future__ import annotations

from homeassistant.components.button import ButtonDeviceClass, ButtonEntity
from homeassistant.config_entries import ConfigEntry
from homeassistant.const import EntityCategory
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddEntitiesCallback

from .coordinator import ReyeeEGCoordinator
from .entity import ReyeeGatewayEntity


async def async_setup_entry(
    hass: HomeAssistant,
    entry: ConfigEntry,
    async_add_entities: AddEntitiesCallback,
) -> None:
    """Set up action buttons for Ruijie Reyee EG105G."""
    coordinator: ReyeeEGCoordinator = entry.runtime_data
    async_add_entities(
        [
            ReyeeRefreshButton(coordinator, entry),
            ReyeeRebootButton(coordinator, entry),
            ReyeeDeepProbeButton(coordinator, entry),
        ]
    )


class ReyeeRefreshButton(ReyeeGatewayEntity, ButtonEntity):
    """Trigger immediate refresh of all router telemetry."""

    _attr_name = "Debug: Refresh Data"
    _attr_icon = "mdi:refresh"
    _attr_entity_category = EntityCategory.DIAGNOSTIC
    _attr_extra_state_attributes = {"entity_role": "refresh"}

    def __init__(self, coordinator: ReyeeEGCoordinator, entry: ConfigEntry) -> None:
        super().__init__(coordinator, entry, "refresh_button")

    async def async_press(self) -> None:
        self.coordinator.invalidate_slow_cache()
        await self.coordinator.async_request_refresh()


class ReyeeRebootButton(ReyeeGatewayEntity, ButtonEntity):
    """Reboot the EG105G router."""

    _attr_name = "Router: Reboot"
    _attr_device_class = ButtonDeviceClass.RESTART
    _attr_icon = "mdi:restart"
    _attr_entity_category = EntityCategory.CONFIG
    _attr_extra_state_attributes = {"entity_role": "reboot"}

    def __init__(self, coordinator: ReyeeEGCoordinator, entry: ConfigEntry) -> None:
        super().__init__(coordinator, entry, "reboot_button")

    async def async_press(self) -> None:
        await self.coordinator.async_reboot()


class ReyeeDeepProbeButton(ReyeeGatewayEntity, ButtonEntity):
    """Diagnostic button to sweep supported eWeb modules into a notification."""

    _attr_name = "Debug: Deep API Probe"
    _attr_icon = "mdi:magnify-scan"
    _attr_entity_category = EntityCategory.DIAGNOSTIC
    _attr_extra_state_attributes = {"entity_role": "deep_probe"}

    def __init__(self, coordinator: ReyeeEGCoordinator, entry: ConfigEntry) -> None:
        super().__init__(coordinator, entry, "deep_probe_button")

    async def async_press(self) -> None:
        await self.coordinator.async_deep_probe(self.hass)
