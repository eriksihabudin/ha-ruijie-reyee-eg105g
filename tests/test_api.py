"""Unit tests for Ruijie Reyee EG105G API client, OpenSSL key derivation, and payload builders."""
from __future__ import annotations

import base64
import subprocess
import unittest
from typing import Any

from tests.ha_stubs import install_ha_stubs

install_ha_stubs()

from custom_components.ruijie_reyee_eg.api import (  # noqa: E402
    ReyeeAuthError,
    ReyeeConnectionError,
    ReyeeEGClient,
    build_access_rule_toggle_payload,
    build_block_mac_payload,
    build_feature_toggle_payload,
    build_flow_control_payload,
    build_forced_switch_payload,
    build_led_all_payload,
    build_led_device_payload,
    build_p2p_control_payload,
    build_port_forward_add_payload,
    build_port_forward_remove_payload,
    build_primary_wan_payload,
    build_rate_limit_payload,
    build_ssid_toggle_payload,
    build_vpn_toggle_payload,
    evp_bytes_to_key,
)


class _FakeResponse:
    def __init__(self, body: Any, status: int = 200) -> None:
        self._body = body
        self.status = status

    async def __aenter__(self) -> _FakeResponse:
        return self

    async def __aexit__(self, *args: Any) -> None:
        return None

    async def read(self) -> bytes:
        return b"{}"

    async def json(self, content_type: Any = None) -> Any:
        return self._body


class _FakeSession:
    def __init__(self, handler: Any) -> None:
        self.handler = handler
        self.calls: list[tuple[str, dict[str, Any]]] = []

    def post(self, url: str, json: dict[str, Any] | None = None, ssl: Any = None) -> _FakeResponse:
        payload = json or {}
        self.calls.append((url, payload))
        return self.handler(url, payload)


class TestApiCryptoAndBuilders(unittest.TestCase):
    def test_evp_bytes_to_key_matches_openssl(self) -> None:
        """Cross-verify EVP_BytesToKey MD5 key/IV derivation against /usr/bin/openssl."""
        pw = "ReyeeTestPass!2026"
        proc = subprocess.run(
            ["openssl", "enc", "-aes-256-cbc", "-a", "-k", "RjYkhwzx$2018!", "-md", "md5"],
            input=f"{pw}\n".encode("utf-8"),
            capture_output=True,
            check=True,
        )
        raw = base64.b64decode(proc.stdout.decode("ascii").replace("\n", ""))
        self.assertTrue(raw.startswith(b"Salted__"))
        salt = raw[8:16]
        ciphertext = raw[16:]

        key, iv = evp_bytes_to_key(b"RjYkhwzx$2018!", salt, key_len=32, iv_len=16)

        # Verify OpenSSL decrypts the exact same ciphertext using the derived key & IV
        dec = subprocess.run(
            ["openssl", "enc", "-d", "-aes-256-cbc", "-K", key.hex(), "-iv", iv.hex()],
            input=ciphertext,
            capture_output=True,
            check=True,
        )
        self.assertEqual(dec.stdout.decode("utf-8"), f"{pw}\n")

    def test_payload_builders(self) -> None:
        mllb = {
            "version": "1",
            "configId": "99",
            "backup_discon": "0",
            "master_list": [{"ifname": "wan", "m": "1"}, {"ifname": "wan1", "m": "0"}],
        }
        swapped = build_primary_wan_payload(mllb, "wan1")
        self.assertNotIn("version", swapped)
        self.assertNotIn("configId", swapped)
        self.assertEqual(swapped["master_list"], [{"ifname": "wan", "m": "0"}, {"ifname": "wan1", "m": "1"}])
        with self.assertRaises(ValueError):
            build_primary_wan_payload(mllb, "wan99")

        forced = build_forced_switch_payload(mllb, True)
        self.assertEqual(forced["backup_discon"], "1")

        fc = {"tcSwitch": "off", "p2pSwtich": "off", "configTime": "123"}
        self.assertEqual(build_flow_control_payload(fc, True)["tcSwitch"], "on")
        self.assertEqual(build_p2p_control_payload(fc, True)["p2pSwtich"], "on")

        pm = {"portMapping": [{"ruleName": "HA", "srcPort": "8123"}], "version": "2"}
        added = build_port_forward_add_payload(pm, {"ruleName": "HA", "srcPort": "8443"})
        self.assertEqual(len(added["portMapping"]), 1)
        self.assertEqual(added["portMapping"][0]["srcPort"], "8443")
        removed = build_port_forward_remove_payload(added, "HA")
        self.assertEqual(removed["portMapping"], [])

        wireless = {"networkId": "0", "ssidList": [{"wlanId": "1", "enable": "true"}]}
        toggled_ssid = build_ssid_toggle_payload(wireless, 1, False)
        self.assertNotIn("networkId", toggled_ssid)
        self.assertEqual(toggled_ssid["ssidList"][0]["enable"], "false")

        self.assertEqual(build_rate_limit_payload(5000, 10000), {"ap_persta": {"ul": "5000", "dl": "10000"}})

        block = build_block_mac_payload("AA:BB:CC:DD:EE:FF", "Kids")
        self.assertEqual(block["list"][0]["mac"], "aa:bb:cc:dd:ee:ff")
        self.assertEqual(block["list"][0]["target"], "REJECT")

        rule_toggled = build_access_rule_toggle_payload({"uuid": "u1", "enable": "1", "configId": "x"}, False)
        self.assertEqual(rule_toggled["list"][0]["enable"], "0")
        self.assertNotIn("configId", rule_toggled["list"][0])

        self.assertEqual(build_led_all_payload(False), {"led_all": "close", "list": []})
        self.assertEqual(
            build_led_device_payload(["SN2", "SN1"]),
            {"led_all": "restore", "list": [{"sn": "SN1", "led_all": "close"}, {"sn": "SN2", "led_all": "close"}]},
        )

        feat = build_feature_toggle_payload({"enabled": "true", "configId": "1"}, "enabled", "true", "false", False)
        self.assertEqual(feat, {"enabled": "false"})
        vpn = build_vpn_toggle_payload({"enable": "0", "version": "1"}, True)
        self.assertEqual(vpn, {"enable": "1"})


class TestReyeeEGClientAsync(unittest.IsolatedAsyncioTestCase):
    async def test_login_reauth_and_reboot(self) -> None:
        state = {"cmd_calls": 0}

        def handler(url: str, payload: dict[str, Any]) -> _FakeResponse:
            if url.endswith("/cgi-bin/luci/api/auth"):
                if not payload.get("params"):
                    return _FakeResponse({})
                return _FakeResponse({"data": {"sid": "sid_123", "sn": "SN_EG105G"}})
            if "/cgi-bin/luci/api/cmd" in url:
                method = payload.get("method")
                module = payload.get("params", {}).get("module")
                if method == "devSta.get" and module == "sysinfo":
                    state["cmd_calls"] += 1
                    if state["cmd_calls"] == 1:
                        return _FakeResponse({"code": 401, "data": {"rcode": "401"}})
                    return _FakeResponse({"code": 0, "data": {"model": "RG-EG105G-V3"}})
                if method == "devSta.set" and module == "devReboot":
                    return _FakeResponse({"code": 0, "rcode": "00000000"})
            return _FakeResponse({"code": 0, "data": {}})

        session = _FakeSession(handler)
        client = ReyeeEGClient("192.168.110.1", "secret", session)
        # Skip cryptography dependency inside unit test by seeding fallback via plaintext path when absent
        try:
            import cryptography  # noqa: F401
        except ImportError:
            # Verify fallback if cryptography isn't installed in test container
            with unittest.mock.patch(
                "custom_components.ruijie_reyee_eg.api.encrypt_eweb_password",
                side_effect=lambda p, newline=True: p,
            ):
                sysinfo = await client.get_state("sysinfo")
                self.assertEqual(sysinfo["model"], "RG-EG105G-V3")
                self.assertEqual(state["cmd_calls"], 2)
                res = await client.reboot()
                self.assertEqual(res["rcode"], "00000000")
            return

        sysinfo = await client.get_state("sysinfo")
        self.assertEqual(sysinfo["model"], "RG-EG105G-V3")
        self.assertEqual(state["cmd_calls"], 2)
        res = await client.reboot()
        self.assertEqual(res["rcode"], "00000000")

    async def test_login_rejected_raises_auth_error(self) -> None:
        def handler(url: str, payload: dict[str, Any]) -> _FakeResponse:
            return _FakeResponse({"code": 401, "data": {}})

        session = _FakeSession(handler)
        client = ReyeeEGClient("http://192.168.110.1", "wrong", session)
        with unittest.mock.patch(
            "custom_components.ruijie_reyee_eg.api.encrypt_eweb_password",
            side_effect=lambda p, newline=True: p,
        ):
            with self.assertRaises(ReyeeAuthError):
                await client.login()

    async def test_unreachable_host_raises_conn_error(self) -> None:
        class _FailSession:
            def post(self, *args: Any, **kwargs: Any) -> Any:
                raise OSError("Network unreachable")

        client = ReyeeEGClient("192.168.110.1", "pw", _FailSession())
        with self.assertRaises(ReyeeConnectionError):
            await client.login()

    async def test_call_luci_api_and_reauth(self) -> None:
        import unittest.mock

        state = {"luci_calls": 0}

        def handler(url: str, payload: dict[str, Any]) -> _FakeResponse:
            if url.endswith("/cgi-bin/luci/api/auth"):
                if not payload.get("params"):
                    return _FakeResponse({})
                return _FakeResponse({"data": {"sid": "sid_luci", "sn": "EG105G000001"}})
            if "/cgi-bin/luci/api/overview" in url:
                state["luci_calls"] += 1
                self.assertEqual(payload.get("method"), "getDeviceInfo")
                self.assertIsNone(payload.get("params"))
                if state["luci_calls"] == 1:
                    return _FakeResponse({"code": 403}, status=403)
                return _FakeResponse(
                    {
                        "code": 0,
                        "data": {
                            "uptime": 12345,
                            "mem_total": 131072,
                            "mem_used": 65536,
                        },
                    }
                )
            return _FakeResponse({"code": 0, "data": {}})

        session = _FakeSession(handler)
        client = ReyeeEGClient("192.168.110.1", "pw", session)
        with unittest.mock.patch(
            "custom_components.ruijie_reyee_eg.api.encrypt_eweb_password",
            side_effect=lambda p, newline=True: p,
        ):
            out = await client.call_luci_api("overview", "getDeviceInfo", None)

        self.assertEqual(state["luci_calls"], 2)
        self.assertEqual(out["data"]["uptime"], 12345)

    async def test_scan_eweb_frontend_api_clues(self) -> None:
        html_doc = '<html><head><script src="/static/js/app.123.js"></script></head><body></body></html>'
        js_bundle = (
            'const a="/cgi-bin/luci/api/monitor",b={method:"getCpuStat"};'
            'const c={method:"devSta.get",params:{module:"eg_cpu_stat"}};'
            'function show(){return data.cpuRate;}'
        )

        class _GetResp:
            def __init__(self, txt: str, status: int = 200) -> None:
                self._txt = txt
                self.status = status

            async def __aenter__(self) -> _GetResp:
                return self

            async def __aexit__(self, *args: Any) -> None:
                return None

            async def read(self) -> bytes:
                return b"{}"

            async def text(self) -> str:
                return self._txt

        class _FakeGetSession:
            def post(self, url: str, json: dict[str, Any] | None = None, ssl: Any = None) -> _FakeResponse:
                return _FakeResponse({})

            def get(self, url: str, ssl: Any = None) -> _GetResp:
                if url.endswith("/"):
                    return _GetResp(html_doc)
                if url.endswith("/static/js/app.123.js"):
                    return _GetResp(js_bundle)
                return _GetResp("", status=404)

        client = ReyeeEGClient("https://192.168.110.1", "pw", _FakeGetSession())
        clues = await client.scan_eweb_frontend_api_clues()

        self.assertIn("/static/js/app.123.js", clues["scanned_files"])
        self.assertIn(["monitor", "getCpuStat"], clues["luci_calls"])
        self.assertIn("eg_cpu_stat", clues["cmd_modules"])
        self.assertTrue(any("cpuRate" in s for s in clues["cpu_snippets"]))

    async def test_scan_eweb_frontend_api_clues_chunked_unquoted_webpack_and_safety(self) -> None:
        html_redir = (
            '<meta http-equiv="refresh" content="0;url=/cgi-bin/luci/admin/alone?auth=tok">'
        )
        html_alone = (
            "<!doctype html><html><head>"
            "<link rel=preload as=script href=vendor.999.js>"
            "<script defer=defer src=/static/js/app.abc.js></script>"
            "</head><body></body></html>"
        )
        app_js = (
            'const p="/static/js/";const m={"overview":"deadbeef","lang-id":"111111"};'
            'const s1=GibberishAES.enc(p,"0123456789abcdef0123456789abcdef");'
            'fetch("/cgi-bin/luci/api/perf",{method:"getCpuLoad"});'
            'fetch("/cgi-bin/luci/api/perf",{method:"setCpuLimit"});'
            'fetch("/cgi-bin/luci/api/diagnose",{method:"nslookup"});'
            'fetch("/cgi-bin/luci/api/system",{method:"reboot"});'
        )
        overview_chunk = (
            'const x="api/status/getCpuMem";'
            'rpc("devSta.get","eg_sys_perf");'
            'const info={method:"getDeviceInfo",mem_free_total:10,cpuUsage:42};'
        )

        class _ChunkStream:
            def __init__(self, data: bytes) -> None:
                self._parts = [data[i : i + 17] for i in range(0, len(data), 17)]
                self._idx = 0

            async def read(self, n: int = -1) -> bytes:
                if self._idx >= len(self._parts):
                    return b""
                out = self._parts[self._idx]
                self._idx += 1
                return out

        class _ChunkResp:
            def __init__(self, text_body: str, url: str, status: int = 200) -> None:
                self.status = status
                self.url = url
                self.content = _ChunkStream(text_body.encode("utf-8"))

            async def __aenter__(self) -> _ChunkResp:
                return self

            async def __aexit__(self, *args: Any) -> None:
                return None

        seen_headers: list[Any] = []

        class _MockRouterSession:
            def post(self, url: str, json: dict[str, Any] | None = None, ssl: Any = None) -> _FakeResponse:
                return _FakeResponse({})

            def get(self, url: str, ssl: Any = None, headers: Any = None) -> _ChunkResp:
                seen_headers.append(headers)
                if url == "https://192.168.110.1/cgi-bin/luci/":
                    return _ChunkResp(html_redir, "https://192.168.110.1/cgi-bin/luci/")
                if url.startswith("https://192.168.110.1/cgi-bin/luci/admin/alone"):
                    return _ChunkResp(
                        html_alone,
                        "https://192.168.110.1/cgi-bin/luci/admin/alone?auth=secret_sid",
                    )
                if url == "https://192.168.110.1/static/js/app.abc.js":
                    return _ChunkResp(app_js, url)
                if url == "https://192.168.110.1/static/js/overview.deadbeef.js":
                    return _ChunkResp(overview_chunk, url)
                return _ChunkResp("", url, status=404)

        client = ReyeeEGClient("https://192.168.110.1", "pw", _MockRouterSession())
        client.sid = "secret_sid"
        clues = await client.scan_eweb_frontend_api_clues()

        self.assertTrue(any(h and "auth=secret_sid" in h.get("Cookie", "") for h in seen_headers))
        self.assertFalse(any("secret_sid" in ep["url"] for ep in clues["entry_pages"]))
        self.assertIn("/static/js/app.abc.js", clues["scanned_files"])
        self.assertIn("/static/js/overview.deadbeef.js", clues["scanned_files"])
        self.assertIn(["perf", "getCpuLoad"], clues["luci_calls"])
        self.assertIn(["status", "getCpuMem"], clues["luci_calls"])
        self.assertNotIn(["perf", "setCpuLimit"], clues["luci_calls"])
        self.assertNotIn(["diagnose", "nslookup"], clues["luci_calls"])
        self.assertNotIn(["system", "reboot"], clues["luci_calls"])
        self.assertIn("eg_sys_perf", clues["cmd_modules"])
        self.assertIn("perf", clues["api_controllers"])
        self.assertFalse(any("0123456789abcdef" in s for s in clues["cpu_snippets"]))
        self.assertTrue(any("getDeviceInfo" in s or "cpuUsage" in s for s in clues["cpu_snippets"]))

    async def test_scan_eweb_frontend_api_clues_html_preview_fallback(self) -> None:
        html_only = '<html><script>var k=GibberishAES.enc(p,"0123456789abcdef0123456789abcdef");</script><body>Login</body></html>'

        class _OnlyHtmlResp:
            def __init__(self, body: str, url: str, status: int = 200) -> None:
                self.status = status
                self.url = url
                self._body = body

            async def __aenter__(self) -> _OnlyHtmlResp:
                return self

            async def __aexit__(self, *args: Any) -> None:
                return None

            async def text(self) -> str:
                return self._body

        class _OnlyHtmlSession:
            def post(self, url: str, json: dict[str, Any] | None = None, ssl: Any = None) -> _FakeResponse:
                return _FakeResponse({})

            def get(self, url: str, ssl: Any = None, headers: Any = None) -> _OnlyHtmlResp:
                if url.endswith("/cgi-bin/luci/"):
                    return _OnlyHtmlResp(html_only, url)
                return _OnlyHtmlResp("", url, status=404)

        client = ReyeeEGClient("https://192.168.110.1", "pw", _OnlyHtmlSession())
        clues = await client.scan_eweb_frontend_api_clues()
        self.assertEqual(clues["scanned_files"], [])
        self.assertIn("html_preview", clues)
        self.assertIn("GibberishAES.enc(***)", clues["html_preview"])
        self.assertNotIn("0123456789abcdef", clues["html_preview"])

    async def test_scan_eweb_follows_login_page_theme_index_and_post_login_route(self) -> None:
        login_html = (
            "<html><head>"
            '<script src="/luci-static/eweb-egw/static/aes.js"></script>'
            '<script src="/luci-static/eweb-egw/static/qrcode.min.js"></script>'
            "</head><body><script>"
            'location.href = "/cgi-bin/luci/eweb_main" + "?auth=" + sid;'
            "</script></body></html>"
        )
        theme_index_html = (
            "<!doctype html><html><head>"
            "<script src=/luci-static/eweb-egw/js/app.7788.js></script>"
            "</head><body></body></html>"
        )
        app_js = (
            'fetch("/cgi-bin/luci/api/monitor",{method:"getCpuUsage"});'
            'rpc("devSta.get","eg_cpu");'
            'const stats={method:"getDeviceInfo",cpuUsage:23};'
        )

        class _ThemeResp:
            def __init__(self, body: str, url: str, status: int = 200) -> None:
                self.status = status
                self.url = url
                self._body = body

            async def __aenter__(self) -> _ThemeResp:
                return self

            async def __aexit__(self, *args: Any) -> None:
                return None

            async def text(self) -> str:
                return self._body

        class _ThemeSession:
            def post(self, url: str, json: dict[str, Any] | None = None, ssl: Any = None) -> _FakeResponse:
                return _FakeResponse({})

            def get(self, url: str, ssl: Any = None, headers: Any = None) -> _ThemeResp:
                if url == "https://192.168.110.1/cgi-bin/luci/":
                    return _ThemeResp(login_html, url)
                if url == "https://192.168.110.1/luci-static/eweb-egw/index.html":
                    return _ThemeResp(theme_index_html, url)
                if url == "https://192.168.110.1/luci-static/eweb-egw/js/app.7788.js":
                    return _ThemeResp(app_js, url)
                return _ThemeResp("", url, status=404)

        client = ReyeeEGClient("https://192.168.110.1", "pw", _ThemeSession())
        client.sid = "super_secret_sid_999"
        clues = await client.scan_eweb_frontend_api_clues()

        self.assertIn("/luci-static/eweb-egw/js/app.7788.js", clues["scanned_files"])
        self.assertIn(["monitor", "getCpuUsage"], clues["luci_calls"])
        self.assertIn("eg_cpu", clues["cmd_modules"])
        self.assertIn("/cgi-bin/luci/eweb_main", clues["discovered_routes"])
        self.assertTrue(any("getDeviceInfo" in s for s in clues["cpu_snippets"]))
        self.assertFalse(any("super_secret_sid_999" in str(x) for x in clues["entry_pages"]))
        self.assertFalse(any("super_secret_sid_999" in str(x) for x in clues["discovered_routes"]))

    async def test_login_captures_cookies_and_scan_follows_stok_port_clues(self) -> None:
        import unittest.mock

        class _Headers:
            def getall(self, name: str, default: Any = None) -> list[str]:
                if name.lower() == "set-cookie":
                    return ["sysauth_https=cookie_val_88; path=/; HttpOnly"]
                return default or []

        class _AuthResp:
            def __init__(self, body: Any, status: int = 200, url: str = "") -> None:
                self._body = body
                self.status = status
                self.url = url
                self.headers = _Headers()

            async def __aenter__(self) -> _AuthResp:
                return self

            async def __aexit__(self, *args: Any) -> None:
                return None

            async def read(self) -> bytes:
                return b"{}"

            async def json(self, content_type: Any = None) -> Any:
                return self._body

            async def text(self) -> str:
                return str(self._body)

        login_html = (
            '<html><head><script src="/luci-static/eweb-egw/static/aes.js"></script></head>'
            '<body><script>location.href="/cgi-bin/luci/;stok=" + tok;</script></body></html>'
        )
        spa_html = (
            '<!doctype html><html><head>'
            '<script src="/luci-static/eweb-egw/js/port.1234.js"></script>'
            '</head><body></body></html>'
        )
        port_js = (
            'rpc("devConfig.get","eg_port_vlan");'
            'fetch("/cgi-bin/luci/api/port",{method:"getPortStatus"});'
            'const p={permitVlan:"1,20",interfaceAlias:"NAS"};'
            'function formatFlow(val){return (val*8/1000).toFixed(2)+" Mbps";}'
            'rpc("devSta.get","flow",{func:"interface_info"});'
        )
        seen_cookies: list[str] = []

        class _StokSession:
            def post(self, url: str, json: dict[str, Any] | None = None, ssl: Any = None) -> _AuthResp:
                if not (json or {}).get("params"):
                    return _AuthResp({})
                return _AuthResp({"data": {"sid": "sid_https_42", "stok": "stok_99", "sn": "SN1"}})

            def get(self, url: str, ssl: Any = None, headers: Any = None) -> _AuthResp:
                if headers and headers.get("Cookie"):
                    seen_cookies.append(headers["Cookie"])
                if url == "https://192.168.110.1/cgi-bin/luci/":
                    return _AuthResp(login_html, 200, url)
                if url == "https://192.168.110.1/cgi-bin/luci/;stok=stok_99/":
                    return _AuthResp(spa_html, 200, url)
                if url == "https://192.168.110.1/luci-static/eweb-egw/js/port.1234.js":
                    return _AuthResp(port_js, 200, url)
                return _AuthResp("", 404, url)

        client = ReyeeEGClient("https://192.168.110.1", "pw", _StokSession())
        with unittest.mock.patch(
            "custom_components.ruijie_reyee_eg.api.encrypt_eweb_password",
            side_effect=lambda p, newline=True: p,
        ):
            await client.login()

        self.assertEqual(client.stok, "stok_99")
        self.assertEqual(client._auth_cookies.get("sysauth_https"), "cookie_val_88")

        clues = await client.scan_eweb_frontend_api_clues()
        self.assertTrue(any("sysauth_https=cookie_val_88" in c for c in seen_cookies))
        self.assertTrue(any("auth=sid_https_42" in c for c in seen_cookies))
        self.assertIn("/luci-static/eweb-egw/js/port.1234.js", clues["scanned_files"])
        self.assertIn("eg_port_vlan", clues["cmd_modules"])
        self.assertIn(["port", "getPortStatus"], clues["luci_calls"])
        self.assertTrue(any("interfaceAlias" in s for s in clues["port_snippets"]))
        self.assertTrue(any("formatFlow" in s or "interface_info" in s for s in clues["flow_snippets"]))
        self.assertFalse(any("stok_99" in str(x) or "sid_https_42" in str(x) for x in clues["entry_pages"]))
        self.assertFalse(any("stok_99" in str(x) or "sid_https_42" in str(x) for x in clues["discovered_routes"]))


if __name__ == "__main__":
    unittest.main()
