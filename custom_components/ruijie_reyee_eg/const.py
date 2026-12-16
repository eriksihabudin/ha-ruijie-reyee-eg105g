"""Constants for the Ruijie Reyee EG105G integration."""
from __future__ import annotations

from homeassistant.const import Platform

DOMAIN = "ruijie_reyee_eg"
MANUFACTURER = "Ruijie Reyee"
DEFAULT_MODEL = "RG-EG105G-V3"

CONF_HOST = "host"
CONF_USERNAME = "username"
CONF_PASSWORD = "password"
CONF_VERIFY_SSL = "verify_ssl"
CONF_SCAN_INTERVAL = "scan_interval"
CONF_ENABLE_TRACKERS = "enable_device_trackers"
CONF_CONSIDER_HOME = "consider_home"
CONF_ENABLE_PORT_SENSORS = "enable_port_sensors"
CONF_ENABLE_SNMP = "enable_snmp"
CONF_SNMP_COMMUNITY = "snmp_community"
CONF_SNMP_PORT = "snmp_port"
CONF_ENABLE_CLOUD_CPU = "enable_cloud_cpu"
CONF_CLOUD_SERVER = "cloud_server"
CONF_CLOUD_APP_ID = "cloud_app_id"
CONF_CLOUD_APP_SECRET = "cloud_app_secret"
CONF_CLOUD_ACCESS_TOKEN = "cloud_access_token"

DEFAULT_HOST = "192.168.110.1"
DEFAULT_USERNAME = "admin"
DEFAULT_VERIFY_SSL = False
DEFAULT_SCAN_INTERVAL = 30
DEFAULT_ENABLE_TRACKERS = True
DEFAULT_CONSIDER_HOME = 120
DEFAULT_ENABLE_PORT_SENSORS = True
DEFAULT_ENABLE_SNMP = False
DEFAULT_SNMP_COMMUNITY = "public"
DEFAULT_SNMP_PORT = 161
DEFAULT_ENABLE_CLOUD_CPU = False
DEFAULT_CLOUD_SERVER = "https://cloud-as.ruijienetworks.com"

MIN_SCAN_INTERVAL = 10
MAX_SCAN_INTERVAL = 300
MIN_CONSIDER_HOME = 0
MAX_CONSIDER_HOME = 3600

SLOW_POLL_CYCLES = 5

PLATFORMS: list[Platform] = [
    Platform.SENSOR,
    Platform.BINARY_SENSOR,
    Platform.DEVICE_TRACKER,
    Platform.SWITCH,
    Platform.SELECT,
    Platform.NUMBER,
    Platform.BUTTON,
]

# (module_key, kind["dev"|"ac"], field, on_value, off_value, display_name, icon)
ROUTER_FEATURES: tuple[tuple[str, str, str, str, str, str, str], ...] = (
    ("hwnat", "dev", "enabled", "true", "false", "Hardware NAT", "mdi:chip"),
    ("firewall_extern", "dev", "sip_alg", "true", "false", "SIP ALG", "mdi:phone-voip"),
    ("igmpproxy", "dev", "enable", "1", "0", "IGMP Proxy", "mdi:television-play"),
    ("line_detection", "dev", "enable", "1", "0", "WAN Link Detection", "mdi:lan-check"),
    ("radioLb", "ac", "enable", "1", "0", "WiFi Load Balancing", "mdi:scale-balance"),
)

VPN_SERVERS: tuple[tuple[str, str], ...] = (
    ("openvpn_server", "OpenVPN Server"),
    ("l2tp_server", "L2TP Server"),
    ("pptp_server", "PPTP Server"),
)

SERVICE_BLOCK_CLIENT = "block_client"
SERVICE_UNBLOCK_CLIENT = "unblock_client"
SERVICE_SET_PRIMARY_WAN = "set_primary_wan"
SERVICE_ADD_PORT_FORWARD = "add_port_forward"
SERVICE_REMOVE_PORT_FORWARD = "remove_port_forward"
SERVICE_SET_SSID_STATE = "set_ssid_state"
SERVICE_SET_WIFI_RATE_LIMIT = "set_wifi_rate_limit"
SERVICE_REBOOT = "reboot"
SERVICE_DEEP_PROBE = "deep_probe"
