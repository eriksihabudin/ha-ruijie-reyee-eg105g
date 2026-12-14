#!/usr/bin/env python3
"""Standalone CLI tester for Ruijie Reyee EG105G-V3 local eWeb API.

Requires `aiohttp` and `cryptography` (or uses `/usr/bin/openssl` fallback when
running locally outside Home Assistant).
"""
from __future__ import annotations

import argparse
import asyncio
import json
import subprocess
import sys
import time
from pathlib import Path
from typing import Any

# Allow importing api.py directly without loading homeassistant packages
ROOT = Path(__file__).resolve().parents[1]
API_PATH = ROOT / "custom_components" / "ruijie_reyee_eg" / "api.py"


def _openssl_encrypt(plain: str) -> str:
    proc = subprocess.run(
        ["openssl", "enc", "-aes-256-cbc", "-a", "-k", "RjYkhwzx$2018!", "-md", "md5"],
        input=f"{plain}\n".encode("utf-8"),
        capture_output=True,
        check=True,
    )
    return proc.stdout.decode("ascii").replace("\n", "")


async def _run_probe(host: str, username: str, password: str, insecure: bool) -> int:
    try:
        import aiohttp
    except ImportError:
        print("Error: install aiohttp (`pip install aiohttp`) to run live network tests.", file=sys.stderr)
        return 2

    connector = aiohttp.TCPConnector(ssl=False if insecure else None)
    async with aiohttp.ClientSession(connector=connector) as session:
        base_url = None
        candidates = [host.rstrip("/")] if host.startswith(("http://", "https://")) else [
            f"https://{host}",
            f"http://{host}",
        ]
        for cand in candidates:
            try:
                async with asyncio.timeout(5):
                    async with session.post(
                        f"{cand}/cgi-bin/luci/api/auth",
                        json={"id": 1, "method": "login", "params": {}},
                    ) as resp:
                        await resp.read()
                base_url = cand
                break
            except Exception:
                continue

        if not base_url:
            print(f"Cannot reach eWeb API at {host}", file=sys.stderr)
            return 1

        print(f"Resolved eWeb base URL: {base_url}")
        try:
            enc_pw = _openssl_encrypt(password)
        except Exception:
            enc_pw = password

        sid = None
        for params in (
            {
                "username": username,
                "password": enc_pw,
                "encry": True,
                "time": int(time.time()),
                "limit": False,
            },
            {"username": username, "password": password},
        ):
            async with session.post(
                f"{base_url}/cgi-bin/luci/api/auth",
                json={"id": 2, "method": "login", "params": params},
            ) as resp:
                body = await resp.json(content_type=None)
            data = body.get("data") if isinstance(body, dict) else {}
            if isinstance(data, dict) and data.get("sid"):
                sid = data["sid"]
                break

        if not sid:
            print("Login rejected by router.", file=sys.stderr)
            return 1

        print("Login succeeded!")
        probes: list[tuple[str, str, Any, bool]] = [
            ("devSta.get", "sysinfo", None, False),
            ("devSta.get", "overview", None, False),
            ("devSta.get", "networkConnect", None, False),
            ("devSta.get", "port_status", None, False),
            ("devSta.get", "ipinfo", None, True),
            ("devSta.get", "flow", {"func": "interface_info"}, True),
            ("devSta.get", "user_list", {"devType": "all", "dataType": "timely"}, True),
            ("devConfig.get", "mllb", None, False),
        ]
        req_id = 10
        for method, module, data, no_parse in probes:
            req_id += 1
            params: dict[str, Any] = {
                "module": module,
                "noParse": no_parse,
                "async": None,
                "remoteIp": False,
                "device": "pc",
            }
            if data is not None:
                params["data"] = data
            async with session.post(
                f"{base_url}/cgi-bin/luci/api/cmd?auth={sid}",
                json={"id": req_id, "method": method, "params": params},
            ) as resp:
                reply = await resp.json(content_type=None)
            print(f"\n=== {method} {module} ===")
            print(json.dumps(reply, indent=2, ensure_ascii=False)[:1200])
    return 0


def main() -> int:
    parser = argparse.ArgumentParser(description="Test Ruijie Reyee EG105G-V3 local eWeb API")
    parser.add_argument("--host", default="192.168.110.1", help="Router IP or URL")
    parser.add_argument("--username", default="admin", help="Router username")
    parser.add_argument("--password", required=True, help="Router password")
    parser.add_argument("--verify-ssl", action="store_true", help="Verify HTTPS certificate")
    args = parser.parse_args()
    return asyncio.run(_run_probe(args.host, args.username, args.password, not args.verify_ssl))


if __name__ == "__main__":
    raise SystemExit(main())
