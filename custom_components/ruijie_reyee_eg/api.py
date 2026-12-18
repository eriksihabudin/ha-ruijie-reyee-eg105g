"""Async eWeb JSON-RPC client and pure payload builders for Ruijie Reyee EG105G."""
from __future__ import annotations

import asyncio
import base64
import hashlib
import logging
import os
import re
import time
from typing import Any
from urllib.parse import urljoin, urlsplit

_LOGGER = logging.getLogger(__name__)

_AES_KEY = b"RjYkhwzx$2018!"
_OK_RCODE = "00000000"
_STAMPS = ("version", "configTime", "currentTime", "configId")
_AC_STAMPS = ("configTime", "currentTime", "configId", "subConfigId", "networkId")
_ALL_TIME_PERIODS = "\u6240\u6709\u65f6\u6bb5"  # "所有时段"


class ReyeeError(Exception):
    """Base error for Ruijie Reyee eWeb API."""


class ReyeeAuthError(ReyeeError):
    """Raised when login credentials are rejected or session cannot authenticate."""


class ReyeeConnectionError(ReyeeError):
    """Raised when the router cannot be reached or rejects a request."""


def evp_bytes_to_key(
    passphrase: bytes,
    salt: bytes,
    key_len: int = 32,
    iv_len: int = 16,
) -> tuple[bytes, bytes]:
    """Derive AES key and IV using OpenSSL EVP_BytesToKey (MD5, count=1)."""
    derived = b""
    prev = b""
    while len(derived) < key_len + iv_len:
        prev = hashlib.md5(prev + passphrase + salt).digest()
        derived += prev
    return derived[:key_len], derived[key_len : key_len + iv_len]


def encrypt_eweb_password(
    plain: str,
    newline: bool = True,
    salt: bytes | None = None,
) -> str:
    """Encrypt a password compatibly with OpenSSL `enc -aes-256-cbc -a -k ... -md md5`."""
    from cryptography.hazmat.primitives.ciphers import Cipher, algorithms, modes

    if salt is None:
        salt = os.urandom(8)
    if len(salt) != 8:
        raise ValueError("OpenSSL salt must be exactly 8 bytes")

    key, iv = evp_bytes_to_key(_AES_KEY, salt, key_len=32, iv_len=16)
    raw = (f"{plain}\n" if newline else plain).encode("utf-8")
    pad_len = 16 - (len(raw) % 16)
    padded = raw + bytes([pad_len]) * pad_len
    encryptor = Cipher(algorithms.AES(key), modes.CBC(iv)).encryptor()
    ciphertext = encryptor.update(padded) + encryptor.finalize()
    return base64.b64encode(b"Salted__" + salt + ciphertext).decode("ascii")


def strip_readonly_stamps(cfg: dict[str, Any], ac: bool = False) -> dict[str, Any]:
    """Return a shallow copy of cfg without read-only server stamp fields."""
    stamps = _AC_STAMPS if ac else _STAMPS
    return {k: v for k, v in cfg.items() if k not in stamps}


def _extract_rcode(body: Any) -> str:
    if not isinstance(body, dict):
        return ""
    data = body.get("data")
    if isinstance(data, dict) and data.get("rcode") is not None:
        return str(data.get("rcode"))
    if body.get("rcode") is not None:
        return str(body.get("rcode"))
    return ""


def _is_auth_expired(body: Any, status_code: int = 200) -> bool:
    if status_code in (401, 403):
        return True
    if not isinstance(body, dict):
        return False
    rcode = _extract_rcode(body)
    if rcode in ("401", "403", "-1"):
        return True
    if body.get("code") in (401, 403, "401", "403"):
        return True
    return False


_SAFE_LUCI_PREFIXES: tuple[str, ...] = ("get", "query", "fetch", "read", "list", "show")
_UNSAFE_LUCI_CONTROLLERS: set[str] = {"auth", "download", "upload", "upgrade"}
_UNSAFE_LUCI_SUBSTRINGS: tuple[str, ...] = (
    "set",
    "del",
    "add",
    "reboot",
    "reset",
    "restore",
    "upgrade",
    "kill",
    "exec",
    "run",
    "shell",
    "ping",
    "trace",
    "nslookup",
    "pack",
    "capture",
    "upload",
    "download",
    "backup",
    "auth",
    "login",
    "logout",
    "passwd",
    "pwd",
    "write",
    "clear",
    "clean",
    "format",
    "start",
    "stop",
)


def _is_safe_readonly_luci(ctrl: str, method: str) -> bool:
    """Return True only when a LuCI controller/method pair is safe and read-only."""
    c = str(ctrl or "").strip().lower()
    m = str(method or "").strip().lower()
    if not c or not m or c in _UNSAFE_LUCI_CONTROLLERS:
        return False
    if not m.startswith(_SAFE_LUCI_PREFIXES):
        return False
    return not any(tok in m for tok in _UNSAFE_LUCI_SUBSTRINGS)


def build_primary_wan_payload(mllb_data: dict[str, Any], primary_ifname: str) -> dict[str, Any]:
    """Build mllb config payload making primary_ifname the master WAN line."""
    lines = mllb_data.get("master_list", [])
    ifnames = [str(line.get("ifname", "")) for line in lines if isinstance(line, dict)]
    if primary_ifname not in ifnames:
        raise ValueError(f"{primary_ifname!r} not in WAN lines {ifnames}")
    out = strip_readonly_stamps(mllb_data)
    out["master_list"] = [
        {**line, "m": "1" if str(line.get("ifname")) == primary_ifname else "0"}
        for line in lines
        if isinstance(line, dict)
    ]
    return out


def build_forced_switch_payload(mllb_data: dict[str, Any], enabled: bool) -> dict[str, Any]:
    """Build mllb config payload toggling strict failover (backup_discon)."""
    out = strip_readonly_stamps(mllb_data)
    out["backup_discon"] = "1" if enabled else "0"
    return out


def build_flow_control_payload(flowctrl_cfg: dict[str, Any], enabled: bool) -> dict[str, Any]:
    """Build flowctrl payload toggling master traffic control (tcSwitch)."""
    out = strip_readonly_stamps(flowctrl_cfg)
    out["tcSwitch"] = "on" if enabled else "off"
    return out


def build_p2p_control_payload(flowctrl_cfg: dict[str, Any], enabled: bool) -> dict[str, Any]:
    """Build flowctrl payload toggling P2P control (preserving firmware key `p2pSwtich`)."""
    out = strip_readonly_stamps(flowctrl_cfg)
    key = "p2pSwitch" if "p2pSwitch" in out and "p2pSwtich" not in out else "p2pSwtich"
    out[key] = "on" if enabled else "off"
    return out


def build_port_forward_add_payload(cfg: dict[str, Any], rule: dict[str, Any]) -> dict[str, Any]:
    """Return port_mapping config with `rule` added or replaced by ruleName."""
    out = strip_readonly_stamps(cfg)
    name = str(rule.get("ruleName", "")).strip()
    rules = [
        dict(r)
        for r in out.get("portMapping", [])
        if isinstance(r, dict) and str(r.get("ruleName", "")).strip() != name
    ]
    rules.append(dict(rule))
    out["portMapping"] = rules
    return out


def build_port_forward_remove_payload(cfg: dict[str, Any], rule_name: str) -> dict[str, Any]:
    """Return port_mapping config without the named rule."""
    out = strip_readonly_stamps(cfg)
    target = str(rule_name).strip()
    out["portMapping"] = [
        dict(r)
        for r in out.get("portMapping", [])
        if isinstance(r, dict) and str(r.get("ruleName", "")).strip() != target
    ]
    return out


def build_ssid_toggle_payload(
    wireless_cfg: dict[str, Any], wlan_id: str | int, enabled: bool
) -> dict[str, Any]:
    """Return wireless config with one SSID's `enable` flipped."""
    wid = str(wlan_id)
    out = strip_readonly_stamps(wireless_cfg, ac=True)
    out["ssidList"] = [
        (
            {**ssid, "enable": "true" if enabled else "false"}
            if str(ssid.get("wlanId")) == wid
            else dict(ssid)
        )
        for ssid in wireless_cfg.get("ssidList", [])
        if isinstance(ssid, dict)
    ]
    return out


def build_rate_limit_payload(up_kbps: int, down_kbps: int) -> dict[str, Any]:
    """Build acConfig.update wqos payload for per-station rate limit (0 = unlimited)."""
    return {"ap_persta": {"ul": str(max(0, int(up_kbps))), "dl": str(max(0, int(down_kbps)))}}


def build_block_mac_payload(mac: str, name: str) -> dict[str, Any]:
    """Build devConfig.add access_ctrl payload blocking a MAC from lan->wan."""
    return {
        "list": [
            {
                "enable": "1",
                "netProto": "ipv4",
                "log": "0",
                "state": "1,4",
                "by": "mac",
                "mac": mac.lower(),
                "src": "lan",
                "dest": "wan",
                "srcIP": "",
                "destIP": "",
                "srcPort": "",
                "destPort": "",
                "proto": "all",
                "target": "REJECT",
                "tmngtName": _ALL_TIME_PERIODS,
                "ruleName": name,
                "userGroupList": [],
            }
        ]
    }


def build_access_rule_toggle_payload(rule: dict[str, Any], enabled: bool) -> dict[str, Any]:
    """Build devConfig.set access_ctrl payload toggling an existing block rule."""
    updated = strip_readonly_stamps(rule)
    updated["enable"] = "1" if enabled else "0"
    return {"list": [updated]}


def build_led_all_payload(on: bool) -> dict[str, Any]:
    """Build acConfig.set devLed payload for all managed devices."""
    return {"led_all": "restore" if on else "close", "list": []}


def build_led_device_payload(off_serials: list[str] | set[str]) -> dict[str, Any]:
    """Build acConfig.set devLed payload keeping others on and specific serials off."""
    return {
        "led_all": "restore",
        "list": [{"sn": sn, "led_all": "close"} for sn in sorted(off_serials) if sn],
    }


def build_feature_toggle_payload(
    cfg: dict[str, Any], field: str, on_value: str, off_value: str, enabled: bool, ac: bool = False
) -> dict[str, Any]:
    """Build config payload flipping a single feature field."""
    out = strip_readonly_stamps(cfg, ac=ac)
    out[field] = on_value if enabled else off_value
    return out


def build_vpn_toggle_payload(cfg: dict[str, Any], enabled: bool) -> dict[str, Any]:
    """Build VPN server config payload toggling `enable`."""
    out = strip_readonly_stamps(cfg)
    out["enable"] = "1" if enabled else "0"
    return out


class ReyeeEGClient:
    """Async client for Ruijie Reyee EG-series eWeb JSON-RPC API."""

    def __init__(
        self,
        host: str,
        password: str,
        session: Any,
        username: str = "admin",
        verify_ssl: bool = False,
    ) -> None:
        self.raw_host = host.strip().rstrip("/")
        self.username = username
        self.password = password
        self.session = session
        self.verify_ssl = verify_ssl
        self.sid: str | None = None
        self.sn: str | None = None
        self.stok: str | None = None
        self.login_redirect: str | None = None
        self._auth_cookies: dict[str, str] = {}
        self._base_url: str | None = None
        self._req_id = 0
        self._login_lock = asyncio.Lock()

    def _capture_response_cookies(self, resp: Any) -> None:
        """Capture Set-Cookie headers / cookies so HTTPS LuCI pages work without CookieJar."""
        headers = getattr(resp, "headers", None)
        raw_headers: list[str] = []
        if headers is not None:
            getall = getattr(headers, "getall", None)
            if callable(getall):
                for h_name in ("Set-Cookie", "set-cookie"):
                    raw_headers.extend(str(v) for v in (getall(h_name, []) or []))
            elif callable(getattr(headers, "get", None)):
                for h_name in ("Set-Cookie", "set-cookie"):
                    val = headers.get(h_name)
                    if val:
                        raw_headers.append(str(val))
        for raw_sc in raw_headers:
            first = raw_sc.split(";", 1)[0].strip()
            if "=" in first:
                ck, cv = first.split("=", 1)
                ck = ck.strip()
                cv = cv.strip()
                if ck and cv:
                    self._auth_cookies[ck] = cv
        cookies_obj = getattr(resp, "cookies", None)
        if isinstance(cookies_obj, dict):
            for ck, morsel in cookies_obj.items():
                cv = getattr(morsel, "value", morsel)
                if ck and cv:
                    self._auth_cookies[str(ck).strip()] = str(cv).strip()

    @property
    def host(self) -> str:
        """Return host stripped of scheme for display/URLs."""
        for prefix in ("https://", "http://"):
            if self.raw_host.startswith(prefix):
                return self.raw_host[len(prefix) :]
        return self.raw_host

    @property
    def base_url(self) -> str | None:
        """Return resolved base URL once discovered."""
        return self._base_url

    def _next_id(self) -> int:
        self._req_id += 1
        return self._req_id

    def _ssl_arg(self) -> bool | None:
        return None if self.verify_ssl else False

    async def _resolve_base_url(self) -> str:
        if self._base_url:
            return self._base_url

        if self.raw_host.startswith(("http://", "https://")):
            candidates = (self.raw_host,)
        else:
            candidates = (f"https://{self.raw_host}", f"http://{self.raw_host}")

        for base in candidates:
            url = f"{base}/cgi-bin/luci/api/auth"
            try:
                async with asyncio.timeout(8):
                    async with self.session.post(
                        url,
                        json={"id": self._next_id(), "method": "login", "params": {}},
                        ssl=self._ssl_arg(),
                    ) as resp:
                        await resp.read()
                self._base_url = base
                return base
            except (TimeoutError, asyncio.TimeoutError, Exception) as err:  # noqa: BLE001
                _LOGGER.debug("Probe %s failed: %s", url, err)
                continue

        raise ReyeeConnectionError(f"Could not reach eWeb API on {self.raw_host}")

    async def login(self) -> str:
        """Authenticate against eWeb and store session ID."""
        async with self._login_lock:
            base = await self._resolve_base_url()
            attempts: list[dict[str, Any]] = [
                {
                    "username": self.username,
                    "password": encrypt_eweb_password(self.password, newline=True),
                    "encry": True,
                    "time": int(time.time()),
                    "limit": False,
                },
                {
                    "username": self.username,
                    "password": encrypt_eweb_password(self.password, newline=False),
                    "encry": True,
                    "time": int(time.time()),
                    "limit": False,
                },
                {
                    "username": self.username,
                    "password": self.password,
                },
            ]

            last_body: Any = None
            for params in attempts:
                payload = {"id": self._next_id(), "method": "login", "params": params}
                try:
                    async with asyncio.timeout(10):
                        async with self.session.post(
                            f"{base}/cgi-bin/luci/api/auth",
                            json=payload,
                            ssl=self._ssl_arg(),
                        ) as resp:
                            last_body = await resp.json(content_type=None)
                            if (
                                isinstance(last_body, dict)
                                and isinstance(last_body.get("data"), dict)
                                and last_body["data"].get("sid")
                            ):
                                self._capture_response_cookies(resp)
                except (TimeoutError, asyncio.TimeoutError) as err:
                    raise ReyeeConnectionError(f"Timeout contacting {self.host}") from err
                except Exception as err:  # noqa: BLE001
                    raise ReyeeConnectionError(f"Connection error contacting {self.host}: {err}") from err

                if isinstance(last_body, dict):
                    data = last_body.get("data") or {}
                    if isinstance(data, dict) and data.get("sid"):
                        self.sid = str(data["sid"])
                        self.sn = data.get("sn")
                        self.stok = str(data.get("stok") or data.get("token") or "") or None
                        self.login_redirect = (
                            str(data.get("url") or data.get("redirect") or "") or None
                        )
                        _LOGGER.debug("Reyee login OK host=%s sn=%s", self.host, self.sn)
                        return self.sid

            raise ReyeeAuthError(f"Login rejected by {self.host}: {last_body}")

    async def raw_cmd(
        self,
        method: str,
        module: str,
        data: Any = None,
        no_parse: bool = False,
        extra: dict[str, Any] | None = None,
        timeout: int = 15,
        _retry: bool = True,
    ) -> dict[str, Any]:
        """Send a JSON-RPC request to /cgi-bin/luci/api/cmd."""
        if not self.sid:
            await self.login()
        base = self._base_url or await self._resolve_base_url()

        params: dict[str, Any] = {
            "module": module,
            "noParse": bool(no_parse),
            "async": None,
            "remoteIp": False,
            "device": "pc",
        }
        if data is not None:
            params["data"] = data
        if extra:
            params.update(extra)

        payload = {"id": self._next_id(), "method": method, "params": params}

        try:
            async with asyncio.timeout(timeout):
                async with self.session.post(
                    f"{base}/cgi-bin/luci/api/cmd?auth={self.sid}",
                    json=payload,
                    ssl=self._ssl_arg(),
                ) as resp:
                    status = getattr(resp, "status", 200)
                    body = await resp.json(content_type=None)
        except (TimeoutError, asyncio.TimeoutError) as err:
            raise ReyeeConnectionError(f"Timeout on {method}/{module}") from err
        except Exception as err:  # noqa: BLE001
            raise ReyeeConnectionError(f"Error on {method}/{module}: {err}") from err

        if _retry and _is_auth_expired(body, status):
            _LOGGER.debug("Reyee session expired during %s/%s, re-authenticating", method, module)
            self.sid = None
            return await self.raw_cmd(
                method,
                module,
                data=data,
                no_parse=no_parse,
                extra=extra,
                timeout=timeout,
                _retry=False,
            )

        if not isinstance(body, dict):
            return {"data": body}
        return body

    async def scan_eweb_frontend_api_clues(
        self,
        max_files: int = 16,
        max_bytes: int = 2_500_000,
    ) -> dict[str, Any]:
        """Inspect router same-origin eWeb HTML/JS bundles (read-only) for CPU/status API clues."""
        if not hasattr(self.session, "get"):
            return {
                "entry_pages": [],
                "discovered_routes": [],
                "scanned_files": [],
                "api_controllers": [],
                "luci_calls": [],
                "cmd_modules": [],
                "cpu_snippets": [],
                "port_snippets": [],
                "flow_snippets": [],
            }

        base = self._base_url or await self._resolve_base_url()
        base_parts = urlsplit(base)
        deadline = time.monotonic() + 18.0
        cmap: dict[str, str] = {}
        if self.sid:
            for ck in ("auth", "sysauth", "sysauth_https", "sysauth_http", "sid"):
                cmap[ck] = self.sid
        cmap.update({k: v for k, v in self._auth_cookies.items() if k and v})
        cookie_hdrs = (
            {"Cookie": "; ".join(f"{k}={v}" for k, v in cmap.items())}
            if cmap
            else None
        )

        def _open_get(target_url: str) -> Any:
            if cookie_hdrs:
                try:
                    return self.session.get(target_url, ssl=self._ssl_arg(), headers=cookie_hdrs)
                except TypeError:
                    pass
            return self.session.get(target_url, ssl=self._ssl_arg())

        async def _read_page(url: str, timeout_s: float) -> tuple[int, str, str]:
            async with asyncio.timeout(timeout_s):
                async with _open_get(url) as resp:
                    status = int(getattr(resp, "status", 200) or 200)
                    final_url = str(getattr(resp, "url", None) or url)
                    if status >= 400:
                        return status, final_url, ""
                    content = getattr(resp, "content", None)
                    if content is not None and hasattr(content, "read"):
                        chunks: list[bytes] = []
                        total = 0
                        while total < max_bytes:
                            chunk = await content.read(min(65536, max_bytes - total))
                            if not chunk:
                                break
                            if isinstance(chunk, str):
                                chunk = chunk.encode("utf-8", errors="replace")
                            chunks.append(chunk)
                            total += len(chunk)
                        return status, final_url, b"".join(chunks).decode("utf-8", errors="replace")
                    if hasattr(resp, "text"):
                        txt = await resp.text()
                        return status, final_url, str(txt)[:max_bytes]
                    if hasattr(resp, "read"):
                        raw = await resp.read()
                        if isinstance(raw, str):
                            return status, final_url, raw[:max_bytes]
                        return status, final_url, raw[:max_bytes].decode("utf-8", errors="replace")
                    return status, final_url, ""

        script_re = re.compile(
            r"""<(?:script|link)\b[^>]+(?:src|href)\s*=\s*(?:["']([^"']+\.js(?:\?[^"']*)?)["']|([^\s>"']+\.js(?:\?[^\s>"']*)?))""",
            re.I,
        )
        redir_re = re.compile(
            r"""(?:url\s*=\s*["']?|location(?:\.href)?\s*=\s*["']|location\.(?:replace|assign)\(\s*["'])([^"'\s>)]+)""",
            re.I,
        )
        inline_script_re = re.compile(r"<script(?:\s[^>]*)?>([\s\S]*?)</script>", re.I)
        static_theme_re = re.compile(r"/luci-static/([a-zA-Z0-9_-]+)/", re.I)
        post_login_route_re = re.compile(
            r"""(?:url\s*=\s*["']?|location(?:\.href)?\s*=\s*["']|location\.(?:replace|assign)\(\s*["']|["'])(/(?:cgi-bin/luci/(?!api/)[a-zA-Z0-9_.;=/-]+|luci-static/[a-zA-Z0-9_./-]+\.html|[a-zA-Z0-9_./-]+\.html))""",
            re.I,
        )
        stok_path_re = re.compile(r"(;stok=)([^/?#\"']+)", re.I)

        def _scrub_url_path(raw_path: str) -> str:
            s = stok_path_re.sub(r"\1***", str(raw_path or ""))
            for secret_tok in (self.sid, self.stok):
                if secret_tok and len(secret_tok) >= 4:
                    s = s.replace(secret_tok, "***")
            return s

        if self.sid:
            primary_entries: list[str] = []
            if self.login_redirect:
                primary_entries.append(urljoin(f"{base}/", self.login_redirect.lstrip("/")))
            primary_entries.extend(
                [
                    f"{base}/cgi-bin/luci/?auth={self.sid}",
                    f"{base}/cgi-bin/luci/admin/?auth={self.sid}",
                    f"{base}/cgi-bin/luci/admin/eweb?auth={self.sid}",
                ]
            )
            tokens: list[str] = []
            for tok in (self.stok, self.sid):
                if tok and tok not in tokens:
                    tokens.append(tok)
            for tok in tokens:
                primary_entries.extend(
                    [
                        f"{base}/cgi-bin/luci/;stok={tok}/",
                        f"{base}/cgi-bin/luci/;stok={tok}/admin/",
                        f"{base}/cgi-bin/luci/;stok={tok}/eweb",
                    ]
                )
            primary_entries.extend(
                [
                    f"{base}/cgi-bin/luci/web?auth={self.sid}",
                    f"{base}/cgi-bin/luci/eweb?auth={self.sid}",
                    f"{base}/cgi-bin/luci/index?auth={self.sid}",
                    f"{base}/cgi-bin/luci/main?auth={self.sid}",
                    f"{base}/cgi-bin/luci/home?auth={self.sid}",
                    f"{base}/cgi-bin/luci/",
                    f"{base}/",
                ]
            )
        else:
            primary_entries = [
                f"{base}/cgi-bin/luci/",
                f"{base}/cgi-bin/luci/web",
                f"{base}/",
            ]
        fallback_entries = [
            f"{base}/index.html",
            f"{base}/web/index.html",
            f"{base}/eweb/index.html",
            f"{base}/static/index.html",
            f"{base}/cgi-bin/luci/web/",
        ]

        entry_pages: list[dict[str, Any]] = []
        visited_pages: set[str] = set()
        pass1_urls: list[str] = []
        seen_js_urls: set[str] = set()
        discovered_routes: set[str] = set()
        queued_route_paths: set[str] = set()
        dynamic_entries: list[str] = []
        queued_dynamic: set[str] = set()
        seen_themes: set[str] = set()
        first_html = ""
        inline_texts: list[str] = []

        def _queue_dynamic(url: str) -> None:
            if url not in queued_dynamic:
                queued_dynamic.add(url)
                dynamic_entries.append(url)

        def _discover_dynamic_routes(html_text: str, found_scripts: list[str]) -> None:
            sources = [html_text, *found_scripts]
            for src_txt in sources:
                for theme in static_theme_re.findall(src_txt):
                    if theme and theme not in seen_themes:
                        seen_themes.add(theme)
                        _queue_dynamic(f"{base}/luci-static/{theme}/index.html")
                        _queue_dynamic(f"{base}/luci-static/{theme}/dist/index.html")
                        _queue_dynamic(f"{base}/luci-static/{theme}/")

            for raw_route in post_login_route_re.findall(html_text):
                route_path = urlsplit(raw_route).path
                if not route_path:
                    continue
                low_route = route_path.lower()
                if low_route.endswith((".js", ".css", ".png", ".jpg", ".svg", ".ico")):
                    continue
                if "error.html" in low_route or "logout" in low_route:
                    continue
                discovered_routes.add(_scrub_url_path(route_path))
                if len(queued_route_paths) < 8 and route_path not in queued_route_paths:
                    queued_route_paths.add(route_path)
                    tok = self.stok or self.sid
                    if route_path.endswith("stok=") and tok:
                        _queue_dynamic(f"{base}{route_path}{tok}/")
                        _queue_dynamic(f"{base}{route_path}{tok}/admin/")
                    else:
                        q_url = urljoin(f"{base}/", route_path.lstrip("/"))
                        if route_path.startswith("/cgi-bin/luci/") and self.sid and "?" not in q_url:
                            q_url = f"{q_url}?auth={self.sid}"
                        _queue_dynamic(q_url)

        def _collect_scripts(html_text: str, page_url: str) -> list[str]:
            found: list[str] = []
            for q_src, u_src in script_re.findall(html_text):
                raw_src = (q_src or u_src or "").strip()
                if not raw_src:
                    continue
                full = urljoin(page_url, raw_src)
                if urlsplit(full).netloc != base_parts.netloc:
                    continue
                found.append(full)
                if full not in seen_js_urls:
                    seen_js_urls.add(full)
                    pass1_urls.append(full)
            return found

        async def _visit_entry(entry_url: str) -> None:
            nonlocal first_html
            if entry_url in visited_pages or time.monotonic() >= deadline:
                return
            visited_pages.add(entry_url)
            try:
                status, final_url, html = await _read_page(entry_url, 5.0)
            except Exception:  # noqa: BLE001
                return
            visited_pages.add(final_url)
            found = _collect_scripts(html, final_url) if html else []
            safe_path = _scrub_url_path(urlsplit(final_url).path or "/")
            entry_pages.append(
                {
                    "url": safe_path,
                    "status": status,
                    "len": len(html),
                    "scripts": len(found),
                    "auth": bool("auth=" in entry_url),
                }
            )
            if html:
                if not first_html:
                    first_html = html
                _discover_dynamic_routes(html, found)
                for body_txt in inline_script_re.findall(html):
                    if body_txt and body_txt.strip():
                        inline_texts.append(body_txt)

            if html and not found and time.monotonic() < deadline:
                for m in redir_re.finditer(html):
                    raw_target = m.group(1).strip()
                    if not raw_target or raw_target.startswith(("#", "javascript:")):
                        continue
                    target_url = urljoin(final_url, raw_target)
                    if urlsplit(target_url).netloc != base_parts.netloc:
                        continue
                    if target_url in visited_pages:
                        continue
                    visited_pages.add(target_url)
                    try:
                        r_status, r_final, html2 = await _read_page(target_url, 4.0)
                    except Exception:  # noqa: BLE001
                        continue
                    visited_pages.add(r_final)
                    r_found = _collect_scripts(html2, r_final) if html2 else []
                    entry_pages.append(
                        {
                            "url": _scrub_url_path(urlsplit(r_final).path or "/"),
                            "status": r_status,
                            "len": len(html2),
                            "scripts": len(r_found),
                            "auth": bool("auth=" in target_url),
                        }
                    )
                    if html2:
                        if not first_html:
                            first_html = html2
                        _discover_dynamic_routes(html2, r_found)
                        for body_txt in inline_script_re.findall(html2):
                            if body_txt and body_txt.strip():
                                inline_texts.append(body_txt)
                    if r_found:
                        break

        def _prio(src: str) -> tuple[int, str]:
            low = urlsplit(src).path.lower()
            good = (
                "overview",
                "home",
                "monitor",
                "dash",
                "status",
                "cpu",
                "app",
                "index",
                "main",
                "alone",
                "api",
                "common",
            )
            bad = (
                "jquery",
                "echarts",
                "lodash",
                "polyfill",
                "vendor",
                "chunk-vendors",
                "element-ui",
                "vue",
                "font",
                "icon",
                "i18n",
                "lang",
                "aes",
                "qrcode",
                "crypto",
                "md5",
                "rsa",
            )
            if any(b in low for b in bad):
                return (2, low)
            if any(g in low for g in good):
                return (0, low)
            return (1, low)

        for u in primary_entries:
            await _visit_entry(u)

        dyn_idx = 0
        dyn_visits = 0
        while dyn_idx < len(dynamic_entries) and dyn_visits < 8 and time.monotonic() < deadline:
            dyn_url = dynamic_entries[dyn_idx]
            dyn_idx += 1
            if dyn_url in visited_pages:
                continue
            dyn_visits += 1
            await _visit_entry(dyn_url)

        if not any(_prio(u)[0] < 2 for u in pass1_urls):
            for u in fallback_entries:
                await _visit_entry(u)
            while dyn_idx < len(dynamic_entries) and dyn_visits < 8 and time.monotonic() < deadline:
                dyn_url = dynamic_entries[dyn_idx]
                dyn_idx += 1
                if dyn_url in visited_pages:
                    continue
                dyn_visits += 1
                await _visit_entry(dyn_url)

        ro_kw = re.compile(
            r"(?:cpu|load|perf|stat|sys|device|overview|home|mem|port|vlan|switch|lan|iface|interface|alias|pvid|trunk)",
            re.I,
        )
        mod_kw = re.compile(
            r"(?:cpu|load|perf|stat|mem|sys|overview|ap_list|dev_list|monitor|info|dev|home|dash|res|flow|session|conntrack|temp|board|hw|run|util|rate|diag|alarm|enet|port|vlan|switch|lan|iface|interface|alias|pvid|trunk|group)",
            re.I,
        )
        chunk_kw = re.compile(
            r"(?:overview|home|monitor|dash|status|sys|cpu|device|dev|api|common|admin|alone|index|main|port|vlan|switch|network|lan|iface|setting|config|flow|traffic|rate|bandwidth|wan)",
            re.I,
        )
        ctrl_re = re.compile(r"""(?:cgi-bin/luci/)?api/([a-zA-Z0-9_]+)""", re.I)
        ctrl_method_re1 = re.compile(
            r"""api/([a-zA-Z0-9_]+).{0,260}?method["']?\s*[:=]\s*["']([a-zA-Z0-9_]+)["']""",
            re.I | re.S,
        )
        ctrl_method_re2 = re.compile(
            r"""method["']?\s*[:=]\s*["']([a-zA-Z0-9_]+)["'].{0,260}?api/([a-zA-Z0-9_]+)""",
            re.I | re.S,
        )
        ctrl_method_re3 = re.compile(r"""["']api/([a-zA-Z0-9_]+)/([a-zA-Z0-9_]+)["']""")
        mod_re1 = re.compile(r"""module["']?\s*[:=]\s*["']([a-zA-Z0-9_]+)["']""", re.I)
        mod_re2 = re.compile(
            r"""(?:devSta|devConfig|acConfig)\.get["']?\s*[,:]\s*["']([a-zA-Z0-9_]+)["']""",
            re.I,
        )
        mod_re3 = re.compile(
            r"""["']([a-zA-Z0-9_]+)["']\s*,\s*["'](?:devSta|devConfig|acConfig)\.get["']""",
            re.I,
        )
        snip_re = re.compile(
            r"""(?:cpuutil|cpu_usage|cpuUsage|cpuRate|cpu_rate|getCpu|cpuLoad|cpu_load|cpu_info|cpuInfo|cpu_use|cpuUse|cpu_percent|cpuPercent|cpuPct|cpu_ratio|cpu_stat|getDeviceInfo|mem_free_total|mem_used|loadavg|sysload)""",
            re.I,
        )
        port_snip_re = re.compile(
            r"""(?:port_vlan|vlan_port|portVlan|vlanPort|switch_vlan|switchVlan|port_base|portBase|permitVlan|permit_vlan|interfaceAlias|portAlias|pvid|untagPort|tagPort)""",
            re.I,
        )
        flow_primary_re = re.compile(
            r"""(?:interface_info|user_info|rate_info|down_rate|up_rate|formatFlow|transFlow|calcFlow|flowUnit|flowRate|speedUnit|rateUnit|getFlow)""",
            re.I,
        )
        flow_unit_re = re.compile(r"""(?:Mbps|Kbps|Mbit/s|kbit/s|MB/s|KB/s|bps)""")
        flow_ctx_re = re.compile(
            r"""(?:1024|1000|\*\s*8|/\s*8|flow|rate|speed|down|up)""",
            re.I,
        )
        login_flow_re = re.compile(
            r"""(?:api/auth|window\.location|location\.|;stok=|sysauth|luci-static)""",
            re.I,
        )
        secret_scrub_re = re.compile(
            r"""((?:password|passwd|psk|secret|token)["']?\s*[:=]\s*["'])[^"']*""", re.I
        )
        aes_scrub_re = re.compile(r"""GibberishAES\s*\.\s*enc\s*\([^)]*\)""", re.I)
        hex32_scrub_re = re.compile(r"""["'][0-9a-fA-F]{32}["']""")
        direct_js_re = re.compile(
            r"""["']((?:/?(?:static|luci-static|assets|js|eweb|web|admin)/)?[a-zA-Z0-9_./-]+\.js(?:\?[^"']*)?)["']"""
        )
        webpack_prefix_re = re.compile(
            r"""["']((?:/?(?:static/|luci-static/|assets/|eweb/|web/)?js/))["']"""
        )
        webpack_map_re = re.compile(
            r"""["']([a-zA-Z0-9_/-]+)["']\s*:\s*["']([0-9a-f]{6,24})["']"""
        )

        safe_ctrls = {
            "overview",
            "monitor",
            "home",
            "status",
            "dashboard",
            "diagnose",
            "common",
            "device",
            "dev",
            "perf",
            "stat",
            "network",
            "port",
            "vlan",
            "switch",
            "lan",
            "wan",
            "eweb",
            "interface",
        }

        scanned_files: list[str] = []
        scanned_set: set[str] = set()
        api_controllers: set[str] = set()
        luci_calls: set[tuple[str, str]] = set()
        cmd_modules: set[str] = set()
        snippets: list[str] = []
        port_snippets: list[str] = []
        flow_snippets: list[str] = []
        login_flow_snippets: list[str] = []

        def _scrub_text(raw_s: str) -> str:
            cleaned = aes_scrub_re.sub("GibberishAES.enc(***)", raw_s)
            cleaned = hex32_scrub_re.sub('"***"', cleaned)
            cleaned = secret_scrub_re.sub(r"\1***", cleaned)
            cleaned = stok_path_re.sub(r"\1***", cleaned)
            for secret_tok in (self.sid, self.stok):
                if secret_tok and len(secret_tok) >= 4:
                    cleaned = cleaned.replace(secret_tok, "***")
            return cleaned

        def _extract_clues(txt: str) -> None:
            for ctrl in ctrl_re.findall(txt):
                api_controllers.add(ctrl)
            for ctrl, meth in ctrl_method_re1.findall(txt):
                if _is_safe_readonly_luci(ctrl, meth) and (
                    ro_kw.search(meth) or ro_kw.search(ctrl) or ctrl.lower() in safe_ctrls
                ):
                    luci_calls.add((ctrl, meth))
            for meth, ctrl in ctrl_method_re2.findall(txt):
                if _is_safe_readonly_luci(ctrl, meth) and (
                    ro_kw.search(meth) or ro_kw.search(ctrl) or ctrl.lower() in safe_ctrls
                ):
                    luci_calls.add((ctrl, meth))
            for ctrl, meth in ctrl_method_re3.findall(txt):
                if _is_safe_readonly_luci(ctrl, meth) and (
                    ro_kw.search(meth) or ro_kw.search(ctrl) or ctrl.lower() in safe_ctrls
                ):
                    luci_calls.add((ctrl, meth))

            for mod_pattern in (mod_re1, mod_re2, mod_re3):
                for mod in mod_pattern.findall(txt):
                    if mod_kw.search(mod):
                        cmd_modules.add(mod)

            if len(snippets) < 16:
                for m in snip_re.finditer(txt):
                    w_start = max(0, m.start() - 180)
                    w_end = min(len(txt), m.end() + 180)
                    wide = _scrub_text(" ".join(txt[w_start:w_end].split()))
                    rel_pos = min(len(wide), max(0, len(wide) // 2 - 20))
                    m2 = snip_re.search(wide)
                    if m2:
                        s_idx = max(0, m2.start() - 70)
                        e_idx = min(len(wide), m2.end() + 110)
                        frag = wide[s_idx:e_idx][:180]
                    else:
                        frag = wide[max(0, rel_pos - 70) :][:180]
                    if frag and frag not in snippets:
                        snippets.append(frag)
                        if len(snippets) >= 16:
                            break

            if len(port_snippets) < 10:
                for m in port_snip_re.finditer(txt):
                    w_start = max(0, m.start() - 60)
                    w_end = min(len(txt), m.end() + 110)
                    frag = _scrub_text(" ".join(txt[w_start:w_end].split()))[:180]
                    if frag and frag not in port_snippets:
                        port_snippets.append(frag)
                        if len(port_snippets) >= 10:
                            break

            if len(flow_snippets) < 14:
                for m in flow_primary_re.finditer(txt):
                    w_start = max(0, m.start() - 120)
                    w_end = min(len(txt), m.end() + 180)
                    frag = _scrub_text(" ".join(txt[w_start:w_end].split()))[:280]
                    if frag and frag not in flow_snippets:
                        flow_snippets.append(frag)
                        if len(flow_snippets) >= 14:
                            break
            if len(flow_snippets) < 14:
                for m in flow_unit_re.finditer(txt):
                    ctx_start = max(0, m.start() - 120)
                    ctx_end = min(len(txt), m.end() + 120)
                    if not flow_ctx_re.search(txt[ctx_start:ctx_end]):
                        continue
                    w_start = max(0, m.start() - 120)
                    w_end = min(len(txt), m.end() + 180)
                    frag = _scrub_text(" ".join(txt[w_start:w_end].split()))[:280]
                    if frag and frag not in flow_snippets:
                        flow_snippets.append(frag)
                        if len(flow_snippets) >= 14:
                            break

        for inline_txt in inline_texts:
            _extract_clues(inline_txt)

        sorted_pass1 = sorted(pass1_urls, key=_prio)
        pass1_priority = [u for u in sorted_pass1 if _prio(u)[0] < 2]
        pass1_deferred = [u for u in sorted_pass1 if _prio(u)[0] >= 2]
        pass2_urls: list[str] = []

        def _collect_async_chunks(js_txt: str, js_url: str) -> None:
            for rel_js in direct_js_re.findall(js_txt):
                if not chunk_kw.search(rel_js):
                    continue
                full = urljoin(js_url, rel_js)
                if urlsplit(full).netloc == base_parts.netloc and full not in seen_js_urls:
                    seen_js_urls.add(full)
                    pass2_urls.append(full)

            prefix_match = webpack_prefix_re.search(js_txt)
            if prefix_match:
                prefix_base = urljoin(f"{base}/", prefix_match.group(1).lstrip("/"))
            else:
                prefix_base = urljoin(js_url, ".")
            for c_name, c_hash in webpack_map_re.findall(js_txt):
                if not chunk_kw.search(c_name):
                    continue
                full = urljoin(prefix_base, f"{c_name}.{c_hash}.js")
                if urlsplit(full).netloc == base_parts.netloc and full not in seen_js_urls:
                    seen_js_urls.add(full)
                    pass2_urls.append(full)

        async def _scan_js_url(js_url: str, discover_chunks: bool) -> None:
            if (
                js_url in scanned_set
                or len(scanned_files) >= max_files
                or time.monotonic() >= deadline
            ):
                return
            scanned_set.add(js_url)
            try:
                _status, final_js, js_txt = await _read_page(js_url, 4.5)
            except Exception:  # noqa: BLE001
                return
            if not js_txt:
                return
            scanned_files.append(urlsplit(final_js).path or final_js)
            _extract_clues(js_txt)
            if discover_chunks:
                _collect_async_chunks(js_txt, final_js)

        for js_url in pass1_priority:
            await _scan_js_url(js_url, discover_chunks=True)

        for js_url in sorted(pass2_urls, key=_prio):
            if len(scanned_files) >= max_files or time.monotonic() >= deadline:
                break
            await _scan_js_url(js_url, discover_chunks=False)

        for js_url in pass1_deferred:
            if len(scanned_files) >= max_files or time.monotonic() >= deadline:
                break
            await _scan_js_url(js_url, discover_chunks=True)

        if not luci_calls and not cmd_modules and inline_texts:
            for inline_txt in inline_texts:
                for m in login_flow_re.finditer(inline_txt):
                    w_start = max(0, m.start() - 80)
                    w_end = min(len(inline_txt), m.end() + 100)
                    frag = _scrub_text(" ".join(inline_txt[w_start:w_end].split()))[:180]
                    if frag and frag not in login_flow_snippets:
                        login_flow_snippets.append(frag)
                        if len(login_flow_snippets) >= 6:
                            break
                if len(login_flow_snippets) >= 6:
                    break

        out: dict[str, Any] = {
            "entry_pages": entry_pages,
            "discovered_routes": sorted(discovered_routes)[:20],
            "scanned_files": scanned_files,
            "api_controllers": sorted(api_controllers)[:40],
            "luci_calls": [list(p) for p in sorted(luci_calls)],
            "cmd_modules": sorted(cmd_modules)[:50],
            "cpu_snippets": snippets,
            "port_snippets": port_snippets,
            "flow_snippets": flow_snippets,
        }
        if login_flow_snippets:
            out["login_flow_snippets"] = login_flow_snippets
        if not scanned_files and first_html:
            out["html_preview"] = _scrub_text(" ".join(first_html.split()))[:280]
        return out

    async def get_state(self, module: str, data: Any = None) -> Any:
        """Read runtime state via devSta.get."""
        body = await self.raw_cmd("devSta.get", module, data=data, no_parse=False)
        d = body.get("data")
        return d if d is not None else body

    async def get_config(self, module: str, data: Any = None) -> Any:
        """Read persisted config via devConfig.get."""
        body = await self.raw_cmd("devConfig.get", module, data=data, no_parse=False)
        d = body.get("data")
        return d if d is not None else body

    async def get_ac_config(self, module: str, data: Any = None) -> Any:
        """Read wireless controller config via acConfig.get."""
        body = await self.raw_cmd("acConfig.get", module, data=data, no_parse=False)
        d = body.get("data")
        return d if d is not None else body

    async def call_luci_api(
        self,
        controller: str,
        method: str,
        params: Any = None,
        timeout: int = 12,
        _retry: bool = True,
    ) -> dict[str, Any]:
        """Call direct LuCI JSON-RPC controller /cgi-bin/luci/api/<controller>."""
        if not self.sid:
            await self.login()
        base = self._base_url or await self._resolve_base_url()

        ctrl = controller.strip().strip("/")
        payload = {"id": self._next_id(), "method": method, "params": params}

        try:
            async with asyncio.timeout(timeout):
                async with self.session.post(
                    f"{base}/cgi-bin/luci/api/{ctrl}?auth={self.sid}",
                    json=payload,
                    ssl=self._ssl_arg(),
                ) as resp:
                    status = getattr(resp, "status", 200)
                    body = await resp.json(content_type=None)
        except (TimeoutError, asyncio.TimeoutError) as err:
            raise ReyeeConnectionError(f"Timeout on api/{ctrl}/{method}") from err
        except Exception as err:  # noqa: BLE001
            raise ReyeeConnectionError(f"Error on api/{ctrl}/{method}: {err}") from err

        if _retry and _is_auth_expired(body, status):
            _LOGGER.debug(
                "Reyee session expired during api/%s/%s, re-authenticating", ctrl, method
            )
            self.sid = None
            return await self.call_luci_api(
                controller, method, params=params, timeout=timeout, _retry=False
            )

        if not isinstance(body, dict):
            return {"data": body}
        return body

    async def _write_cmd(
        self,
        method: str,
        module: str,
        data: Any,
        timeout: int = 30,
        timeout_is_success: bool = False,
        _retry: bool = True,
    ) -> dict[str, Any]:
        if not self.sid:
            await self.login()
        base = self._base_url or await self._resolve_base_url()

        params: dict[str, Any] = {"module": module, "device": "pc", "data": data}
        if method.startswith("acConfig."):
            params.update({"noParse": False, "async": None, "remoteIp": False})

        payload = {"id": self._next_id(), "method": method, "params": params}

        try:
            async with asyncio.timeout(timeout):
                async with self.session.post(
                    f"{base}/cgi-bin/luci/api/cmd?auth={self.sid}",
                    json=payload,
                    ssl=self._ssl_arg(),
                ) as resp:
                    status = getattr(resp, "status", 200)
                    body = await resp.json(content_type=None)
        except (TimeoutError, asyncio.TimeoutError) as err:
            if timeout_is_success:
                _LOGGER.warning("Reyee write %s/%s timed out; treating as applied", method, module)
                return {"rcode": _OK_RCODE, "code": 0, "_timeout": True}
            raise ReyeeConnectionError(f"Timeout writing {method}/{module}") from err
        except Exception as err:  # noqa: BLE001
            raise ReyeeConnectionError(f"Write failed on {method}/{module}: {err}") from err

        if _retry and _is_auth_expired(body, status):
            self.sid = None
            return await self._write_cmd(
                method,
                module,
                data,
                timeout=timeout,
                timeout_is_success=timeout_is_success,
                _retry=False,
            )

        if not isinstance(body, dict):
            return {"data": body}

        rcode = _extract_rcode(body)
        code = body.get("code")
        inner = body.get("data") if isinstance(body.get("data"), dict) else {}
        inner_code = inner.get("code")

        if rcode and rcode != _OK_RCODE:
            raise ReyeeConnectionError(f"Router rejected {method}/{module}: {body}")
        if code not in (0, "0", None) or inner_code not in (0, "0", None):
            raise ReyeeConnectionError(f"Router rejected {method}/{module}: {body}")
        return body

    async def set_config(
        self, module: str, data: Any, timeout: int = 60, timeout_is_success: bool = True
    ) -> dict[str, Any]:
        """Write config via devConfig.set."""
        return await self._write_cmd(
            "devConfig.set", module, data, timeout=timeout, timeout_is_success=timeout_is_success
        )

    async def add_config(self, module: str, data: Any, timeout: int = 20) -> dict[str, Any]:
        """Add entry via devConfig.add."""
        return await self._write_cmd("devConfig.add", module, data, timeout=timeout)

    async def del_config(self, module: str, data: Any, timeout: int = 20) -> dict[str, Any]:
        """Delete entry via devConfig.del."""
        return await self._write_cmd("devConfig.del", module, data, timeout=timeout)

    async def set_ac_config(
        self, module: str, data: Any, timeout: int = 45, timeout_is_success: bool = True
    ) -> dict[str, Any]:
        """Write wireless controller config via acConfig.set."""
        return await self._write_cmd(
            "acConfig.set", module, data, timeout=timeout, timeout_is_success=timeout_is_success
        )

    async def update_ac_config(self, module: str, data: Any, timeout: int = 30) -> dict[str, Any]:
        """Update wireless controller config via acConfig.update."""
        return await self._write_cmd("acConfig.update", module, data, timeout=timeout)

    async def reboot(self, serial_num: str | None = None) -> dict[str, Any]:
        """Reboot the router using confirmed EG-series RPC endpoints."""
        if not self.sid:
            await self.login()
        base = self._base_url or await self._resolve_base_url()
        target_sn = serial_num or self.sn

        attempts: list[tuple[str, dict[str, Any]]] = []
        if target_sn:
            attempts.append(
                (
                    f"{base}/cgi-bin/luci/api/cmd?auth={self.sid}",
                    {
                        "id": self._next_id(),
                        "method": "devSta.set",
                        "params": {
                            "module": "devReboot",
                            "device": "pc",
                            "data": {"sn": [target_sn], "reboot": "true"},
                        },
                    },
                )
            )
        attempts.extend(
            [
                (
                    f"{base}/cgi-bin/luci/api/cmd?auth={self.sid}",
                    {
                        "id": self._next_id(),
                        "method": "devSta.set",
                        "params": {"module": "reboot", "device": "pc", "data": {}},
                    },
                ),
                (
                    f"{base}/cgi-bin/luci/api/system?auth={self.sid}",
                    {"id": self._next_id(), "method": "reboot", "params": None},
                ),
            ]
        )

        last_err: Exception | None = None
        for url, payload in attempts:
            try:
                async with asyncio.timeout(10):
                    async with self.session.post(url, json=payload, ssl=self._ssl_arg()) as resp:
                        body = await resp.json(content_type=None)
                rcode = _extract_rcode(body)
                code = body.get("code") if isinstance(body, dict) else None
                if (not rcode or rcode == _OK_RCODE) and code in (0, "0", None):
                    return body if isinstance(body, dict) else {"rcode": _OK_RCODE}
            except (TimeoutError, asyncio.TimeoutError):
                # Router may immediately drop TCP connections upon starting reboot.
                return {"rcode": _OK_RCODE, "_rebooting": True}
            except Exception as err:  # noqa: BLE001
                last_err = err
                continue

        raise ReyeeConnectionError(f"Reboot command rejected by {self.host}: {last_err}")
