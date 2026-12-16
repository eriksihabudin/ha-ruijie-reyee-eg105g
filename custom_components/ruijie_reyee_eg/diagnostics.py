"""Diagnostics support for Ruijie Reyee EG105G."""
from __future__ import annotations

from typing import Any

from homeassistant.components.diagnostics import async_redact_data
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant

from .const import (
    CONF_CLOUD_ACCESS_TOKEN,
    CONF_CLOUD_APP_ID,
    CONF_CLOUD_APP_SECRET,
    CONF_PASSWORD,
    CONF_SNMP_COMMUNITY,
    CONF_USERNAME,
)

TO_REDACT = {
    CONF_PASSWORD,
    CONF_USERNAME,
    CONF_SNMP_COMMUNITY,
    CONF_CLOUD_APP_ID,
    CONF_CLOUD_APP_SECRET,
    CONF_CLOUD_ACCESS_TOKEN,
    "password",
    "sid",
    "serial_num",
    "mac",
    "sys_mac",
    "secret",
    "access_token",
    "token",
    "community",
}


async def async_get_config_entry_diagnostics(
    hass: HomeAssistant, entry: ConfigEntry
) -> dict[str, Any]:
    """Return diagnostics for a config entry with sensitive fields redacted."""
    coordinator = getattr(entry, "runtime_data", None)
    data = coordinator.data if coordinator else {}
    return {
        "entry": async_redact_data(dict(entry.data), TO_REDACT),
        "options": async_redact_data(dict(entry.options), TO_REDACT),
        "router_data": async_redact_data(data, TO_REDACT),
    }
