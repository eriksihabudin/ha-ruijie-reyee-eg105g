"""Number platform for global WiFi per-client bandwidth limit."""
from __future__ import annotations

from homeassistant.components.number import NumberEntity, NumberMode
from homeassistant.config_entries import ConfigEntry
from homeassistant.const import EntityCategory, UnitOfDataRate
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddEntitiesCallback

from .coordinator import ReyeeEGCoordinator
from .entity import ReyeeGatewayEntity


async def async_setup_entry(
    hass: HomeAssistant,
    entry: ConfigEntry,
    async_add_entities: AddEntitiesCallback,
) -> None:
    """Set up number entities for Ruijie Reyee EG105G."""
    coordinator: ReyeeEGCoordinator = entry.runtime_data
    async_add_entities(
        [
            ReyeeWifiRateLimitNumber(coordinator, entry, "dl"),
            ReyeeWifiRateLimitNumber(coordinator, entry, "ul"),
        ]
    )


class ReyeeWifiRateLimitNumber(ReyeeGatewayEntity, NumberEntity):
    """Global wireless per-station speed limit in kbps (0 = unlimited)."""

    _attr_native_min_value = 0
    _attr_native_max_value = 1_000_000
    _attr_native_step = 100
    _attr_native_unit_of_measurement = UnitOfDataRate.KILOBITS_PER_SECOND
    _attr_mode = NumberMode.BOX
    _attr_entity_category = EntityCategory.CONFIG
    _attr_icon = "mdi:speedometer-slow"

    def __init__(self, coordinator: ReyeeEGCoordinator, entry: ConfigEntry, direction: str) -> None:
        super().__init__(coordinator, entry, f"wifi_ratelimit_{direction}")
        self._dir = direction
        label = "Download" if direction == "dl" else "Upload"
        self._attr_name = f"WiFi: {label} Limit"
        self._attr_extra_state_attributes = {"entity_role": f"wifi_ratelimit_{direction}"}

    @property
    def native_value(self) -> float:
        rl = (self.coordinator.data or {}).get("rate_limit", {})
        try:
            return float(rl.get(self._dir, 0))
        except (TypeError, ValueError):
            return 0.0

    async def async_set_native_value(self, value: float) -> None:
        rl = (self.coordinator.data or {}).get("rate_limit", {"ul": "0", "dl": "0"})
        up = int(value) if self._dir == "ul" else int(float(rl.get("ul", 0) or 0))
        dl = int(value) if self._dir == "dl" else int(float(rl.get("dl", 0) or 0))
        await self.coordinator.async_set_rate_limit(up, dl)
