"""Zero-dependency async SNMPv2c fallback client for Ruijie Reyee EG105G metrics."""
from __future__ import annotations

import asyncio
import logging
import random
from typing import Any

_LOGGER = logging.getLogger(__name__)

# Standard, HOST-RESOURCES, UCD-SNMP & Ruijie Enterprise MIB (.1.3.6.1.4.1.4881) OIDs
OID_SYS_UPTIME = "1.3.6.1.2.1.1.3.0"
OID_HR_SYS_UPTIME = "1.3.6.1.2.1.25.1.1.0"

OID_RUIJIE_CPU_5S = "1.3.6.1.4.1.4881.1.1.10.2.36.1.1.1.0"
OID_RUIJIE_CPU_5S_IDX1 = "1.3.6.1.4.1.4881.1.1.10.2.36.1.1.1.1"
OID_RUIJIE_CPU_1M = "1.3.6.1.4.1.4881.1.1.10.2.36.1.1.2.0"
OID_RUIJIE_CPU_1M_IDX1 = "1.3.6.1.4.1.4881.1.1.10.2.36.1.1.2.1"
OID_RUIJIE_CPU_5M = "1.3.6.1.4.1.4881.1.1.10.2.36.1.1.3.0"
OID_RUIJIE_CPU_SCALAR = "1.3.6.1.4.1.4881.1.1.10.2.36.1.1.0"
OID_HR_CPU_LOAD_1 = "1.3.6.1.2.1.25.3.3.1.2.1"
OID_HR_CPU_LOAD_196608 = "1.3.6.1.2.1.25.3.3.1.2.196608"
OID_UCD_CPU_IDLE = "1.3.6.1.4.1.2021.11.11.0"

OID_RUIJIE_MEM_USED_PCT = "1.3.6.1.4.1.4881.1.1.10.2.35.1.1.1.3.1"
OID_RUIJIE_MEM_USED_PCT_0 = "1.3.6.1.4.1.4881.1.1.10.2.35.1.1.1.3.0"
OID_RUIJIE_MEM_USED_PCT_2 = "1.3.6.1.4.1.4881.1.1.10.2.35.1.1.1.3.2"
OID_RUIJIE_MEM_POOL_SIZE_1 = "1.3.6.1.4.1.4881.1.1.10.2.35.1.1.1.6.1"
OID_RUIJIE_MEM_POOL_USED_1 = "1.3.6.1.4.1.4881.1.1.10.2.35.1.1.1.7.1"
OID_UCD_MEM_TOTAL = "1.3.6.1.4.1.2021.4.5.0"
OID_UCD_MEM_AVAIL = "1.3.6.1.4.1.2021.4.6.0"
OID_UCD_MEM_BUFFER = "1.3.6.1.4.1.2021.4.14.0"
OID_UCD_MEM_CACHED = "1.3.6.1.4.1.2021.4.15.0"
OID_HR_STORAGE_SIZE_1 = "1.3.6.1.2.1.25.2.3.1.5.1"
OID_HR_STORAGE_USED_1 = "1.3.6.1.2.1.25.2.3.1.6.1"

_ALL_METRIC_OIDS: list[str] = [
    OID_SYS_UPTIME,
    OID_HR_SYS_UPTIME,
    OID_RUIJIE_CPU_5S,
    OID_RUIJIE_CPU_5S_IDX1,
    OID_RUIJIE_CPU_1M,
    OID_RUIJIE_CPU_1M_IDX1,
    OID_RUIJIE_CPU_5M,
    OID_RUIJIE_CPU_SCALAR,
    OID_HR_CPU_LOAD_1,
    OID_HR_CPU_LOAD_196608,
    OID_UCD_CPU_IDLE,
    OID_RUIJIE_MEM_USED_PCT,
    OID_RUIJIE_MEM_USED_PCT_0,
    OID_RUIJIE_MEM_USED_PCT_2,
    OID_RUIJIE_MEM_POOL_SIZE_1,
    OID_RUIJIE_MEM_POOL_USED_1,
    OID_UCD_MEM_TOTAL,
    OID_UCD_MEM_AVAIL,
    OID_UCD_MEM_BUFFER,
    OID_UCD_MEM_CACHED,
    OID_HR_STORAGE_SIZE_1,
    OID_HR_STORAGE_USED_1,
]


def encode_ber_length(length: int) -> bytes:
    """Encode an ASN.1 BER length field."""
    if length < 0x80:
        return bytes([length])
    chunks: list[int] = []
    val = length
    while val > 0:
        chunks.append(val & 0xFF)
        val >>= 8
    chunks.reverse()
    return bytes([0x80 | len(chunks), *chunks])


def decode_ber_tlv(data: bytes, offset: int = 0) -> tuple[int, bytes, int]:
    """Decode one ASN.1 BER TLV starting at offset -> (tag, value_bytes, next_offset)."""
    if offset >= len(data):
        raise ValueError("Unexpected end of BER data")
    tag = data[offset]
    pos = offset + 1
    if pos >= len(data):
        raise ValueError("Truncated BER length")
    first_len = data[pos]
    pos += 1
    if first_len & 0x80:
        num_bytes = first_len & 0x7F
        if num_bytes == 0 or pos + num_bytes > len(data):
            raise ValueError("Invalid BER long length")
        length = int.from_bytes(data[pos : pos + num_bytes], "big")
        pos += num_bytes
    else:
        length = first_len
    if pos + length > len(data):
        raise ValueError("Truncated BER value")
    return tag, data[pos : pos + length], pos + length


def _tlv(tag: int, value: bytes) -> bytes:
    return bytes([tag]) + encode_ber_length(len(value)) + value


def _encode_int(val: int, tag: int = 0x02) -> bytes:
    if val == 0:
        return _tlv(tag, b"\x00")
    out: list[int] = []
    v = val
    if v > 0:
        while v > 0:
            out.append(v & 0xFF)
            v >>= 8
        out.reverse()
        if out[0] & 0x80:
            out.insert(0, 0x00)
    else:
        nbytes = max(1, (v.bit_length() + 8) // 8)
        raw = v.to_bytes(nbytes, "big", signed=True)
        return _tlv(tag, raw)
    return _tlv(tag, bytes(out))


def encode_oid(oid: str) -> bytes:
    """Encode dotted OID string into ASN.1 BER OID content bytes (without tag/len)."""
    parts = [int(p) for p in oid.strip().lstrip(".").split(".") if p != ""]
    if len(parts) < 2:
        raise ValueError(f"Invalid OID: {oid}")
    out = bytearray([parts[0] * 40 + parts[1]])
    for subid in parts[2:]:
        if subid < 0:
            raise ValueError(f"Negative OID arc: {oid}")
        if subid == 0:
            out.append(0)
            continue
        buf: list[int] = []
        v = subid
        while v > 0:
            buf.append(v & 0x7F)
            v >>= 7
        buf.reverse()
        for i in range(len(buf) - 1):
            buf[i] |= 0x80
        out.extend(buf)
    return bytes(out)


def decode_oid(raw: bytes) -> str:
    """Decode ASN.1 BER OID content bytes back into a dotted OID string."""
    if not raw:
        raise ValueError("Empty OID bytes")
    first = raw[0]
    arcs = [first // 40, first % 40]
    acc = 0
    for b in raw[1:]:
        acc = (acc << 7) | (b & 0x7F)
        if not (b & 0x80):
            arcs.append(acc)
            acc = 0
    return ".".join(str(a) for a in arcs)


def build_snmp_v2c_get(community: str, oids: list[str], request_id: int) -> bytes:
    """Build an SNMPv2c GetRequest-PDU packet."""
    varbinds = b"".join(
        _tlv(0x30, _tlv(0x06, encode_oid(oid)) + _tlv(0x05, b""))
        for oid in oids
    )
    pdu = _tlv(
        0xA0,
        _encode_int(request_id)
        + _encode_int(0)
        + _encode_int(0)
        + _tlv(0x30, varbinds),
    )
    return _tlv(
        0x30,
        _encode_int(1) + _tlv(0x04, community.encode("utf-8")) + pdu,
    )


def _parse_snmp_v2c_response_with_status(data: bytes) -> tuple[dict[str, int | str | None], int]:
    """Parse an SNMPv2c GetResponse-PDU packet into ({oid: value}, err_status)."""
    tag, msg, _ = decode_ber_tlv(data, 0)
    if tag != 0x30:
        raise ValueError("Not an SNMP SEQUENCE")
    _, _ver, pos = decode_ber_tlv(msg, 0)
    _, _comm, pos = decode_ber_tlv(msg, pos)
    pdu_tag, pdu, _ = decode_ber_tlv(msg, pos)
    if pdu_tag != 0xA2:
        raise ValueError(f"Unexpected PDU tag: {pdu_tag:#x}")

    _, _req_id, p = decode_ber_tlv(pdu, 0)
    _, err_status_raw, p = decode_ber_tlv(pdu, p)
    _, _err_idx, p = decode_ber_tlv(pdu, p)
    err_status = int.from_bytes(err_status_raw, "big", signed=True) if err_status_raw else 0
    if err_status != 0:
        return {}, err_status

    vbl_tag, vbl_bytes, _ = decode_ber_tlv(pdu, p)
    if vbl_tag != 0x30:
        return {}, 0

    out: dict[str, int | str | None] = {}
    cur = 0
    while cur < len(vbl_bytes):
        vb_tag, vb, cur = decode_ber_tlv(vbl_bytes, cur)
        if vb_tag != 0x30:
            continue
        oid_tag, oid_raw, vpos = decode_ber_tlv(vb, 0)
        if oid_tag != 0x06:
            continue
        oid = decode_oid(oid_raw)
        val_tag, val_raw, _ = decode_ber_tlv(vb, vpos)
        if val_tag in (0x80, 0x81, 0x82, 0x05):
            out[oid] = None
        elif val_tag == 0x02:
            out[oid] = int.from_bytes(val_raw, "big", signed=True) if val_raw else 0
        elif val_tag in (0x41, 0x42, 0x43, 0x46):
            out[oid] = int.from_bytes(val_raw, "big", signed=False) if val_raw else 0
        elif val_tag == 0x04:
            out[oid] = val_raw.decode("utf-8", errors="replace")
        else:
            out[oid] = None
    return out, 0


def parse_snmp_v2c_response(data: bytes) -> dict[str, int | str | None]:
    """Parse an SNMPv2c GetResponse-PDU packet into {oid: value}."""
    vals, _ = _parse_snmp_v2c_response_with_status(data)
    return vals


class _SnmpUdpProtocol(asyncio.DatagramProtocol):
    def __init__(self, future: asyncio.Future[bytes]) -> None:
        self._future = future

    def datagram_received(self, data: bytes, addr: Any) -> None:
        if not self._future.done():
            self._future.set_result(data)

    def error_received(self, exc: Exception) -> None:
        if not self._future.done():
            self._future.set_exception(exc)


async def _async_snmp_get_with_status(
    host: str,
    community: str,
    oids: list[str],
    port: int = 161,
    timeout: float = 3.0,
) -> tuple[dict[str, int | str | None], int]:
    """Send one async UDP SNMPv2c GET request and return ({oid: value}, err_status)."""
    if not oids:
        return {}, 0
    clean_host = host.strip()
    for prefix in ("https://", "http://"):
        if clean_host.startswith(prefix):
            clean_host = clean_host[len(prefix) :]
    clean_host = clean_host.split("/")[0].split(":")[0]

    loop = asyncio.get_running_loop()
    future: asyncio.Future[bytes] = loop.create_future()
    req_id = random.randint(1, 0x7FFFFFFF)
    packet = build_snmp_v2c_get(community, oids, req_id)

    transport, _ = await loop.create_datagram_endpoint(
        lambda: _SnmpUdpProtocol(future),
        remote_addr=(clean_host, int(port)),
    )
    try:
        transport.sendto(packet)
        async with asyncio.timeout(timeout):
            raw = await future
        return _parse_snmp_v2c_response_with_status(raw)
    finally:
        transport.close()


async def async_snmp_get(
    host: str,
    community: str,
    oids: list[str],
    port: int = 161,
    timeout: float = 3.0,
) -> dict[str, int | str | None]:
    """Send one async UDP SNMPv2c GET request and return decoded OID map."""
    vals, _ = await _async_snmp_get_with_status(
        host, community, oids, port=port, timeout=timeout
    )
    return vals


async def _async_snmp_get_resilient(
    host: str,
    community: str,
    oids: list[str],
    port: int = 161,
    timeout: float = 2.5,
) -> dict[str, int | str | None]:
    """Try bulk SNMP GET; only fall back to parallel single-OID GETs when err_status != 0."""
    try:
        vals, err_status = await _async_snmp_get_with_status(
            host, community, oids, port=port, timeout=timeout
        )
    except Exception as err:  # noqa: BLE001
        _LOGGER.debug("SNMPv2c fallback unavailable on %s:%s (%s)", host, port, err)
        return {}

    if err_status == 0:
        return vals

    # Agent responded cleanly over UDP but rejected the multi-OID packet (e.g. noSuchName).
    per_oid_timeout = min(1.5, timeout)

    async def _fetch_single(oid: str) -> dict[str, int | str | None]:
        try:
            single_vals, status = await _async_snmp_get_with_status(
                host, community, [oid], port=port, timeout=per_oid_timeout
            )
            return single_vals if status == 0 else {}
        except Exception:  # noqa: BLE001
            return {}

    results = await asyncio.gather(*(_fetch_single(oid) for oid in oids))
    merged: dict[str, int | str | None] = {}
    for item in results:
        merged.update(item)
    return merged


def _extract_metrics_from_snmp_values(vals: dict[str, int | str | None]) -> dict[str, Any]:
    """Map raw SNMP OID values into {uptime_seconds, cpu_usage, memory_usage}."""
    out: dict[str, Any] = {}
    for uptime_oid in (OID_SYS_UPTIME, OID_HR_SYS_UPTIME):
        uptime_ticks = vals.get(uptime_oid)
        if isinstance(uptime_ticks, int) and uptime_ticks >= 0:
            out["uptime_seconds"] = uptime_ticks // 100
            break

    for oid in (
        OID_RUIJIE_CPU_5S,
        OID_RUIJIE_CPU_5S_IDX1,
        OID_RUIJIE_CPU_1M,
        OID_RUIJIE_CPU_1M_IDX1,
        OID_RUIJIE_CPU_5M,
        OID_RUIJIE_CPU_SCALAR,
        OID_HR_CPU_LOAD_1,
        OID_HR_CPU_LOAD_196608,
    ):
        cpu_v = vals.get(oid)
        if isinstance(cpu_v, (int, float)) and 0 <= cpu_v <= 100:
            out["cpu_usage"] = round(float(cpu_v), 1)
            break
    if "cpu_usage" not in out:
        idle = vals.get(OID_UCD_CPU_IDLE)
        if isinstance(idle, (int, float)) and 0 <= idle <= 100:
            out["cpu_usage"] = round(max(0.0, 100.0 - float(idle)), 1)

    for oid in (OID_RUIJIE_MEM_USED_PCT, OID_RUIJIE_MEM_USED_PCT_0, OID_RUIJIE_MEM_USED_PCT_2):
        mem_v = vals.get(oid)
        if isinstance(mem_v, (int, float)) and 0 <= mem_v <= 100:
            out["memory_usage"] = round(float(mem_v), 1)
            break
    if "memory_usage" not in out:
        pool_used = vals.get(OID_RUIJIE_MEM_POOL_USED_1)
        pool_size = vals.get(OID_RUIJIE_MEM_POOL_SIZE_1)
        if (
            isinstance(pool_used, (int, float))
            and isinstance(pool_size, (int, float))
            and pool_size > 0
        ):
            out["memory_usage"] = round(
                max(0.0, min(100.0, (float(pool_used) / float(pool_size)) * 100.0)), 1
            )
    if "memory_usage" not in out:
        tot = vals.get(OID_UCD_MEM_TOTAL)
        avail = vals.get(OID_UCD_MEM_AVAIL)
        if isinstance(tot, (int, float)) and isinstance(avail, (int, float)) and tot > 0:
            buf = vals.get(OID_UCD_MEM_BUFFER)
            cached = vals.get(OID_UCD_MEM_CACHED)
            reclaimable = (
                (max(0.0, float(buf)) if isinstance(buf, (int, float)) else 0.0)
                + (max(0.0, float(cached)) if isinstance(cached, (int, float)) else 0.0)
            )
            free_eff = float(avail) + reclaimable
            out["memory_usage"] = round(
                max(0.0, min(100.0, (1.0 - free_eff / float(tot)) * 100.0)), 1
            )
    if "memory_usage" not in out:
        hr_used = vals.get(OID_HR_STORAGE_USED_1)
        hr_size = vals.get(OID_HR_STORAGE_SIZE_1)
        if (
            isinstance(hr_used, (int, float))
            and isinstance(hr_size, (int, float))
            and hr_size > 0
        ):
            out["memory_usage"] = round(
                max(0.0, min(100.0, (float(hr_used) / float(hr_size)) * 100.0)), 1
            )

    return out


async def async_fetch_ruijie_snmp_metrics(
    host: str,
    community: str = "public",
    port: int = 161,
) -> dict[str, Any]:
    """Fetch CPU%, RAM%, and Uptime via SNMPv2c, never raising on network failure."""
    vals = await _async_snmp_get_resilient(
        host, community, _ALL_METRIC_OIDS, port=port, timeout=2.5
    )
    if not vals:
        return {}
    return _extract_metrics_from_snmp_values(vals)


async def async_probe_ruijie_snmp(
    host: str,
    community: str = "public",
    port: int = 161,
) -> dict[str, Any]:
    """Probe supported SNMPv2c metric OIDs and return parsed metrics + responding OIDs."""
    vals = await _async_snmp_get_resilient(
        host, community, _ALL_METRIC_OIDS, port=port, timeout=2.5
    )
    responded = {k: v for k, v in vals.items() if v is not None}
    return {
        "metrics": _extract_metrics_from_snmp_values(vals) if vals else {},
        "responded_oids": responded,
    }
