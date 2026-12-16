"""Config flow, reauth, reconfigure, and options flow for Ruijie Reyee EG105G."""
from __future__ import annotations

import logging
from typing import Any

import voluptuous as vol

from homeassistant import config_entries
from homeassistant.core import HomeAssistant, callback
from homeassistant.data_entry_flow import FlowResult
from homeassistant.helpers.aiohttp_client import async_get_clientsession

from .api import ReyeeAuthError, ReyeeConnectionError, ReyeeEGClient
from .const import (
    CONF_CLOUD_ACCESS_TOKEN,
    CONF_CLOUD_APP_ID,
    CONF_CLOUD_APP_SECRET,
    CONF_CLOUD_SERVER,
    CONF_CONSIDER_HOME,
    CONF_ENABLE_CLOUD_CPU,
    CONF_ENABLE_PORT_SENSORS,
    CONF_ENABLE_SNMP,
    CONF_ENABLE_TRACKERS,
    CONF_HOST,
    CONF_PASSWORD,
    CONF_SCAN_INTERVAL,
    CONF_SNMP_COMMUNITY,
    CONF_SNMP_PORT,
    CONF_USERNAME,
    CONF_VERIFY_SSL,
    DEFAULT_CLOUD_SERVER,
    DEFAULT_CONSIDER_HOME,
    DEFAULT_ENABLE_CLOUD_CPU,
    DEFAULT_ENABLE_PORT_SENSORS,
    DEFAULT_ENABLE_SNMP,
    DEFAULT_ENABLE_TRACKERS,
    DEFAULT_HOST,
    DEFAULT_MODEL,
    DEFAULT_SCAN_INTERVAL,
    DEFAULT_SNMP_COMMUNITY,
    DEFAULT_SNMP_PORT,
    DEFAULT_USERNAME,
    DEFAULT_VERIFY_SSL,
    DOMAIN,
    MAX_CONSIDER_HOME,
    MAX_SCAN_INTERVAL,
    MIN_CONSIDER_HOME,
    MIN_SCAN_INTERVAL,
)
from .coordinator import normalize_mac

_LOGGER = logging.getLogger(__name__)


async def _validate_connection(hass: HomeAssistant, data: dict[str, Any]) -> dict[str, Any]:
    """Verify router credentials via live login and sysinfo probe."""
    verify_ssl = bool(data.get(CONF_VERIFY_SSL, DEFAULT_VERIFY_SSL))
    session = async_get_clientsession(hass, verify_ssl=verify_ssl)
    client = ReyeeEGClient(
        host=data[CONF_HOST],
        password=data[CONF_PASSWORD],
        session=session,
        username=data.get(CONF_USERNAME, DEFAULT_USERNAME),
        verify_ssl=verify_ssl,
    )
    await client.login()
    sysinfo = await client.get_state("sysinfo")
    if not isinstance(sysinfo, dict):
        sysinfo = {}
    return {
        "model": sysinfo.get("model") or sysinfo.get("product_class") or DEFAULT_MODEL,
        "serial_num": sysinfo.get("serial_num") or client.sn,
        "sys_mac": normalize_mac(sysinfo.get("sys_mac")),
    }


def _user_schema(defaults: dict[str, Any] | None = None) -> vol.Schema:
    d = defaults or {}
    return vol.Schema(
        {
            vol.Required(CONF_HOST, default=d.get(CONF_HOST, DEFAULT_HOST)): str,
            vol.Required(CONF_USERNAME, default=d.get(CONF_USERNAME, DEFAULT_USERNAME)): str,
            vol.Required(CONF_PASSWORD, default=d.get(CONF_PASSWORD, "")): str,
            vol.Optional(
                CONF_VERIFY_SSL, default=bool(d.get(CONF_VERIFY_SSL, DEFAULT_VERIFY_SSL))
            ): bool,
        }
    )


class ReyeeEGConfigFlow(config_entries.ConfigFlow, domain=DOMAIN):
    """Handle config flow for Ruijie Reyee EG105G."""

    VERSION = 1

    async def async_step_user(self, user_input: dict[str, Any] | None = None) -> FlowResult:
        """Handle the initial setup step."""
        errors: dict[str, str] = {}
        if user_input is not None:
            cleaned = {
                CONF_HOST: user_input[CONF_HOST].strip(),
                CONF_USERNAME: user_input.get(CONF_USERNAME, DEFAULT_USERNAME).strip()
                or DEFAULT_USERNAME,
                CONF_PASSWORD: user_input[CONF_PASSWORD],
                CONF_VERIFY_SSL: bool(user_input.get(CONF_VERIFY_SSL, DEFAULT_VERIFY_SSL)),
            }
            try:
                info = await _validate_connection(self.hass, cleaned)
            except ReyeeAuthError:
                errors["base"] = "invalid_auth"
            except ReyeeConnectionError:
                errors["base"] = "cannot_connect"
            except Exception:  # noqa: BLE001
                _LOGGER.exception("Unexpected error during EG105G setup")
                errors["base"] = "unknown"
            else:
                unique_id = info.get("serial_num") or info.get("sys_mac") or cleaned[CONF_HOST]
                await self.async_set_unique_id(str(unique_id))
                self._abort_if_unique_id_configured()
                title = f"{info['model']} ({cleaned[CONF_HOST]})"
                return self.async_create_entry(title=title, data=cleaned)

        return self.async_show_form(
            step_id="user",
            data_schema=_user_schema(user_input),
            errors=errors,
        )

    async def async_step_reauth(self, entry_data: dict[str, Any]) -> FlowResult:
        """Handle re-authentication when router password changes."""
        return await self.async_step_reauth_confirm()

    async def async_step_reauth_confirm(
        self, user_input: dict[str, Any] | None = None
    ) -> FlowResult:
        """Confirm updated credentials during reauth."""
        errors: dict[str, str] = {}
        entry = self._get_reauth_entry()

        if user_input is not None:
            updated = {
                **entry.data,
                CONF_USERNAME: user_input.get(
                    CONF_USERNAME, entry.data.get(CONF_USERNAME, DEFAULT_USERNAME)
                ),
                CONF_PASSWORD: user_input[CONF_PASSWORD],
            }
            try:
                await _validate_connection(self.hass, updated)
            except ReyeeAuthError:
                errors["base"] = "invalid_auth"
            except ReyeeConnectionError:
                errors["base"] = "cannot_connect"
            except Exception:  # noqa: BLE001
                errors["base"] = "unknown"
            else:
                return self.async_update_reload_and_abort(entry, data=updated)

        schema = vol.Schema(
            {
                vol.Required(
                    CONF_USERNAME,
                    default=entry.data.get(CONF_USERNAME, DEFAULT_USERNAME),
                ): str,
                vol.Required(CONF_PASSWORD): str,
            }
        )
        return self.async_show_form(
            step_id="reauth_confirm",
            data_schema=schema,
            errors=errors,
            description_placeholders={"host": entry.data.get(CONF_HOST, "")},
        )

    async def async_step_reconfigure(
        self, user_input: dict[str, Any] | None = None
    ) -> FlowResult:
        """Allow modifying host, username, password, or SSL verification in place."""
        errors: dict[str, str] = {}
        entry = self._get_reconfigure_entry()

        if user_input is not None:
            updated = {
                CONF_HOST: user_input[CONF_HOST].strip(),
                CONF_USERNAME: user_input.get(CONF_USERNAME, DEFAULT_USERNAME).strip()
                or DEFAULT_USERNAME,
                CONF_PASSWORD: user_input[CONF_PASSWORD],
                CONF_VERIFY_SSL: bool(user_input.get(CONF_VERIFY_SSL, DEFAULT_VERIFY_SSL)),
            }
            try:
                await _validate_connection(self.hass, updated)
            except ReyeeAuthError:
                errors["base"] = "invalid_auth"
            except ReyeeConnectionError:
                errors["base"] = "cannot_connect"
            except Exception:  # noqa: BLE001
                errors["base"] = "unknown"
            else:
                return self.async_update_reload_and_abort(entry, data=updated)

        return self.async_show_form(
            step_id="reconfigure",
            data_schema=_user_schema(user_input or dict(entry.data)),
            errors=errors,
        )

    @staticmethod
    @callback
    def async_get_options_flow(
        config_entry: config_entries.ConfigEntry,
    ) -> ReyeeEGOptionsFlowHandler:
        """Return the options flow handler."""
        return ReyeeEGOptionsFlowHandler()


class ReyeeEGOptionsFlowHandler(config_entries.OptionsFlow):
    """Handle options flow for polling, trackers, SNMP, and Cloud CPU fallback."""

    async def async_step_init(self, user_input: dict[str, Any] | None = None) -> FlowResult:
        """Manage polling interval, trackers, port sensors, SNMP, and Cloud CPU fallback."""
        errors: dict[str, str] = {}
        opts = self.config_entry.options
        src: dict[str, Any] = dict(opts)

        if user_input is not None:
            cleaned = dict(user_input)
            for str_key in (
                CONF_SNMP_COMMUNITY,
                CONF_CLOUD_SERVER,
                CONF_CLOUD_APP_ID,
                CONF_CLOUD_APP_SECRET,
                CONF_CLOUD_ACCESS_TOKEN,
            ):
                if str_key in cleaned and isinstance(cleaned[str_key], str):
                    cleaned[str_key] = cleaned[str_key].strip()

            if CONF_CLOUD_SERVER in cleaned and not cleaned[CONF_CLOUD_SERVER]:
                cleaned[CONF_CLOUD_SERVER] = DEFAULT_CLOUD_SERVER

            if bool(cleaned.get(CONF_ENABLE_CLOUD_CPU, False)):
                has_token = bool(cleaned.get(CONF_CLOUD_ACCESS_TOKEN))
                has_app = bool(cleaned.get(CONF_CLOUD_APP_ID)) and bool(
                    cleaned.get(CONF_CLOUD_APP_SECRET)
                )
                if not (has_token or has_app):
                    errors["base"] = "cloud_credentials_required"
                    src = {**opts, **cleaned}

            if not errors:
                return self.async_create_entry(title="", data=cleaned)

        schema = vol.Schema(
            {
                vol.Required(
                    CONF_SCAN_INTERVAL,
                    default=int(src.get(CONF_SCAN_INTERVAL, DEFAULT_SCAN_INTERVAL)),
                ): vol.All(vol.Coerce(int), vol.Range(min=MIN_SCAN_INTERVAL, max=MAX_SCAN_INTERVAL)),
                vol.Required(
                    CONF_ENABLE_TRACKERS,
                    default=bool(src.get(CONF_ENABLE_TRACKERS, DEFAULT_ENABLE_TRACKERS)),
                ): bool,
                vol.Required(
                    CONF_CONSIDER_HOME,
                    default=int(src.get(CONF_CONSIDER_HOME, DEFAULT_CONSIDER_HOME)),
                ): vol.All(vol.Coerce(int), vol.Range(min=MIN_CONSIDER_HOME, max=MAX_CONSIDER_HOME)),
                vol.Required(
                    CONF_ENABLE_PORT_SENSORS,
                    default=bool(src.get(CONF_ENABLE_PORT_SENSORS, DEFAULT_ENABLE_PORT_SENSORS)),
                ): bool,
                vol.Required(
                    CONF_ENABLE_SNMP,
                    default=bool(src.get(CONF_ENABLE_SNMP, DEFAULT_ENABLE_SNMP)),
                ): bool,
                vol.Required(
                    CONF_SNMP_COMMUNITY,
                    default=str(src.get(CONF_SNMP_COMMUNITY, DEFAULT_SNMP_COMMUNITY)),
                ): str,
                vol.Required(
                    CONF_SNMP_PORT,
                    default=int(src.get(CONF_SNMP_PORT, DEFAULT_SNMP_PORT)),
                ): vol.All(vol.Coerce(int), vol.Range(min=1, max=65535)),
                vol.Required(
                    CONF_ENABLE_CLOUD_CPU,
                    default=bool(src.get(CONF_ENABLE_CLOUD_CPU, DEFAULT_ENABLE_CLOUD_CPU)),
                ): bool,
                vol.Optional(
                    CONF_CLOUD_SERVER,
                    default=str(src.get(CONF_CLOUD_SERVER, DEFAULT_CLOUD_SERVER) or DEFAULT_CLOUD_SERVER),
                ): str,
                vol.Optional(
                    CONF_CLOUD_APP_ID,
                    default=str(src.get(CONF_CLOUD_APP_ID, "") or ""),
                ): str,
                vol.Optional(
                    CONF_CLOUD_APP_SECRET,
                    default=str(src.get(CONF_CLOUD_APP_SECRET, "") or ""),
                ): str,
                vol.Optional(
                    CONF_CLOUD_ACCESS_TOKEN,
                    default=str(src.get(CONF_CLOUD_ACCESS_TOKEN, "") or ""),
                ): str,
            }
        )
        return self.async_show_form(step_id="init", data_schema=schema, errors=errors)
