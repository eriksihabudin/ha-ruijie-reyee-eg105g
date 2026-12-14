"""Switch platform for Ruijie Reyee EG105G router controls."""
from __future__ import annotations

from typing import Any

from homeassistant.components.switch import SwitchEntity
from homeassistant.config_entries import ConfigEntry
from homeassistant.const import EntityCategory
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers.entity_platform import AddEntitiesCallback

from .const import ROUTER_FEATURES, VPN_SERVERS
from .coordinator import ReyeeEGCoordinator
from .entity import ReyeeGatewayEntity


async def async_setup_entry(
    hass: HomeAssistant,
    entry: ConfigEntry,
    async_add_entities: AddEntitiesCallback,
) -> None:
    """Set up switch controls for Ruijie Reyee EG105G."""
    coordinator: ReyeeEGCoordinator = entry.runtime_data

    async_add_entities(
        [
            ReyeeFlowControlSwitch(coordinator, entry),
            ReyeeP2PControlSwitch(coordinator, entry),
            ReyeeForcedSwitch(coordinator, entry),
            ReyeeAllLedsSwitch(coordinator, entry),
        ]
    )

    seen_leds: set[str] = set()
    seen_ssids: set[str] = set()
    seen_features: set[str] = set()
    seen_vpns: set[str] = set()
    seen_blocks: set[str] = set()

    @callback
    def _add_dynamic() -> None:
        data = coordinator.data or {}
        new_entities: list[SwitchEntity] = []

        led_devs = data.get("led_devices", [])
        multi_led = len(led_devs) > 1
        for dev in led_devs:
            sn = dev.get("sn")
            if sn and str(sn) not in seen_leds:
                seen_leds.add(str(sn))
                new_entities.append(
                    ReyeeDeviceLedSwitch(coordinator, entry, str(sn), enabled_default=multi_led)
                )

        for ssid in data.get("ssids", []):
            wid = ssid.get("wlan_id")
            if wid is not None and str(wid) not in seen_ssids:
                seen_ssids.add(str(wid))
                new_entities.append(ReyeeSsidSwitch(coordinator, entry, str(wid)))

        for feat_key in data.get("features", {}):
            if feat_key not in seen_features:
                seen_features.add(feat_key)
                new_entities.append(ReyeeFeatureSwitch(coordinator, entry, feat_key))

        for vpn_key, vpn_name in VPN_SERVERS:
            if vpn_key in data.get("vpn", {}) and vpn_key not in seen_vpns:
                seen_vpns.add(vpn_key)
                new_entities.append(ReyeeVpnSwitch(coordinator, entry, vpn_key, vpn_name))

        for rule in (*data.get("blocks", []), *data.get("firewall_rules", [])):
            uuid = rule.get("uuid")
            if uuid and str(uuid) not in seen_blocks:
                seen_blocks.add(str(uuid))
                new_entities.append(ReyeeBlockRuleSwitch(coordinator, entry, str(uuid)))

        if new_entities:
            async_add_entities(new_entities)

    _add_dynamic()
    entry.async_on_unload(coordinator.async_add_listener(_add_dynamic))


class ReyeeFlowControlSwitch(ReyeeGatewayEntity, SwitchEntity):
    """Master router flow/bandwidth control toggle."""

    _attr_name = "Traffic: Flow Control"
    _attr_icon = "mdi:speedometer"
    _attr_extra_state_attributes = {"entity_role": "flow_control"}

    def __init__(self, coordinator: ReyeeEGCoordinator, entry: ConfigEntry) -> None:
        super().__init__(coordinator, entry, "flow_control_switch")

    @property
    def is_on(self) -> bool:
        return (self.coordinator.data or {}).get("flowctrl", {}).get("tcSwitch") == "on"

    async def async_turn_on(self, **kwargs: Any) -> None:
        await self.coordinator.async_set_flow_control(True)

    async def async_turn_off(self, **kwargs: Any) -> None:
        await self.coordinator.async_set_flow_control(False)


class ReyeeP2PControlSwitch(ReyeeGatewayEntity, SwitchEntity):
    """P2P traffic limiting switch."""

    _attr_name = "Traffic: P2P Speed Limit"
    _attr_icon = "mdi:file-swap-outline"
    _attr_extra_state_attributes = {"entity_role": "p2p_control"}

    def __init__(self, coordinator: ReyeeEGCoordinator, entry: ConfigEntry) -> None:
        super().__init__(coordinator, entry, "p2p_control_switch")

    @property
    def is_on(self) -> bool:
        fc = (self.coordinator.data or {}).get("flowctrl", {})
        val = fc.get("p2pSwtich") if "p2pSwtich" in fc else fc.get("p2pSwitch")
        return val == "on"

    async def async_turn_on(self, **kwargs: Any) -> None:
        await self.coordinator.async_set_p2p_control(True)

    async def async_turn_off(self, **kwargs: Any) -> None:
        await self.coordinator.async_set_p2p_control(False)


class ReyeeForcedSwitch(ReyeeGatewayEntity, SwitchEntity):
    """Strict primary/backup WAN failover toggle."""

    _attr_name = "WAN: Forced Failover"
    _attr_icon = "mdi:call-split"
    _attr_entity_category = EntityCategory.CONFIG
    _attr_extra_state_attributes = {"entity_role": "forced_failover"}

    def __init__(self, coordinator: ReyeeEGCoordinator, entry: ConfigEntry) -> None:
        super().__init__(coordinator, entry, "forced_wan_switch")

    @property
    def is_on(self) -> bool:
        return str((self.coordinator.data or {}).get("mllb", {}).get("backup_discon")) == "1"

    async def async_turn_on(self, **kwargs: Any) -> None:
        await self.coordinator.async_set_forced_switch(True)

    async def async_turn_off(self, **kwargs: Any) -> None:
        await self.coordinator.async_set_forced_switch(False)


class ReyeeAllLedsSwitch(ReyeeGatewayEntity, SwitchEntity):
    """Global LED switch for all Reyee devices."""

    _attr_name = "LED: All Devices"
    _attr_icon = "mdi:led-on"

    def __init__(self, coordinator: ReyeeEGCoordinator, entry: ConfigEntry) -> None:
        super().__init__(coordinator, entry, "all_leds_switch")

    @property
    def is_on(self) -> bool:
        return bool((self.coordinator.data or {}).get("led_on", True))

    @property
    def icon(self) -> str:
        return "mdi:led-on" if self.is_on else "mdi:led-off"

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        d = self.coordinator.data or {}
        return {
            "entity_role": "all_leds",
            "led_default_close": bool(d.get("led_default_close", False)),
            "off_devices": list(d.get("led_off_serials", [])),
        }

    async def async_turn_on(self, **kwargs: Any) -> None:
        await self.coordinator.async_set_all_leds(True)

    async def async_turn_off(self, **kwargs: Any) -> None:
        await self.coordinator.async_set_all_leds(False)


class ReyeeDeviceLedSwitch(ReyeeGatewayEntity, SwitchEntity):
    """Per-device LED toggle targeted by serial number."""

    _attr_entity_category = EntityCategory.CONFIG

    def __init__(
        self,
        coordinator: ReyeeEGCoordinator,
        entry: ConfigEntry,
        serial: str,
        enabled_default: bool = True,
    ) -> None:
        super().__init__(coordinator, entry, f"led_{serial}")
        self._serial = serial
        self._attr_entity_registry_enabled_default = enabled_default

    def _dev(self) -> dict[str, Any]:
        for dev in (self.coordinator.data or {}).get("led_devices", []):
            if str(dev.get("sn")) == self._serial:
                return dev
        return {}

    @property
    def name(self) -> str:
        label = self._dev().get("name") or f"Device {self._serial[-4:]}"
        return f"LED: {label}"

    @property
    def is_on(self) -> bool:
        d = self.coordinator.data or {}
        if d.get("led_default_close"):
            return False
        return self._serial not in d.get("led_off_serials", [])

    @property
    def icon(self) -> str:
        return "mdi:led-on" if self.is_on else "mdi:led-off"

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        label = self._dev().get("name") or f"Device {self._serial[-4:]}"
        return {"device_label": label, "serial": self._serial}

    async def async_turn_on(self, **kwargs: Any) -> None:
        await self.coordinator.async_set_device_led(self._serial, True)

    async def async_turn_off(self, **kwargs: Any) -> None:
        await self.coordinator.async_set_device_led(self._serial, False)


class ReyeeSsidSwitch(ReyeeGatewayEntity, SwitchEntity):
    """Enable/disable a WiFi SSID."""

    def __init__(self, coordinator: ReyeeEGCoordinator, entry: ConfigEntry, wlan_id: str) -> None:
        super().__init__(coordinator, entry, f"ssid_{wlan_id}")
        self._wlan_id = wlan_id

    def _ssid(self) -> dict[str, Any]:
        for s in (self.coordinator.data or {}).get("ssids", []):
            if str(s.get("wlan_id")) == self._wlan_id:
                return s
        return {}

    @property
    def name(self) -> str:
        s = self._ssid()
        return f"WiFi: {s.get('name') or self._wlan_id}"

    @property
    def is_on(self) -> bool:
        return bool(self._ssid().get("enabled"))

    @property
    def icon(self) -> str:
        return "mdi:wifi" if self.is_on else "mdi:wifi-off"

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        s = self._ssid()
        return {
            "ssid_name": s.get("name"),
            "wlan_id": self._wlan_id,
            "vlan": s.get("vlan"),
            "guest": s.get("guest"),
            "hidden": s.get("hidden"),
            "band": s.get("band"),
        }

    async def async_turn_on(self, **kwargs: Any) -> None:
        await self.coordinator.async_set_ssid_enabled(self._wlan_id, True)

    async def async_turn_off(self, **kwargs: Any) -> None:
        await self.coordinator.async_set_ssid_enabled(self._wlan_id, False)


class ReyeeFeatureSwitch(ReyeeGatewayEntity, SwitchEntity):
    """Switch for built-in EG105G router features (Hardware NAT, SIP ALG, IGMP Proxy, etc.)."""

    _attr_entity_category = EntityCategory.CONFIG

    def __init__(self, coordinator: ReyeeEGCoordinator, entry: ConfigEntry, key: str) -> None:
        super().__init__(coordinator, entry, f"feature_{key}")
        self._key = key
        spec = next((f for f in ROUTER_FEATURES if f[0] == key), None)
        self._label = spec[5] if spec else key
        self._attr_name = f"Network: {self._label}"
        self._attr_icon = spec[6] if spec else "mdi:cog"

    @property
    def is_on(self) -> bool:
        feat = (self.coordinator.data or {}).get("features", {}).get(self._key, {})
        return bool(feat.get("on"))

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        return {"feature_name": self._label}

    async def async_turn_on(self, **kwargs: Any) -> None:
        await self.coordinator.async_set_feature(self._key, True)

    async def async_turn_off(self, **kwargs: Any) -> None:
        await self.coordinator.async_set_feature(self._key, False)


class ReyeeVpnSwitch(ReyeeGatewayEntity, SwitchEntity):
    """Switch to enable/disable router VPN server."""

    _attr_icon = "mdi:vpn"
    _attr_entity_category = EntityCategory.CONFIG

    def __init__(
        self, coordinator: ReyeeEGCoordinator, entry: ConfigEntry, vpn_key: str, label: str
    ) -> None:
        super().__init__(coordinator, entry, f"vpn_switch_{vpn_key}")
        self._vpn_key = vpn_key
        self._label = label
        self._attr_name = f"VPN: {label}"

    @property
    def is_on(self) -> bool:
        vpn = (self.coordinator.data or {}).get("vpn", {}).get(self._vpn_key, {})
        return bool(vpn.get("on"))

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        return {"vpn_name": self._label}

    async def async_turn_on(self, **kwargs: Any) -> None:
        await self.coordinator.async_set_vpn_server(self._vpn_key, True)

    async def async_turn_off(self, **kwargs: Any) -> None:
        await self.coordinator.async_set_vpn_server(self._vpn_key, False)


class ReyeeBlockRuleSwitch(ReyeeGatewayEntity, SwitchEntity):
    """Switch to toggle an existing internet-block or firewall access rule."""

    def __init__(self, coordinator: ReyeeEGCoordinator, entry: ConfigEntry, uuid: str) -> None:
        super().__init__(coordinator, entry, f"block_rule_{uuid}")
        self._uuid = uuid

    def _rule(self) -> dict[str, Any]:
        data = self.coordinator.data or {}
        for b in data.get("blocks", []):
            if str(b.get("uuid")) == self._uuid:
                return b
        for f in data.get("firewall_rules", []):
            if str(f.get("uuid")) == self._uuid:
                return f
        return {}

    @staticmethod
    def _is_firewall_rule(r: dict[str, Any]) -> bool:
        return not r.get("mac") or str(r.get("by") or "").lower() == "ip"

    @property
    def name(self) -> str:
        r = self._rule()
        if self._is_firewall_rule(r):
            return f"Firewall: {r.get('name') or self._uuid}"
        return f"Block: {r.get('name') or r.get('mac') or self._uuid}"

    @property
    def icon(self) -> str:
        r = self._rule()
        if self._is_firewall_rule(r):
            return "mdi:shield-lock" if self.is_on else "mdi:shield-off-outline"
        return "mdi:account-cancel"

    @property
    def available(self) -> bool:
        return super().available and bool(self._rule())

    @property
    def is_on(self) -> bool:
        return bool(self._rule().get("enabled"))

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        r = self._rule()
        is_fw = self._is_firewall_rule(r)
        return {
            "rule_type": "firewall" if is_fw else "block",
            "mac": r.get("mac"),
            "uuid": self._uuid,
            "rule_name": r.get("name"),
            "src": r.get("src"),
            "dest": r.get("dest"),
            "target": r.get("target"),
        }

    async def async_turn_on(self, **kwargs: Any) -> None:
        await self.coordinator.async_set_block_rule_enabled(self._uuid, True)

    async def async_turn_off(self, **kwargs: Any) -> None:
        await self.coordinator.async_set_block_rule_enabled(self._uuid, False)
