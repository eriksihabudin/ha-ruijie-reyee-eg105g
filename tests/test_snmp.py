"""Unit tests for pure-Python async SNMPv2c fallback client."""
from __future__ import annotations

import asyncio
import unittest
from typing import Any

from custom_components.ruijie_reyee_eg.snmp_client import (
    OID_HR_SYS_UPTIME,
    OID_IF_DESCR,
    OID_IF_HC_IN_OCTETS,
    OID_IF_HC_OUT_OCTETS,
    OID_IF_HIGH_SPEED,
    OID_IF_IN_OCTETS,
    OID_IF_NAME,
    OID_IF_OPER_STATUS,
    OID_IF_OUT_OCTETS,
    OID_IF_SPEED,
    OID_RUIJIE_CPU_5S,
    OID_RUIJIE_CPU_TBL_1M_2,
    OID_RUIJIE_MEM_USED_PCT,
    OID_SYS_UPTIME,
    OID_UCD_CPU_IDLE,
    OID_UCD_CPU_RAW_IDLE,
    OID_UCD_CPU_RAW_USER,
    OID_UCD_MEM_AVAIL,
    OID_UCD_MEM_BUFFER,
    OID_UCD_MEM_CACHED,
    OID_UCD_MEM_TOTAL,
    _SNMP_RAW_CPU_CACHE,
    async_fetch_ruijie_snmp_metrics,
    async_probe_ruijie_snmp,
    async_probe_snmp_interfaces,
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


def _enc_val(vtag: int, val: Any) -> bytes:
    if vtag == 0x04:
        raw = val.encode("utf-8") if isinstance(val, str) else bytes(val)
        return _tlv(0x04, raw)
    return _enc_int(int(val), vtag)


def _oid_key(oid: str) -> tuple[int, ...]:
    return tuple(int(p) for p in oid.split("."))


class _FakeSnmpAgent(asyncio.DatagramProtocol):
    def __init__(
        self,
        values: dict[str, tuple[int, Any]],
        strict: bool = False,
        required_version: int | None = None,
        dynamic_raw: list[tuple[int, int]] | None = None,
        dynamic_counters: dict[str, list[tuple[int, int]]] | None = None,
    ) -> None:
        self.values = values
        self.strict = strict
        self.required_version = required_version
        self.dynamic_raw = list(dynamic_raw) if dynamic_raw else []
        self.dynamic_counters = dict(dynamic_counters) if dynamic_counters else {}
        self._raw_reads = 0
        self._ctr_reads: dict[str, int] = {}
        self.transport: asyncio.DatagramTransport | None = None

    def connection_made(self, transport: asyncio.BaseTransport) -> None:
        self.transport = transport  # type: ignore[assignment]

    def datagram_received(self, data: bytes, addr: Any) -> None:
        _, msg, _ = decode_ber_tlv(data, 0)
        _, ver_raw, pos = decode_ber_tlv(msg, 0)
        req_ver = int.from_bytes(ver_raw, "big", signed=True) if ver_raw else 0
        if self.required_version is not None and req_ver != self.required_version:
            return
        _, comm, pos = decode_ber_tlv(msg, pos)
        pdu_tag, pdu, _ = decode_ber_tlv(msg, pos)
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

        # Advance raw tick counters on GET queries containing raw CPU OIDs
        cur_values = dict(self.values)
        if pdu_tag == 0xA0 and self.dynamic_raw and any(oid == OID_UCD_CPU_RAW_USER for _, oid in req_oids):
            idx = min(self._raw_reads, len(self.dynamic_raw) - 1)
            user_v, idle_v = self.dynamic_raw[idx]
            cur_values[OID_UCD_CPU_RAW_USER] = (0x41, user_v)
            cur_values[OID_UCD_CPU_RAW_IDLE] = (0x41, idle_v)
            self._raw_reads += 1
        if pdu_tag == 0xA0 and self.dynamic_counters:
            for _raw, oid in req_oids:
                if oid in self.dynamic_counters:
                    seq = self.dynamic_counters[oid]
                    cidx = min(self._ctr_reads.get(oid, 0), len(seq) - 1)
                    cur_values[oid] = seq[cidx]
                    self._ctr_reads[oid] = self._ctr_reads.get(oid, 0) + 1

        if pdu_tag == 0xA1:  # GetNextRequest
            sorted_oids = sorted(cur_values.keys(), key=_oid_key)
            resp_vbs = bytearray()
            for _oid_raw, oid in req_oids:
                target_k = _oid_key(oid)
                nxt = next((cand for cand in sorted_oids if _oid_key(cand) > target_k), None)
                if nxt is not None:
                    vtag, val = cur_values[nxt]
                    resp_vbs.extend(_tlv(0x30, _tlv(0x06, encode_oid(nxt)) + _enc_val(vtag, val)))
                elif req_ver == 0:
                    resp_pdu = _tlv(
                        0xA2,
                        _tlv(0x02, req_id) + _enc_int(2) + _enc_int(1) + _tlv(0x30, vbl),
                    )
                    packet = _tlv(0x30, _enc_int(req_ver) + _tlv(0x04, comm) + resp_pdu)
                    if self.transport:
                        self.transport.sendto(packet, addr)
                    return
                else:
                    resp_vbs.extend(_tlv(0x30, _tlv(0x06, encode_oid(oid)) + _tlv(0x82, b"")))
            resp_pdu = _tlv(
                0xA2,
                _tlv(0x02, req_id) + _enc_int(0) + _enc_int(0) + _tlv(0x30, bytes(resp_vbs)),
            )
            packet = _tlv(0x30, _enc_int(req_ver) + _tlv(0x04, comm) + resp_pdu)
            if self.transport:
                self.transport.sendto(packet, addr)
            return

        if self.strict:
            for idx, (_raw, oid) in enumerate(req_oids, start=1):
                if oid not in cur_values:
                    resp_pdu = _tlv(
                        0xA2,
                        _tlv(0x02, req_id) + _enc_int(2) + _enc_int(idx) + _tlv(0x30, vbl),
                    )
                    packet = _tlv(0x30, _enc_int(req_ver) + _tlv(0x04, comm) + resp_pdu)
                    if self.transport:
                        self.transport.sendto(packet, addr)
                    return

        resp_vbs = bytearray()
        for oid_raw, oid in req_oids:
            if oid in cur_values:
                vtag, val = cur_values[oid]
                resp_vbs.extend(_tlv(0x30, _tlv(0x06, oid_raw) + _enc_val(vtag, val)))
            else:
                resp_vbs.extend(_tlv(0x30, _tlv(0x06, oid_raw) + _tlv(0x80, b"")))

        resp_pdu = _tlv(
            0xA2,
            _tlv(0x02, req_id) + _enc_int(0) + _enc_int(0) + _tlv(0x30, bytes(resp_vbs)),
        )
        packet = _tlv(0x30, _enc_int(req_ver) + _tlv(0x04, comm) + resp_pdu)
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
            self.assertTrue(probe["reachable"])
            self.assertEqual(probe["snmp_version"], "v2c")
            self.assertEqual(probe["metrics"]["cpu_usage"], 22.0)
            self.assertIn(OID_HR_SYS_UPTIME, probe["responded_oids"])
        finally:
            transport.close()

    async def test_subtree_walk_hr_processor_load_averages_cores(self) -> None:
        loop = asyncio.get_running_loop()
        values = {
            OID_SYS_UPTIME: (0x43, 12000),
            "1.3.6.1.2.1.25.3.3.1.2.768": (0x02, 18),
            "1.3.6.1.2.1.25.3.3.1.2.769": (0x02, 24),
        }
        transport, _ = await loop.create_datagram_endpoint(
            lambda: _FakeSnmpAgent(values),
            local_addr=("127.0.0.1", 0),
        )
        try:
            port = transport.get_extra_info("socket").getsockname()[1]
            probe = await async_probe_ruijie_snmp("127.0.0.1", "public", port=port)
            self.assertTrue(probe["reachable"])
            self.assertEqual(probe["metrics"]["cpu_usage"], 21.0)
            self.assertIn("1.3.6.1.2.1.25.3.3.1.2.768", probe["walked_cpu_oids"])
            self.assertIn("1.3.6.1.2.1.25.3.3.1.2.769", probe["walked_cpu_oids"])
        finally:
            transport.close()

    async def test_ruijie_table_cpu_and_walk_skips_index_column(self) -> None:
        loop = asyncio.get_running_loop()
        values = {
            OID_SYS_UPTIME: (0x43, 5000),
            "1.3.6.1.4.1.4881.1.1.10.2.36.1.1.1.1.1.1": (0x02, 1),  # slot index, must not be CPU%
            OID_RUIJIE_CPU_TBL_1M_2: (0x02, 33),
        }
        transport, _ = await loop.create_datagram_endpoint(
            lambda: _FakeSnmpAgent(values),
            local_addr=("127.0.0.1", 0),
        )
        try:
            port = transport.get_extra_info("socket").getsockname()[1]
            metrics = await async_fetch_ruijie_snmp_metrics("127.0.0.1", "public", port=port)
            self.assertEqual(metrics["cpu_usage"], 33.0)
        finally:
            transport.close()

    async def test_ucd_raw_cpu_tick_delta_and_snmpv1_fallback(self) -> None:
        loop = asyncio.get_running_loop()
        _SNMP_RAW_CPU_CACHE.clear()
        values = {
            OID_SYS_UPTIME: (0x43, 9000),
            OID_UCD_CPU_RAW_USER: (0x41, 1000),
            OID_UCD_CPU_RAW_IDLE: (0x41, 9000),
        }
        # First sample (1000, 9000), 0.5s bootstrap sample (1025, 9075) -> d_user=25, d_idle=75 => 25.0%
        transport, _ = await loop.create_datagram_endpoint(
            lambda: _FakeSnmpAgent(values, required_version=0, dynamic_raw=[(1000, 9000), (1025, 9075)]),
            local_addr=("127.0.0.1", 0),
        )
        try:
            port = transport.get_extra_info("socket").getsockname()[1]
            probe = await async_probe_ruijie_snmp("127.0.0.1", "public", port=port)
            self.assertTrue(probe["reachable"])
            self.assertEqual(probe["snmp_version"], "v1")
            self.assertEqual(probe["metrics"]["cpu_usage"], 25.0)
            self.assertEqual(probe["cpu_source_hint"], "ucd_raw_delta")
        finally:
            _SNMP_RAW_CPU_CACHE.clear()
            transport.close()

    async def test_snmp_if_mib_counter64_and_counter32_wrap(self) -> None:
        loop = asyncio.get_running_loop()

        # 1. 64-bit IF-MIB counters over SNMPv2c, skipping loopback interface
        values64: dict[str, tuple[int, Any]] = {
            OID_SYS_UPTIME: (0x43, 5000),
            f"{OID_IF_DESCR}.1": (0x04, "lo"),
            f"{OID_IF_DESCR}.2": (0x04, "br-wan"),
            f"{OID_IF_NAME}.1": (0x04, "lo"),
            f"{OID_IF_NAME}.2": (0x04, "br-wan"),
            f"{OID_IF_OPER_STATUS}.1": (0x02, 1),
            f"{OID_IF_OPER_STATUS}.2": (0x02, 1),
            f"{OID_IF_SPEED}.1": (0x42, 10_000_000),
            f"{OID_IF_SPEED}.2": (0x42, 1_000_000_000),
            f"{OID_IF_HIGH_SPEED}.1": (0x42, 10),
            f"{OID_IF_HIGH_SPEED}.2": (0x42, 1000),
        }
        dyn64 = {
            f"{OID_IF_HC_IN_OCTETS}.2": [(0x46, 1_000_000), (0x46, 1_625_000)],
            f"{OID_IF_HC_OUT_OCTETS}.2": [(0x46, 500_000), (0x46, 625_000)],
        }
        transport, _ = await loop.create_datagram_endpoint(
            lambda: _FakeSnmpAgent(values64, dynamic_counters=dyn64),
            local_addr=("127.0.0.1", 0),
        )
        try:
            port = transport.get_extra_info("socket").getsockname()[1]
            res = await async_probe_snmp_interfaces(
                "127.0.0.1", "public", port=port, sample_interval=0.05
            )
            self.assertTrue(res["reachable"])
            self.assertEqual(res["snmp_version"], "v2c")
            self.assertEqual(res["counter_bits"], 64)
            self.assertEqual(len(res["interfaces"]), 1)
            iface = res["interfaces"][0]
            self.assertEqual(iface["name"], "br-wan")
            self.assertEqual(iface["speed_mbps"], 1000.0)
            self.assertEqual(iface["in_delta_bytes"], 625_000)
            self.assertEqual(iface["out_delta_bytes"], 125_000)
            exp_in_bps = round((625_000 * 8.0) / res["dt_seconds"])
            self.assertLessEqual(abs(iface["in_bps"] - exp_in_bps), max(500, round(exp_in_bps * 0.02)))
            self.assertLessEqual(abs(iface["in_mbps"] - (iface["in_bps"] / 1_000_000)), 0.002)
        finally:
            transport.close()

        # 2. 32-bit wrap-around + SNMPv1 fallback (0xFFFFFF00 -> 0x00000100 = 512 bytes)
        values32: dict[str, tuple[int, Any]] = {
            OID_SYS_UPTIME: (0x43, 8000),
            f"{OID_IF_DESCR}.3": (0x04, "wan"),
            f"{OID_IF_OPER_STATUS}.3": (0x02, 1),
            f"{OID_IF_SPEED}.3": (0x42, 100_000_000),
        }
        dyn32 = {
            f"{OID_IF_IN_OCTETS}.3": [(0x41, 0xFFFFFF00), (0x41, 0x00000100)],
            f"{OID_IF_OUT_OCTETS}.3": [(0x41, 10_000), (0x41, 10_256)],
        }
        transport32, _ = await loop.create_datagram_endpoint(
            lambda: _FakeSnmpAgent(values32, required_version=0, dynamic_counters=dyn32),
            local_addr=("127.0.0.1", 0),
        )
        try:
            port32 = transport32.get_extra_info("socket").getsockname()[1]
            res32 = await async_probe_snmp_interfaces(
                "127.0.0.1", "public", port=port32, sample_interval=0.05
            )
            self.assertTrue(res32["reachable"])
            self.assertEqual(res32["snmp_version"], "v1")
            self.assertEqual(res32["counter_bits"], 32)
            self.assertEqual(len(res32["interfaces"]), 1)
            iface32 = res32["interfaces"][0]
            self.assertEqual(iface32["name"], "wan")
            self.assertEqual(iface32["in_delta_bytes"], 512)
            self.assertEqual(iface32["out_delta_bytes"], 256)
        finally:
            transport32.close()


if __name__ == "__main__":
    unittest.main()
