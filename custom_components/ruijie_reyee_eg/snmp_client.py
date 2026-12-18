"""Zero-dependency async SNMPv2c/v1 fallback client for Ruijie Reyee EG105G metrics."""
from __future__ import annotations

import asyncio
import logging
import random
import time
from typing import Any

_LOGGER = logging.getLogger(__name__)

# Standard, HOST-RESOURCES, UCD-SNMP & Ruijie Enterprise MIB (.1.3.6.1.4.1.4881) OIDs
OID_SYS_UPTIME = "1.3.6.1.2.1.1.3.0"
OID_HR_SYS_UPTIME = "1.3.6.1.2.1.25.1.1.0"

OID_RUIJIE_CPU_BASE = "1.3.6.1.4.1.4881.1.1.10.2.36"
OID_RUIJIE_CPU_5S = "1.3.6.1.4.1.4881.1.1.10.2.36.1.1.1.0"
OID_RUIJIE_CPU_5S_IDX1 = "1.3.6.1.4.1.4881.1.1.10.2.36.1.1.1.1"
OID_RUIJIE_CPU_1M = "1.3.6.1.4.1.4881.1.1.10.2.36.1.1.2.0"
OID_RUIJIE_CPU_1M_IDX1 = "1.3.6.1.4.1.4881.1.1.10.2.36.1.1.2.1"
OID_RUIJIE_CPU_5M = "1.3.6.1.4.1.4881.1.1.10.2.36.1.1.3.0"
OID_RUIJIE_CPU_SCALAR = "1.3.6.1.4.1.4881.1.1.10.2.36.1.1.0"
OID_RUIJIE_CPU_TBL_5S_2 = "1.3.6.1.4.1.4881.1.1.10.2.36.1.1.1.1.2.1"
OID_RUIJIE_CPU_TBL_1M_2 = "1.3.6.1.4.1.4881.1.1.10.2.36.1.1.2.1.2.1"
OID_RUIJIE_CPU_TBL_5S_3 = "1.3.6.1.4.1.4881.1.1.10.2.36.1.1.1.1.3.1"
OID_RUIJIE_CPU_TBL_1M_3 = "1.3.6.1.4.1.4881.1.1.10.2.36.1.1.2.1.3.1"

OID_HR_CPU_LOAD_BASE = "1.3.6.1.2.1.25.3.3.1.2"
OID_HR_CPU_LOAD_1 = "1.3.6.1.2.1.25.3.3.1.2.1"
OID_HR_CPU_LOAD_196608 = "1.3.6.1.2.1.25.3.3.1.2.196608"

OID_UCD_CPU_BASE = "1.3.6.1.4.1.2021.11"
OID_UCD_CPU_USER = "1.3.6.1.4.1.2021.11.9.0"
OID_UCD_CPU_SYSTEM = "1.3.6.1.4.1.2021.11.10.0"
OID_UCD_CPU_IDLE = "1.3.6.1.4.1.2021.11.11.0"
OID_UCD_CPU_RAW_USER = "1.3.6.1.4.1.2021.11.50.0"
OID_UCD_CPU_RAW_NICE = "1.3.6.1.4.1.2021.11.51.0"
OID_UCD_CPU_RAW_SYSTEM = "1.3.6.1.4.1.2021.11.52.0"
OID_UCD_CPU_RAW_IDLE = "1.3.6.1.4.1.2021.11.53.0"
OID_UCD_CPU_RAW_WAIT = "1.3.6.1.4.1.2021.11.54.0"
OID_UCD_CPU_RAW_KERNEL = "1.3.6.1.4.1.2021.11.55.0"
OID_UCD_CPU_RAW_INTERRUPT = "1.3.6.1.4.1.2021.11.56.0"
OID_UCD_CPU_RAW_SOFTIRQ = "1.3.6.1.4.1.2021.11.61.0"
OID_UCD_LOAD_1M_INT = "1.3.6.1.4.1.2021.10.1.5.1"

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

# Standard RFC-1213 / RFC-2863 IF-MIB OIDs for hardware interface counter calibration
OID_IF_DESCR = "1.3.6.1.2.1.2.2.1.2"
OID_IF_SPEED = "1.3.6.1.2.1.2.2.1.5"
OID_IF_OPER_STATUS = "1.3.6.1.2.1.2.2.1.8"
OID_IF_IN_OCTETS = "1.3.6.1.2.1.2.2.1.10"
OID_IF_OUT_OCTETS = "1.3.6.1.2.1.2.2.1.16"
OID_IF_NAME = "1.3.6.1.2.1.31.1.1.1.1"
OID_IF_HC_IN_OCTETS = "1.3.6.1.2.1.31.1.1.1.6"
OID_IF_HC_OUT_OCTETS = "1.3.6.1.2.1.31.1.1.1.10"
OID_IF_HIGH_SPEED = "1.3.6.1.2.1.31.1.1.1.15"

_UPTIME_OIDS: list[str] = [OID_SYS_UPTIME, OID_HR_SYS_UPTIME]

_RAW_CPU_TICK_OIDS: tuple[str, ...] = (
    OID_UCD_CPU_RAW_USER,
    OID_UCD_CPU_RAW_NICE,
    OID_UCD_CPU_RAW_SYSTEM,
    OID_UCD_CPU_RAW_IDLE,
    OID_UCD_CPU_RAW_WAIT,
    OID_UCD_CPU_RAW_KERNEL,
    OID_UCD_CPU_RAW_INTERRUPT,
    OID_UCD_CPU_RAW_SOFTIRQ,
)

_ALL_METRIC_OIDS: list[str] = [
    OID_SYS_UPTIME,
    OID_HR_SYS_UPTIME,
    OID_RUIJIE_CPU_5S,
    OID_RUIJIE_CPU_5S_IDX1,
    OID_RUIJIE_CPU_1M,
    OID_RUIJIE_CPU_1M_IDX1,
    OID_RUIJIE_CPU_5M,
    OID_RUIJIE_CPU_SCALAR,
    OID_RUIJIE_CPU_TBL_5S_2,
    OID_RUIJIE_CPU_TBL_1M_2,
    OID_RUIJIE_CPU_TBL_5S_3,
    OID_RUIJIE_CPU_TBL_1M_3,
    OID_HR_CPU_LOAD_1,
    OID_HR_CPU_LOAD_196608,
    OID_UCD_CPU_USER,
    OID_UCD_CPU_SYSTEM,
    OID_UCD_CPU_IDLE,
    *_RAW_CPU_TICK_OIDS,
    OID_UCD_LOAD_1M_INT,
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

_BATCH_OIDS: list[str] = [oid for oid in _ALL_METRIC_OIDS if oid not in _UPTIME_OIDS]

_WALK_CPU_BASES: tuple[str, ...] = (
    OID_RUIJIE_CPU_BASE,
    OID_HR_CPU_LOAD_BASE,
    OID_UCD_CPU_BASE,
)

# Per-host raw tick state for delta CPU computation: {(host, port): (total_ticks, idle_ticks)}
_SNMP_RAW_CPU_CACHE: dict[tuple[str, int], tuple[int, int]] = {}


def _clean_snmp_host(host: str) -> str:
    clean = host.strip()
    for prefix in ("https://", "http://"):
        if clean.startswith(prefix):
            clean = clean[len(prefix) :]
    return clean.split("/")[0].split(":")[0]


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


def build_snmp_v2c_get(
    community: str, oids: list[str], request_id: int, version: int = 1
) -> bytes:
    """Build an SNMPv2c (version=1) or SNMPv1 (version=0) GetRequest-PDU packet."""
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
        _encode_int(version) + _tlv(0x04, community.encode("utf-8")) + pdu,
    )


def build_snmp_getnext(
    community: str, oid: str, request_id: int, version: int = 1
) -> bytes:
    """Build an SNMP GetNextRequest-PDU (0xA1) packet for subtree walking."""
    varbinds = _tlv(0x30, _tlv(0x06, encode_oid(oid)) + _tlv(0x05, b""))
    pdu = _tlv(
        0xA1,
        _encode_int(request_id)
        + _encode_int(0)
        + _encode_int(0)
        + _tlv(0x30, varbinds),
    )
    return _tlv(
        0x30,
        _encode_int(version) + _tlv(0x04, community.encode("utf-8")) + pdu,
    )


def _parse_snmp_v2c_response_with_status(data: bytes) -> tuple[dict[str, int | str | None], int]:
    """Parse an SNMP GetResponse-PDU packet into ({oid: value}, err_status)."""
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
    """Parse an SNMP GetResponse-PDU packet into {oid: value}."""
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


async def _send_snmp_packet(
    clean_host: str,
    port: int,
    packet: bytes,
    timeout: float,
) -> tuple[dict[str, int | str | None], int]:
    loop = asyncio.get_running_loop()
    future: asyncio.Future[bytes] = loop.create_future()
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


async def _async_snmp_get_with_status(
    host: str,
    community: str,
    oids: list[str],
    port: int = 161,
    timeout: float = 3.0,
    version: int = 1,
) -> tuple[dict[str, int | str | None], int]:
    """Send one async UDP SNMP GET request and return ({oid: value}, err_status)."""
    if not oids:
        return {}, 0
    clean_host = _clean_snmp_host(host)
    req_id = random.randint(1, 0x7FFFFFFF)
    packet = build_snmp_v2c_get(community, oids, req_id, version=version)
    return await _send_snmp_packet(clean_host, port, packet, timeout)


async def _async_snmp_getnext_with_status(
    host: str,
    community: str,
    oid: str,
    port: int = 161,
    timeout: float = 1.5,
    version: int = 1,
) -> tuple[dict[str, int | str | None], int]:
    """Send one async UDP SNMP GetNextRequest packet."""
    clean_host = _clean_snmp_host(host)
    req_id = random.randint(1, 0x7FFFFFFF)
    packet = build_snmp_getnext(community, oid, req_id, version=version)
    return await _send_snmp_packet(clean_host, port, packet, timeout)


async def async_snmp_get(
    host: str,
    community: str,
    oids: list[str],
    port: int = 161,
    timeout: float = 3.0,
    version: int = 1,
) -> dict[str, int | str | None]:
    """Send one async UDP SNMP GET request and return decoded OID map."""
    vals, _ = await _async_snmp_get_with_status(
        host, community, oids, port=port, timeout=timeout, version=version
    )
    return vals


async def async_snmp_walk(
    host: str,
    community: str,
    base_oid: str,
    port: int = 161,
    timeout: float = 1.5,
    max_rows: int = 20,
    version: int = 1,
) -> dict[str, int | str | None]:
    """Walk an SNMP subtree via GetNextRequest (0xA1), returning leaf OIDs under base_oid."""
    clean_base = base_oid.strip().lstrip(".")
    prefix = f"{clean_base}."
    cur_oid = clean_base
    collected: dict[str, int | str | None] = {}

    for _ in range(max_rows):
        try:
            vals, err_status = await _async_snmp_getnext_with_status(
                host, community, cur_oid, port=port, timeout=timeout, version=version
            )
        except Exception:  # noqa: BLE001
            break
        if err_status != 0 or not vals:
            break
        next_oid, next_val = next(iter(vals.items()))
        if not next_oid.startswith(prefix) or next_oid == cur_oid or next_val is None:
            break
        collected[next_oid] = next_val
        cur_oid = next_oid

    return collected


async def _query_oid_group_resilient(
    host: str,
    community: str,
    oids: list[str],
    port: int,
    timeout: float,
    version: int,
) -> tuple[dict[str, int | str | None], bool, str | None]:
    """Query one batch of OIDs; fall back to single-OID parallel GETs if rejected."""
    try:
        vals, err_status = await _async_snmp_get_with_status(
            host, community, oids, port=port, timeout=timeout, version=version
        )
        if err_status == 0:
            return vals, True, None
        last_err: str | None = f"SNMP err_status={err_status}"
    except Exception as err:  # noqa: BLE001
        last_err = f"{type(err).__name__}: {err}" if str(err) else type(err).__name__

    if len(oids) == 1:
        return {}, False, last_err

    per_oid_timeout = min(1.5, timeout)
    responded_any = False

    async def _fetch_single(oid: str) -> tuple[dict[str, int | str | None], bool, str | None]:
        try:
            single_vals, status = await _async_snmp_get_with_status(
                host, community, [oid], port=port, timeout=per_oid_timeout, version=version
            )
            if status == 0:
                return single_vals, True, None
            return {}, True, f"SNMP err_status={status}"
        except Exception as err:  # noqa: BLE001
            msg = f"{type(err).__name__}: {err}" if str(err) else type(err).__name__
            return {}, False, msg

    results = await asyncio.gather(*(_fetch_single(oid) for oid in oids))
    merged: dict[str, int | str | None] = {}
    for single_vals, ok, err in results:
        if ok:
            responded_any = True
        if single_vals:
            merged.update(single_vals)
        elif err and not responded_any:
            last_err = err
    return merged, responded_any, (None if responded_any else last_err)


def _extract_raw_cpu_ticks(vals: dict[str, int | str | None]) -> tuple[int, int] | None:
    """Return (total_ticks, idle_ticks) if UCD-SNMP raw CPU counters are present."""
    present: dict[str, int] = {}
    for oid in _RAW_CPU_TICK_OIDS:
        v = vals.get(oid)
        if isinstance(v, int) and not isinstance(v, bool) and v >= 0:
            present[oid] = v
    idle = present.get(OID_UCD_CPU_RAW_IDLE)
    if idle is None or len(present) < 2:
        return None
    total = sum(present.values())
    if total <= 0:
        return None
    return total, idle


def _compute_raw_cpu_delta(
    host: str, port: int, sample: tuple[int, int]
) -> float | None:
    """Compute CPU % from cached and new (total_ticks, idle_ticks) sample."""
    key = (_clean_snmp_host(host), int(port))
    prev = _SNMP_RAW_CPU_CACHE.get(key)
    _SNMP_RAW_CPU_CACHE[key] = sample
    if prev is None:
        return None
    prev_total, prev_idle = prev
    cur_total, cur_idle = sample
    d_total = cur_total - prev_total
    d_idle = cur_idle - prev_idle
    if d_total <= 0 or d_idle < 0:
        return None
    return round(max(0.0, min(100.0, (1.0 - (d_idle / d_total)) * 100.0)), 1)


def _counter_delta(prev: int, cur: int, bits: int) -> int:
    """Compute unsigned counter delta handling 32-bit/64-bit wrap-around."""
    if cur >= prev:
        return cur - prev
    mask = (1 << bits) - 1
    return (cur - prev) & mask


def _extract_cpu_usage_and_hint(
    vals: dict[str, int | str | None],
    host: str | None = None,
    port: int = 161,
) -> tuple[float | None, str | None]:
    """Extract CPU usage percentage and identify the matching SNMP OID source."""
    # 1. Direct Ruijie & HOST-RESOURCES CPU OIDs
    for oid in (
        OID_RUIJIE_CPU_5S,
        OID_RUIJIE_CPU_5S_IDX1,
        OID_RUIJIE_CPU_1M,
        OID_RUIJIE_CPU_1M_IDX1,
        OID_RUIJIE_CPU_5M,
        OID_RUIJIE_CPU_SCALAR,
        OID_RUIJIE_CPU_TBL_5S_2,
        OID_RUIJIE_CPU_TBL_1M_2,
        OID_RUIJIE_CPU_TBL_5S_3,
        OID_RUIJIE_CPU_TBL_1M_3,
        OID_HR_CPU_LOAD_1,
        OID_HR_CPU_LOAD_196608,
    ):
        cpu_v = vals.get(oid)
        if isinstance(cpu_v, (int, float)) and not isinstance(cpu_v, bool) and 0 <= cpu_v <= 100:
            prefix = "hr_direct" if oid.startswith("1.3.6.1.2.1.25.") else "ruijie_direct"
            return round(float(cpu_v), 1), f"{prefix}:{oid}"

    # 2. Walked Ruijie CPU table entries (column >= 2, skipping index column .1.1.1.1.1.*)
    ruijie_prefixes = (
        "1.3.6.1.4.1.4881.1.1.10.2.36.1.1.1.1.2.",
        "1.3.6.1.4.1.4881.1.1.10.2.36.1.1.2.1.2.",
        "1.3.6.1.4.1.4881.1.1.10.2.36.1.1.1.1.3.",
        "1.3.6.1.4.1.4881.1.1.10.2.36.1.1.2.1.3.",
        "1.3.6.1.4.1.4881.1.1.10.2.36.1.1.1.1.4.",
        "1.3.6.1.4.1.4881.1.1.10.2.36.1.1.2.1.4.",
        "1.3.6.1.4.1.4881.1.1.10.2.36.1.1.2.",
        "1.3.6.1.4.1.4881.1.1.10.2.36.1.1.3.",
    )
    for pfx in ruijie_prefixes:
        matches = [
            float(v)
            for k, v in sorted(vals.items())
            if k.startswith(pfx)
            and isinstance(v, (int, float))
            and not isinstance(v, bool)
            and 0 <= v <= 100
        ]
        if matches:
            return round(sum(matches) / len(matches), 1), f"ruijie_table:{pfx}"

    # 3. Walked HOST-RESOURCES hrProcessorLoad (.1.3.6.1.2.1.25.3.3.1.2.<core>)
    hr_loads = [
        float(v)
        for k, v in vals.items()
        if k.startswith(f"{OID_HR_CPU_LOAD_BASE}.")
        and isinstance(v, (int, float))
        and not isinstance(v, bool)
        and 0 <= v <= 100
    ]
    if hr_loads:
        return round(sum(hr_loads) / len(hr_loads), 1), "hrProcessorLoad"

    # 4. UCD-SNMP direct ssCpuUser + ssCpuSystem or 100 - ssCpuIdle
    idle = vals.get(OID_UCD_CPU_IDLE)
    if isinstance(idle, (int, float)) and not isinstance(idle, bool) and 0 <= idle <= 100:
        return round(max(0.0, 100.0 - float(idle)), 1), "ucd_idle"
    u_val = vals.get(OID_UCD_CPU_USER)
    s_val = vals.get(OID_UCD_CPU_SYSTEM)
    if (
        isinstance(u_val, (int, float))
        and isinstance(s_val, (int, float))
        and not isinstance(u_val, bool)
        and not isinstance(s_val, bool)
        and 0 <= (u_val + s_val) <= 100
    ):
        return round(float(u_val) + float(s_val), 1), "ucd_user_sys"

    # 5. UCD-SNMP ssCpuRaw* tick delta if host context provided
    if host:
        sample = _extract_raw_cpu_ticks(vals)
        if sample is not None:
            delta_pct = _compute_raw_cpu_delta(host, port, sample)
            if delta_pct is not None:
                return delta_pct, "ucd_raw_delta"

    return None, None


def _extract_metrics_from_snmp_values(
    vals: dict[str, int | str | None],
    host: str | None = None,
    port: int = 161,
    include_hint: bool = False,
) -> dict[str, Any]:
    """Map raw SNMP OID values into {uptime_seconds, cpu_usage, memory_usage}."""
    out: dict[str, Any] = {}
    for uptime_oid in (OID_SYS_UPTIME, OID_HR_SYS_UPTIME):
        uptime_ticks = vals.get(uptime_oid)
        if isinstance(uptime_ticks, int) and uptime_ticks >= 0:
            out["uptime_seconds"] = uptime_ticks // 100
            break

    cpu_val, cpu_hint = _extract_cpu_usage_and_hint(vals, host=host, port=port)
    if cpu_val is not None:
        out["cpu_usage"] = cpu_val
        if include_hint and cpu_hint:
            out["cpu_source_hint"] = cpu_hint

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


async def _query_oids_batched(
    host: str,
    community: str,
    oids: list[str],
    port: int,
    timeout: float,
    version: int,
    batch_size: int = 6,
) -> dict[str, int | str | None]:
    """Query OIDs in resilient small batches and return combined values."""
    if not oids:
        return {}
    batches = [oids[i : i + batch_size] for i in range(0, len(oids), batch_size)]
    results = await asyncio.gather(
        *(
            _query_oid_group_resilient(
                host, community, batch, port=port, timeout=timeout, version=version
            )
            for batch in batches
        )
    )
    merged: dict[str, int | str | None] = {}
    for b_vals, _ok, _err in results:
        merged.update(b_vals)
    return merged


async def _detect_snmp_version(
    host: str,
    community: str,
    port: int,
    timeout: float,
) -> tuple[int | None, dict[str, int | str | None], str | None]:
    """Probe SNMPv2c -> SNMPv1 using uptime OIDs and return (version, initial_vals, last_err)."""
    last_err: str | None = None
    for ver in (1, 0):
        up_vals, ok, err = await _query_oid_group_resilient(
            host, community, _UPTIME_OIDS, port=port, timeout=min(1.8, timeout), version=ver
        )
        if ok:
            return ver, up_vals, None
        if err:
            last_err = err
    return None, {}, last_err


async def _collect_snmp_metrics_and_meta(
    host: str,
    community: str,
    port: int = 161,
    timeout: float = 2.5,
) -> tuple[dict[str, int | str | None], dict[str, Any]]:
    """Collect direct + subtree-walked SNMP OIDs with SNMPv2c -> SNMPv1 fallback."""
    meta: dict[str, Any] = {
        "reachable": False,
        "snmp_version": None,
        "error": None,
        "walked_cpu_oids": {},
    }
    chosen_ver, vals, last_err = await _detect_snmp_version(host, community, port, timeout)
    if chosen_ver is None:
        meta["error"] = last_err or "No SNMP response"
        return vals, meta

    meta["reachable"] = True
    meta["snmp_version"] = "v2c" if chosen_ver == 1 else "v1"
    vals.update(
        await _query_oids_batched(host, community, _BATCH_OIDS, port, timeout, chosen_ver)
    )

    # Check whether direct OIDs already yield CPU % (without raw delta wait yet)
    direct_metrics = _extract_metrics_from_snmp_values(vals)
    if "cpu_usage" not in direct_metrics:
        # Walk known CPU subtrees when direct indices missed
        walked_all: dict[str, int | str | None] = {}
        for base_oid in _WALK_CPU_BASES:
            walked = await async_snmp_walk(
                host,
                community,
                base_oid,
                port=port,
                timeout=min(1.5, timeout),
                max_rows=20,
                version=chosen_ver,
            )
            if walked:
                walked_all.update(walked)
                vals.update(walked)
                if "cpu_usage" in _extract_metrics_from_snmp_values(vals):
                    break
        meta["walked_cpu_oids"] = walked_all

    # If raw CPU ticks exist and we still need CPU %, compute delta (0.5s bootstrap if cold cache)
    if "cpu_usage" not in _extract_metrics_from_snmp_values(vals):
        first_sample = _extract_raw_cpu_ticks(vals)
        if first_sample is not None:
            key = (_clean_snmp_host(host), int(port))
            if key not in _SNMP_RAW_CPU_CACHE:
                _SNMP_RAW_CPU_CACHE[key] = first_sample
                await asyncio.sleep(0.5)
                raw2, _ok, _err = await _query_oid_group_resilient(
                    host,
                    community,
                    list(_RAW_CPU_TICK_OIDS),
                    port=port,
                    timeout=min(1.5, timeout),
                    version=chosen_ver,
                )
                if raw2:
                    vals.update(raw2)

    return vals, meta


async def _async_snmp_get_resilient(
    host: str,
    community: str,
    oids: list[str],
    port: int = 161,
    timeout: float = 2.5,
) -> dict[str, int | str | None]:
    """Query requested OIDs in small resilient batches with per-OID fallback."""
    vals, _ok, _err = await _query_oid_group_resilient(
        host, community, oids, port=port, timeout=timeout, version=1
    )
    return vals


async def async_fetch_ruijie_snmp_metrics(
    host: str,
    community: str = "public",
    port: int = 161,
) -> dict[str, Any]:
    """Fetch CPU%, RAM%, and Uptime via SNMPv2c/v1, never raising on network failure."""
    vals, _meta = await _collect_snmp_metrics_and_meta(
        host, community, port=port, timeout=2.5
    )
    if not vals:
        return {}
    return _extract_metrics_from_snmp_values(vals, host=host, port=port)


async def async_probe_ruijie_snmp(
    host: str,
    community: str = "public",
    port: int = 161,
) -> dict[str, Any]:
    """Probe SNMP reachability, version, and metric OIDs with rich diagnostics."""
    vals, meta = await _collect_snmp_metrics_and_meta(
        host, community, port=port, timeout=2.5
    )
    responded = {k: v for k, v in vals.items() if v is not None}
    walked_cpu = {
        k: v for k, v in (meta.get("walked_cpu_oids") or {}).items() if v is not None
    }
    parsed_metrics = (
        _extract_metrics_from_snmp_values(vals, host=host, port=port, include_hint=True)
        if vals
        else {}
    )
    cpu_hint = parsed_metrics.pop("cpu_source_hint", None)
    return {
        "reachable": bool(meta.get("reachable")),
        "snmp_version": meta.get("snmp_version"),
        "error": meta.get("error"),
        "cpu_source_hint": cpu_hint,
        "metrics": parsed_metrics,
        "responded_oids": responded,
        "walked_cpu_oids": walked_cpu,
    }


def _if_sort_priority(idx: str, name: str) -> tuple[int, int, str]:
    low = name.strip().lower()
    idx_num = int(idx) if idx.isdigit() else 999999
    if low in ("br-wan", "wan", "pppoe-wan", "pppoe"):
        return (0, idx_num, low)
    if "wan" in low or "pppoe" in low or low == "eth0":
        return (1, idx_num, low)
    if low.startswith("br-") or low.startswith("eth"):
        return (2, idx_num, low)
    return (3, idx_num, low)


async def async_probe_snmp_interfaces(
    host: str,
    community: str = "public",
    port: int = 161,
    sample_interval: float = 2.0,
    timeout: float = 2.5,
) -> dict[str, Any]:
    """Sample SNMP IF-MIB byte counters over sample_interval to compute true hardware bps."""
    chosen_ver, _up_vals, last_err = await _detect_snmp_version(host, community, port, timeout)
    if chosen_ver is None:
        return {
            "reachable": False,
            "error": last_err or "No SNMP response",
            "interfaces": [],
        }

    walk_timeout = min(1.8, timeout)
    walk_coros: list[Any] = [
        async_snmp_walk(host, community, OID_IF_DESCR, port=port, timeout=walk_timeout, max_rows=40, version=chosen_ver),
        async_snmp_walk(host, community, OID_IF_OPER_STATUS, port=port, timeout=walk_timeout, max_rows=40, version=chosen_ver),
        async_snmp_walk(host, community, OID_IF_SPEED, port=port, timeout=walk_timeout, max_rows=40, version=chosen_ver),
    ]
    if chosen_ver == 1:
        walk_coros.extend(
            [
                async_snmp_walk(host, community, OID_IF_NAME, port=port, timeout=walk_timeout, max_rows=40, version=chosen_ver),
                async_snmp_walk(host, community, OID_IF_HIGH_SPEED, port=port, timeout=walk_timeout, max_rows=40, version=chosen_ver),
            ]
        )
    walk_results = await asyncio.gather(*walk_coros)
    descr_map = walk_results[0]
    oper_map = walk_results[1]
    speed_map = walk_results[2]
    name_map = walk_results[3] if len(walk_results) > 3 else {}
    high_speed_map = walk_results[4] if len(walk_results) > 4 else {}

    def _by_idx(oid_map: dict[str, int | str | None], prefix: str) -> dict[str, int | str | None]:
        out: dict[str, int | str | None] = {}
        pfx = f"{prefix}."
        for k, v in oid_map.items():
            if k.startswith(pfx):
                idx_tok = k[len(pfx) :]
                if idx_tok:
                    out[idx_tok] = v
        return out

    descrs = _by_idx(descr_map, OID_IF_DESCR)
    opers = _by_idx(oper_map, OID_IF_OPER_STATUS)
    speeds = _by_idx(speed_map, OID_IF_SPEED)
    names = _by_idx(name_map, OID_IF_NAME)
    high_speeds = _by_idx(high_speed_map, OID_IF_HIGH_SPEED)

    all_indices = list(dict.fromkeys([*names.keys(), *descrs.keys()]))
    if not all_indices:
        return {
            "reachable": True,
            "snmp_version": "v2c" if chosen_ver == 1 else "v1",
            "dt_seconds": 0.0,
            "counter_bits": 64 if chosen_ver == 1 else 32,
            "interfaces": [],
        }

    def _iface_label(idx: str) -> str:
        raw_n = names.get(idx)
        if isinstance(raw_n, str) and raw_n.strip():
            return raw_n.strip()
        raw_d = descrs.get(idx)
        if isinstance(raw_d, str) and raw_d.strip():
            return raw_d.strip()
        return f"if{idx}"

    non_loopback = [
        idx for idx in all_indices if _iface_label(idx).lower() not in ("lo", "loopback")
    ]
    if opers:
        active = [
            idx
            for idx in non_loopback
            if isinstance(opers.get(idx), int) and opers.get(idx) == 1
        ]
        cand_indices = active or non_loopback
    else:
        cand_indices = non_loopback

    selected = sorted(cand_indices, key=lambda i: _if_sort_priority(i, _iface_label(i)))[:16]
    if not selected:
        return {
            "reachable": True,
            "snmp_version": "v2c" if chosen_ver == 1 else "v1",
            "dt_seconds": 0.0,
            "counter_bits": 64 if chosen_ver == 1 else 32,
            "interfaces": [],
        }

    bits = 32
    in_pfx = OID_IF_IN_OCTETS
    out_pfx = OID_IF_OUT_OCTETS
    snap0: dict[str, int | str | None] = {}
    t0 = 0.0

    if chosen_ver == 1:
        hc_oids = [f"{OID_IF_HC_IN_OCTETS}.{i}" for i in selected] + [
            f"{OID_IF_HC_OUT_OCTETS}.{i}" for i in selected
        ]
        hc_vals = await _query_oids_batched(host, community, hc_oids, port, timeout, chosen_ver)
        if any(isinstance(v, int) and not isinstance(v, bool) for v in hc_vals.values()):
            bits = 64
            in_pfx = OID_IF_HC_IN_OCTETS
            out_pfx = OID_IF_HC_OUT_OCTETS
            snap0 = hc_vals
            t0 = time.monotonic()

    if bits == 32:
        oct_oids = [f"{OID_IF_IN_OCTETS}.{i}" for i in selected] + [
            f"{OID_IF_OUT_OCTETS}.{i}" for i in selected
        ]
        snap0 = await _query_oids_batched(host, community, oct_oids, port, timeout, chosen_ver)
        t0 = time.monotonic()

    sample_oids = [f"{in_pfx}.{i}" for i in selected] + [f"{out_pfx}.{i}" for i in selected]
    await asyncio.sleep(max(0.05, float(sample_interval)))
    snap1 = await _query_oids_batched(host, community, sample_oids, port, timeout, chosen_ver)
    t1 = time.monotonic()
    dt = max(0.001, t1 - t0)

    interfaces: list[dict[str, Any]] = []
    for idx in selected:
        in0 = snap0.get(f"{in_pfx}.{idx}")
        out0 = snap0.get(f"{out_pfx}.{idx}")
        in1 = snap1.get(f"{in_pfx}.{idx}")
        out1 = snap1.get(f"{out_pfx}.{idx}")
        has_in = isinstance(in0, int) and not isinstance(in0, bool) and isinstance(in1, int) and not isinstance(in1, bool)
        has_out = isinstance(out0, int) and not isinstance(out0, bool) and isinstance(out1, int) and not isinstance(out1, bool)
        if not (has_in or has_out):
            continue

        d_in = _counter_delta(int(in0), int(in1), bits) if has_in else 0
        d_out = _counter_delta(int(out0), int(out1), bits) if has_out else 0
        in_bps = (d_in * 8.0) / dt
        out_bps = (d_out * 8.0) / dt

        hs_val = high_speeds.get(idx)
        sp_val = speeds.get(idx)
        speed_mbps: float | None = None
        if isinstance(hs_val, int) and not isinstance(hs_val, bool) and hs_val > 0:
            speed_mbps = float(hs_val)
        elif isinstance(sp_val, int) and not isinstance(sp_val, bool) and sp_val > 0:
            speed_mbps = round(sp_val / 1_000_000, 1)

        interfaces.append(
            {
                "index": int(idx) if idx.isdigit() else idx,
                "name": _iface_label(idx),
                "speed_mbps": speed_mbps,
                "in_bps": round(in_bps),
                "out_bps": round(out_bps),
                "in_mbps": round(in_bps / 1_000_000, 3),
                "out_mbps": round(out_bps / 1_000_000, 3),
                "in_delta_bytes": d_in,
                "out_delta_bytes": d_out,
            }
        )

    return {
        "reachable": True,
        "snmp_version": "v2c" if chosen_ver == 1 else "v1",
        "dt_seconds": round(dt, 3),
        "counter_bits": bits,
        "interfaces": interfaces,
    }
