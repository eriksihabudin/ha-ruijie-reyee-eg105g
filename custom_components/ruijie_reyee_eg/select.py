"""Select platform for primary WAN uplink switching."""
from __future__ import annotations

from typing import Any

from homeassistant.components.select import SelectEntity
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
    """Set up select entities for Ruijie Reyee EG105G."""
    coordinator: ReyeeEGCoordinator = entry.runtime_data
    async_add_entities([ReyeePrimaryWanSelect(coordinator, entry)])


class ReyeePrimaryWanSelect(ReyeeGatewayEntity, SelectEntity):
    """Select which WAN interface acts as primary uplink."""

    _attr_name = "WAN: Primary"
    _attr_icon = "mdi:swap-horizontal-bold"
    _attr_entity_category = EntityCategory.CONFIG

    def __init__(self, coordinator: ReyeeEGCoordinator, entry: ConfigEntry) -> None:
        super().__init__(coordinator, entry, "primary_wan_select")

    @property
    def options(self) -> list[str]:
        return [
            str(line.get("ifname"))
            for line in (self.coordinator.data or {}).get("wan_lines", [])
            if isinstance(line, dict) and line.get("ifname")
        ]

    @property
    def current_option(self) -> str | None:
        for line in (self.coordinator.data or {}).get("wan_lines", []):
            if isinstance(line, dict) and str(line.get("m")) == "1":
                return str(line.get("ifname"))
        return None

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        d = self.coordinator.data or {}
        mllb = d.get("mllb", {})
        return {
            "active_uplink": d.get("active_wan"),
            "mode": mllb.get("mode"),
            "policy": mllb.get("policy"),
        }

    async def async_select_option(self, option: str) -> None:
        await self.coordinator.async_set_primary_wan(option)
