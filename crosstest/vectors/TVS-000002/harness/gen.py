"""Vector generator for TASK-000451 (UInt ranges, message length) and TASK-000434 (base_2b entry assertions).

Runs the R1 reference (impl/shrincs.py, blob 414ed01c at 4a01ad55) on each input and records what it does.
Written for a network-off sandbox. Output: JSON Lines on stdout between ==BEGIN <name>== / ==END <name>== markers.
Each line: {format, id, task, op, input, expected, reason, observed: {reference: ...}}.
"""
import json, sys, traceback
sys.path.insert(0, "impl")
import shrincs as S

H = lambda b: b.hex()
out = {"451": [], "434": [], "wallet": []}

def run(fn):
    try:
        r = fn()
    except AssertionError:
        tb = traceback.extract_tb(sys.exc_info()[2])[-1]
        return {"result": "AssertionError", "at": "impl/shrincs.py:%d" % tb.lineno}
    except Exception as e:  # recorded, not hidden
        tb = traceback.extract_tb(sys.exc_info()[2])[-1]
        return {"result": type(e).__name__, "detail": str(e)[:120], "at": "impl/shrincs.py:%d" % tb.lineno}
    if isinstance(r, S.Err):
        return {"result": "Err", "error": type(r.error).__name__}
    if isinstance(r, bool):
        return {"result": r}
    if isinstance(r, (bytes, bytearray)):
        return {"result": "bytes", "len": len(r), "indicator": r[0] if r else None}
    if isinstance(r, tuple):
        return {"result": "ok", "lens": [len(x) for x in r]}
    if isinstance(r, list):
        return {"result": r}
    return {"result": repr(r)[:200]}

def add(task, vid, op, inp, expected, reason, fn, wallet=None):
    obs = run(fn)
    out[task].append({"format": "shrincs-vector/1", "id": vid, "task": task, "op": op, "input": inp,
                      "expected": expected, "reason": reason, "observed": {"reference": obs}})
    if wallet:
        out["wallet"].append(vid + "|" + wallet)
    return obs

SEED = bytes(range(48))
MSG = b"shrincs-vector/1 TASK-000451"
ctx255 = bytes([0xA5]) * 255
ctx256 = ctx255 + b"\x00"

# Keys (cheap shapes; BXMSS keygen depth <= 12 per the template)
SK_U3, PK_U3 = S.shrincs_keygen(SEED, bytes([0, 3]))
SK_B4, PK_B4 = S.shrincs_keygen(SEED, bytes([1, 4]))
SK_U64, PK_U64 = S.shrincs_keygen(SEED, bytes([0, 64]))
SK_U66, PK_U66 = S.shrincs_keygen(SEED, bytes([0, 66]))
keys = {"U3": (SK_U3, PK_U3), "B4": (SK_B4, PK_B4), "U64": (SK_U64, PK_U64), "U66": (SK_U66, PK_U66)}
out["meta"] = [{"key": k, "seed": H(SEED), "sf_structure": H(sk[64:66]), "pubkey": H(pk)} for k, (sk, pk) in keys.items()]

def vline(msg, sig, ctx, pk):  # wallet harness line: verify|msg|sig|ctx|pk|expected
    return "verify|%s|%s|%s|%s" % (H(msg), H(sig), H(ctx), H(pk))

def V(vid, msg, sig, ctx, pk, expected, reason):
    inp = {"message": H(msg), "signature": H(sig), "ctx": H(ctx), "pubkey": H(pk)}
    return add("451", vid, "verify", inp, expected, reason, lambda: S.shrincs_verify(msg, sig, ctx, pk),
               wallet=vline(msg, sig, ctx, pk) + "|" + str(expected).lower())

R_CTX = "SHRINCS.md:3267-3268 (verify: any ctx over 255 bytes is not a valid context, and is rejected); UInt8 length byte, SHRINCS.md:482-519"
R_CTX_SIGN = "SHRINCS.md:3149-3150 (sign: ctx over 255 bytes returns Err(ContextTooLong()))"
R_LEAF = "SHRINCS.md:3313 (verify rejects leaf_index >= 2**leaf_depth when leaf_depth < FXMSS_INDEX_BITS)"
R_LEAF64 = "SHRINCS.md:3313 and the comment above it in impl/shrincs.py:1949: at leaf_depth >= FXMSS_INDEX_BITS (64) every 8-byte index fits, no bound applies"
R_PK = "SHRINCS.md:3269-3270 (any public key length other than 48 bytes is rejected)"
R_LEN = "SHRINCS.md:3263-3266 (the indicator byte fixes the exact accepted length; every other length is rejected)"

# --- ctx length: UInt8 boundary (just inside 255, just outside 256) ---
s_u3_c255 = S.shrincs_sign(MSG, ctx255, SK_U3, 0, None)
V("451-ctx-255-sf", MSG, s_u3_c255, ctx255, PK_U3, True, R_CTX)
V("451-ctx-256-sf", MSG, s_u3_c255, ctx256, PK_U3, False, R_CTX)
add("451", "451-sign-ctx-256", "sign", {"message": H(MSG), "ctx_len": 256, "key": "U3", "state_ctr": 0},
    {"error": "ContextTooLong"}, R_CTX_SIGN, lambda: S.shrincs_sign(MSG, ctx256, SK_U3, 0, None),
    wallet="sign|%s|%s|U3|0|ContextTooLong" % (H(MSG), H(ctx256)))
add("451", "451-sign-ctx-255", "sign", {"message": H(MSG), "ctx_len": 255, "key": "U3", "state_ctr": 0},
    {"signature": H(s_u3_c255)}, R_CTX_SIGN, lambda: S.shrincs_sign(MSG, ctx255, SK_U3, 0, None),
    wallet="sign|%s|%s|U3|0|%s" % (H(MSG), H(ctx255), H(s_u3_c255)))
# stateless path, ctx boundary (one stateless signature; deterministic, opt_rand None)
s_sl_c255 = S.shrincs_sign(MSG, ctx255, SK_U3, None, None)
V("451-ctx-255-sl", MSG, s_sl_c255, ctx255, PK_U3, True, R_CTX)
V("451-ctx-256-sl", MSG, s_sl_c255, ctx256, PK_U3, False, R_CTX)

# --- empty ctx and empty message (lower bounds, inside) ---
s_u3_empty = S.shrincs_sign(b"", b"", SK_U3, 1, None)
V("451-msg-0-ctx-0", b"", s_u3_empty, b"", PK_U3, True, "SHRINCS.md:3002-3016 (message length 0 is inside the range); ctx length 0 is a valid UInt8 length")

# --- leaf_index vs 2**leaf_depth: UInt64 field, checked bound ---
# B4 at state_ctr 15: leaf (15, 251), leaf_depth 4, 1-byte index 0x0f (the largest valid index)
s_b4_15 = S.shrincs_sign(MSG, b"", SK_B4, 15, None)
assert s_b4_15[0] == 251 and s_b4_15[17] == 15
V("451-leafidx-15-depth4", MSG, s_b4_15, b"", PK_B4, True, R_LEAF)
bad = bytearray(s_b4_15); bad[17] = 16
V("451-leafidx-16-depth4", MSG, bytes(bad), b"", PK_B4, False, R_LEAF + " (16 == 2**4, just outside)")
bad = bytearray(s_b4_15); bad[17] = 255
V("451-leafidx-255-depth4", MSG, bytes(bad), b"", PK_B4, False, R_LEAF + " (largest value of the 1-byte field)")
# U3 at state_ctr 0: leaf (1, 254), leaf_depth 1, index 1 = 2**1 - 1
s_u3_0 = S.shrincs_sign(MSG, b"", SK_U3, 0, None)
assert s_u3_0[0] == 254 and s_u3_0[17] == 1
V("451-leafidx-1-depth1", MSG, s_u3_0, b"", PK_U3, True, R_LEAF)
bad = bytearray(s_u3_0); bad[17] = 2
V("451-leafidx-2-depth1", MSG, bytes(bad), b"", PK_U3, False, R_LEAF + " (2 == 2**1, just outside)")

# --- leaf_depth 64 and 65: no bound, 8-byte index (UInt64 full range) ---
# U64 at state_ctr 63: leaf (1, 191), leaf_depth 64, index field 8 bytes
s_u64 = S.shrincs_sign(MSG, b"", SK_U64, 63, None)
assert s_u64[0] == 191
V("451-leafdepth-64-valid", MSG, s_u64, b"", PK_U64, True, R_LEAF64)
bad = bytearray(s_u64); bad[17:25] = b"\xff" * 8
V("451-leafdepth-64-idx-max", MSG, bytes(bad), b"", PK_U64, False, R_LEAF64 + " (index 2**64-1 passes the bound step and fails the root check; must return false, never panic or overflow)")
# U66 at state_ctr 64: leaf (1, 190), leaf_depth 65 (beyond FXMSS_INDEX_BITS), index still 8 bytes
s_u66 = S.shrincs_sign(MSG, b"", SK_U66, 64, None)
assert s_u66[0] == 190
V("451-leafdepth-65-valid", MSG, s_u66, b"", PK_U66, True, R_LEAF64)
bad = bytearray(s_u66); bad[17:25] = b"\xff" * 8
V("451-leafdepth-65-idx-max", MSG, bytes(bad), b"", PK_U66, False, R_LEAF64 + " (shift by 65 would overflow if the guard were missing)")

# --- multi-byte index widths (2, 3 and 8 bytes) and the deepest leaf, depth 255 (FND-000148 lists these as unexercised) ---
def deep(depth, ctr):
    sk, pk = S.shrincs_keygen(SEED, bytes([0, depth]))
    return sk, pk, S.shrincs_sign(MSG, b"", sk, ctr, None)
for depth, width in [(9, 2), (17, 3), (63, 8)]:
    # unbalanced depth d, state_ctr d-1 -> leaf (1, 255-d): leaf_depth d, index 1
    sk, pk, sig = deep(depth, depth - 1)
    assert sig[0] == 255 - depth and int.from_bytes(sig[17:17 + width], "big") == 1
    keys["U%d" % depth] = (sk, pk)
    out["meta"].append({"key": "U%d" % depth, "seed": H(SEED), "sf_structure": H(sk[64:66]), "pubkey": H(pk)})
    V("451-leafdepth-%d-valid" % depth, MSG, sig, b"", pk, True, R_LEAF + " (%d-byte index field)" % width)
    bad = bytearray(sig); bad[17:17 + width] = (2 ** depth).to_bytes(width, "big")
    V("451-leafdepth-%d-idx-2p%d" % (depth, depth), MSG, bytes(bad), b"", pk, False, R_LEAF + " (index 2**%d, just outside, %d-byte field)" % (depth, width))
    bad = bytearray(sig); bad[17:17 + width] = (2 ** depth - 1).to_bytes(width, "big")
    V("451-leafdepth-%d-idx-2p%dm1" % (depth, depth), MSG, bytes(bad), b"", pk, False, "index 2**%d-1 is inside the range, so the bound step passes and the root check fails (wrong leaf)" % depth)
# unbalanced depth 255, state_ctr 255 -> leaf (0, 0): indicator 0, leaf_depth 255, the largest stateful signature
sk255, pk255, s255 = deep(255, 255)
assert s255[0] == 0 and len(s255) == S.SHRINCS_SF_SIGNATURE_SIZE_MAX
keys["U255"] = (sk255, pk255)
out["meta"].append({"key": "U255", "seed": H(SEED), "sf_structure": H(sk255[64:66]), "pubkey": H(pk255)})
V("451-leafdepth-255-valid", MSG, s255, b"", pk255, True, R_LEAF64 + " (indicator 0, %d bytes = SHRINCS_SF_SIGNATURE_SIZE_MAX)" % len(s255))
bad = bytearray(s255); bad[17:25] = b"\xff" * 8
V("451-leafdepth-255-idx-max", MSG, bytes(bad), b"", pk255, False, R_LEAF64 + " (index 2**64-1 at depth 255)")

# --- public key length (Bytes[48]) ---
V("451-pk-47", MSG, s_u3_0, b"", PK_U3[:47], False, R_PK)
V("451-pk-49", MSG, s_u3_0, b"", PK_U3 + b"\x00", False, R_PK)

# --- signature length around the exact size fixed by the indicator ---
V("451-siglen-minus1", MSG, s_u3_0[:-1], b"", PK_U3, False, R_LEN)
V("451-siglen-plus1", MSG, s_u3_0 + b"\x00", b"", PK_U3, False, R_LEN)
V("451-sig-empty", MSG, b"", b"", PK_U3, False, "SHRINCS.md verify: an empty signature has no indicator byte and is rejected (impl/shrincs.py:1927-1928)")

# --- signer-side UInt64 state_ctr outside its range (reference only; node has no signer, wallet type is u64) ---
add("451", "451-sign-statectr-2p64", "sign", {"message": H(MSG), "ctx_len": 0, "key": "U3", "state_ctr": "2**64"},
    {"note": "outside UInt64; SHRINCS.md:518 lets an implementation skip the check"},
    "SHRINCS.md:482-519 (state_ctr is UInt64; annotations are inert, :486, and need no run-time check, :518)",
    lambda: S.shrincs_sign(MSG, b"", SK_U3, 2**64, None))
add("451", "451-sign-statectr-neg1", "sign", {"message": H(MSG), "ctx_len": 0, "key": "U3", "state_ctr": -1},
    {"note": "outside UInt64; SHRINCS.md:518 lets an implementation skip the check"},
    "SHRINCS.md:482-519 (state_ctr is UInt64; annotations are inert, :486, and need no run-time check, :518)",
    lambda: S.shrincs_sign(MSG, b"", SK_U3, -1, None))
add("451", "451-sign-statectr-2p64m1", "sign", {"message": H(MSG), "ctx_len": 0, "key": "U3", "state_ctr": "2**64-1"},
    {"result": "stateless signature (counter beyond the U3 leaves)"},
    "impl/shrincs.py:1744-1785 (a counter past the last leaf selects no leaf; shrincs_sign then signs statelessly, :1854-1857)",
    lambda: S.shrincs_sign(MSG, b"", SK_U3, 2**64 - 1, None),
    wallet="signkind|%s||U3|18446744073709551615|stateless" % H(MSG))

# --- keygen structure byte ranges (UInt8 depth; BXMSS_MAX_DEPTH 64) ---
for vid, st, exp in [("451-keygen-u0", b"\x00\x00", "Err InvalidFxmssStructure (depth 0)"),
                     ("451-keygen-b65", b"\x01\x41", "Err InvalidFxmssStructure (balanced depth 65 > BXMSS_MAX_DEPTH 64)"),
                     ("451-keygen-shape2", b"\x02\x03", "Err InvalidFxmssStructure (unknown shape)"),
                     ("451-keygen-u255", b"\x00\xff", "ok (unbalanced depth 255, the largest UInt8)")]:
    add("451", vid, "keygen", {"seed": H(SEED), "sf_structure": H(st)}, exp,
        "SHRINCS.md shrincs_keygen (impl/shrincs.py:1703-1704, 1713-1719)", lambda st=st: S.shrincs_keygen(SEED, st),
        wallet="keygen|%s|%s" % (H(st), exp.split(" (")[0]))
# seed length outside Bytes[48]
add("451", "451-keygen-seed47", "keygen", {"seed": H(SEED[:47]), "sf_structure": "0003"},
    {"note": "outside Bytes[48]; not checked by the reference"}, "SHRINCS.md:482-519 (Bytes[n] annotations are inert)",
    lambda: S.shrincs_keygen(SEED[:47], b"\x00\x03"))

# ============ TASK-000434: base_2b entry assertions ============
R_B = "impl/shrincs.py:63-96 docstring: Requires b > 0 and out_len > 0; SHRINCS.md:512-518 (entry assertions are normative for callers; an implementation need not check them at run time)"
def B(vid, x, b, n, expected, reason, wallet=True):
    return add("434", vid, "base_2b", {"x": H(x), "b": b, "out_len": n}, expected, reason,
               lambda: S.base_2b(x, b, n), wallet=("base2b|%s|%d|%d" % (H(x), b, n)) if wallet else None)
X16 = bytes(range(0xF0, 0x100))
B("434-b0", X16, 0, 4, "AssertionError at :78 (b > 0)", R_B)
B("434-outlen0", X16, 4, 0, "AssertionError at :79 (out_len > 0)", R_B)
B("434-b0-outlen0", X16, 0, 0, "AssertionError at :78 (checked first)", R_B)
B("434-b1-inside", X16, 1, 8, "eight bits of 0xf0", R_B + " (b = 1, just inside)")
B("434-outlen1-inside", X16, 4, 1, "[15]", R_B + " (out_len = 1, just inside)")
B("434-b4-n32", X16, 4, 32, "32 nibbles of x", "SHRINCS.md:590-628 (WOTS message nibbles)")
B("434-short-x", bytes([0xAB]), 4, 4, "[10, 11, 0, 0] (missing bits read as zero, FIPS 205 divergence)", "impl/shrincs.py:66-68, 87-88 (zero padding is the R1 rule)")
B("434-empty-x", b"", 4, 2, "[0, 0]", "impl/shrincs.py:66-68 (zero padding)")
B("434-b13-n10", bytes(range(17)), 13, 10, "FORS indexes", "SHRINCS.md FORS digest split, b = 13, out_len = 10")
B("434-b24", bytes(range(1, 10)), 24, 3, "three 24-bit words", R_B + " (b = 24, the wallet's debug limit)")
B("434-b25", bytes(range(1, 10)), 25, 2, "two 25-bit words (no upper bound on b in R1)", R_B + " (b = 25, just above the wallet's debug_assert)")
B("434-b33", bytes(range(1, 10)), 33, 2, "two 33-bit words", R_B + " (b > 32)")
B("434-b57", bytes(range(1, 20)), 57, 2, "two 57-bit words", R_B + " (b > 32: the wallet's `as u32` at hash.rs:291 truncates each group)")
# module-level constant assertions (sites :110 and :150)
add("434", "434-const-110", "constant", {"BXMSS_MAX_DEPTH": S.BXMSS_MAX_DEPTH, "FXMSS_INDEX_BITS": S.FXMSS_INDEX_BITS},
    "BXMSS_MAX_DEPTH <= FXMSS_INDEX_BITS", "impl/shrincs.py:110 (module-level assert, checked at import)",
    lambda: S.BXMSS_MAX_DEPTH <= S.FXMSS_INDEX_BITS, wallet="const110")
add("434", "434-const-150", "constant", {"SF_MAX": S.SHRINCS_SF_SIGNATURE_SIZE_MAX, "SL": S.SHRINCS_SL_SIGNATURE_SIZE},
    "SHRINCS_SF_SIGNATURE_SIZE_MAX < SHRINCS_SL_SIGNATURE_SIZE", "impl/shrincs.py:149-150 (module-level assert: sizes never collide)",
    lambda: S.SHRINCS_SF_SIGNATURE_SIZE_MAX < S.SHRINCS_SL_SIGNATURE_SIZE, wallet="const150")

for name in ("meta", "451", "434"):
    print("==BEGIN %s==" % name)
    for row in out[name]:
        print(json.dumps(row, separators=(",", ":")))
    print("==END %s==" % name)
print("==BEGIN wallet==")
for line in out["wallet"]:
    print(line)
print("==END wallet==")
