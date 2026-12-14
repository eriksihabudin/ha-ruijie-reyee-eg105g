"""Unit tests for pure-Python async SNMPv2c fallback client."""
from __future__ import annotations

import asyncio
import unittest
from typing import Any

from custom_components.ruijie_reyee_eg.snmp_client import (
    OID_HR_SYS_UPTIME,
    OID_RUIJIE_CPU_5S,
    OID_RUIJIE_MEM_USED_PCT,
    OID_SYS_UPTIME,
    OID_UCD_CPU_IDLE,
    OID_UCD_MEM_AVAIL,
    OID_UCD_MEM_BUFFER,
    OID_UCD_MEM_CACHED,
    OID_UCD_MEM_TOTAL,
    async_fetch_ruijie_snmp_metrics,
    async_probe_ruijie_snmp,
    decode_ber_tlv,
    decode_oid,
    encode_ber_length,
    encode_oid,
)


def _tlv(tag: int, value: bytes) -> bytes:
    return bytes([tag]) + encode_ber_length(len(value)) + value


def _enc_int(val: int, tag: int = 0x02) -> bytes:
    out: list[int] = []
    v = val
    if v == 0:
        return _tlv(tag, b"\x00")
    while v > 0:
        out.append(v & 0xFF)
        v >>= 8
    out.reverse()
    if tag == 0x02 and (out[0] & 0x80):
        out.insert(0, 0x00)
    return _tlv(tag, bytes(out))


class _FakeSnmpAgent(asyncio.DatagramProtocol):
    def __init__(self, values: dict[str, tuple[int, int]], strict: bool = False) -> None:
        self.values = values
        self.strict = strict
        self.transport: asyncio.DatagramTransport | None = None

    def connection_made(self, transport: asyncio.BaseTransport) -> None:
        self.transport = transport  # type: ignore[assignment]

    def datagram_received(self, data: bytes, addr: Any) -> None:
        _, msg, _ = decode_ber_tlv(data, 0)
        _, _ver, pos = decode_ber_tlv(msg, 0)
        _, comm, pos = decode_ber_tlv(msg, pos)
        _, pdu, _ = decode_ber_tlv(msg, pos)
        _, req_id, p = decode_ber_tlv(pdu, 0)
        _, _err, p = decode_ber_tlv(pdu, p)
        _, _idx, p = decode_ber_tlv(pdu, p)
        _, vbl, _ = decode_ber_tlv(pdu, p)

        req_oids: list[tuple[bytes, str]] = []
        cur = 0
        while cur < len(vbl):
            _, vb, cur = decode_ber_tlv(vbl, cur)
            _, oid_raw, _ = decode_ber_tlv(vb, 0)
            req_oids.append((oid_raw, decode_oid(oid_raw)))

        if self.strict:
            for idx, (_raw, oid) in enumerate(req_oids, start=1):
                if oid not in self.values:
                    resp_pdu = _tlv(
                        0xA2,
                        _tlv(0x02, req_id) + _enc_int(2) + _enc_int(idx) + _tlv(0x30, vbl),
                    )
                    packet = _tlv(0x30, _enc_int(1) + _tlv(0x04, comm) + resp_pdu)
                    if self.transport:
                        self.transport.sendto(packet, addr)
                    return

        resp_vbs = bytearray()
        for oid_raw, oid in req_oids:
            if oid in self.values:
                vtag, val = self.values[oid]
                resp_vbs.extend(_tlv(0x30, _tlv(0x06, oid_raw) + _enc_int(val, vtag)))
            else:
                resp_vbs.extend(_tlv(0x30, _tlv(0x06, oid_raw) + _tlv(0x80, b"")))

        resp_pdu = _tlv(
            0xA2,
            _tlv(0x02, req_id) + _enc_int(0) + _enc_int(0) + _tlv(0x30, bytes(resp_vbs)),
        )
        packet = _tlv(0x30, _enc_int(1) + _tlv(0x04, comm) + resp_pdu)
        if self.transport:
            self.transport.sendto(packet, addr)


class TestSnmpClient(unittest.IsolatedAsyncioTestCase):
    def test_oid_roundtrip(self) -> None:
        for oid in (OID_SYS_UPTIME, OID_RUIJIE_CPU_5S, OID_RUIJIE_MEM_USED_PCT):
            self.assertEqual(decode_oid(encode_oid(oid)), oid)

    async def test_async_fetch_ruijie_snmp_metrics_loopback(self) -> None:
        loop = asyncio.get_running_loop()
        values = {
            OID_SYS_UPTIME: (0x43, 8640000),  # 86400 seconds = 1 day
            OID_RUIJIE_CPU_5S: (0x02, 27),
            OID_RUIJIE_MEM_USED_PCT: (0x02, 53),
        }
        transport, _ = await loop.create_datagram_endpoint(
            lambda: _FakeSnmpAgent(values),
            local_addr=("127.0.0.1", 0),
        )
        try:
            sock = transport.get_extra_info("socket")
            port = sock.getsockname()[1]
            metrics = await async_fetch_ruijie_snmp_metrics("127.0.0.1", "public", port=port)
            self.assertEqual(metrics["uptime_seconds"], 86400)
            self.assertEqual(metrics["cpu_usage"], 27.0)
            self.assertEqual(metrics["memory_usage"], 53.0)
        finally:
            transport.close()

    async def test_strict_agent_bulk_error_falls_back_to_per_oid(self) -> None:
        loop = asyncio.get_running_loop()
        values = {
            OID_HR_SYS_UPTIME: (0x43, 360000),  # 3600 seconds
            OID_UCD_CPU_IDLE: (0x02, 78),       # 22% CPU used
            OID_UCD_MEM_TOTAL: (0x02, 1000),
            OID_UCD_MEM_AVAIL: (0x02, 400),
            OID_UCD_MEM_BUFFER: (0x02, 50),
            OID_UCD_MEM_CACHED: (0x02, 150),    # (400+50+150)/1000 = 60% free -> 40% used
        }
        transport, _ = await loop.create_datagram_endpoint(
            lambda: _FakeSnmpAgent(values, strict=True),
            local_addr=("127.0.0.1", 0),
        )
        try:
            sock = transport.get_extra_info("socket")
            port = sock.getsockname()[1]
            metrics = await async_fetch_ruijie_snmp_metrics("127.0.0.1", "public", port=port)
            self.assertEqual(metrics["uptime_seconds"], 3600)
            self.assertEqual(metrics["cpu_usage"], 22.0)
            self.assertEqual(metrics["memory_usage"], 40.0)

            probe = await async_probe_ruijie_snmp("127.0.0.1", "public", port=port)
            self.assertEqual(probe["metrics"]["cpu_usage"], 22.0)
            self.assertIn(OID_HR_SYS_UPTIME, probe["responded_oids"])
        finally:
            transport.close()


if __name__ == "__main__":
    unittest.main()
