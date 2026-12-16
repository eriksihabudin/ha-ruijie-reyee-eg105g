"""Unit tests for Ruijie Cloud OpenAPI CPU-only fallback client and helpers."""
from __future__ import annotations

import asyncio
import json
import unittest
from typing import Any

from tests.ha_stubs import install_ha_stubs

install_ha_stubs()

from custom_components.ruijie_reyee_eg.cloud_client import (  # noqa: E402
    ReyeeCloudCpuClient,
    normalize_cloud_base_url,
    parse_cloud_cpu_rate,
)
from custom_components.ruijie_reyee_eg.const import DEFAULT_CLOUD_SERVER  # noqa: E402


class _FakeCloudResponse:
    def __init__(self, body: Any, status: int = 200) -> None:
        self._body = body
        self.status = status

    async def __aenter__(self) -> _FakeCloudResponse:
        return self

    async def __aexit__(self, *args: Any) -> None:
        return None

    async def json(self, content_type: Any = None) -> Any:
        return self._body


class _FakeCloudSession:
    def __init__(self, handler: Any) -> None:
        self._handler = handler
        self.calls: list[dict[str, Any]] = []

    def post(
        self,
        url: str,
        *,
        json: dict[str, Any] | None = None,
        params: dict[str, Any] | None = None,
        headers: dict[str, str] | None = None,
    ) -> _FakeCloudResponse:
        rec = {"method": "POST", "url": url, "json": json, "params": params, "headers": headers}
        self.calls.append(rec)
        return self._handler("POST", url, json=json, params=params, headers=headers)

    def get(
        self,
        url: str,
        *,
        params: dict[str, Any] | None = None,
        headers: dict[str, str] | None = None,
    ) -> _FakeCloudResponse:
        rec = {"method": "GET", "url": url, "params": params, "headers": headers}
        self.calls.append(rec)
        return self._handler("GET", url, json=None, params=params, headers=headers)


class TestCloudCpuHelpers(unittest.TestCase):
    def test_normalize_cloud_base_url(self) -> None:
        self.assertEqual(normalize_cloud_base_url(None), DEFAULT_CLOUD_SERVER)
        self.assertEqual(normalize_cloud_base_url("   "), DEFAULT_CLOUD_SERVER)
        self.assertEqual(
            normalize_cloud_base_url("https://cloud-eu.ruijienetworks.com/"),
            "https://cloud-eu.ruijienetworks.com",
        )
        self.assertEqual(
            normalize_cloud_base_url("cloud-us.ruijienetworks.com/"),
            "https://cloud-us.ruijienetworks.com",
        )
        self.assertEqual(normalize_cloud_base_url("ftp://bad.host"), DEFAULT_CLOUD_SERVER)

    def test_parse_cloud_cpu_rate_strictly_extracts_cpu_only(self) -> None:
        self.assertEqual(
            parse_cloud_cpu_rate(
                {"code": 0, "msg": "OK.", "data": {"cpuRate": 27.4, "memoryRate": 63.1}}
            ),
            27.4,
        )
        self.assertEqual(
            parse_cloud_cpu_rate({"code": 0, "data": {"cpu_usage": "31.24%"}}),
            31.2,
        )
        self.assertIsNone(parse_cloud_cpu_rate({"code": 1001, "data": {"cpuRate": 20.0}}))
        self.assertIsNone(parse_cloud_cpu_rate({"code": 0, "data": {"cpuRate": -5}}))
        self.assertIsNone(parse_cloud_cpu_rate({"code": 0, "data": {"cpuRate": 150}}))
        self.assertIsNone(parse_cloud_cpu_rate({"code": 0, "data": {"memoryRate": 63.1}}))
        self.assertIsNone(parse_cloud_cpu_rate(None))


class TestReyeeCloudCpuClient(unittest.IsolatedAsyncioTestCase):
    async def test_oauth2_exchange_caching_and_cpu_fetch(self) -> None:
        def handler(method: str, url: str, **kwargs: Any) -> _FakeCloudResponse:
            if url.endswith("/service/api/oauth20/client/access_token"):
                return _FakeCloudResponse(
                    {"code": 0, "data": {"accessToken": "tok_oauth_1", "expiresIn": 7200}}
                )
            if "/logbizagent/logbiz/api/sys/current_performance" in url:
                return _FakeCloudResponse(
                    {"code": 0, "msg": "OK.", "data": {"cpuRate": 19.6, "memoryRate": 75.0}}
                )
            return _FakeCloudResponse({}, status=404)

        sess = _FakeCloudSession(handler)
        client = ReyeeCloudCpuClient(
            sess,
            base_url="https://cloud-as.ruijienetworks.com",
            app_id="my_app_id",
            app_secret="my_app_secret",
        )

        cpu1 = await client.async_fetch_cpu_usage("SN_DEMO_01")
        cpu2 = await client.async_fetch_cpu_usage("SN_DEMO_01")
        self.assertEqual(cpu1, 19.6)
        self.assertEqual(cpu2, 19.6)

        auth_calls = [c for c in sess.calls if "access_token" in c["url"]]
        perf_calls = [c for c in sess.calls if "current_performance" in c["url"]]
        self.assertEqual(len(auth_calls), 1)
        self.assertEqual(len(perf_calls), 2)
        self.assertEqual(perf_calls[0]["params"]["access_token"], "tok_oauth_1")
        self.assertEqual(perf_calls[0]["params"]["sn"], "SN_DEMO_01")

    async def test_auto_refresh_on_401_and_code_4(self) -> None:
        tokens = iter(["tok_1", "tok_2", "tok_3"])
        perf_stage = {"step": 0}

        def handler(method: str, url: str, **kwargs: Any) -> _FakeCloudResponse:
            if url.endswith("/service/api/oauth20/client/access_token"):
                return _FakeCloudResponse({"access_token": next(tokens), "expires_in": 3600})
            if "/logbizagent/logbiz/api/sys/current_performance" in url:
                perf_stage["step"] += 1
                if perf_stage["step"] == 1:
                    return _FakeCloudResponse({"code": 401, "msg": "expired"}, status=401)
                if perf_stage["step"] == 2:
                    return _FakeCloudResponse({"code": 0, "data": {"cpuRate": 24.5}})
                if perf_stage["step"] == 3:
                    return _FakeCloudResponse({"code": 4, "msg": "invalid token"}, status=200)
                return _FakeCloudResponse({"code": 0, "data": {"cpuRate": 33.0}})
            return _FakeCloudResponse({}, status=404)

        sess = _FakeCloudSession(handler)
        client = ReyeeCloudCpuClient(sess, app_id="id1", app_secret="sec1")

        self.assertEqual(await client.async_fetch_cpu_usage("SN01"), 24.5)
        self.assertEqual(await client.async_fetch_cpu_usage("SN01"), 33.0)
        auth_calls = [c for c in sess.calls if "access_token" in c["url"]]
        self.assertEqual(len(auth_calls), 3)

    async def test_direct_access_token_skips_oauth_login(self) -> None:
        def handler(method: str, url: str, **kwargs: Any) -> _FakeCloudResponse:
            if "/logbizagent/logbiz/api/sys/current_performance" in url:
                self.assertEqual(kwargs["params"]["access_token"], "direct_tok_xyz")
                self.assertEqual(kwargs["headers"]["Authorization"], "Bearer direct_tok_xyz")
                return _FakeCloudResponse({"code": 0, "data": {"cpuRate": 12.8}})
            return _FakeCloudResponse({}, status=404)

        sess = _FakeCloudSession(handler)
        client = ReyeeCloudCpuClient(sess, access_token="direct_tok_xyz")
        self.assertEqual(await client.async_fetch_cpu_usage("SN_DIRECT"), 12.8)
        self.assertEqual(len(sess.calls), 1)
        self.assertEqual(sess.calls[0]["method"], "GET")

    async def test_v1_login_and_perf_path_fallbacks(self) -> None:
        def handler(method: str, url: str, **kwargs: Any) -> _FakeCloudResponse:
            if url.endswith("/service/api/oauth20/client/access_token"):
                return _FakeCloudResponse({}, status=404)
            if url.endswith("/service/api/login"):
                return _FakeCloudResponse({"code": 0, "access_token": "v1_tok"})
            if url.endswith("/logbizagent/logbiz/api/sys/current_performance"):
                return _FakeCloudResponse({}, status=404)
            if url.endswith("/service/api/logbiz/sys/current_performance"):
                return _FakeCloudResponse({"code": 0, "data": {"cpuRate": 41.2}})
            return _FakeCloudResponse({}, status=404)

        sess = _FakeCloudSession(handler)
        client = ReyeeCloudCpuClient(sess, app_id="id_v1", app_secret="sec_v1")
        self.assertEqual(await client.async_fetch_cpu_usage("SN_V1"), 41.2)

    async def test_network_timeout_and_probe_redaction(self) -> None:
        def failing_handler(method: str, url: str, **kwargs: Any) -> Any:
            raise asyncio.TimeoutError("cloud down")

        sess = _FakeCloudSession(failing_handler)
        client = ReyeeCloudCpuClient(
            sess,
            app_id="SUPER_APP_ID_999",
            app_secret="SUPER_SECRET_KEY_888",
        )
        self.assertIsNone(await client.async_fetch_cpu_usage("SERIAL_SECRET_777"))

        probe = await client.async_probe_cpu("SERIAL_SECRET_777")
        dumped = json.dumps(probe)
        self.assertTrue(probe["sn_present"])
        self.assertFalse(probe["auth_ok"])
        self.assertEqual(probe["error"], "timeout")
        self.assertIsNone(probe["cpu_usage"])
        for sensitive in ("SUPER_APP_ID_999", "SUPER_SECRET_KEY_888", "SERIAL_SECRET_777"):
            self.assertNotIn(sensitive, dumped)


if __name__ == "__main__":
    unittest.main()
