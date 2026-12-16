"""Optional Ruijie Cloud OpenAPI client for CPU Usage fallback only."""
from __future__ import annotations

import asyncio
import json
import logging
import math
import time
from typing import Any
from urllib.parse import urlsplit

from .const import DEFAULT_CLOUD_SERVER

_LOGGER = logging.getLogger(__name__)

_OK_API_CODES = {"", "0", "200", "00000000"}
_EXPIRED_API_CODES = {"4", "401", "1001", "10001", "40001"}

_CPU_RATE_KEYS: tuple[str, ...] = (
    "cpuRate",
    "cpu_rate",
    "cpuUsage",
    "cpu_usage",
    "cpuUtilization",
    "cpu_utilization",
    "cpuUtil",
    "cpu_util",
    "cpuPercent",
    "cpu_percent",
    "cpu",
)

_PERF_PATHS: tuple[str, ...] = (
    "/logbizagent/logbiz/api/sys/current_performance",
    "/service/api/logbiz/sys/current_performance",
    "/service/api/monitor/device/performance",
)


def normalize_cloud_base_url(raw: str | None) -> str:
    """Normalize Ruijie Cloud OpenAPI base URL, falling back to Asia-Pacific server."""
    cleaned = str(raw or "").strip().rstrip("/")
    if not cleaned:
        return DEFAULT_CLOUD_SERVER
    if "://" not in cleaned:
        cleaned = f"https://{cleaned}"
    parts = urlsplit(cleaned)
    if parts.scheme not in ("http", "https") or not parts.netloc:
        return DEFAULT_CLOUD_SERVER
    path = parts.path.rstrip("/")
    return f"{parts.scheme}://{parts.netloc}{path}"


def _parse_pct(value: Any) -> float | None:
    """Parse numeric percentage strictly in [0.0, 100.0]."""
    if value is None or isinstance(value, bool):
        return None
    if isinstance(value, (int, float)):
        num = float(value)
    elif isinstance(value, str):
        s = value.strip().rstrip("%").strip()
        if not s:
            return None
        try:
            num = float(s)
        except ValueError:
            return None
    else:
        return None
    if not math.isfinite(num) or num < 0.0 or num > 100.0:
        return None
    return round(num, 1)


def parse_cloud_cpu_rate(body: Any) -> float | None:
    """Strictly extract ONLY CPU usage (%) from Ruijie Cloud performance JSON."""
    if not isinstance(body, dict):
        return None
    code = body.get("code")
    if code is not None and str(code).strip() not in _OK_API_CODES:
        return None

    candidates: list[dict[str, Any]] = []
    data = body.get("data")
    if isinstance(data, dict):
        candidates.append(data)
    elif isinstance(data, list):
        candidates.extend(item for item in data if isinstance(item, dict))
    candidates.append(body)

    for cand in candidates:
        for key in _CPU_RATE_KEYS:
            parsed = _parse_pct(cand.get(key))
            if parsed is not None:
                return parsed
    return None


async def _read_json_reply(resp: Any) -> tuple[int, Any]:
    """Read HTTP status and decoded JSON body from an aiohttp-like response."""
    status = int(getattr(resp, "status", 200) or 200)
    body: Any = None
    try:
        body = await resp.json(content_type=None)
    except Exception:  # noqa: BLE001
        text_fn = getattr(resp, "text", None)
        if callable(text_fn):
            try:
                raw_text = await text_fn()
                if isinstance(raw_text, str) and raw_text.strip():
                    body = json.loads(raw_text)
            except Exception:  # noqa: BLE001
                body = None
    return status, body


class ReyeeCloudCpuClient:
    """Minimal Ruijie Cloud OpenAPI client that retrieves only router CPU usage."""

    def __init__(
        self,
        session: Any,
        base_url: str | None = None,
        *,
        app_id: str = "",
        app_secret: str = "",
        access_token: str = "",
        timeout: float = 8.0,
    ) -> None:
        self._session = session
        self.base_url = normalize_cloud_base_url(base_url)
        self._app_id = str(app_id or "").strip()
        self._app_secret = str(app_secret or "").strip()
        self._static_access_token = str(access_token or "").strip()
        self._timeout = float(timeout)

        self._cached_token: str | None = None
        self._token_expires_at: float = 0.0
        self._working_perf_path: str | None = None

        self._last_auth_endpoint: str | None = None
        self._last_perf_endpoint: str | None = None
        self._last_http_status: int | None = None
        self._last_api_code: str | None = None
        self._last_error: str | None = None

    @staticmethod
    def _extract_token(body: Any) -> tuple[str | None, float, str | None]:
        """Extract access_token, expiry TTL (seconds), and optional API error code."""
        if not isinstance(body, dict):
            return None, 7200.0, None
        raw_code = body.get("code")
        code_str = str(raw_code).strip() if raw_code is not None else None
        if code_str is not None and code_str not in _OK_API_CODES:
            return None, 7200.0, code_str

        containers: list[dict[str, Any]] = []
        data = body.get("data")
        if isinstance(data, dict):
            containers.append(data)
        containers.append(body)

        token: str | None = None
        ttl = 7200.0
        for item in containers:
            for t_key in ("access_token", "accessToken", "token"):
                val = item.get(t_key)
                if isinstance(val, str) and val.strip():
                    token = val.strip()
                    break
            for exp_key in ("expires_in", "expiresIn", "expire_in"):
                raw_exp = item.get(exp_key)
                if raw_exp is not None and not isinstance(raw_exp, bool):
                    try:
                        parsed_ttl = float(raw_exp)
                        if math.isfinite(parsed_ttl) and parsed_ttl > 0:
                            ttl = parsed_ttl
                            break
                    except (TypeError, ValueError):
                        pass
            if token is not None:
                break
        return token, ttl, code_str

    @staticmethod
    def _is_token_expired_reply(status: int, body: Any) -> bool:
        """Return True if HTTP status or Cloud error code indicates an expired/invalid token."""
        if status == 401:
            return True
        if isinstance(body, dict) and body.get("code") is not None:
            return str(body.get("code")).strip() in _EXPIRED_API_CODES
        return False

    async def _request(
        self,
        method: str,
        path: str,
        *,
        json_body: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        headers: dict[str, str] | None = None,
    ) -> tuple[int | None, Any]:
        """Execute a bounded HTTP request without leaking credentials in errors."""
        url = f"{self.base_url}{path}"
        req_fn = self._session.post if method == "POST" else self._session.get
        kwargs: dict[str, Any] = {}
        if json_body is not None:
            kwargs["json"] = json_body
        if params is not None:
            kwargs["params"] = params
        if headers is not None:
            kwargs["headers"] = headers

        try:
            async with asyncio.timeout(self._timeout):
                async with req_fn(url, **kwargs) as resp:
                    status, body = await _read_json_reply(resp)
                    self._last_http_status = status
                    if isinstance(body, dict) and body.get("code") is not None:
                        self._last_api_code = str(body.get("code")).strip()
                    return status, body
        except (TimeoutError, asyncio.TimeoutError):
            self._last_error = "timeout"
            return None, None
        except Exception as err:  # noqa: BLE001
            self._last_error = type(err).__name__
            _LOGGER.debug("Ruijie Cloud request %s failed: %s", path, type(err).__name__)
            return None, None

    async def _ensure_access_token(self, *, force_refresh: bool = False) -> str | None:
        """Return a valid Cloud access_token, refreshing via OAuth2/login when needed."""
        if self._static_access_token:
            self._last_auth_endpoint = "direct_token"
            return self._static_access_token

        if (
            not force_refresh
            and self._cached_token
            and time.monotonic() < self._token_expires_at
        ):
            return self._cached_token

        if force_refresh:
            self._cached_token = None
            self._token_expires_at = 0.0

        if not (self._app_id and self._app_secret):
            self._last_error = "missing_credentials"
            return None
        if self._session is None:
            self._last_error = "no_http_session"
            return None

        self._last_api_code = None
        oauth_path = "/service/api/oauth20/client/access_token"
        status, body = await self._request(
            "POST",
            oauth_path,
            json_body={"appid": self._app_id, "secret": self._app_secret},
            headers={"Accept": "application/json"},
        )
        token, ttl, api_code = self._extract_token(body)
        if token is not None:
            return self._store_token(token, ttl, oauth_path)

        if status is not None and status != 404:
            status2, body2 = await self._request(
                "POST",
                oauth_path,
                json_body={"appId": self._app_id, "appSecret": self._app_secret},
                headers={"Accept": "application/json"},
            )
            token, ttl, api_code = self._extract_token(body2)
            if token is not None:
                return self._store_token(token, ttl, oauth_path)
            status = status2

        v1_path = "/service/api/login"
        status_v1, body_v1 = await self._request(
            "POST",
            v1_path,
            json_body={"appid": self._app_id, "secret": self._app_secret},
            headers={"Accept": "application/json"},
        )
        token, ttl, api_code = self._extract_token(body_v1)
        if token is not None:
            return self._store_token(token, ttl, v1_path)

        if status_v1 == 405:
            status_v1g, body_v1g = await self._request(
                "GET",
                v1_path,
                params={"appid": self._app_id, "secret": self._app_secret},
                headers={"Accept": "application/json"},
            )
            token, ttl, api_code = self._extract_token(body_v1g)
            if token is not None:
                return self._store_token(token, ttl, v1_path)
            status_v1 = status_v1g

        if self._last_error is None:
            if api_code is not None:
                self._last_error = f"auth_code_{api_code}"
            elif status_v1 is not None and status_v1 >= 400:
                self._last_error = f"auth_http_{status_v1}"
            elif status is not None and status >= 400:
                self._last_error = f"auth_http_{status}"
            else:
                self._last_error = "auth_no_token"
        return None

    def _store_token(self, token: str, ttl: float, endpoint: str) -> str:
        """Cache fetched Cloud token and record auth metadata."""
        self._cached_token = token
        self._token_expires_at = time.monotonic() + max(60.0, ttl - 300.0)
        self._last_auth_endpoint = endpoint
        self._last_error = None
        return token

    async def async_fetch_cpu_usage(self, sn: str | None) -> float | None:
        """Fetch ONLY CPU usage (%) for the router serial number, or None on any failure."""
        sn_clean = str(sn or "").strip()
        if not sn_clean or self._session is None:
            if not sn_clean:
                self._last_error = "missing_sn"
            return None

        self._last_error = None
        self._last_api_code = None
        token = await self._ensure_access_token(force_refresh=False)
        if token is None:
            return None

        if self._working_perf_path and self._working_perf_path in _PERF_PATHS:
            paths = [self._working_perf_path, *(p for p in _PERF_PATHS if p != self._working_perf_path)]
        else:
            paths = list(_PERF_PATHS)

        for path in paths:
            self._last_perf_endpoint = path
            status, body = await self._request(
                "GET",
                path,
                params={"access_token": token, "sn": sn_clean},
                headers={
                    "Authorization": f"Bearer {token}",
                    "Accept": "application/json",
                },
            )
            if status is None:
                return None

            if self._is_token_expired_reply(status, body) and not self._static_access_token:
                new_token = await self._ensure_access_token(force_refresh=True)
                if new_token is None:
                    return None
                token = new_token
                status, body = await self._request(
                    "GET",
                    path,
                    params={"access_token": token, "sn": sn_clean},
                    headers={
                        "Authorization": f"Bearer {token}",
                        "Accept": "application/json",
                    },
                )
                if status is None:
                    return None

            if status == 404:
                continue

            cpu = parse_cloud_cpu_rate(body)
            if cpu is not None:
                self._working_perf_path = path
                self._last_error = None
                return cpu

            if isinstance(body, dict) and body.get("code") is not None:
                code_str = str(body.get("code")).strip()
                if code_str not in _OK_API_CODES:
                    self._last_error = f"api_code_{code_str}"
                    return None
            if status >= 400:
                self._last_error = f"http_{status}"
                return None
            self._last_error = "cpu_not_in_payload"
            return None

        if self._last_error is None:
            self._last_error = "perf_endpoint_404"
        return None

    async def async_probe_cpu(self, sn: str | None) -> dict[str, Any]:
        """Run a redacted Cloud CPU-only diagnostic probe."""
        self._working_perf_path = None
        cpu = await self.async_fetch_cpu_usage(sn)
        if self._static_access_token:
            auth_mode = "access_token"
        elif self._app_id and self._app_secret:
            auth_mode = "app_credentials"
        else:
            auth_mode = "unconfigured"
        return {
            "base_url": self.base_url,
            "auth_mode": auth_mode,
            "sn_present": bool(sn and str(sn).strip()),
            "auth_ok": bool(self._static_access_token or self._cached_token),
            "auth_endpoint": self._last_auth_endpoint,
            "perf_endpoint": self._last_perf_endpoint,
            "http_status": self._last_http_status,
            "api_code": self._last_api_code,
            "cpu_usage": cpu,
            "error": self._last_error,
        }
