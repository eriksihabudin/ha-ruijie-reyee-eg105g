"""Binary sensor platform for Ruijie Reyee EG105G."""
from __future__ import annotations

from typing import Any

from homeassistant.components.binary_sensor import (
    BinarySensorDeviceClass,
    BinarySensorEntity,
)
from homeassistant.config_entries import ConfigEntry
from homeassistant.const import EntityCategory
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers.device_registry import CONNECTION_NETWORK_MAC, DeviceInfo
from homeassistant.helpers.entity_platform import AddEntitiesCallback
from homeassistant.helpers.update_coordinator import CoordinatorEntity

from .const import (
    CONF_ENABLE_PORT_SENSORS,
    DEFAULT_ENABLE_PORT_SENSORS,
    DOMAIN,
    MANUFACTURER,
    VPN_SERVERS,
)
from .coordinator import ReyeeEGCoordinator
from .entity import ReyeeGatewayEntity


async def async_setup_entry(
    hass: HomeAssistant,
    entry: ConfigEntry,
    async_add_entities: AddEntitiesCallback,
) -> None:
    """Set up binary sensors for Ruijie Reyee EG105G."""
    coordinator: ReyeeEGCoordinator = entry.runtime_data
    enable_ports = entry.options.get(CONF_ENABLE_PORT_SENSORS, DEFAULT_ENABLE_PORT_SENSORS)

    async_add_entities([ReyeeInternetBinarySensor(coordinator, entry)])

    seen_ports: set[str] = set()
    seen_vpns: set[str] = set()
    seen_infra: set[str] = set()

    @callback
    def _add_dynamic() -> None:
        data = coordinator.data or {}
        new_entities: list[BinarySensorEntity] = []

        if enable_ports:
            for port in data.get("ports", []):
                pid = port.get("portId")
                if pid and str(pid) not in seen_ports:
                    seen_ports.add(str(pid))
                    new_entities.append(ReyeePortLinkBinarySensor(coordinator, entry, str(pid)))

        for vpn_key, vpn_name in VPN_SERVERS:
            if vpn_key in data.get("vpn", {}) and vpn_key not in seen_vpns:
                seen_vpns.add(vpn_key)
                new_entities.append(ReyeeVpnBinarySensor(coordinator, entry, vpn_key, vpn_name))

        for node in data.get("topology", []):
            if node.get("depth", 0) == 0:
                continue
            key = node.get("sn") or node.get("mac") or node.get("name")
            if key and str(key) not in seen_infra:
                seen_infra.add(str(key))
                new_entities.append(ReyeeDownstreamDeviceBinarySensor(coordinator, entry, str(key)))

        if new_entities:
            async_add_entities(new_entities)

    _add_dynamic()
    entry.async_on_unload(coordinator.async_add_listener(_add_dynamic))


class ReyeeInternetBinarySensor(ReyeeGatewayEntity, BinarySensorEntity):
    """WAN internet connectivity status."""

    _attr_name = "Internet: Status"
    _attr_device_class = BinarySensorDeviceClass.CONNECTIVITY

    def __init__(self, coordinator: ReyeeEGCoordinator, entry: ConfigEntry) -> None:
        super().__init__(coordinator, entry, "internet_online")

    @property
    def is_on(self) -> bool:
        return bool((self.coordinator.data or {}).get("internet_up"))

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        d = self.coordinator.data or {}
        return {
            "active_wan": d.get("active_wan"),
            "public_ip": d.get("wan_ip"),
        }


class ReyeePortLinkBinarySensor(ReyeeGatewayEntity, BinarySensorEntity):
    """Binary link status for a physical RJ45 port."""

    _attr_device_class = BinarySensorDeviceClass.CONNECTIVITY
    _attr_entity_category = EntityCategory.DIAGNOSTIC
    _attr_entity_registry_enabled_default = False

    def __init__(self, coordinator: ReyeeEGCoordinator, entry: ConfigEntry, port_id: str) -> None:
        super().__init__(coordinator, entry, f"port_link_{port_id}")
        self._port_id = port_id

    def _port(self) -> dict[str, Any]:
        for port in (self.coordinator.data or {}).get("ports", []):
            if str(port.get("portId")) == self._port_id:
                return port
        return {}

    @property
    def name(self) -> str:
        p = self._port()
        return f"Port {self._port_id} Link: {p.get('panel_name') or self._port_id}"

    @property
    def is_on(self) -> bool:
        return self._port().get("status") == "on"


class ReyeeVpnBinarySensor(ReyeeGatewayEntity, BinarySensorEntity):
    """VPN server status."""

    _attr_device_class = BinarySensorDeviceClass.RUNNING
    _attr_entity_category = EntityCategory.DIAGNOSTIC
    _attr_entity_registry_enabled_default = False

    def __init__(
        self, coordinator: ReyeeEGCoordinator, entry: ConfigEntry, key: str, label: str
    ) -> None:
        super().__init__(coordinator, entry, f"vpn_state_{key}")
        self._key = key
        short = label.replace(" Server", "")
        self._attr_name = f"VPN Status: {short}"

    @property
    def is_on(self) -> bool:
        vpn = (self.coordinator.data or {}).get("vpn", {}).get(self._key, {})
        return bool(vpn.get("on"))


class ReyeeDownstreamDeviceBinarySensor(CoordinatorEntity[ReyeeEGCoordinator], BinarySensorEntity):
    """Downstream Reyee AP or switch connected behind EG105G-V3."""

    _attr_has_entity_name = True
    _attr_name = "Online"
    _attr_device_class = BinarySensorDeviceClass.CONNECTIVITY

    def __init__(self, coordinator: ReyeeEGCoordinator, entry: ConfigEntry, dev_key: str) -> None:
        super().__init__(coordinator)
        self._entry = entry
        self._dev_key = dev_key
        self._attr_unique_id = f"{entry.entry_id}_infra_{dev_key}"

    def _node(self) -> dict[str, Any]:
        for node in (self.coordinator.data or {}).get("topology", []):
            key = node.get("sn") or node.get("mac") or node.get("name")
            if key and str(key) == self._dev_key:
                return node
        return {}

    @property
    def device_info(self) -> DeviceInfo:
        node = self._node()
        kwargs: dict[str, Any] = {
            "identifiers": {(DOMAIN, f"{self._entry.entry_id}_infra_{self._dev_key}")},
            "name": node.get("name") or f"Reyee {self._dev_key}",
            "model": node.get("model") or node.get("type") or "Reyee Device",
            "manufacturer": MANUFACTURER,
            "via_device": (DOMAIN, self._entry.entry_id),
        }
        if node.get("sn"):
            kwargs["serial_number"] = node["sn"]
        if node.get("mac"):
            kwargs["connections"] = {(CONNECTION_NETWORK_MAC, node["mac"])}
        if node.get("ip"):
            kwargs["configuration_url"] = f"http://{node['ip']}"
        return DeviceInfo(**kwargs)

    @property
    def is_on(self) -> bool:
        return bool(self._node().get("online"))

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        node = self._node()
        return {
            "type": node.get("type"),
            "model": node.get("model"),
            "ip": node.get("ip"),
            "mac": node.get("mac"),
            "serial_number": node.get("sn"),
            "uplink_port": node.get("uplink_port"),
        }
